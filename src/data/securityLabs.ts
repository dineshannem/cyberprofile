export type LabDifficulty = 'Simple' | 'Medium';

export type LabSandboxKind =
  | 'config-leak'
  | 'response-tamper'
  | 'param-tamper'
  | 'header-bypass'
  | 'sql-auth'
  | 'cors-cookie';

export interface SecurityLabDefinition {
  id: string;
  code: string;
  title: string;
  difficulty: LabDifficulty;
  domain: string;
  inspiredByReport: string;
  objective: string;
  briefing: string;
  sandboxKind: LabSandboxKind;
  hints: [string, string];
  successSummary: string;
}

export const SECURITY_LABS: SecurityLabDefinition[] = [
  {
    id: 'lab-config-leak',
    code: 'LAB 01',
    title: 'Client-Side Bundle Secret & Access Token Audit',
    difficulty: 'Simple',
    domain: 'Secret Exposure · Static Inspection',
    inspiredByReport: 'Exposure of Razorpay Secret & Storefront Tokens in Client-Side Code',
    objective:
      'Inspect the simulated storefront JavaScript bundle below, locate the hardcoded clearance token accidentally shipped to the browser, and submit it to verify the finding.',
    briefing:
      'During e-commerce assessments, sensitive API keys or staging clearance tokens frequently leak inside public frontend bundles. Read the snippet carefully and extract the leaked token value.',
    sandboxKind: 'config-leak',
    hints: [
      'Check the `PORTFOLIO_GATE_CONFIG` object around lines 06–09 inside `checkout.bundle.js` for a token that should have stayed server-side.',
      'Copy the exact token value assigned to `internalClearanceToken` (`SEC_GATE_DINESH_2026_OK`) without quotes and submit it.'
    ],
    successSummary:
      'Hardcoded secret identified. Moving credentials strictly server-side prevents unauthenticated client extraction.'
  },
  {
    id: 'lab-response-tamper',
    code: 'LAB 02',
    title: 'OTP Verification Response Manipulation',
    difficulty: 'Simple',
    domain: 'Authentication Bypass · Client Trust Flaw',
    inspiredByReport: 'Authentication Bypass via Response Manipulation (shopdrawn)',
    objective:
      'Modify the intercepted JSON API response from `/api/auth/verify-otp` so the client believes verification succeeded and grants `clearance`.',
    briefing:
      'When frontend routers trust boolean flags returned inside an API response without checking a signed server session, intercepting and modifying `"otpVerified"` bypasses login enforcement.',
    sandboxKind: 'response-tamper',
    hints: [
      'Look at `"otpVerified": false` and `"clearance": "denied"` inside the intercepted JSON payload.',
      'Change `"otpVerified"` to `true` and `"clearance"` to `"granted"`, then click Forward Response.'
    ],
    successSummary:
      'Client-trusted response manipulation reproduced. Always issue and verify authenticated sessions strictly server-side.'
  },
  {
    id: 'lab-param-tamper',
    code: 'LAB 03',
    title: 'Checkout Discount & Price Parameter Tampering',
    difficulty: 'Simple',
    domain: 'E-Commerce Business Logic · API Integrity',
    inspiredByReport: 'Improper Discount & Payment Amount Manipulation (ikkatdoor · ishaarya)',
    objective:
      'Tamper with the client-controlled checkout request payload so the server confirms the order for ₹0 (or applies a 100% discount).',
    briefing:
      'A classic e-commerce vulnerability occurs when checkout endpoints accept `overrideAmount` or `discountPercent` directly from the client instead of recalculating totals from catalog prices.',
    sandboxKind: 'param-tamper',
    hints: [
      'Notice the API request exposes both `discountPercent` and `payableAmount` as editable client-side JSON fields.',
      'Set `payableAmount` to `0` (or `discountPercent` to `100`) and submit the checkout request.'
    ],
    successSummary:
      'Business logic price tampering confirmed. Server endpoints must recompute totals exclusively from authoritative catalog records.'
  },
  {
    id: 'lab-header-bypass',
    code: 'LAB 04',
    title: 'Edge Proxy 403 to 200 Access-Control Bypass',
    difficulty: 'Medium',
    domain: 'WAF & Reverse Proxy Routing',
    inspiredByReport: '000 → 200 WAF Bypass & Proxy Header Normalization (sva)',
    objective:
      'Bypass the edge proxy `403 Forbidden` block on `/admin/clearance` using a proxy rewrite header (`X-Original-URL` / `X-Rewrite-URL`) or path normalization trick.',
    briefing:
      'Direct requests to `/admin/clearance` are blocked by the edge reverse proxy with `403 Forbidden`. However, the backend controller trusts proxy rewrite headers when the outer request path hits a public route like `/`.',
    sandboxKind: 'header-bypass',
    hints: [
      'Either change the Request Path to a public route `/` while adding header `X-Original-URL: /admin/clearance`, or test a path normalization variant like `/admin/clearance/` or `/admin/./clearance`.',
      'Set Request Path to `/` and add `X-Original-URL` with value `/admin/clearance`, then click Send Request.'
    ],
    successSummary:
      'Proxy-to-backend route discrepancy exploited (`403 -> 200`). Strip untrusted override headers at the edge and enforce authorization inside backend controllers.'
  },
  {
    id: 'lab-sql-auth',
    code: 'LAB 05',
    title: 'SQL Login Query Boolean Authentication Check',
    difficulty: 'Simple',
    domain: 'Injection · Input Validation',
    inspiredByReport: 'SQL Injection Auth & Time/Union Based SQLi (sva · wingreensworld)',
    objective:
      'Observe the live unparameterized SQL query preview below and enter a boolean SQL injection payload in the Username field to force the `WHERE` condition to evaluate true.',
    briefing:
      'When user input is concatenated directly into a SQL statement without prepared parameters, quotes break out of the string literal and alter query logic.',
    sandboxKind: 'sql-auth',
    hints: [
      'Watch how typing a single quote `\'` breaks out of `email = \'...\'` in the live SQL query preview.',
      'Enter `\' OR \'1\'=\'1` (or `\' OR 1=1--`) in the Username field with any password and click Run Login Query.'
    ],
    successSummary:
      'SQL query logic manipulation verified. Parameterized prepared statements prevent input data from altering SQL structure.'
  },
  {
    id: 'lab-cors-cookie',
    code: 'LAB 06',
    title: 'CORS Wildcard & Session Cookie Hardening Audit',
    difficulty: 'Medium',
    domain: 'HTTP Headers · Session Security',
    inspiredByReport: 'CORS Misconfiguration & Missing Secure/HttpOnly Cookie Flags (ampm · shopdrawn)',
    objective:
      'Fix all three security misconfigurations in the simulated `/api/session` response headers so cross-origin data leaks and JavaScript cookie theft are blocked.',
    briefing:
      'The current API returns `Access-Control-Allow-Origin: *` alongside credentials and sets a session cookie missing `HttpOnly`, `Secure`, and `SameSite`. Remediate every header control to clear the audit.',
    sandboxKind: 'cors-cookie',
    hints: [
      'Replace wildcard `*` in `Access-Control-Allow-Origin` with the explicit trusted origin `https://portfolio.dinesh-sec.local`, and disable `Allow-Credentials` for untrusted origins or pair only with explicit allowlist.',
      'Ensure Origin Allowlist is set to `Explicit Origin`, `HttpOnly` is enabled, `Secure` is enabled, and `SameSite` is `Strict` or `Lax`.'
    ],
    successSummary:
      'Response headers hardened cleanly. Explicit CORS allowlists and HttpOnly/Secure/SameSite cookie flags protect active user sessions.'
  }
];

export function pickRandomSecurityLab(excludeLabId?: string | null): SecurityLabDefinition {
  const candidates = excludeLabId
    ? SECURITY_LABS.filter(lab => lab.id !== excludeLabId)
    : SECURITY_LABS;
  const pool = candidates.length > 0 ? candidates : SECURITY_LABS;
  const idx = Math.floor(Math.random() * pool.length);
  return pool[idx];
}

export function getSecurityLabById(id: string | null | undefined): SecurityLabDefinition | undefined {
  if (!id) return undefined;
  return SECURITY_LABS.find(lab => lab.id === id);
}
