import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import crypto from 'node:crypto';
import PDFDocument from 'pdfkit';

interface ContactSubmission {
  referenceId: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  timestamp: string;
}

const contactInbox: ContactSubmission[] = [];
const rateLimitStore = new Map<string, number[]>();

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
  const nfClientIp = typeof req.headers['x-nf-client-connection-ip'] === 'string' ? req.headers['x-nf-client-connection-ip'] : '';
  const cfConnectingIp = typeof req.headers['cf-connecting-ip'] === 'string' ? req.headers['cf-connecting-ip'] : '';
  const forwardedHeader = typeof req.headers['x-forwarded-for'] === 'string' ? req.headers['x-forwarded-for'] : '';
  const realIpHeader = typeof req.headers['x-real-ip'] === 'string' ? req.headers['x-real-ip'] : '';
  const rawCandidate = nfClientIp || cfConnectingIp || forwardedHeader || realIpHeader || req.ip || req.socket?.remoteAddress;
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
      .text('Email: annemdinesh4@gmail.com   |   Employee @ Rednek (https://rednek.in/)   |   GitHub: github.com/dinesh-annem');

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
        'Cybersecurity Engineer working as an employee at Rednek (https://rednek.in/) since March 2, 2026, with an academic foundation in B.Tech Electronics and Communication Engineering (ECE, 2021–2025). Specializes in Vulnerability Assessment & Penetration Testing (VAPT), REST API security testing with Postman, E-Commerce web application security, edge proxy/origin verification, and Linux-based security analysis backed by hands-on labs across multiple security portals. Recognized at Rednek with Employee of the Month and Employee of the Quarter honors alongside a 5 to 8 progression within 10 months.',
        { lineGap: 2.5 }
      );
    doc.moveDown(0.7);

    sectionHeading('Employment & Core Specializations');
    bullet('Rednek — Employee, Cybersecurity & VAPT Engineer (Since March 2, 2026 | https://rednek.in/)', 'Conducting web & e-commerce security assessments, REST API testing, edge boundary audits, and remediation verification.');
    bullet('E-Commerce & Web VAPT', 'Checkout workflow integrity, coupon & business-logic validation, horizontal/vertical IDOR/BOLA testing, and session hardening.');
    bullet('API Penetration Testing', 'Postman collection testing, dual-token authorization checks, JWT validation, mass assignment, and rate-limit testing.');
    bullet('Bypass & Origin Research', 'HTTP header analysis, URL normalization testing, DNS/SPF/TLS intelligence, and verifying origin firewall enforcement.');
    bullet('Network & Defensive Stack', 'Burp Suite, Postman, OWASP ZAP, Nmap, Wireshark, Nuclei, Gobuster, Kali Linux CLI, Bash, OWASP/CWE/CVE/CVSS.');
    doc.moveDown(0.45);

    sectionHeading('Hands-On Lab Training (No Formal Certifications Claimed)');
    bullet('Multi-Portal Practical Security Labs', 'Completed hands-on lab drills across multiple security training portals covering Web Logic, API Security, WAF/Proxy Bypasses, Linux CLI, and SOC Log Triage.');
    doc.moveDown(0.45);

    sectionHeading('Education');
    bullet('Bachelor of Technology (B.Tech), Electronics and Communication Engineering (ECE) (2021 - 2025)', 'Foundations in Electronics, Communication Systems, Computer Networks, and Operating Systems.');

    doc.end();
  });
}

export function createApiApp() {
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

  const contactLimiter = createRateLimiter('contact', 8, 15 * 60 * 1000);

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

  return app;
}
