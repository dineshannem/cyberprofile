export type ReportSeverity = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW' | 'INFORMATIVE';

export interface GitHubTopicItem {
  id: string;
  title: string;
  severity: ReportSeverity;
  category: string;
  cwe: string;
  owasp: string;
}

export interface GitHubReportsPayload {
  source: 'github-live' | 'verified-snapshot';
  topics: string[];
  reports: GitHubTopicItem[];
  syncedAt: string;
}

export const GITHUB_REPORTS_REPO = {
  owner: 'dineshannem',
  repo: 'cybersecurity',
  branch: 'main',
  repoUrl: 'https://github.com/dineshannem/cybersecurity'
} as const;

export const INITIAL_TOPIC_ARCHIVE: GitHubReportsPayload = {
  source: 'verified-snapshot',
  topics: [
    'Access Control & Traversal',
    'Account Takeover Chain',
    'API Surface & Multi-Finding',
    'Auth, IDOR & Data Exposure',
    'Authentication Bypass',
    'BOLA / Payment Bypass',
    'Business Logic & Arithmetic',
    'Client-Side Injection & DOM',
    'CORS Misconfiguration',
    'Cross-Site Request Forgery',
    'E-Commerce Logic Tampering',
    'Headers, Cookies & Dependencies',
    'HTTP Header & Redirect Flaws',
    'Rate Limiting & Anti-Bot',
    'Recon & Surface Intelligence',
    'Secret & Token Exposure',
    'Server-Side Request Forgery',
    'SQL Injection',
    'Stored Cross-Site Scripting',
    'Subdomain Takeover',
    'WAF & Response Bypass'
  ],
  reports: [
    {
      id: 'topic-000-200-waf-bypass-server-response-manipulation',
      title: '000 → 200 WAF BYPASS (Server Response Manipulation)',
      severity: 'CRITICAL',
      category: 'WAF & Response Bypass',
      cwe: 'CWE-284 · CWE-436',
      owasp: 'OWASP A01:2021'
    },
    {
      id: 'topic-bola-leading-to-an-unauthenticated-checkout-payment-authorization-bypass',
      title: 'BOLA leading to an unauthenticated checkout/payment authorization bypass',
      severity: 'CRITICAL',
      category: 'BOLA / Payment Bypass',
      cwe: 'CWE-639 · CWE-840',
      owasp: 'OWASP API1:2023'
    },
    {
      id: 'topic-chained-attack-information-disclosure-leading-to-session-hijacking-store-id-csrf-token-account-takeover',
      title: 'Chained Attack: Information Disclosure leading to Session Hijacking, store id & CSRF Token Account Takeover',
      severity: 'CRITICAL',
      category: 'Account Takeover Chain',
      cwe: 'CWE-287 · CWE-384',
      owasp: 'OWASP A01:2021 · A07:2021'
    },
    {
      id: 'topic-exposure-of-298-api-keys',
      title: 'EXPOSURE OF 298+ API KEYS',
      severity: 'CRITICAL',
      category: 'Secret & Token Exposure',
      cwe: 'CWE-798 · CWE-200',
      owasp: 'OWASP A02:2021 · API2:2023'
    },
    {
      id: 'topic-exposure-of-live-razorpay-secret-api-credential',
      title: 'Exposure of Live Razorpay Secret/API Credential',
      severity: 'CRITICAL',
      category: 'Secret & Token Exposure',
      cwe: 'CWE-798 · CWE-200',
      owasp: 'OWASP A02:2021 · API2:2023'
    },
    {
      id: 'topic-google-api-key-exposed',
      title: 'Google API Key Exposed',
      severity: 'CRITICAL',
      category: 'Secret & Token Exposure',
      cwe: 'CWE-798 · CWE-200',
      owasp: 'OWASP A02:2021 · API2:2023'
    },
    {
      id: 'topic-information-disclosure-via-exposed-env-file-graphql-introspection',
      title: 'Information Disclosure via Exposed .env File & GraphQL Introspection',
      severity: 'CRITICAL',
      category: 'Secret & Token Exposure',
      cwe: 'CWE-798 · CWE-200',
      owasp: 'OWASP A02:2021 · API2:2023'
    },
    {
      id: 'topic-sql-injection-time-union-based',
      title: 'SQL INJECTION (Time & Union Based)',
      severity: 'CRITICAL',
      category: 'SQL Injection',
      cwe: 'CWE-89',
      owasp: 'OWASP A03:2021'
    },
    {
      id: 'topic-authentication-bypass-via-response-manipulation',
      title: 'Authentication Bypass via Response Manipulation',
      severity: 'HIGH',
      category: 'Authentication Bypass',
      cwe: 'CWE-287 · CWE-305',
      owasp: 'OWASP A07:2021'
    },
    {
      id: 'topic-insecure-direct-object-reference-idor',
      title: 'Insecure Direct Object Reference (IDOR)',
      severity: 'HIGH',
      category: 'Auth, IDOR & Data Exposure',
      cwe: 'CWE-200 · CWE-639',
      owasp: 'OWASP A01:2021 · API3:2023'
    },
    {
      id: 'topic-otp-verification-bypass',
      title: 'OTP Verification Bypass',
      severity: 'HIGH',
      category: 'Authentication Bypass',
      cwe: 'CWE-287 · CWE-305',
      owasp: 'OWASP A07:2021'
    },
    {
      id: 'topic-server-side-request-forgery-ssrf-in-ucp-mcp-agent-profile-discovery-mechanism',
      title: 'Server-Side Request Forgery (SSRF) in UCP/MCP Agent Profile Discovery Mechanism',
      severity: 'HIGH',
      category: 'Server-Side Request Forgery',
      cwe: 'CWE-918',
      owasp: 'OWASP A10:2021'
    },
    {
      id: 'topic-stored-cross-site-scripting-xss',
      title: 'Stored Cross-Site Scripting (XSS)',
      severity: 'HIGH',
      category: 'Stored Cross-Site Scripting',
      cwe: 'CWE-79',
      owasp: 'OWASP A03:2021'
    },
    {
      id: 'topic-subdomain-takeover',
      title: 'Subdomain Takeover',
      severity: 'HIGH',
      category: 'Subdomain Takeover',
      cwe: 'CWE-350 · CWE-284',
      owasp: 'OWASP A05:2021'
    },
    {
      id: 'topic-unbounded-cart-quantity-enables-integer-overflow-in-cart-total-coupon-calculations',
      title: 'Unbounded Cart Quantity Enables Integer Overflow in Cart Total Coupon Calculations',
      severity: 'HIGH',
      category: 'Business Logic & Arithmetic',
      cwe: 'CWE-190 · CWE-840',
      owasp: 'OWASP API6:2023'
    },
    {
      id: 'topic-cors-misconfiguration',
      title: 'CORS Misconfiguration',
      severity: 'MEDIUM',
      category: 'CORS Misconfiguration',
      cwe: 'CWE-942',
      owasp: 'OWASP A05:2021'
    },
    {
      id: 'topic-cross-site-request-forgery-csrf',
      title: 'Cross-Site Request Forgery (CSRF)',
      severity: 'MEDIUM',
      category: 'Cross-Site Request Forgery',
      cwe: 'CWE-352',
      owasp: 'OWASP A01:2021'
    },
    {
      id: 'topic-dom-xss',
      title: 'DOM XSS',
      severity: 'MEDIUM',
      category: 'Client-Side Injection & DOM',
      cwe: 'CWE-79 · CWE-1321',
      owasp: 'OWASP A03:2021'
    },
    {
      id: 'topic-missing-rate-limiting',
      title: 'Missing Rate Limiting',
      severity: 'MEDIUM',
      category: 'Rate Limiting & Anti-Bot',
      cwe: 'CWE-307 · CWE-770',
      owasp: 'OWASP API4:2023'
    },
    {
      id: 'topic-missing-secure-httponly-flags',
      title: 'MISSING SECURE & HTTPONLY FLAGS',
      severity: 'LOW',
      category: 'Headers, Cookies & Dependencies',
      cwe: 'CWE-693 · CWE-1021',
      owasp: 'OWASP A05:2021'
    },
    {
      id: 'topic-dmarc-email-spoofing-policy-misconfiguration',
      title: 'DMARC & Email Spoofing Policy Misconfiguration',
      severity: 'INFORMATIVE',
      category: 'Recon & Surface Intelligence',
      cwe: 'CWE-200',
      owasp: 'OWASP A05:2021'
    }
  ],
  syncedAt: '2026-12-03T00:00:00.000Z'
};
