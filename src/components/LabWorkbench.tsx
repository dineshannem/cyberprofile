import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ShieldCheck,
  AlertTriangle,
  HelpCircle,
  Send,
  RotateCcw,
  Terminal,
  Lock,
  Unlock,
  CheckCircle2,
  Copy,
  Check
} from 'lucide-react';
import { SecurityLabDefinition } from '../data/securityLabs';

interface LabWorkbenchProps {
  lab: SecurityLabDefinition;
  isSolved?: boolean;
  onSolve: (labId: string) => void;
  submitLabel?: string;
}

interface AttemptFeedback {
  status: 'error' | 'success' | 'info';
  title: string;
  detail: string;
  httpStatus?: string;
}

const DEFAULT_RESPONSE_JSON = JSON.stringify(
  {
    endpoint: '/api/auth/verify-otp',
    otpVerified: false,
    role: 'guest',
    clearance: 'denied'
  },
  null,
  2
);

export const LabWorkbench: React.FC<LabWorkbenchProps> = ({
  lab,
  isSolved = false,
  onSolve,
  submitLabel = 'Verify & Enter Portfolio'
}) => {
  const [attempts, setAttempts] = useState(0);
  const [revealedHints, setRevealedHints] = useState(0);
  const [feedback, setFeedback] = useState<AttemptFeedback | null>(null);
  const [shakeTrigger, setShakeTrigger] = useState(0);
  const [copiedBundle, setCopiedBundle] = useState(false);

  // Lab 1: config-leak
  const [tokenInput, setTokenInput] = useState('');

  // Lab 2: response-tamper
  const [responseJson, setResponseJson] = useState(DEFAULT_RESPONSE_JSON);

  // Lab 3: param-tamper
  const [quantity, setQuantity] = useState(1);
  const [discountPercent, setDiscountPercent] = useState(0);
  const [payableAmount, setPayableAmount] = useState(4999);

  // Lab 4: header-bypass
  const [requestPath, setRequestPath] = useState('/admin/clearance');
  const [headerName, setHeaderName] = useState('');
  const [headerValue, setHeaderValue] = useState('');

  // Lab 5: sql-auth
  const [sqlUser, setSqlUser] = useState('');
  const [sqlPass, setSqlPass] = useState('');

  // Lab 6: cors-cookie
  const [corsOrigin, setCorsOrigin] = useState<'wildcard' | 'explicit'>('wildcard');
  const [corsCredentials, setCorsCredentials] = useState(true);
  const [cookieHttpOnly, setCookieHttpOnly] = useState(false);
  const [cookieSecure, setCookieSecure] = useState(false);
  const [cookieSameSite, setCookieSameSite] = useState<'None' | 'Lax' | 'Strict'>('None');

  // Reset per-lab interactive state whenever lab changes
  useEffect(() => {
    setAttempts(0);
    setRevealedHints(0);
    setFeedback(null);
    setShakeTrigger(0);
    setTokenInput('');
    setResponseJson(DEFAULT_RESPONSE_JSON);
    setQuantity(1);
    setDiscountPercent(0);
    setPayableAmount(4999);
    setRequestPath('/admin/clearance');
    setHeaderName('');
    setHeaderValue('');
    setSqlUser('');
    setSqlPass('');
    setCorsOrigin('wildcard');
    setCorsCredentials(true);
    setCookieHttpOnly(false);
    setCookieSecure(false);
    setCookieSameSite('None');
  }, [lab.id]);

  const registerFailure = (title: string, detail: string, httpStatus?: string) => {
    setAttempts(prev => prev + 1);
    setShakeTrigger(prev => prev + 1);
    setFeedback({
      status: 'error',
      title,
      detail,
      httpStatus
    });
  };

  const registerSuccess = (detail: string, httpStatus?: string) => {
    setFeedback({
      status: 'success',
      title: 'Clearance Verified',
      detail,
      httpStatus
    });
    onSolve(lab.id);
  };

  const handleCopySnippet = () => {
    const snippet = `internalClearanceToken: "SEC_GATE_DINESH_2026_OK"`;
    navigator.clipboard?.writeText(snippet).catch(() => undefined);
    setCopiedBundle(true);
    window.setTimeout(() => setCopiedBundle(false), 1800);
  };

  const evaluateLab = (e: React.FormEvent) => {
    e.preventDefault();

    switch (lab.sandboxKind) {
      case 'config-leak': {
        const cleaned = tokenInput.trim().replace(/^["']|["']$/g, '');
        if (!cleaned) {
          registerFailure(
            'Empty Token Submitted',
            'Inspect checkout.bundle.js and paste the exposed internal clearance token.'
          );
          return;
        }
        if (cleaned === 'SEC_GATE_DINESH_2026_OK') {
          registerSuccess(lab.successSummary, '200 OK · Secret Verified');
        } else {
          registerFailure(
            'Invalid Clearance Token',
            `Token "${cleaned}" does not match the exposed secret in checkout.bundle.js. You have unlimited retries.`,
            '401 Unauthorized'
          );
        }
        return;
      }

      case 'response-tamper': {
        let parsed: Record<string, unknown>;
        try {
          parsed = JSON.parse(responseJson) as Record<string, unknown>;
        } catch {
          registerFailure(
            'Malformed JSON Response',
            'Fix the JSON syntax (keep valid quotes and commas) before forwarding the intercepted payload.',
            '400 Bad Payload'
          );
          return;
        }

        const verifiedOk = parsed.otpVerified === true;
        const clearanceOk = parsed.clearance === 'granted' || parsed.role === 'admin';

        if (verifiedOk && clearanceOk) {
          registerSuccess(lab.successSummary, '200 OK · Client Auth Bypassed');
        } else if (verifiedOk) {
          registerFailure(
            'Partial Tamper — Access Still Denied',
            '`otpVerified` is now true, but the frontend router also checks `"clearance": "granted"` (or `"role": "admin"`).',
            '403 Clearance Denied'
          );
        } else {
          registerFailure(
            'OTP Verification Still False',
            'The client router rejected login because `"otpVerified"` is not `true` and `"clearance"` is not `"granted"`.',
            '401 OTP Required'
          );
        }
        return;
      }

      case 'param-tamper': {
        if (quantity < 1 || !Number.isFinite(quantity)) {
          registerFailure(
            'Invalid Cart Quantity',
            'Keep item quantity at 1 or higher while manipulating price or discount parameters.',
            '400 Invalid Cart'
          );
          return;
        }

        if (payableAmount <= 0 || discountPercent >= 100) {
          registerSuccess(lab.successSummary, '200 OK · ₹0 Order Confirmed');
        } else {
          registerFailure(
            `Checkout Rejected — ₹${payableAmount} Payment Required`,
            'The vulnerable API still sees a non-zero payable amount and under-100% discount. Tamper the client-controlled price or discount field to complete checkout at ₹0.',
            '402 Payment Required'
          );
        }
        return;
      }

      case 'header-bypass': {
        const cleanPath = requestPath.trim();
        const cleanHeader = headerName.trim().toLowerCase();
        const cleanHeaderVal = headerValue.trim().toLowerCase();

        const isNormalizedPathBypass = [
          '/admin/clearance/',
          '/admin/./clearance',
          '/admin//clearance',
          '/admin/clearance..;/',
          '/admin/clearance%20',
          '/admin/%63learance',
          '/admin/clearance;.css'
        ].includes(cleanPath);

        const isPublicOuterPath = cleanPath === '/' || cleanPath === '/public' || cleanPath === '/health';
        const isOverrideHeaderBypass =
          (cleanHeader === 'x-original-url' || cleanHeader === 'x-rewrite-url') &&
          cleanHeaderVal === '/admin/clearance';

        if (isNormalizedPathBypass || (isPublicOuterPath && isOverrideHeaderBypass)) {
          registerSuccess(lab.successSummary, '200 OK · Edge ACL Bypassed');
        } else if (isOverrideHeaderBypass && !isPublicOuterPath) {
          registerFailure(
            'Blocked at Edge Proxy Before Rewrite Header',
            'Outer Request Path still hits `/admin/clearance`, so the edge WAF blocked it before reaching the backend. Change Request Path to `/` while keeping your override header.',
            '403 Forbidden'
          );
        } else if (cleanPath === '/admin/clearance') {
          registerFailure(
            '403 Forbidden — Edge Proxy Blocked Direct Route',
            'Direct requests to `/admin/clearance` are blocked by edge rules. Try an `X-Original-URL` / `X-Rewrite-URL` header paired with `/` or a path normalization variant.',
            '403 Forbidden'
          );
        } else {
          registerFailure(
            '404 Not Found — Route Did Not Reach Clearance Controller',
            `Request to "${cleanPath}" did not resolve to the protected /admin/clearance controller.`,
            '404 Not Found'
          );
        }
        return;
      }

      case 'sql-auth': {
        const trimmedUser = sqlUser.trim();
        if (!trimmedUser) {
          registerFailure(
            'Empty Username',
            'Enter a SQL boolean test payload in the Username field to inspect how the unparameterized query behaves.'
          );
          return;
        }

        const lower = trimmedUser.toLowerCase();
        const isSqliBypass =
          /('\s*or\s+['"]?1['"]?\s*=\s*['"]?1)|('\s*or\s+true)|('\s*or\s+''=')|('\s*--)|('\s*#)/i.test(
            lower
          );

        if (isSqliBypass) {
          registerSuccess(lab.successSummary, '200 OK · Query Returned Admin Row');
        } else {
          registerFailure(
            '401 Authentication Failed — 0 Rows Returned',
            'The simulated SQL query treated your input as a literal username string. Break out of the single-quoted literal to make the WHERE clause true.',
            '401 Unauthorized'
          );
        }
        return;
      }

      case 'cors-cookie': {
        const problems: string[] = [];
        if (corsOrigin !== 'explicit') {
          problems.push('replace wildcard CORS (`*`) with the explicit trusted origin');
        }
        if (!cookieHttpOnly) {
          problems.push('enable `HttpOnly` on the session cookie');
        }
        if (!cookieSecure) {
          problems.push('enable `Secure` on the session cookie');
        }
        if (cookieSameSite === 'None') {
          problems.push('set `SameSite` to `Lax` or `Strict`');
        }

        if (problems.length === 0) {
          registerSuccess(lab.successSummary, '200 OK · Policy Hardened');
        } else {
          registerFailure(
            'Policy Audit Failed',
            `Remaining weaknesses: ${problems.join(', ')}.`,
            '406 Policy Incomplete'
          );
        }
        return;
      }
    }
  };

  const liveSqlPreview = `SELECT id, role FROM researchers WHERE email = '${sqlUser || 'visitor@sec.local'}' AND pin = '${sqlPass || '••••'}' LIMIT 1;`;

  return (
    <div className="bg-[#0f0f12] border border-[#1f1f23] rounded p-5 sm:p-6 space-y-5">
      {/* Lab Top Metadata Strip (Unboxed inline typography) */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#1f1f23]">
        <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
          <span className="text-emerald-400 font-bold">{lab.code}</span>
          <span className="text-[#94a3b8]" aria-hidden="true">·</span>
          <span className={lab.difficulty === 'Simple' ? 'text-cyan-300' : 'text-amber-300'}>
            {lab.difficulty} Level
          </span>
          <span className="text-[#94a3b8]" aria-hidden="true">·</span>
          <span className="text-[#94a3b8]">{lab.domain}</span>
        </div>

        <div className="flex items-center gap-3 font-mono text-xs tabular-nums">
          <span className="text-[#94a3b8]">
            Retries: <strong className="text-white">{attempts}</strong> (Unlimited)
          </span>
          {isSolved ? (
            <span className="text-emerald-400 inline-flex items-center gap-1 font-semibold">
              <Unlock className="w-3.5 h-3.5" />
              Solved
            </span>
          ) : (
            <span className="text-amber-300 inline-flex items-center gap-1">
              <Lock className="w-3.5 h-3.5" />
              Locked
            </span>
          )}
        </div>
      </div>

      {/* Mission Title & Objective */}
      <div className="space-y-2">
        <h3 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
          {lab.title}
        </h3>
        <p className="text-sm text-slate-300 leading-relaxed">
          {lab.objective}
        </p>
        <div className="text-[11px] font-mono text-[#94a3b8]">
          Based on Real Report Class: <span className="text-cyan-300">{lab.inspiredByReport}</span>
        </div>
      </div>

      {/* Interactive Sandbox Area */}
      <form onSubmit={evaluateLab} className="space-y-4">
        {lab.sandboxKind === 'config-leak' && (
          <div className="space-y-4">
            <div className="rounded bg-[#050505] border border-[#1f1f23] overflow-hidden">
              <div className="px-3.5 py-2 border-b border-[#1f1f23] flex items-center justify-between text-[11px] font-mono text-[#94a3b8]">
                <span className="flex items-center gap-1.5 text-cyan-300">
                  <Terminal className="w-3.5 h-3.5" />
                  <span>checkout.bundle.js (Public Client Source)</span>
                </span>
                <button
                  type="button"
                  onClick={handleCopySnippet}
                  className="text-emerald-400 hover:text-emerald-300 inline-flex items-center gap-1 cursor-pointer"
                >
                  {copiedBundle ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedBundle ? 'Copied line' : 'Copy line'}</span>
                </button>
              </div>
              <pre className="p-3.5 text-xs font-mono leading-relaxed overflow-x-auto text-slate-300">
{`01  const STOREFRONT_PUBLIC_ENV = {
02    merchantId: "ecom_in_live_09",
03    currency: "INR",
04    apiGateway: "https://sandbox.dinesh-sec.local/api/v2",
05    // FIXME: remove debug clearance secret before production push
06    PORTFOLIO_GATE_CONFIG: {
07      environment: "staging-audit",
08      internalClearanceToken: "`}<span className="text-emerald-400 font-semibold">SEC_GATE_DINESH_2026_OK</span>{`"
09    }
10  };`}
              </pre>
            </div>

            <div>
              <label htmlFor="lab-token-input" className="block text-xs font-mono text-slate-300 mb-1.5">
                Extracted Clearance Token
              </label>
              <input
                id="lab-token-input"
                type="text"
                value={tokenInput}
                onChange={e => setTokenInput(e.target.value)}
                placeholder="Paste exposed token from checkout.bundle.js..."
                autoComplete="off"
                spellCheck={false}
                className="w-full px-3.5 py-2.5 rounded bg-[#050505] border border-[#1f1f23] focus:border-emerald-500 focus:outline-none text-xs font-mono text-emerald-300 placeholder:text-[#94a3b8]/60"
              />
            </div>
          </div>
        )}

        {lab.sandboxKind === 'response-tamper' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-cyan-300">Intercepted JSON Response (/api/auth/verify-otp)</span>
              <button
                type="button"
                onClick={() => setResponseJson(DEFAULT_RESPONSE_JSON)}
                className="text-[#94a3b8] hover:text-white inline-flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset Payload</span>
              </button>
            </div>
            <textarea
              rows={6}
              value={responseJson}
              onChange={e => setResponseJson(e.target.value)}
              aria-label="Editable intercepted JSON response"
              spellCheck={false}
              className="w-full p-3.5 rounded bg-[#050505] border border-[#1f1f23] focus:border-emerald-500 focus:outline-none font-mono text-xs text-emerald-300 leading-relaxed"
            />
          </div>
        )}

        {lab.sandboxKind === 'param-tamper' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label htmlFor="lab-qty" className="block text-[11px] font-mono text-[#94a3b8] mb-1">
                  quantity
                </label>
                <input
                  id="lab-qty"
                  type="number"
                  min={1}
                  max={99}
                  value={quantity}
                  onChange={e => setQuantity(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded bg-[#050505] border border-[#1f1f23] focus:border-emerald-500 focus:outline-none text-xs font-mono text-white tabular-nums"
                />
              </div>
              <div>
                <label htmlFor="lab-discount" className="block text-[11px] font-mono text-[#94a3b8] mb-1">
                  discountPercent (%)
                </label>
                <input
                  id="lab-discount"
                  type="number"
                  min={0}
                  max={100}
                  value={discountPercent}
                  onChange={e => {
                    const nextDisc = Number(e.target.value);
                    setDiscountPercent(nextDisc);
                    setPayableAmount(Math.max(0, Math.round(4999 * quantity * (1 - nextDisc / 100))));
                  }}
                  className="w-full px-3 py-2 rounded bg-[#050505] border border-[#1f1f23] focus:border-emerald-500 focus:outline-none text-xs font-mono text-cyan-300 tabular-nums"
                />
              </div>
              <div>
                <label htmlFor="lab-payable" className="block text-[11px] font-mono text-[#94a3b8] mb-1">
                  payableAmount (₹)
                </label>
                <input
                  id="lab-payable"
                  type="number"
                  value={payableAmount}
                  onChange={e => setPayableAmount(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded bg-[#050505] border border-[#1f1f23] focus:border-emerald-500 focus:outline-none text-xs font-mono text-emerald-300 tabular-nums"
                />
              </div>
            </div>

            <div className="p-3 rounded bg-[#050505] border border-[#1f1f23] font-mono text-xs text-slate-300 overflow-x-auto">
              <div className="text-[11px] text-[#94a3b8] mb-1">
                POST /api/v2/checkout/confirm
              </div>
              <pre className="text-emerald-300">
{JSON.stringify(
  {
    item: 'VAPT Audit License',
    catalogUnitPrice: 4999,
    quantity,
    discountPercent,
    payableAmount
  },
  null,
  2
)}
              </pre>
            </div>
          </div>
        )}

        {lab.sandboxKind === 'header-bypass' && (
          <div className="space-y-3">
            <div>
              <label htmlFor="lab-http-path" className="block text-[11px] font-mono text-[#94a3b8] mb-1">
                HTTP Request Path (GET)
              </label>
              <input
                id="lab-http-path"
                type="text"
                value={requestPath}
                onChange={e => setRequestPath(e.target.value)}
                placeholder="/admin/clearance"
                spellCheck={false}
                className="w-full px-3 py-2 rounded bg-[#050505] border border-[#1f1f23] focus:border-emerald-500 focus:outline-none text-xs font-mono text-cyan-300"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="lab-hdr-name" className="block text-[11px] font-mono text-[#94a3b8] mb-1">
                  Custom HTTP Header Name (Optional)
                </label>
                <input
                  id="lab-hdr-name"
                  type="text"
                  value={headerName}
                  onChange={e => setHeaderName(e.target.value)}
                  placeholder="e.g. X-Original-URL"
                  spellCheck={false}
                  className="w-full px-3 py-2 rounded bg-[#050505] border border-[#1f1f23] focus:border-emerald-500 focus:outline-none text-xs font-mono text-emerald-300 placeholder:text-[#94a3b8]/55"
                />
              </div>
              <div>
                <label htmlFor="lab-hdr-val" className="block text-[11px] font-mono text-[#94a3b8] mb-1">
                  Custom HTTP Header Value
                </label>
                <input
                  id="lab-hdr-val"
                  type="text"
                  value={headerValue}
                  onChange={e => setHeaderValue(e.target.value)}
                  placeholder="e.g. /admin/clearance"
                  spellCheck={false}
                  className="w-full px-3 py-2 rounded bg-[#050505] border border-[#1f1f23] focus:border-emerald-500 focus:outline-none text-xs font-mono text-emerald-300 placeholder:text-[#94a3b8]/55"
                />
              </div>
            </div>

            <div className="p-3 rounded bg-[#050505] border border-[#1f1f23] font-mono text-xs text-slate-300">
              <div>GET {requestPath || '/'} HTTP/1.1</div>
              <div>Host: sandbox.dinesh-sec.local</div>
              {headerName.trim() && (
                <div className="text-emerald-400">
                  {headerName.trim()}: {headerValue.trim() || '(empty)'}
                </div>
              )}
            </div>
          </div>
        )}

        {lab.sandboxKind === 'sql-auth' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="lab-sql-user" className="block text-[11px] font-mono text-[#94a3b8] mb-1">
                  Username / Email
                </label>
                <input
                  id="lab-sql-user"
                  type="text"
                  value={sqlUser}
                  onChange={e => setSqlUser(e.target.value)}
                  placeholder="Enter username or SQL boolean payload..."
                  autoComplete="off"
                  spellCheck={false}
                  className="w-full px-3 py-2 rounded bg-[#050505] border border-[#1f1f23] focus:border-emerald-500 focus:outline-none text-xs font-mono text-emerald-300 placeholder:text-[#94a3b8]/55"
                />
              </div>
              <div>
                <label htmlFor="lab-sql-pass" className="block text-[11px] font-mono text-[#94a3b8] mb-1">
                  PIN / Password
                </label>
                <input
                  id="lab-sql-pass"
                  type="text"
                  value={sqlPass}
                  onChange={e => setSqlPass(e.target.value)}
                  placeholder="any value"
                  autoComplete="off"
                  className="w-full px-3 py-2 rounded bg-[#050505] border border-[#1f1f23] focus:border-emerald-500 focus:outline-none text-xs font-mono text-slate-300 placeholder:text-[#94a3b8]/55"
                />
              </div>
            </div>

            <div className="p-3 rounded bg-[#050505] border border-[#1f1f23] font-mono text-xs">
              <div className="text-[11px] text-[#94a3b8] mb-1">Live Simulated SQL Query Preview:</div>
              <div className="text-cyan-300 break-all">{liveSqlPreview}</div>
            </div>
          </div>
        )}

        {lab.sandboxKind === 'cors-cookie' && (
          <div className="space-y-4">
            <div className="p-3.5 rounded bg-[#050505] border border-[#1f1f23] font-mono text-xs space-y-1">
              <div className="text-[#94a3b8] text-[11px] mb-1.5">Live /api/session Response Headers:</div>
              <div className={corsOrigin === 'wildcard' ? 'text-rose-400' : 'text-emerald-400'}>
                Access-Control-Allow-Origin:{' '}
                {corsOrigin === 'wildcard' ? '*' : 'https://portfolio.dinesh-sec.local'}
              </div>
              <div className={corsOrigin === 'wildcard' && corsCredentials ? 'text-rose-400' : 'text-slate-300'}>
                Access-Control-Allow-Credentials: {String(corsCredentials)}
              </div>
              <div
                className={
                  cookieHttpOnly && cookieSecure && cookieSameSite !== 'None'
                    ? 'text-emerald-400'
                    : 'text-amber-300'
                }
              >
                Set-Cookie: sid=sess_91a4; Path=/
                {cookieHttpOnly ? '; HttpOnly' : ''}
                {cookieSecure ? '; Secure' : ''}
                {`; SameSite=${cookieSameSite}`}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono">
              <div>
                <label htmlFor="lab-cors-origin" className="block text-[11px] text-[#94a3b8] mb-1">
                  CORS Origin Policy
                </label>
                <select
                  id="lab-cors-origin"
                  value={corsOrigin}
                  onChange={e => setCorsOrigin(e.target.value as 'wildcard' | 'explicit')}
                  className="w-full px-3 py-2 rounded bg-[#050505] border border-[#1f1f23] text-slate-200 focus:border-emerald-500 focus:outline-none"
                >
                  <option value="wildcard">* (Wildcard — Vulnerable)</option>
                  <option value="explicit">https://portfolio.dinesh-sec.local (Explicit)</option>
                </select>
              </div>

              <div>
                <label htmlFor="lab-cookie-samesite" className="block text-[11px] text-[#94a3b8] mb-1">
                  Cookie SameSite Attribute
                </label>
                <select
                  id="lab-cookie-samesite"
                  value={cookieSameSite}
                  onChange={e => setCookieSameSite(e.target.value as 'None' | 'Lax' | 'Strict')}
                  className="w-full px-3 py-2 rounded bg-[#050505] border border-[#1f1f23] text-slate-200 focus:border-emerald-500 focus:outline-none"
                >
                  <option value="None">SameSite=None</option>
                  <option value="Lax">SameSite=Lax</option>
                  <option value="Strict">SameSite=Strict</option>
                </select>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs font-mono pt-1">
              <label className="inline-flex items-center gap-2 cursor-pointer text-slate-200">
                <input
                  type="checkbox"
                  checked={cookieHttpOnly}
                  onChange={e => setCookieHttpOnly(e.target.checked)}
                  className="accent-emerald-500 w-4 h-4"
                />
                <span>Enable HttpOnly</span>
              </label>

              <label className="inline-flex items-center gap-2 cursor-pointer text-slate-200">
                <input
                  type="checkbox"
                  checked={cookieSecure}
                  onChange={e => setCookieSecure(e.target.checked)}
                  className="accent-emerald-500 w-4 h-4"
                />
                <span>Enable Secure</span>
              </label>

              <label className="inline-flex items-center gap-2 cursor-pointer text-slate-200">
                <input
                  type="checkbox"
                  checked={corsCredentials}
                  onChange={e => setCorsCredentials(e.target.checked)}
                  className="accent-cyan-400 w-4 h-4"
                />
                <span>Allow-Credentials</span>
              </label>
            </div>
          </div>
        )}

        {/* Diagnostic Feedback Box */}
        <AnimatePresence mode="wait">
          {feedback && (
            <motion.div
              key={`${feedback.status}-${shakeTrigger}`}
              initial={{ opacity: 0, x: feedback.status === 'error' ? -6 : 0, y: 4 }}
              animate={{ opacity: 1, x: 0, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              className={`p-3.5 rounded border text-xs space-y-1 ${
                feedback.status === 'success'
                  ? 'bg-emerald-950/35 border-emerald-500/60 text-emerald-200'
                  : 'bg-rose-950/30 border-rose-500/50 text-rose-200'
              }`}
            >
              <div className="flex items-center justify-between gap-2 font-mono font-bold">
                <span className="inline-flex items-center gap-1.5">
                  {feedback.status === 'success' ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
                  )}
                  <span>{feedback.title}</span>
                </span>
                {feedback.httpStatus && (
                  <span className="text-[11px] opacity-90">{feedback.httpStatus}</span>
                )}
              </div>
              <p className="font-sans leading-relaxed opacity-95">{feedback.detail}</p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Action & Progressive Hints Row */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#1f1f23]">
          <div className="flex items-center gap-2">
            {attempts >= 2 && revealedHints < lab.hints.length && !isSolved && (
              <button
                type="button"
                onClick={() => setRevealedHints(prev => Math.min(lab.hints.length, prev + 1))}
                className="min-h-[40px] px-3.5 py-2 rounded bg-[#050505] hover:bg-[#141418] border border-[#1f1f23] hover:border-cyan-500/50 text-xs font-mono text-cyan-300 inline-flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <HelpCircle className="w-3.5 h-3.5" />
                <span>
                  {revealedHints === 0 ? 'Need a Hint? (1/2)' : 'Reveal Final Hint (2/2)'}
                </span>
              </button>
            )}
            {attempts < 2 && !isSolved && (
              <span className="text-[11px] font-mono text-[#94a3b8]">
                Progressive hint unlocks after 2 retries ({Math.max(0, 2 - attempts)} left)
              </span>
            )}
          </div>

          <button
            type="submit"
            className="min-h-[42px] px-5 py-2.5 rounded bg-emerald-500 hover:bg-emerald-400 text-[#050505] font-mono text-xs font-bold inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {isSolved ? <ShieldCheck className="w-4 h-4" /> : <Send className="w-3.5 h-3.5" />}
            <span>{isSolved ? 'Re-Verify Solution' : submitLabel}</span>
          </button>
        </div>

        {/* Revealed Progressive Hints */}
        {revealedHints > 0 && (
          <div className="p-3.5 rounded bg-[#050505] border border-[#1f1f23] space-y-2 text-xs font-mono">
            <div className="text-cyan-300 font-bold">Guidance Unlocked:</div>
            {lab.hints.slice(0, revealedHints).map((hint, idx) => (
              <div key={idx} className="text-slate-300 font-sans leading-relaxed">
                <span className="font-mono text-emerald-400 mr-1.5">Hint {idx + 1}:</span>
                {hint}
              </div>
            ))}
          </div>
        )}
      </form>
    </div>
  );
};
