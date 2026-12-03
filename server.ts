import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import path from 'node:path';
import net from 'node:net';
import dns from 'node:dns/promises';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import PDFDocument from 'pdfkit';
import {
  buildGithubReportsPayload,
  GITHUB_REPORTS_REPO,
  VERIFIED_REPO_REPORT_PATHS,
  type GitHubReportsPayload
} from './src/data/githubReports';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

// Optional allowlist of explicitly authorized/owned domains allowed for active HTTPS HEAD probing
const AUTHORIZED_RECON_DOMAINS = new Set(
  (process.env.AUTHORIZED_RECON_DOMAINS || '')
    .split(',')
    .map(d => d.trim().toLowerCase())
    .filter(Boolean)
);

interface IpGeoInfo {
  ip: string;
  city?: string;
  region?: string;
  country?: string;
  countryCode?: string;
  isp?: string;
  org?: string;
  asn?: string;
  timezone?: string;
  source: string;
}

interface ValidationCheck {
  id: string;
  label: string;
  status: 'PASS' | 'WARN' | 'INFO';
  detail: string;
}

interface ContactSubmission {
  referenceId: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  timestamp: string;
}

const geoCache = new Map<string, { data: IpGeoInfo; expiresAt: number }>();
const contactInbox: ContactSubmission[] = [];
const rateLimitStore = new Map<string, number[]>();
let githubReportsCache: { payload: GitHubReportsPayload; expiresAt: number } | null = null;

function normalizeIp(rawIp: string | undefined | null): string {
  if (!rawIp) return '127.0.0.1';
  let cleaned = rawIp.split(',')[0].trim();
  if (cleaned.startsWith('::ffff:')) {
    cleaned = cleaned.slice(7);
  }
  if (cleaned === '::1') {
    return '127.0.0.1';
  }
  if (/^\d{1,3}(\.\d{1,3}){3}:\d+$/.test(cleaned)) {
    cleaned = cleaned.split(':')[0];
  }
  return cleaned;
}

function getClientIp(req: Request): string {
  const cfConnectingIp = typeof req.headers['cf-connecting-ip'] === 'string' ? req.headers['cf-connecting-ip'] : '';
  const forwardedHeader = typeof req.headers['x-forwarded-for'] === 'string' ? req.headers['x-forwarded-for'] : '';
  const realIpHeader = typeof req.headers['x-real-ip'] === 'string' ? req.headers['x-real-ip'] : '';
  const rawCandidate = cfConnectingIp || forwardedHeader || realIpHeader || req.ip || req.socket.remoteAddress;
  return normalizeIp(rawCandidate);
}

function createRateLimiter(bucket: string, maxRequests: number, windowMs: number) {
  return (req: Request, res: Response, next: NextFunction) => {
    const ip = getClientIp(req);
    const key = `${bucket}:${ip}`;
    const now = Date.now();
    const cutoff = now - windowMs;
    const recent = (rateLimitStore.get(key) || []).filter(ts => ts > cutoff);

    if (recent.length >= maxRequests) {
      const oldest = recent[0] || now;
      const retryAfterSec = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
      res.setHeader('Retry-After', String(retryAfterSec));
      res.setHeader('X-RateLimit-Limit', String(maxRequests));
      res.setHeader('X-RateLimit-Remaining', '0');
      res.status(429).json({
        error: `Rate limit exceeded for this endpoint. Try again in ${retryAfterSec}s.`
      });
      return;
    }

    recent.push(now);
    rateLimitStore.set(key, recent);
    res.setHeader('X-RateLimit-Limit', String(maxRequests));
    res.setHeader('X-RateLimit-Remaining', String(Math.max(0, maxRequests - recent.length)));
    next();
  };
}

function classifyIpScope(ip: string): {
  version: 'IPv4' | 'IPv6' | 'Unknown';
  isValid: boolean;
  isPublic: boolean;
  scope: string;
} {
  const ipVer = net.isIP(ip);
  if (ipVer === 0) {
    return { version: 'Unknown', isValid: false, isPublic: false, scope: 'Invalid Syntax' };
  }

  if (ipVer === 4) {
    const parts = ip.split('.').map(Number);
    const [a, b] = parts;
    if (a === 127) return { version: 'IPv4', isValid: true, isPublic: false, scope: 'Loopback (127.0.0.0/8)' };
    if (a === 10) return { version: 'IPv4', isValid: true, isPublic: false, scope: 'Private RFC1918 (10.0.0.0/8)' };
    if (a === 172 && b >= 16 && b <= 31) return { version: 'IPv4', isValid: true, isPublic: false, scope: 'Private RFC1918 (172.16.0.0/12)' };
    if (a === 192 && b === 168) return { version: 'IPv4', isValid: true, isPublic: false, scope: 'Private RFC1918 (192.168.0.0/16)' };
    if (a === 169 && b === 254) return { version: 'IPv4', isValid: true, isPublic: false, scope: 'Link-Local (169.254.0.0/16)' };
    if (a === 100 && b >= 64 && b <= 127) return { version: 'IPv4', isValid: true, isPublic: false, scope: 'Carrier-Grade NAT (100.64.0.0/10)' };
    if (a === 0) return { version: 'IPv4', isValid: true, isPublic: false, scope: 'Reserved Unspecified' };
    return { version: 'IPv4', isValid: true, isPublic: true, scope: 'Public Routable IPv4' };
  }

  const lower = ip.toLowerCase();
  if (lower === '::1') return { version: 'IPv6', isValid: true, isPublic: false, scope: 'Loopback (::1)' };
  if (lower.startsWith('fc') || lower.startsWith('fd')) return { version: 'IPv6', isValid: true, isPublic: false, scope: 'Unique Local IPv6 (fc00::/7)' };
  if (lower.startsWith('fe80')) return { version: 'IPv6', isValid: true, isPublic: false, scope: 'Link-Local IPv6 (fe80::/10)' };
  return { version: 'IPv6', isValid: true, isPublic: true, scope: 'Public Routable IPv6' };
}

async function fetchIpIntel(ip: string, isPublic: boolean): Promise<IpGeoInfo> {
  if (!isPublic) {
    return {
      ip,
      city: 'Local / Internal Network',
      region: 'Private Subnet',
      country: 'Localhost / Sandbox',
      countryCode: 'LOC',
      isp: 'Internal Loopback / Container Gateway',
      org: 'Private Network Interface',
      asn: 'AS-LOCAL',
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
      source: 'local-classifier'
    };
  }

  const cached = geoCache.get(ip);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.data;
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 2500);

  try {
    const resp = await fetch(`https://ipwho.is/${encodeURIComponent(ip)}`, {
      signal: controller.signal,
      headers: { Accept: 'application/json' }
    });
    if (resp.ok) {
      const json = (await resp.json()) as Record<string, unknown>;
      if (json.success !== false) {
        const conn = (json.connection as Record<string, unknown>) || {};
        const tz = (json.timezone as Record<string, unknown>) || {};
        const result: IpGeoInfo = {
          ip,
          city: typeof json.city === 'string' ? json.city : 'Unknown',
          region: typeof json.region === 'string' ? json.region : 'Unknown',
          country: typeof json.country === 'string' ? json.country : 'Unknown',
          countryCode: typeof json.country_code === 'string' ? json.country_code : 'UN',
          isp: typeof conn.isp === 'string' ? conn.isp : 'Unknown ISP',
          org: typeof conn.org === 'string' ? conn.org : 'Unknown Org',
          asn: conn.asn ? `AS${conn.asn}` : 'N/A',
          timezone: typeof tz.id === 'string' ? tz.id : 'UTC',
          source: 'ipwho.is'
        };
        geoCache.set(ip, { data: result, expiresAt: Date.now() + 10 * 60 * 1000 });
        return result;
      }
    }
  } catch {
    // Fallback below
  } finally {
    clearTimeout(timeout);
  }

  return {
    ip,
    city: 'Unavailable',
    region: 'Public Internet',
    country: 'Public Routable',
    countryCode: 'NET',
    isp: 'External Autonomous System',
    org: 'Public Network',
    asn: 'N/A',
    timezone: 'UTC',
    source: 'fallback'
  };
}

async function safeReverseDns(ip: string, isPublic: boolean): Promise<string[]> {
  if (!isPublic) return [];
  try {
    const result = await Promise.race([
      dns.reverse(ip),
      new Promise<string[]>(resolve => setTimeout(() => resolve([]), 1200))
    ]);
    return Array.isArray(result) ? result : [];
  } catch {
    return [];
  }
}

function summarizeUserAgent(ua: string): { summary: string; isAutomated: boolean } {
  const lower = ua.toLowerCase();
  const automatedSignatures = [
    'curl/',
    'wget/',
    'python-requests',
    'postmanruntime',
    'httpie',
    'bot',
    'spider',
    'crawler',
    'go-http-client',
    'sqlmap',
    'nikto',
    'nuclei'
  ];
  const isAutomated = automatedSignatures.some(sig => lower.includes(sig)) || ua.trim().length < 12;

  let browser = 'Unknown Client';
  if (lower.includes('edg/')) browser = 'Microsoft Edge';
  else if (lower.includes('chrome/') && !lower.includes('chromium')) browser = 'Google Chrome';
  else if (lower.includes('firefox/')) browser = 'Mozilla Firefox';
  else if (lower.includes('safari/') && !lower.includes('chrome')) browser = 'Apple Safari';
  else if (lower.includes('curl/')) browser = 'cURL CLI';
  else if (lower.includes('postman')) browser = 'Postman Runtime';

  let os = 'Unknown OS';
  if (lower.includes('windows')) os = 'Windows';
  else if (lower.includes('mac os') || lower.includes('macintosh')) os = 'macOS';
  else if (lower.includes('linux') && !lower.includes('android')) os = 'Linux';
  else if (lower.includes('android')) os = 'Android';
  else if (lower.includes('iphone') || lower.includes('ipad')) os = 'iOS';

  return { summary: `${browser} · ${os}`, isAutomated };
}

function isCloudflareIpHint(orgOrIsp: string, headers: Record<string, string | string[] | undefined>): boolean {
  const combined = orgOrIsp.toLowerCase();
  return (
    combined.includes('cloudflare') ||
    Boolean(headers['cf-ray']) ||
    Boolean(headers['cf-connecting-ip']) ||
    Boolean(headers['cf-ipcountry'])
  );
}

function sanitizeHeaderText(val: string, maxLen = 200): string {
  return val.replace(/[\r\n\t\x00-\x1f\x7f]/g, ' ').trim().slice(0, maxLen);
}

function generateResumePdfBuffer(): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      size: 'A4',
      margin: 46,
      info: {
        Title: 'Annem Dinesh Kumar Reddy - Cybersecurity Engineer Resume',
        Author: 'Annem Dinesh Kumar Reddy',
        Subject: 'VAPT, Penetration Testing, E-Commerce Security & SOC Operations'
      }
    });

    const chunks: Buffer[] = [];
    doc.on('data', (chunk: Buffer) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    const accent = '#059669';
    const dark = '#0f172a';
    const muted = '#475569';

    // Header
    doc.font('Helvetica-Bold').fontSize(20).fillColor(dark).text('ANNEM DINESH KUMAR REDDY');
    doc.moveDown(0.2);
    doc
      .font('Helvetica-Bold')
      .fontSize(11)
      .fillColor(accent)
      .text('Cybersecurity Engineer  |  VAPT Engineer  |  Penetration Tester  |  SOC Analyst');
    doc.moveDown(0.25);
    doc
      .font('Helvetica')
      .fontSize(9.5)
      .fillColor(muted)
      .text('Email: annemdinesh4@gmail.com   |   GitHub: github.com/dineshannem/cybersecurity   |   LinkedIn: linkedin.com/in/dinesh-annem');

    doc.moveDown(0.5);
    doc
      .moveTo(46, doc.y)
      .lineTo(549, doc.y)
      .lineWidth(1)
      .strokeColor('#cbd5e1')
      .stroke();
    doc.moveDown(0.6);

    const sectionHeading = (title: string) => {
      doc.font('Helvetica-Bold').fontSize(11).fillColor(accent).text(title.toUpperCase());
      doc.moveDown(0.25);
    };

    const bullet = (lead: string, body: string) => {
      doc
        .font('Helvetica-Bold')
        .fontSize(9.5)
        .fillColor(dark)
        .text(`• ${lead}: `, { continued: true })
        .font('Helvetica')
        .fillColor('#1e293b')
        .text(body, { lineGap: 2 });
      doc.moveDown(0.25);
    };

    sectionHeading('Professional Summary');
    doc
      .font('Helvetica')
      .fontSize(9.8)
      .fillColor('#1e293b')
      .text(
        'Cybersecurity Engineer specializing in Vulnerability Assessment & Penetration Testing (VAPT), REST API security testing with Postman, E-Commerce web application security, edge proxy/origin verification, and Linux-based security analysis. Since March 2, 2026, documented 150+ self-reported security write-ups across Critical, High, Medium, Low, and Informative classifications with reproducible steps and remediation guidance.',
        { lineGap: 2.5 }
      );
    doc.moveDown(0.7);

    sectionHeading('Core Security Specializations & Tooling');
    bullet('E-Commerce & Web VAPT', 'Checkout workflow integrity, coupon & business-logic validation, horizontal/vertical IDOR/BOLA testing, and session hardening.');
    bullet('API Penetration Testing', 'Postman collection testing, dual-token authorization checks, JWT validation, mass assignment, and rate-limit testing.');
    bullet('Bypass & Origin Research', 'HTTP header analysis, URL normalization testing, DNS/SPF/TLS intelligence, and verifying origin firewall enforcement.');
    bullet('Network & Defensive Stack', 'Burp Suite, Postman, OWASP ZAP, Nmap, Wireshark, Nuclei, Gobuster, Kali Linux CLI, Bash, OWASP/CWE/CVE/CVSS.');
    doc.moveDown(0.45);

    sectionHeading('Portfolio Highlights (Self-Reported Research)');
    bullet('150+ Reports Documented (Since March 2, 2026)', 'Sanitized findings spanning Critical, High, Medium, Low, and Informative severities across e-commerce and REST API targets.');
    bullet('Remediation-First Reporting', 'Clear reproduction steps, sanitized request/response traces, CWE/OWASP mappings, and server-side validation fixes.');
    doc.moveDown(0.45);

    sectionHeading('Education & Technical Coursework');
    bullet('Bachelor of Technology (B.Tech), Computer Science & Engineering (2022 - 2026)', 'Core coursework: Computer Networks, Operating Systems, Information Security, and Cryptography.');
    bullet('Practical Training & Independent Study', 'Web Application VAPT, REST API Security Testing, Linux System Administration & Network Security.');

    doc.end();
  });
}

async function createServer() {
  const app = express();
  app.set('trust proxy', true);
  app.disable('x-powered-by');
  app.use(express.json({ limit: '32kb' }));

  // Global security headers (preserve iframe embed compatibility for preview environment)
  app.use((req: Request, res: Response, next: NextFunction) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()');
    if (req.secure || req.headers['x-forwarded-proto'] === 'https') {
      res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    }
    next();
  });

  // Strict same-origin / APP_URL origin enforcement for API endpoints (no wildcard CORS)
  app.use('/api', (req: Request, res: Response, next: NextFunction) => {
    const originHeader = req.headers.origin;
    if (originHeader) {
      const host = req.headers.host;
      const expectedSameOriginHttp = host ? `http://${host}` : '';
      const expectedSameOriginHttps = host ? `https://${host}` : '';
      const appUrlOrigin = process.env.APP_URL ? process.env.APP_URL.replace(/\/+$/, '') : '';

      const isAllowed =
        originHeader === expectedSameOriginHttp ||
        originHeader === expectedSameOriginHttps ||
        (appUrlOrigin && originHeader === appUrlOrigin);

      if (!isAllowed) {
        res.status(403).json({ error: 'Cross-origin API request rejected.' });
        return;
      }

      res.setHeader('Access-Control-Allow-Origin', originHeader);
      res.setHeader('Vary', 'Origin');
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    }

    if (req.method === 'OPTIONS') {
      res.status(204).end();
      return;
    }
    next();
  });

  const reconLimiter = createRateLimiter('recon', 30, 60 * 1000);
  const lookupLimiter = createRateLimiter('lookup', 15, 60 * 1000);
  const contactLimiter = createRateLimiter('contact', 8, 15 * 60 * 1000);
  const githubReportsLimiter = createRateLimiter('github-reports', 20, 60 * 1000);

  // Transient Visitor Connection Inspection Endpoint (no cross-visitor tracking or shared ledger)
  app.get('/api/recon', reconLimiter, async (req: Request, res: Response) => {
    try {
      res.setHeader('Cache-Control', 'no-store');
      const forwardedHeader = typeof req.headers['x-forwarded-for'] === 'string' ? req.headers['x-forwarded-for'] : '';
      const cfConnectingIp = typeof req.headers['cf-connecting-ip'] === 'string' ? req.headers['cf-connecting-ip'] : '';

      const clientIp = getClientIp(req);
      const ipClassification = classifyIpScope(clientIp);

      const userAgent = sanitizeHeaderText(typeof req.headers['user-agent'] === 'string' ? req.headers['user-agent'] : 'Unknown', 300);
      const acceptLang = sanitizeHeaderText(typeof req.headers['accept-language'] === 'string' ? req.headers['accept-language'] : 'Not Sent', 120);
      const proto = typeof req.headers['x-forwarded-proto'] === 'string'
        ? sanitizeHeaderText(req.headers['x-forwarded-proto'], 16)
        : (req.secure ? 'https' : 'http');
      const secChUa = sanitizeHeaderText(typeof req.headers['sec-ch-ua'] === 'string' ? req.headers['sec-ch-ua'] : 'Unavailable', 160);
      const secChPlatform = sanitizeHeaderText(
        typeof req.headers['sec-ch-ua-platform'] === 'string'
          ? req.headers['sec-ch-ua-platform'].replace(/"/g, '')
          : 'Unavailable',
        64
      );
      const cfRay = typeof req.headers['cf-ray'] === 'string' ? sanitizeHeaderText(req.headers['cf-ray'], 64) : null;
      const cfCountry = typeof req.headers['cf-ipcountry'] === 'string' ? sanitizeHeaderText(req.headers['cf-ipcountry'], 16) : null;

      const forwardChain = forwardedHeader
        ? forwardedHeader.split(',').map(s => sanitizeHeaderText(s, 64)).filter(Boolean).slice(0, 6)
        : [];

      const [geoInfo, reverseDns] = await Promise.all([
        fetchIpIntel(clientIp, ipClassification.isPublic),
        safeReverseDns(clientIp, ipClassification.isPublic)
      ]);

      const uaInfo = summarizeUserAgent(userAgent);
      const behindCloudflareOrProxy = Boolean(cfRay || cfConnectingIp || forwardChain.length > 0);

      const validationChecks: ValidationCheck[] = [
        {
          id: 'ip-syntax',
          label: 'IP Format & Routing Scope',
          status: ipClassification.isValid ? (ipClassification.isPublic ? 'PASS' : 'INFO') : 'WARN',
          detail: ipClassification.isValid
            ? `${ipClassification.version} validated (${ipClassification.scope})`
            : 'Invalid IP syntax received from socket'
        },
        {
          id: 'proxy-trace',
          label: 'Proxy / CDN Hop Indicator',
          status: behindCloudflareOrProxy ? 'INFO' : 'PASS',
          detail: cfRay
            ? `Edge proxy header present (CF-Ray: ${cfRay}${cfCountry ? `, Country: ${cfCountry}` : ''})`
            : forwardChain.length > 0
              ? `Proxy forwarding header present (${forwardChain.length} hop${forwardChain.length > 1 ? 's' : ''})`
              : 'Direct socket connection (no proxy forwarding headers)'
        },
        {
          id: 'client-integrity',
          label: 'Client & Header Check',
          status: uaInfo.isAutomated ? 'WARN' : 'PASS',
          detail: uaInfo.isAutomated
            ? `Automated / CLI User-Agent detected (${uaInfo.summary})`
            : `Standard browser User-Agent detected (${uaInfo.summary})`
        },
        {
          id: 'transport-sec',
          label: 'Transport & Protocol Check',
          status: proto.toLowerCase() === 'https' ? 'PASS' : 'INFO',
          detail: `Transport: ${proto.toUpperCase()} · Accept-Language: ${acceptLang.split(',')[0]}`
        }
      ];

      let verdict: 'Verified Visitor' | 'Proxy / CDN Routed' | 'Local / Loopback' | 'Automated Client' = 'Verified Visitor';
      if (uaInfo.isAutomated) {
        verdict = 'Automated Client';
      } else if (!ipClassification.isPublic) {
        verdict = 'Local / Loopback';
      } else if (behindCloudflareOrProxy) {
        verdict = 'Proxy / CDN Routed';
      }

      // Ephemeral random check ID for this single inspection only (not derived from tracking fingerprint)
      const checkId = crypto.randomBytes(6).toString('hex').toUpperCase();
      const nowIso = new Date().toISOString();

      res.json({
        visitor: {
          ip: clientIp,
          ipVersion: ipClassification.version,
          isValidIp: ipClassification.isValid,
          isPublicIp: ipClassification.isPublic,
          ipScope: ipClassification.scope,
          verdict,
          checkId,
          timestamp: nowIso,
          transport: proto.toUpperCase(),
          forwardChain,
          cfRay,
          cfCountry,
          reverseDns,
          geo: geoInfo,
          headers: {
            userAgent,
            clientSummary: uaInfo.summary,
            acceptLanguage: acceptLang,
            secChUa,
            secChPlatform
          }
        },
        validationChecks,
        privacyNotice: 'Transient request inspection only. Your IP and headers are evaluated in-memory for this response and are neither persisted nor shared with other visitors.'
      });
    } catch {
      res.status(500).json({ error: 'Failed to execute transient visitor inspection.' });
    }
  });

  // Safe Passive IP / Domain Indicator Lookup Endpoint
  // Active HTTPS probing is restricted strictly to domains listed in AUTHORIZED_RECON_DOMAINS.
  app.post('/api/recon/lookup', lookupLimiter, async (req: Request, res: Response) => {
    try {
      res.setHeader('Cache-Control', 'no-store');
      const rawTarget = typeof req.body?.target === 'string' ? req.body.target.trim() : '';
      if (!rawTarget || rawTarget.length > 253) {
        res.status(400).json({ error: 'Provide a valid public IP address or domain name.' });
        return;
      }

      const cleanedTarget = rawTarget
        .replace(/^https?:\/\//i, '')
        .split('/')[0]
        .split(':')[0]
        .toLowerCase();

      const ipCheck = classifyIpScope(cleanedTarget);

      if (ipCheck.isValid) {
        const [geo, rdns] = await Promise.all([
          fetchIpIntel(cleanedTarget, ipCheck.isPublic),
          safeReverseDns(cleanedTarget, ipCheck.isPublic)
        ]);
        res.json({
          type: 'ip',
          target: cleanedTarget,
          ipVersion: ipCheck.version,
          isPublic: ipCheck.isPublic,
          scope: ipCheck.scope,
          reverseDns: rdns,
          geo,
          activeProbeAuthorized: false,
          cloudflareIndicator: isCloudflareIpHint(`${geo.org || ''} ${geo.isp || ''}`, {}),
          notes: ipCheck.isPublic
            ? 'Passive IP syntax, routing scope, PTR reverse DNS, and ASN indicator lookup completed. Indicators do not guarantee CDN/WAF configuration.'
            : 'Private/loopback IP identified. External WHOIS/routing skipped.'
        });
        return;
      }

      const domainRegex = /^(?=.{1,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/;
      if (
        !domainRegex.test(cleanedTarget) ||
        cleanedTarget === 'localhost' ||
        cleanedTarget.endsWith('.local') ||
        cleanedTarget.endsWith('.internal')
      ) {
        res.status(400).json({ error: 'Enter a valid public domain (e.g. example.com) or IPv4/IPv6 address.' });
        return;
      }

      const [aRecords, aaaaRecords, mxRecords, txtRecords] = await Promise.all([
        dns.resolve4(cleanedTarget).catch(() => [] as string[]),
        dns.resolve6(cleanedTarget).catch(() => [] as string[]),
        dns.resolveMx(cleanedTarget).catch(() => [] as Array<{ exchange: string; priority: number }>),
        dns.resolveTxt(cleanedTarget).catch(() => [] as string[][])
      ]);

      const primaryIp = aRecords[0] || aaaaRecords[0] || null;
      const primaryScope = primaryIp ? classifyIpScope(primaryIp) : null;
      const allResolvedPublic = [...aRecords, ...aaaaRecords].length > 0 &&
        [...aRecords, ...aaaaRecords].every(addr => classifyIpScope(addr).isPublic);
      const geo = primaryIp && primaryScope
        ? await fetchIpIntel(primaryIp, primaryScope.isPublic)
        : null;

      const isExplicitlyAuthorized = AUTHORIZED_RECON_DOMAINS.has(cleanedTarget);
      let httpProbe: {
        reachable: boolean;
        statusCode?: number;
        server?: string;
        cfRay?: string;
        securityHeaders: Record<string, boolean>;
      } | null = null;

      if (isExplicitlyAuthorized && primaryIp && allResolvedPublic) {
        const probeController = new AbortController();
        const probeTimer = setTimeout(() => probeController.abort(), 3000);
        try {
          const probeResp = await fetch(`https://${cleanedTarget}`, {
            method: 'HEAD',
            redirect: 'manual',
            signal: probeController.signal
          });
          httpProbe = {
            reachable: true,
            statusCode: probeResp.status,
            server: probeResp.headers.get('server') || 'Hidden / Undisclosed',
            cfRay: probeResp.headers.get('cf-ray') || undefined,
            securityHeaders: {
              csp: probeResp.headers.has('content-security-policy'),
              hsts: probeResp.headers.has('strict-transport-security'),
              xFrameOptions: probeResp.headers.has('x-frame-options'),
              xContentTypeOptions: probeResp.headers.has('x-content-type-options')
            }
          };
        } catch {
          httpProbe = {
            reachable: false,
            securityHeaders: { csp: false, hsts: false, xFrameOptions: false, xContentTypeOptions: false }
          };
        } finally {
          clearTimeout(probeTimer);
        }
      }

      const cloudflareIndicator = Boolean(
        httpProbe?.cfRay ||
        (httpProbe?.server && httpProbe.server.toLowerCase().includes('cloudflare')) ||
        (geo && isCloudflareIpHint(`${geo.org || ''} ${geo.isp || ''}`, {}))
      );

      res.json({
        type: 'domain',
        target: cleanedTarget,
        resolvedIps: {
          ipv4: aRecords,
          ipv6: aaaaRecords
        },
        mxRecords: mxRecords.slice(0, 5),
        spfHints: txtRecords.flat().filter(t => t.toLowerCase().includes('v=spf1') || t.toLowerCase().includes('ip4:')).slice(0, 3),
        geo,
        httpProbe,
        activeProbeAuthorized: isExplicitlyAuthorized,
        cloudflareIndicator,
        notes: !isExplicitlyAuthorized
          ? 'Passive DNS & ASN indicator lookup only (active HTTP probing disabled for non-allowlisted domains). DNS/ASN/SPF fields are indicators only and do not verify origin-server exposure.'
          : cloudflareIndicator
            ? 'Authorized domain probe: edge/Cloudflare indicator observed on DNS or HTTP headers.'
            : 'Authorized domain probe completed via public DNS and HTTPS HEAD inspection.'
      });
    } catch {
      res.status(500).json({ error: 'Target lookup failed.' });
    }
  });

  // Contact Inquiry Endpoint with Rate Limiting & Honeypot Anti-Spam Protection
  app.post('/api/contact', contactLimiter, (req: Request, res: Response) => {
    const honeypot = typeof req.body?.website === 'string' ? req.body.website.trim() : '';
    if (honeypot.length > 0) {
      res.status(400).json({ error: 'Submission rejected by spam protection.' });
      return;
    }

    const name = typeof req.body?.name === 'string' ? sanitizeHeaderText(req.body.name, 120) : '';
    const email = typeof req.body?.email === 'string' ? sanitizeHeaderText(req.body.email, 160) : '';
    const subject = typeof req.body?.subject === 'string' ? sanitizeHeaderText(req.body.subject, 120) : 'General Inquiry';
    const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';

    if (name.length < 2 || name.length > 120) {
      res.status(400).json({ error: 'Please provide a valid name (2–120 characters).' });
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    if (!emailRegex.test(email) || email.length > 160) {
      res.status(400).json({ error: 'Please provide a valid email address.' });
      return;
    }

    if (message.length < 10 || message.length > 3000) {
      res.status(400).json({ error: 'Please provide message details (10–3000 characters).' });
      return;
    }

    const referenceId = `SEC-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    const timestamp = new Date().toISOString();

    contactInbox.unshift({
      referenceId,
      name,
      email,
      subject: subject || 'General Inquiry',
      message,
      timestamp
    });
    if (contactInbox.length > 50) contactInbox.length = 50;

    res.json({
      ok: true,
      referenceId,
      timestamp
    });
  });

  // Real-Time GitHub Vulnerability Reports Index Endpoint (dineshannem/cybersecurity)
  app.get('/api/github-reports', githubReportsLimiter, async (req: Request, res: Response) => {
    const forceRefresh = req.query.refresh === '1';
    if (!forceRefresh && githubReportsCache && githubReportsCache.expiresAt > Date.now()) {
      res.setHeader('Cache-Control', 'public, max-age=300');
      res.json(githubReportsCache.payload);
      return;
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 4500);

    try {
      const apiUrl = `https://api.github.com/repos/${GITHUB_REPORTS_REPO.owner}/${GITHUB_REPORTS_REPO.repo}/git/trees/${GITHUB_REPORTS_REPO.branch}?recursive=1`;
      const ghRes = await fetch(apiUrl, {
        signal: controller.signal,
        headers: {
          Accept: 'application/vnd.github+json',
          'User-Agent': 'dineshannem-cybersecurity-portfolio'
        }
      });

      if (ghRes.ok) {
        const treeJson = (await ghRes.json()) as {
          tree?: Array<{ path?: string; type?: string }>;
        };
        const blobPaths = Array.isArray(treeJson.tree)
          ? treeJson.tree
              .filter(item => item.type === 'blob' && typeof item.path === 'string')
              .map(item => item.path as string)
          : [];

        if (blobPaths.length > 0) {
          const payload = buildGithubReportsPayload(blobPaths, 'github-live');
          githubReportsCache = {
            payload,
            expiresAt: Date.now() + 10 * 60 * 1000
          };
          res.setHeader('Cache-Control', 'no-store');
          res.json(payload);
          return;
        }
      }
    } catch {
      // Gracefully fall back to verified repo snapshot below
    } finally {
      clearTimeout(timeout);
    }

    const fallbackPayload = buildGithubReportsPayload(VERIFIED_REPO_REPORT_PATHS, 'verified-snapshot');
    githubReportsCache = {
      payload: fallbackPayload,
      expiresAt: Date.now() + 2 * 60 * 1000
    };
    res.setHeader('Cache-Control', 'no-store');
    res.json(fallbackPayload);
  });

  // Real Downloadable PDF Resume Endpoint (using pdfkit)
  app.get('/resume.pdf', async (req: Request, res: Response) => {
    try {
      const pdfBuffer = await generateResumePdfBuffer();
      const disposition = req.query.inline === '1' ? 'inline' : 'attachment';
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader(
        'Content-Disposition',
        `${disposition}; filename="Annem_Dinesh_Kumar_Reddy_Cybersecurity_Resume.pdf"`
      );
      res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('Content-Length', String(pdfBuffer.length));
      res.send(pdfBuffer);
    } catch {
      res.status(500).json({ error: 'Unable to generate PDF resume.' });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('/{*splat}', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Cybersecurity portfolio server running on http://0.0.0.0:${PORT}`);
  });
}

createServer();
