import type {
  GitHubReportsPayload,
  GitHubTopicItem,
  ReportSeverity
} from '../data/githubReports';

export const VERIFIED_REPO_REPORT_PATHS: string[] = [
  'CSRF VULNERABILITY..pdf',
  'DOM XSS.pdf',
  'Email_bypass.pdf',
  'HOST HEADER EMAIL INJECTION _INSIPREUPLIFT.COM_.pdf',
  'Html injection for the domain campusshoes..pdf',
  'IDOR _movember.com_.pdf',
  'No Rate limiting _twsearbuds.com_.pdf',
  'POC FOR REFLECTING.pdf',
  'Parameter Tampering.pdf',
  'Recon for any domain notes.pdf',
  'SQL INJECTION AUTH.pdf',
  'Stored Cross-Site Scripting (XSS).pdf',
  'The scanner that stolen the keys.pdf',
  'XMLRPC.pdf',
  'about the cookies..pdf',
  'ampm/CORS Misconfiguration (Access-Control-Allow-Origin_ _).pdf',
  'ampm/Information Disclosure via Exposed .env File & GraphQL Introspection.pdf',
  'ampm/SQL Injection time based.pdf',
  'ayurblends/JWT & OAUTH EXPOSURE.pdf',
  'ayurblends/missing header.pdf',
  'ayurblends/parameter tampering.pdf',
  'beingpainfree/OTP Bypass _beginpainfree.com_.pdf',
  'beingpainfree/parameter tampering _beingpainfree.com_.pdf',
  'beingpainfree/recon for the domain _beingpainfree.com_.pdf',
  'carrierping/multiple BUGS_ new.pdf',
  'carrierping/multiple bugs.pdf',
  "carrierping/multiple tenant id__'s.pdf",
  'carrierping/pii exposure.pdf',
  'carrierping/session token.pdf',
  'cherryvend/multiple findings.pdf',
  'clickjacking (1).pdf',
  'crafttatva.com/DMARC ON the domain _crafttatva.com_.pdf',
  'crafttatva.com/Data Exposure products and artists.pdf',
  'crafttatva.com/OTP BYPASS  _carfttatva.com_.pdf',
  'crafttatva.com/Unauthenticated Data Exposure via Public API.pdf',
  'crafttatva.com/parametertampering for the domain_crafttatva.com_.pdf',
  'csp missing tg health care.pdf',
  'gioia.in/JWT TOKEN.pdf',
  'gioia.in/create cart.pdf',
  'gioia.in/csrf bug.pdf',
  'gioia.in/rate limiting.pdf',
  'hardcoded key and method tg health care.pdf',
  'hydstay/multiple bugs on hydstay.in.pdf',
  'ijor/ijor bugs.pdf',
  'ikkatdoor.com/BOLA leading to an unauthenticated checkout_payment authorization bypass.pdf',
  'ikkatdoor.com/Business Logic Vulnerability Enabling Arbitrary Discount Application and Payment Reduction via Client-Controlled Discount Parameters.pdf',
  'ikkatdoor.com/Insufficient Email Authentication Controls Enabling Domain Impersonation.pdf',
  'ikkatdoor.com/Insufficient Storefront Hardening_ Unverified Third-Party Scripts and Unthrottled Unauthenticated Account Endpoints.pdf',
  'ikkatdoor.com/Predictable Session ID Generation and Manipulation Leading to Valid Session Hijacking and WAF Security Bypass.pdf',
  'ikkatdoor.com/Sensitive Information Disclosure_ Exposed .env File and Live Razorpay OAuth Credentials.pdf',
  'ikkatdoor.com/Unauthenticated Cart Creation and Valid Checkout URL Generation via Public Storefront Access Token.pdf',
  'ikkatdoor.com/Universal Commerce Protocol (UCP) MCP Endpoint Exposes Commerce Tool Schema Without Authentication.pdf',
  'insipreuplift.com domain.pdf',
  'isharya.com/Improper Discount and Payment Amount Manipulation Leading to Unauthorized Price Reduction.pdf',
  'isharya.com/LimeChat Token Exposure Leading to Unauthenticated Cart Creation & Publicly Accessible Cart URLs.pdf',
  'isharya.com/Outdated Third-Party JavaScript Libraries UA-Parser-JS version 0.7.30,Swiper older version.pdf',
  'isharya.com/Sensitive Data Exposure (SDE) - User Information Disclosure.pdf',
  'isharya.com/Subdomain Takeover (Mailgun).pdf',
  'karmoicrafts.com/Multiple Vulnerabilities.pdf',
  'katansi.com/BOLA leading to an unauthenticated checkout_payment authorization bypass.pdf',
  'katansi.com/CORS MISCONFIGURATION.pdf',
  'katansi.com/Cross-Domain Session Authentication Leading to Unauthorized Account Access.pdf',
  'katansi.com/Predictable Cart Token Generation and checkout payment as well.pdf',
  'katansi.com/exposed jwt token.pdf',
  'kinkolabs.co/CORS.pdf',
  'kinkolabs.co/Nonces+API.pdf',
  'kinkolabs.co/Razorpay key.pdf',
  'kinkolabs.co/swiper old version.pdf',
  'ltfoods/Account Fingerprinting via Exposed Analytics Cookies.pdf',
  'ltfoods/Clickjacking _ UI Redress Attack.pdf',
  'ltfoods/Directory Traversal _ Path Traversal.pdf',
  'ltfoods/Information Disclosure - Publicly Accessible Backup Files.pdf',
  'ltfoods/Unauthorized Access to Database Management Interfaces & Insecure Direct Object Reference (IDOR).pdf',
  'markety.ai/admin panel with email.pdf',
  'markety.ai/clickjacking reflected xss.pdf',
  'markety.ai/emails exposed.pdf',
  'markety.ai/jwt token.pdf',
  'markety.ai/missing security headers xss, clickjacking.pdf',
  'markety.ai/missing security headers.pdf',
  'markety.ai/multiple  subdomains exposed include vtu_api.pdf',
  'markety.ai/subdomain takeover vul.pdf',
  'markety.ai/vercel id information disclosure.pdf',
  'mianzi.in/CSRF.pdf',
  'mianzi.in/api credinals axios.pdf',
  'miduty.in/APP PII SCOPE.pdf',
  'miduty.in/cors misconfiguration.pdf',
  "miduty.in/customer__'s data _miduty.in_.pdf",
  'miduty.in/miduty.in token and hidden discount exposed.pdf',
  'muhurth/CORS Misconfiguration (Overly Permissive CORS Policy).pdf',
  'muhurth/Chained Attack_ Information Disclosure leading to Session Hijacking, store id & CSRF Token Account Takeover.pdf',
  'muhurth/Exposed JWT Token.pdf',
  'muhurth/OTP Bypass.pdf',
  'muhurth/Parameter Tampering.pdf',
  'mycarrierai.in/missing headers.pdf',
  'mycarrierai.in/tenent id exposed.pdf',
  'mycarrierai.in/token exposure.pdf',
  'mytabi.in/Discount Code Manipulation Leading to Unauthorized Discount Application.pdf',
  'mytabi.in/Exposure of Live Razorpay Secret_API Credential.pdf',
  'mytabi.in/Missing_Improper CSRF Token.pdf',
  'mytabi.in/Outdated Swiper Component + CORS Misconfiguration.pdf',
  'mytabi.in/Stored Cross-Site Scripting.pdf',
  'mytabi.in/Unbounded Cart Quantity Enables Integer Overflow in Cart Total Coupon Calculations.pdf',
  'otp_bypass_thedermaco.com.pdf',
  'ourdve.com/Client-Controlled Session Expiration Timestamp Manipulation.pdf',
  'ourdve.com/Discount Code Manipulation Logic Flaw.pdf',
  'ourdve.com/Exposure of Razorpay Secret and JWT Token in Client-Side Code.pdf',
  'ourdve.com/Sensitive Email Infrastructure Disclosure via Public Autoconfig Subdomain Exposing Vulnerable Exim SMTP Version.pdf',
  'ourdve.com/Server-Side Request Forgery (SSRF) in UCP_MCP Agent Profile Discovery Mechanism.pdf',
  'ourdve.com/Stored XSS and the missing cookie flags.pdf',
  'ourdve.com/Unauthenticated Information Disclosure via UCP_MCP Commerce API Surface and Rivo Loyalty Configuration Leakage.pdf',
  'ourdve.com/Unauthenticated Sensitive Information Disclosure via REST API Exposing API Credentials and Domain Allow list_Block list Configuration.pdf',
  'ourdve.com/Unauthorized Shopping Cart Creation and Complete Cart Manipulation Through Improper Access Token Authorization.pdf',
  'papadontpreach/cloudflare nel( network error logging).pdf',
  'papadontpreach/cors misconfiguration.pdf',
  'papadontpreach/exposure of shopify admin and the api keys.pdf',
  'papadontpreach/google api key exposed.pdf',
  'papadontpreach/parameter tampering.pdf',
  'papadontpreach/pii data leeakage.pdf',
  'perona.com/csrf.pdf',
  'perona.com/hcaptcha.pdf',
  'perona.com/info disclosure.pdf',
  'perona.com/subdomain takeover- dev.perona.com.pdf',
  'pushbutton/Insecure Cookie Attributes & Client-Side Credentials Exposure.pdf',
  'pushbutton/User Tracking via Multiple Third-Party Cookies (Privacy Violation).pdf',
  'quixy.com/POC DOMAIN _QUIXY.COM_ first half.pdf',
  'quixy.com/POC DOMAIN _QUIXY.COM_.pdf',
  'quixy.com/POC DOMAIN _QUIXY.COM_second half.pdf',
  'recon on the _theordinary.com_ domain (1).docx',
  'recon.2.pdf',
  'sanhi/OTP bypass domain _sanhi.in_.pdf',
  'sanhi/cookies stealing domain _sanhi.in_.pdf',
  'sanhi/parameter tampering domain_sanhi.in_.pdf',
  'sanhi/recon for the domain _sanhi.in_.pdf',
  'security misconfiguration.pdf',
  'shopdrawn/Authentication Bypass via Response Manipulation.pdf',
  'shopdrawn/CRLF INJECTION.pdf',
  'shopdrawn/CSRF - Missing Protection.pdf',
  'shopdrawn/Cart Token Predictability and validate.pdf',
  'shopdrawn/Checkout URL Generation.pdf',
  'shopdrawn/HOST HEADER INJECTION.pdf',
  'shopdrawn/IDOR - INSECURE DIRECT OBJECT REFERENCE.pdf',
  'shopdrawn/LIVE RAZORPAY API KEY EXPOSURE.pdf',
  'shopdrawn/MCP Endpoint Exposure.pdf',
  'shopdrawn/MISSING SECURE & HTTPONLY FLAGS.pdf',
  'shopdrawn/Parameter tampering.pdf',
  'shopdrawn/SESSION TOKEN PREDICTABILITY.pdf',
  'shopdrawn/STORED XSS.pdf',
  'shopdrawn/Shopify Access Token Exposure Leading to Unauthenticated Cart Manipulation and Checkout URL Generation.pdf',
  'shopdrawn/cookies stealing.pdf',
  'sva/000 → 200 WAF BYPASS (Server Response Manipulation).pdf',
  'sva/EXPOSURE OF 298+ API KEYS.pdf',
  'sva/SQL INJECTION (Time & Union Based).pdf',
  'sva/Swiper Prototype Pollution.pdf',
  'thebetterhome/OTP BYPASS _thebetterhome.com_.pdf',
  'thebetterhome/SDE thebetterhome.com.pdf',
  'thebetterhome/recon for the domain _thebetterhome.com_.pdf',
  'thebetterhome/url redirection _thebetterhome.com_.pdf',
  'turnblack.in/LIVE CHAT API KEY & LICENSE EXPOSURE.pdf',
  'turnblack.in/Unauthenticated Admin AJAX Access.pdf',
  'turnblack.in/VISITOR TRACKING DATA EXPOSURE.pdf',
  'turnblack.in/chat transcripts data.pdf',
  'uddstudio.com/DOM XSS & WEB MESSAGE.pdf',
  'uddstudio.com/cart creation unauth.pdf',
  'uddstudio.com/cors misconfiguration.pdf',
  'uddstudio.com/hidden discount.pdf',
  'uddstudio.com/jwt token.pdf',
  'uddstudio.com/mcp endpoints.pdf',
  'wingreensworld/Recon for the domain_wingreensworld.com_.pdf',
  'wingreensworld/parameter tampring for the domain _wingreensworld.com_ (1).pdf',
  'wingreensworld/sql injection for the domain_wingreensworld.com_.pdf'
];

const NON_REPORT_FILES = new Set([
  'task 1.pdf',
  'task 2.docx',
  'sodapdf-converted-vulnerabilities_list-converted_240924_195912.pdf',
  'quixy.com/poc domain _quixy.com_ first half.pdf',
  'quixy.com/poc domain _quixy.com_second half.pdf'
]);

const KNOWN_DISCLOSED_NAMES = [
  'insipreuplift',
  'campusshoes',
  'movember',
  'twsearbuds',
  'beginpainfree',
  'beingpainfree',
  'crafttatva',
  'carfttatva',
  'tg health care',
  'hydstay',
  'ijor',
  'ikkatdoor',
  'isharya',
  'karmoicrafts',
  'katansi',
  'kinkolabs',
  'ltfoods',
  'markety',
  'mianzi',
  'miduty',
  'muhurth',
  'mycarrierai',
  'mytabi',
  'thedermaco',
  'ourdve',
  'papadontpreach',
  'perona',
  'pushbutton',
  'quixy',
  'theordinary',
  'sanhi',
  'shopdrawn',
  'sva',
  'thebetterhome',
  'turnblack',
  'uddstudio',
  'wingreensworld',
  'ampm',
  'ayurblends',
  'carrierping',
  'cherryvend',
  'gioia',
  'vtu_api',
  'vtu-api',
  'vtu api'
];

export function isReportPath(repoPath: string): boolean {
  const lower = repoPath.toLowerCase();
  if (!/\.(pdf|docx)$/i.test(lower)) return false;
  if (lower.includes(' - copy')) return false;
  if (NON_REPORT_FILES.has(lower)) return false;
  return true;
}

export function cleanReportTitle(rawFileName: string, repoPath = ''): string {
  let name = rawFileName
    .replace(/\.(pdf|docx)$/i, '')
    .replace(/\.+$/, '')
    .replace(/\s+\(1\)$/, '')
    .trim();

  // Normalize Windows-sanitized colons/slashes before stripping target identifiers
  name = name
    .replace(/Access-Control-Allow-Origin_\s*_/gi, 'Access-Control-Allow-Origin: *')
    .replace(/UCP_MCP/gi, 'UCP/MCP')
    .replace(/checkout_payment/gi, 'checkout/payment')
    .replace(/Secret_API/gi, 'Secret/API')
    .replace(/Missing_Improper/gi, 'Missing / Improper')
    .replace(/Allow list_Block list/gi, 'Allowlist / Blocklist')
    .replace(/Clickjacking _ UI Redress Attack/gi, 'Clickjacking / UI Redress Attack')
    .replace(/Directory Traversal _ Path Traversal/gi, 'Directory Traversal / Path Traversal')
    .replace(/Chained Attack_/gi, 'Chained Attack:')
    .replace(/Sensitive Information Disclosure_/gi, 'Sensitive Information Disclosure:')
    .replace(/Insufficient Storefront Hardening_/gi, 'Insufficient Storefront Hardening:')
    .replace(/multiple BUGS_/gi, 'Multiple Bugs:')
    .replace(/__+/g, "'")
    .replace(/'+/g, "'");

  // Strip domain names, subdomain names, and company/target phrases so only the security topic remains
  const folderToken = repoPath.includes('/')
    ? repoPath.split('/')[0].replace(/\.(com|in|co|ai|org|net)$/i, '').trim()
    : '';
  const allTargetsToStrip = folderToken
    ? Array.from(new Set([...KNOWN_DISCLOSED_NAMES, folderToken]))
    : KNOWN_DISCLOSED_NAMES;

  name = name
    .replace(/_/g, ' ')
    .replace(/\b(?:[a-z0-9-]+\.)+(?:com|in|co|ai|org|net)\b/gi, ' ')
    .replace(/\b(?:for|on)\s+(?:the\s+)?domain\b/gi, ' ');

  for (const token of allTargetsToStrip) {
    const escaped = token.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    name = name.replace(new RegExp(`\\b${escaped}\\b`, 'gi'), ' ');
  }

  name = name
    .replace(/\binclude\b\s*$/gi, ' ')
    .replace(/\(\s*\)/g, ' ')
    .replace(/\s+-\s*$/g, '')
    .replace(/\s+on\s*$/gi, '')
    .replace(/\s+domain\s*$/gi, '')
    .replace(/\s+/g, ' ')
    .trim();

  // Fix common minor filename typos and normalize pure topic names
  name = name
    .replace(/\bparametertampering\b/gi, 'Parameter Tampering')
    .replace(/\bparameter tampring\b/gi, 'Parameter Tampering')
    .replace(/\bcredinals\b/gi, 'Credentials')
    .replace(/\btenent\b/gi, 'Tenant')
    .replace(/\bleeakage\b/gi, 'Leakage')
    .replace(/\btakeover vul\b/gi, 'Takeover')
    .replace(/\bSensitive Data Exposure\s*\(SDE\)/gi, 'Sensitive Data Exposure')
    .replace(/^SDE$/i, 'Sensitive Data Exposure')
    .replace(/^subdomain takeover$/i, 'Subdomain Takeover')
    .replace(/^subdomain takeover-?$/i, 'Subdomain Takeover')
    .replace(/^POC FOR REFLECTING$/i, 'Reflected Cross-Site Scripting (XSS) PoC')
    .replace(/^POC(?:\s+DOMAIN)?$/i, 'Multi-Vector Web Security Assessment')
    .replace(/^about the cookies$/i, 'Cookie Security & Attribute Analysis')
    .replace(/^recon for any domain notes$/i, 'Attack Surface Reconnaissance Notes')
    .replace(/^recon(?:\s+on\s+the|\s+for\s+the|\.\d+)?(?:\s+domain)?$/i, 'Attack Surface & Subdomain Reconnaissance')
    .replace(/^domain$/i, 'Attack Surface & Domain Hardening Review')
    .replace(/^bugs$/i, 'Multiple Web Application Security Findings')
    .replace(/^multiple bugs(?:\s*:\s*new|\s+new)?$/i, 'Multiple Web Application Security Findings')
    .replace(/^multiple findings$/i, 'Multiple Web Application Security Findings')
    .replace(/^token and hidden discount exposed$/i, 'Access Token Exposure & Hidden Discount Manipulation')
    .replace(/^missing header$/i, 'Missing HTTP Security Headers')
    .replace(/^missing headers$/i, 'Missing HTTP Security Headers')
    .replace(/^missing security headers$/i, 'Missing HTTP Security Headers')
    .replace(/^csp missing$/i, 'Missing Content-Security-Policy (CSP) Header')
    .replace(/^hardcoded key and method$/i, 'Hardcoded API Key & Insecure HTTP Method Exposure')
    .replace(/^The scanner that stolen the keys$/i, 'Automated Secret Scanning & API Key Exposure')
    .replace(/^create cart$/i, 'Unauthenticated Cart Creation via Storefront Token')
    .replace(/^cart creation unauth$/i, 'Unauthenticated Cart Creation via Storefront Token')
    .replace(/^cookies stealing$/i, 'Session Cookie Hijacking & Insecure Storage')
    .replace(/^csrf bug$/i, 'Cross-Site Request Forgery (CSRF)')
    .replace(/^CSRF VULNERABILITY$/i, 'Cross-Site Request Forgery (CSRF)')
    .replace(/^csrf$/i, 'Cross-Site Request Forgery (CSRF)')
    .replace(/^CORS$/i, 'CORS Misconfiguration')
    .replace(/^cors misconfiguration$/i, 'CORS Misconfiguration')
    .replace(/^rate limiting$/i, 'Missing Rate Limiting')
    .replace(/^No Rate limiting$/i, 'Missing Rate Limiting')
    .replace(/^url redirection$/i, 'Open URL Redirection')
    .replace(/^info disclosure$/i, 'Sensitive Information Disclosure')
    .replace(/^vercel id information disclosure$/i, 'Hosting Infrastructure Identifier Disclosure')
    .replace(/^multiple subdomains exposed$/i, 'Multiple Exposed Subdomains & Internal API Surfaces')
    .replace(/^Data Exposure products and artists$/i, 'Unauthenticated Catalog & User Data Exposure')
    .replace(/^api credentials axios$/i, 'Client-Side API Credentials Exposure')
    .replace(/^nonces\+api$/i, 'Exposed Nonces & Storefront API Endpoints')
    .replace(/^swiper old version$/i, 'Outdated Third-Party JavaScript Dependency (Swiper)')
    .replace(/^hcaptcha$/i, 'CAPTCHA & Anti-Bot Validation Review')
    .replace(/^hidden discount$/i, 'Hidden Discount Code Manipulation')
    .replace(/^mcp endpoints$/i, 'Model Context Protocol (MCP) Endpoint Exposure')
    .replace(/^mcp endpoint exposure$/i, 'Model Context Protocol (MCP) Endpoint Exposure')
    .replace(/^jwt token$/i, 'Exposed JWT Token')
    .replace(/^exposed jwt token$/i, 'Exposed JWT Token')
    .replace(/^session token$/i, 'Session Token Exposure & Handling Flaw')
    .replace(/^token exposure$/i, 'API & Access Token Exposure')
    .replace(/^emails exposed$/i, 'Email Address Disclosure')
    .replace(/^admin panel with email$/i, 'Exposed Administrative Interface & Email Disclosure')
    .replace(/^DMARC ON the$/i, 'DMARC & Email Spoofing Policy Misconfiguration')
    .replace(/^DMARC$/i, 'DMARC & Email Spoofing Policy Misconfiguration')
    .replace(/^APP PII SCOPE$/i, 'Application PII Data Exposure')
    .replace(/^customer's data$/i, 'Unauthenticated Customer PII Disclosure')
    .replace(/^chat transcripts data$/i, 'Customer Support Chat Transcripts Disclosure')
    .replace(/^Email bypass$/i, 'Email Verification Bypass')
    .replace(/^OTP bypass$/i, 'OTP Verification Bypass')
    .replace(/^clickjacking$/i, 'Clickjacking / UI Redress Attack')
    .replace(/^clickjacking reflected xss$/i, 'Clickjacking & Reflected Cross-Site Scripting (XSS)')
    .replace(/^idor$/i, 'Insecure Direct Object Reference (IDOR)')
    .replace(/^idor - insecure direct object reference$/i, 'Insecure Direct Object Reference (IDOR)')
    .replace(/^stored xss$/i, 'Stored Cross-Site Scripting (XSS)')
    .replace(/^stored cross-site scripting$/i, 'Stored Cross-Site Scripting (XSS)')
    .replace(/^sql injection auth$/i, 'SQL Injection Authentication Bypass')
    .replace(/^SQL Injection time based$/i, 'Time-Based Blind SQL Injection')
    .replace(/^razorpay key$/i, 'Exposure of Live Razorpay Secret/API Credential')
    .replace(/^live razorpay api key exposure$/i, 'Exposure of Live Razorpay Secret/API Credential')
    .replace(/^pii data Leakage$/i, 'PII Data Leakage')
    .replace(/^Html injection$/i, 'HTML Injection')
    .replace(/^Cart Token Predictability and validate$/i, 'Cart Token Predictability & Validation Flaw');

  if (!name) {
    name = 'Attack Surface & Subdomain Reconnaissance';
  }

  // Improve readability for lowercase titles while preserving security acronyms
  if (name === name.toLowerCase()) {
    name = name.replace(/\b\w/g, c => c.toUpperCase());
  }

  return name
    .replace(/\bXss\b/g, 'XSS')
    .replace(/\bCsrf\b/g, 'CSRF')
    .replace(/\bCors\b/g, 'CORS')
    .replace(/\bJwt\b/g, 'JWT')
    .replace(/\bOauth\b/g, 'OAuth')
    .replace(/\bApi\b/g, 'API')
    .replace(/\bSql\b/g, 'SQL')
    .replace(/\bIdor\b/g, 'IDOR')
    .replace(/\bBola\b/g, 'BOLA')
    .replace(/\bOtp\b/g, 'OTP')
    .replace(/\bMcp\b/g, 'MCP')
    .replace(/\bPii\b/g, 'PII')
    .replace(/\bCsp\b/g, 'CSP')
    .replace(/\bWaf\b/g, 'WAF')
    .replace(/\bDmarc\b/g, 'DMARC')
    .replace(/\bSsl\b/g, 'SSL')
    .replace(/\bAjax\b/g, 'AJAX')
    .replace(/\bSde\b/g, 'SDE')
    .replace(/\bDns\b/g, 'DNS')
    .replace(/\bNel\b/g, 'NEL')
    .replace(/\bXmlrpc\b/g, 'XML-RPC')
    .replace(/\bCrlf\b/g, 'CRLF')
    .replace(/\bSqli\b/g, 'SQLi');
}

function classifyReportMetadata(title: string): {
  severity: ReportSeverity;
  category: string;
  cwe: string;
  owasp: string;
} {
  const s = title.toLowerCase();

  if (s.includes('sql injection') || s.includes('sqli')) {
    return {
      severity: 'CRITICAL',
      category: 'SQL Injection',
      cwe: 'CWE-89',
      owasp: 'OWASP A03:2021'
    };
  }
  if (s.includes('account takeover') || s.includes('chained attack')) {
    return {
      severity: 'CRITICAL',
      category: 'Account Takeover Chain',
      cwe: 'CWE-287 · CWE-384',
      owasp: 'OWASP A01:2021 · A07:2021'
    };
  }
  if (s.includes('waf bypass') || s.includes('000 → 200')) {
    return {
      severity: 'CRITICAL',
      category: 'WAF & Response Bypass',
      cwe: 'CWE-284 · CWE-436',
      owasp: 'OWASP A01:2021'
    };
  }
  if (
    s.includes('api key') ||
    s.includes('api keys') ||
    s.includes('shopify admin') ||
    s.includes('shopify access token') ||
    s.includes('razorpay') ||
    s.includes('.env file') ||
    s.includes('hardcoded api key') ||
    s.includes('secret scanning')
  ) {
    return {
      severity: 'CRITICAL',
      category: 'Secret & Token Exposure',
      cwe: 'CWE-798 · CWE-200',
      owasp: 'OWASP A02:2021 · API2:2023'
    };
  }
  if (s.includes('bola') || s.includes('checkout/payment authorization bypass')) {
    return {
      severity: 'CRITICAL',
      category: 'BOLA / Payment Bypass',
      cwe: 'CWE-639 · CWE-840',
      owasp: 'OWASP API1:2023'
    };
  }
  if (s.includes('ssrf') || s.includes('server-side request forgery')) {
    return {
      severity: 'HIGH',
      category: 'Server-Side Request Forgery',
      cwe: 'CWE-918',
      owasp: 'OWASP A10:2021'
    };
  }
  if (s.includes('integer overflow') || s.includes('unbounded cart')) {
    return {
      severity: 'HIGH',
      category: 'Business Logic & Arithmetic',
      cwe: 'CWE-190 · CWE-840',
      owasp: 'OWASP API6:2023'
    };
  }
  if (s.includes('subdomain takeover')) {
    return {
      severity: 'HIGH',
      category: 'Subdomain Takeover',
      cwe: 'CWE-350 · CWE-284',
      owasp: 'OWASP A05:2021'
    };
  }
  if (s.includes('otp') || s.includes('authentication bypass')) {
    return {
      severity: 'HIGH',
      category: 'Authentication Bypass',
      cwe: 'CWE-287 · CWE-305',
      owasp: 'OWASP A07:2021'
    };
  }
  if (s.includes('database management') || s.includes('directory traversal') || s.includes('path traversal')) {
    return {
      severity: 'HIGH',
      category: 'Access Control & Traversal',
      cwe: 'CWE-22 · CWE-284',
      owasp: 'OWASP A01:2021'
    };
  }
  if (s.includes('stored xss') || s.includes('stored cross-site')) {
    return {
      severity: 'HIGH',
      category: 'Stored Cross-Site Scripting',
      cwe: 'CWE-79',
      owasp: 'OWASP A03:2021'
    };
  }
  if (
    s.includes('discount') ||
    s.includes('payment reduction') ||
    s.includes('payment amount') ||
    s.includes('parameter tampering') ||
    s.includes('cart manipulation') ||
    s.includes('cart creation') ||
    s.includes('checkout url') ||
    s.includes('cart token')
  ) {
    return {
      severity: 'HIGH',
      category: 'E-Commerce Logic Tampering',
      cwe: 'CWE-840 · CWE-472',
      owasp: 'OWASP A04:2021 · API6:2023'
    };
  }
  if (
    s.includes('idor') ||
    s.includes('pii') ||
    s.includes('customer') ||
    s.includes('chat transcripts') ||
    s.includes('admin ajax') ||
    s.includes('admin') ||
    s.includes('session hijacking') ||
    s.includes('session token') ||
    s.includes('session expiration') ||
    s.includes('cross-domain session') ||
    s.includes('jwt') ||
    s.includes('oauth') ||
    s.includes('token exposure') ||
    s.includes('api credentials') ||
    s.includes('backup files') ||
    s.includes('sensitive data exposure') ||
    s.includes('unauthenticated sensitive') ||
    s.includes('unauthenticated data exposure') ||
    s.includes('unauthenticated catalog') ||
    s.includes('limechat') ||
    s.includes('live chat')
  ) {
    return {
      severity: 'HIGH',
      category: 'Auth, IDOR & Data Exposure',
      cwe: 'CWE-200 · CWE-639',
      owasp: 'OWASP A01:2021 · API3:2023'
    };
  }
  if (s.includes('dom xss') || s.includes('reflected') || s.includes('html injection') || s.includes('prototype pollution')) {
    return {
      severity: 'MEDIUM',
      category: 'Client-Side Injection & DOM',
      cwe: 'CWE-79 · CWE-1321',
      owasp: 'OWASP A03:2021'
    };
  }
  if (s.includes('cors')) {
    return {
      severity: 'MEDIUM',
      category: 'CORS Misconfiguration',
      cwe: 'CWE-942',
      owasp: 'OWASP A05:2021'
    };
  }
  if (s.includes('csrf') || s.includes('cross-site request forgery')) {
    return {
      severity: 'MEDIUM',
      category: 'Cross-Site Request Forgery',
      cwe: 'CWE-352',
      owasp: 'OWASP A01:2021'
    };
  }
  if (s.includes('crlf') || s.includes('host header') || s.includes('url redirection') || s.includes('email verification')) {
    return {
      severity: 'MEDIUM',
      category: 'HTTP Header & Redirect Flaws',
      cwe: 'CWE-93 · CWE-601',
      owasp: 'OWASP A03:2021'
    };
  }
  if (s.includes('rate limit') || s.includes('unthrottled') || s.includes('captcha') || s.includes('xml-rpc') || s.includes('xmlrpc')) {
    return {
      severity: 'MEDIUM',
      category: 'Rate Limiting & Anti-Bot',
      cwe: 'CWE-307 · CWE-770',
      owasp: 'OWASP API4:2023'
    };
  }
  if (s.includes('mcp') || s.includes('ucp') || s.includes('tenant') || s.includes('nonces') || s.includes('multiple')) {
    return {
      severity: 'MEDIUM',
      category: 'API Surface & Multi-Finding',
      cwe: 'CWE-200 · CWE-284',
      owasp: 'OWASP API9:2023'
    };
  }
  if (
    s.includes('cookie') ||
    s.includes('httponly') ||
    s.includes('clickjacking') ||
    s.includes('header') ||
    s.includes('csp') ||
    s.includes('outdated') ||
    s.includes('swiper') ||
    s.includes('ua-parser') ||
    s.includes('security misconfiguration')
  ) {
    return {
      severity: 'LOW',
      category: 'Headers, Cookies & Dependencies',
      cwe: 'CWE-693 · CWE-1021',
      owasp: 'OWASP A05:2021'
    };
  }
  return {
    severity: 'INFORMATIVE',
    category: 'Recon & Surface Intelligence',
    cwe: 'CWE-200',
    owasp: 'OWASP A05:2021'
  };
}

export function buildGithubReportsPayload(
  rawPaths: string[],
  source: 'github-live' | 'verified-snapshot' = 'verified-snapshot',
  syncedAt = new Date().toISOString()
): GitHubReportsPayload {
  const validPaths = rawPaths.filter(isReportPath);
  const seenTitles = new Set<string>();
  const topicSet = new Set<string>();
  const reports: GitHubTopicItem[] = [];

  for (const repoPath of validPaths) {
    const parts = repoPath.split('/');
    const rawFileName = parts[parts.length - 1];
    const title = cleanReportTitle(rawFileName, repoPath);
    const dedupeKey = title.toLowerCase();

    if (seenTitles.has(dedupeKey)) {
      continue;
    }
    seenTitles.add(dedupeKey);

    const meta = classifyReportMetadata(title);
    topicSet.add(meta.category);

    const slug = dedupeKey
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');

    reports.push({
      id: `topic-${slug}`,
      title,
      severity: meta.severity,
      category: meta.category,
      cwe: meta.cwe,
      owasp: meta.owasp
    });
  }

  const severityOrder: Record<ReportSeverity, number> = {
    CRITICAL: 0,
    HIGH: 1,
    MEDIUM: 2,
    LOW: 3,
    INFORMATIVE: 4
  };

  reports.sort((a, b) => {
    const sevDiff = severityOrder[a.severity] - severityOrder[b.severity];
    if (sevDiff !== 0) return sevDiff;
    return a.title.localeCompare(b.title);
  });

  const topics = Array.from(topicSet).sort((a, b) => a.localeCompare(b));

  return {
    source,
    topics,
    reports,
    syncedAt
  };
}
