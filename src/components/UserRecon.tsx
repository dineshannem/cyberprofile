import React, { useEffect, useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Radar,
  ShieldCheck,
  AlertTriangle,
  Info,
  RefreshCw,
  Search,
  Copy,
  Check,
  Globe,
  Monitor,
  Server,
  Shield,
  ArrowRight
} from 'lucide-react';

interface GeoInfo {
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

interface VisitorReconData {
  ip: string;
  ipVersion: 'IPv4' | 'IPv6' | 'Unknown';
  isValidIp: boolean;
  isPublicIp: boolean;
  ipScope: string;
  verdict: 'Verified Visitor' | 'Proxy / CDN Routed' | 'Local / Loopback' | 'Automated Client';
  checkId: string;
  timestamp: string;
  transport: string;
  forwardChain: string[];
  cfRay: string | null;
  cfCountry: string | null;
  reverseDns: string[];
  geo: GeoInfo;
  headers: {
    userAgent: string;
    clientSummary: string;
    acceptLanguage: string;
    secChUa: string;
    secChPlatform: string;
  };
}

interface ReconApiResponse {
  visitor: VisitorReconData;
  validationChecks: ValidationCheck[];
  privacyNotice: string;
}

interface TargetLookupResult {
  type: 'ip' | 'domain';
  target: string;
  ipVersion?: string;
  isPublic?: boolean;
  scope?: string;
  reverseDns?: string[];
  resolvedIps?: { ipv4: string[]; ipv6: string[] };
  mxRecords?: Array<{ exchange: string; priority: number }>;
  spfHints?: string[];
  geo?: GeoInfo | null;
  httpProbe?: {
    reachable: boolean;
    statusCode?: number;
    server?: string;
    cfRay?: string;
    securityHeaders: Record<string, boolean>;
  } | null;
  activeProbeAuthorized?: boolean;
  cloudflareIndicator: boolean;
  notes: string;
}

interface ClientTelemetry {
  viewport: string;
  timezone: string;
  language: string;
  cookiesEnabled: string;
  secureContext: string;
  connection: string;
}

const VALIDATION_STAGES = [
  { id: 1, title: 'Connection Handshake', detail: 'Inspecting request IP & transport context', log: '[Visual 0.1s] Parsing request IPv4/IPv6 syntax...' },
  { id: 2, title: 'Proxy / CDN Trace', detail: 'Checking forwarding & edge proxy headers', log: '[Visual 0.6s] Checking CF-Ray, proxy hops & PTR reverse DNS...' },
  { id: 3, title: 'Header & Context Check', detail: 'Auditing User-Agent & HTTPS context', log: '[Visual 1.1s] Inspecting browser headers & secure transport...' },
  { id: 4, title: 'Transient Inspection Done', detail: 'Displaying server-verified telemetry', log: '[Visual 1.7s] Compiling ephemeral result (no cross-session tracking)...' }
];

function getClientTelemetry(): ClientTelemetry {
  const nav = navigator as Navigator & {
    connection?: { effectiveType?: string; downlink?: number };
  };
  return {
    viewport: `${window.innerWidth} × ${window.innerHeight}`,
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'Unknown',
    language: navigator.language || 'Unknown',
    cookiesEnabled: navigator.cookieEnabled ? 'Enabled' : 'Disabled',
    secureContext: window.isSecureContext ? 'Verified (Secure Context)' : 'Unverified HTTP',
    connection: nav.connection?.effectiveType
      ? `${nav.connection.effectiveType.toUpperCase()}${nav.connection.downlink ? ` (~${nav.connection.downlink} Mbps)` : ''}`
      : 'Standard Network'
  };
}

function randomIpPreview(): string {
  const oct = () => Math.floor(Math.random() * 223) + 1;
  return `${oct()}.${oct()}.${oct()}.${oct()}`;
}

export const UserRecon: React.FC = () => {
  const [recon, setRecon] = useState<ReconApiResponse | null>(null);
  const [clientTelemetry, setClientTelemetry] = useState<ClientTelemetry | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [copiedJson, setCopiedJson] = useState(false);

  // 2-second visual pipeline sequence (clearly separated from server response)
  const [animStage, setAnimStage] = useState<number>(0);
  const [animProgress, setAnimProgress] = useState<number>(0);
  const [scrambledIp, setScrambledIp] = useState<string>('---.---.---.---');
  const [scanLogs, setScanLogs] = useState<string[]>([]);
  const animTimersRef = useRef<number[]>([]);

  // On-demand target lookup state
  const [targetInput, setTargetInput] = useState('');
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupError, setLookupError] = useState('');
  const [lookupResult, setLookupResult] = useState<TargetLookupResult | null>(null);

  const clearAnimTimers = () => {
    animTimersRef.current.forEach(id => window.clearTimeout(id));
    animTimersRef.current = [];
  };

  const runVisitorRecon = useCallback(async () => {
    clearAnimTimers();
    setLoading(true);
    setError('');
    setClientTelemetry(getClientTelemetry());

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const minAnimationMs = prefersReducedMotion ? 0 : 1800;
    const startedAt = performance.now();

    let scrambleInterval: number | undefined;

    if (!prefersReducedMotion) {
      setAnimStage(1);
      setAnimProgress(18);
      setScanLogs([VALIDATION_STAGES[0].log]);

      scrambleInterval = window.setInterval(() => {
        setScrambledIp(randomIpPreview());
      }, 75);

      animTimersRef.current.push(
        window.setTimeout(() => {
          setAnimStage(2);
          setAnimProgress(48);
          setScanLogs(prev => [...prev, VALIDATION_STAGES[1].log]);
        }, 450),
        window.setTimeout(() => {
          setAnimStage(3);
          setAnimProgress(76);
          setScanLogs(prev => [...prev, VALIDATION_STAGES[2].log]);
        }, 900),
        window.setTimeout(() => {
          setAnimStage(4);
          setAnimProgress(94);
          setScanLogs(prev => [...prev, VALIDATION_STAGES[3].log]);
        }, 1350)
      );
    } else {
      setAnimStage(5);
      setAnimProgress(100);
      setScanLogs(VALIDATION_STAGES.map(s => s.log));
    }

    try {
      const res = await fetch('/api/recon', { cache: 'no-store' });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Recon inspection service returned an error.');
      }

      const elapsed = performance.now() - startedAt;
      const remaining = Math.max(0, minAnimationMs - elapsed);

      if (remaining > 0) {
        await new Promise(resolve => {
          const tid = window.setTimeout(resolve, remaining);
          animTimersRef.current.push(tid);
        });
      }

      if (scrambleInterval) window.clearInterval(scrambleInterval);
      const typed = data as ReconApiResponse;
      setRecon(typed);
      setScrambledIp(typed.visitor.ip);
      setScanLogs(prev => [
        ...prev,
        `[Backend Result] ${typed.visitor.ip} (${typed.visitor.verdict}) · Check ID: ${typed.visitor.checkId}`
      ]);
      setAnimStage(5);
      setAnimProgress(100);
    } catch (err) {
      if (scrambleInterval) window.clearInterval(scrambleInterval);
      setError(err instanceof Error ? err.message : 'Unable to reach connection inspection endpoint.');
      setAnimStage(5);
      setAnimProgress(100);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    runVisitorRecon();
    return () => clearAnimTimers();
  }, [runVisitorRecon]);

  const handleCopyRecon = () => {
    if (!recon) return;
    navigator.clipboard.writeText(JSON.stringify({ serverInspection: recon.visitor, clientTelemetry }, null, 2));
    setCopiedJson(true);
    setTimeout(() => setCopiedJson(false), 2000);
  };

  const handleTargetLookup = async (e?: React.FormEvent, preset?: string) => {
    if (e) e.preventDefault();
    const target = (preset ?? targetInput).trim();
    if (!target) return;
    if (preset) setTargetInput(preset);

    setLookupLoading(true);
    setLookupError('');
    try {
      const res = await fetch('/api/recon/lookup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ target })
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Target lookup failed.');
      }
      setLookupResult(data);
    } catch (err) {
      setLookupError(err instanceof Error ? err.message : 'Lookup request failed.');
      setLookupResult(null);
    } finally {
      setLookupLoading(false);
    }
  };

  const renderCheckIcon = (status: ValidationCheck['status']) => {
    if (status === 'PASS') return <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />;
    if (status === 'WARN') return <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />;
    return <Info className="w-4 h-4 text-cyan-400 shrink-0" />;
  };

  const getStatusColor = (status: ValidationCheck['status']) => {
    if (status === 'PASS') return 'text-emerald-400 border-emerald-500/30';
    if (status === 'WARN') return 'text-amber-300 border-amber-500/30';
    return 'text-cyan-300 border-cyan-500/30';
  };

  const isValidating = animStage < 5;

  return (
    <section id="user-recon" className="py-20 bg-[#050505]/30 border-t border-[#1f1f23] relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-8">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45 }}
          className="flex flex-col md:flex-row md:items-end justify-between pb-6 border-b border-[#1f1f23] gap-4"
        >
          <div>
            <div className="font-mono text-xs text-emerald-400 mb-2 flex items-center gap-2">
              <Radar className="w-4 h-4" />
              <span>Transient Connection Inspection</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              User Recon & IP Validation
            </h2>
            <p className="mt-2 text-sm text-[#94a3b8] max-w-2xl">
              Inspects your own live HTTP connection metadata (IP scope, proxy headers, PTR reverse DNS, and client viewport) strictly in-memory for this session.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={runVisitorRecon}
              disabled={loading || isValidating}
              className="px-4 py-2 rounded bg-[#0f0f12] hover:bg-[#141418] border border-[#1f1f23] hover:border-emerald-500/40 text-xs font-mono text-slate-200 flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-emerald-400 ${isValidating ? 'animate-spin' : ''}`} />
              <span>{isValidating ? 'Inspecting...' : 'Re-Run Inspection'}</span>
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleCopyRecon}
              disabled={!recon || isValidating}
              className="px-4 py-2 rounded bg-emerald-500 hover:bg-emerald-400 text-[#050505] font-bold text-xs font-mono flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
            >
              {copiedJson ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedJson ? 'JSON Copied' : 'Export Own JSON'}</span>
            </motion.button>
          </div>
        </motion.div>

        {/* Privacy & Processing Disclosure Banner */}
        <div className="p-4 rounded bg-[#0f0f12] border border-[#1f1f23] flex items-start gap-3 text-xs font-mono text-[#94a3b8]">
          <Shield className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <div className="text-slate-200 font-semibold">Privacy & Data Handling Disclosure</div>
            <p className="font-sans text-xs text-[#94a3b8] leading-relaxed">
              {recon?.privacyNotice || 'Transient inspection only: your connection IP, request headers, and basic browser context are evaluated solely to display your own session details above. No browser fingerprinting database, persistent visitor log, or cross-visitor IP ledger is stored or shared.'}
            </p>
          </div>
        </div>

        {/* Interactive Visual Pipeline & Server Verification */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.45 }}
          className="bg-[#0f0f12]/90 backdrop-blur-md border border-[#1f1f23] rounded p-6 space-y-5 overflow-hidden"
        >
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#1f1f23] pb-4">
            <div className="flex items-center gap-4">
              {/* Rotating Laser Radar Ring */}
              <div className="relative w-12 h-12 rounded-full bg-[#050505] border border-[#1f1f23] flex items-center justify-center shrink-0">
                <motion.div
                  animate={isValidating ? { rotate: 360 } : { rotate: 0 }}
                  transition={isValidating ? { repeat: Infinity, duration: 1.1, ease: 'linear' } : { duration: 0.3 }}
                  className="absolute inset-0 rounded-full border-2 border-transparent border-t-emerald-400 border-r-cyan-400"
                />
                <Radar className={`w-5 h-5 ${isValidating ? 'text-cyan-300' : 'text-emerald-400'}`} />
              </div>

              <div className="space-y-1">
                <div className="text-xs font-mono text-[#94a3b8]">
                  {isValidating ? 'Visualizing Inspection Pipeline (Simulated Steps)' : 'Backend Inspection Complete'}
                </div>
                <div className="flex flex-wrap items-center gap-2.5 font-mono">
                  <span className="text-lg sm:text-xl font-bold text-emerald-400 tabular-nums">
                    {isValidating ? scrambledIp : (recon?.visitor.ip || scrambledIp)}
                  </span>
                  <span className="text-xs text-[#94a3b8]">·</span>
                  <span className="text-xs font-semibold text-white">
                    {isValidating
                      ? VALIDATION_STAGES[Math.max(0, Math.min(3, animStage - 1))]?.title
                      : (recon?.visitor.verdict || 'Verified')}
                  </span>
                </div>
              </div>
            </div>

            {/* Live Browser -> Edge Proxy -> Server Hop Indicator */}
            <div className="flex items-center gap-2 font-mono text-[11px] shrink-0 relative">
              <motion.div
                animate={animStage === 1 ? { scale: [1, 1.06, 1] } : {}}
                transition={{ duration: 0.45 }}
                className={`px-2.5 py-1.5 rounded border ${animStage >= 1 ? 'bg-[#050505] border-emerald-500/60 text-emerald-400' : 'bg-[#050505] border-[#1f1f23] text-[#94a3b8]'}`}
              >
                Browser
              </motion.div>

              <div className="relative w-7 h-3 flex items-center justify-center">
                <ArrowRight className={`w-3.5 h-3.5 ${animStage >= 2 ? 'text-cyan-400' : 'text-[#2d2d35]'}`} />
                {isValidating && (
                  <motion.span
                    animate={{ x: [-10, 10], opacity: [0, 1, 0] }}
                    transition={{ repeat: Infinity, duration: 0.65, ease: 'linear' }}
                    className="absolute w-1.5 h-1.5 rounded-full bg-cyan-400"
                  />
                )}
              </div>

              <motion.div
                animate={animStage === 2 ? { scale: [1, 1.06, 1] } : {}}
                transition={{ duration: 0.45 }}
                className={`px-2.5 py-1.5 rounded border ${animStage >= 2 ? 'bg-[#050505] border-cyan-500/60 text-cyan-300' : 'bg-[#050505] border-[#1f1f23] text-[#94a3b8]'}`}
              >
                Edge / Proxy
              </motion.div>

              <div className="relative w-7 h-3 flex items-center justify-center">
                <ArrowRight className={`w-3.5 h-3.5 ${animStage >= 4 ? 'text-emerald-400' : 'text-[#2d2d35]'}`} />
                {isValidating && animStage >= 2 && (
                  <motion.span
                    animate={{ x: [-10, 10], opacity: [0, 1, 0] }}
                    transition={{ repeat: Infinity, duration: 0.65, ease: 'linear', delay: 0.2 }}
                    className="absolute w-1.5 h-1.5 rounded-full bg-emerald-400"
                  />
                )}
              </div>

              <motion.div
                animate={animStage >= 4 ? { scale: [1, 1.06, 1] } : {}}
                transition={{ duration: 0.45 }}
                className={`px-2.5 py-1.5 rounded border ${animStage >= 4 ? 'bg-[#050505] border-emerald-500/60 text-emerald-400' : 'bg-[#050505] border-[#1f1f23] text-[#94a3b8]'}`}
              >
                Inspected
              </motion.div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="w-full h-1.5 rounded bg-[#050505] border border-[#1f1f23] overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-emerald-400 via-cyan-400 to-emerald-400 origin-left transition-transform duration-300 ease-out"
                style={{ transform: `scaleX(${animProgress / 100})` }}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {VALIDATION_STAGES.map(stage => {
                const isDone = animStage > stage.id;
                const isCurrent = animStage === stage.id;
                return (
                  <motion.div
                    key={stage.id}
                    animate={isCurrent ? { y: -2 } : { y: 0 }}
                    transition={{ duration: 0.2 }}
                    className={`p-3 rounded border font-mono text-xs transition-colors ${
                      isDone
                        ? 'bg-[#050505] border-emerald-500/45 text-slate-200'
                        : isCurrent
                          ? 'bg-[#141418] border-cyan-400/70 text-white'
                          : 'bg-[#050505] border-[#1f1f23] text-[#94a3b8] opacity-60'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="font-semibold truncate">0{stage.id}. {stage.title}</span>
                      <span className={`text-[10px] font-bold shrink-0 ${isDone ? 'text-emerald-400' : isCurrent ? 'text-cyan-300' : 'text-[#94a3b8]'}`}>
                        {isDone ? 'DONE' : isCurrent ? 'STEP' : 'WAIT'}
                      </span>
                    </div>
                    <div className="text-[11px] text-[#94a3b8] font-sans">
                      {stage.detail}
                    </div>
                  </motion.div>
                );
              })}
            </div>

            <div className="p-3 rounded bg-[#050505] border border-[#1f1f23] font-mono text-[11px] space-y-1 max-h-28 overflow-y-auto">
              <AnimatePresence initial={false}>
                {scanLogs.map((line, i) => (
                  <motion.div
                    key={`${i}-${line}`}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.2 }}
                    className={line.includes('Backend Result') ? 'text-emerald-400 font-semibold' : 'text-[#94a3b8]'}
                  >
                    {line}
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </div>
        </motion.div>

        {error && (
          <div className="p-5 rounded bg-[#0f0f12] border border-rose-500/40 text-rose-300 font-mono text-xs flex items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
            <button
              onClick={runVisitorRecon}
              className="px-3 py-1.5 rounded bg-[#050505] border border-[#1f1f23] text-slate-200 hover:text-white cursor-pointer"
            >
              Retry
            </button>
          </div>
        )}

        <AnimatePresence>
          {recon && !isValidating && (
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-8"
            >
              {/* Top KPI Summary Strip for Current Visitor */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  {
                    label: 'Your Request IP',
                    val: recon.visitor.ip,
                    sub: `${recon.visitor.ipVersion} · ${recon.visitor.isPublicIp ? 'Public Routable' : 'Internal / Loopback'}`,
                    color: 'text-emerald-400'
                  },
                  {
                    label: 'Connection Verdict',
                    val: recon.visitor.verdict,
                    sub: `Check ID: ${recon.visitor.checkId} (ephemeral)`,
                    color: 'text-white',
                    icon: true
                  },
                  {
                    label: 'Network & ASN',
                    val: recon.visitor.geo.isp || 'Unknown ISP',
                    sub: `${recon.visitor.geo.asn || 'N/A'} · ${recon.visitor.geo.country || 'Unknown'}`,
                    color: 'text-white'
                  },
                  {
                    label: 'Transport & Proxy',
                    val: recon.visitor.transport,
                    sub: recon.visitor.cfRay ? 'Edge proxy header present' : 'Direct / Proxy hop',
                    color: 'text-cyan-400'
                  }
                ].map((card, idx) => (
                  <motion.div
                    key={card.label}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.35, delay: idx * 0.06 }}
                    whileHover={{ y: -3 }}
                    className="p-5 rounded bg-[#0f0f12] border border-[#1f1f23] hover:border-emerald-500/40 transition-colors space-y-1.5"
                  >
                    <div className="text-xs font-mono text-[#94a3b8]">{card.label}</div>
                    <div className={`text-lg sm:text-xl font-bold font-mono tabular-nums truncate flex items-center gap-2 ${card.color}`} title={card.val}>
                      {card.icon && <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />}
                      <span className="truncate">{card.val}</span>
                    </div>
                    <div className="text-xs text-[#94a3b8] font-mono truncate">{card.sub}</div>
                  </motion.div>
                ))}
              </div>

              {/* 4-Step Backend-Verified Checks */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {recon.validationChecks.map((check, idx) => (
                  <motion.div
                    key={check.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: 0.1 + idx * 0.05 }}
                    className="p-4 rounded bg-[#0f0f12] border border-[#1f1f23] space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-white">{check.label}</span>
                      <span className={`text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-[#050505] border ${getStatusColor(check.status)} flex items-center gap-1 shrink-0`}>
                        {renderCheckIcon(check.status)}
                        <span>{check.status}</span>
                      </span>
                    </div>
                    <p className="text-xs text-[#94a3b8] font-mono leading-relaxed">
                      {check.detail}
                    </p>
                  </motion.div>
                ))}
              </div>

              {/* Detailed Visitor Telemetry (Server Inspection + Client Context) */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
                <div className="bg-[#0f0f12] border border-[#1f1f23] rounded p-6 flex flex-col justify-between space-y-5">
                  <div className="flex items-center justify-between border-b border-[#1f1f23] pb-3">
                    <div className="flex items-center gap-2.5">
                      <Server className="w-4 h-4 text-emerald-400" />
                      <h3 className="text-base font-bold text-white">Server-Side Connection Metadata</h3>
                    </div>
                    <span className="text-xs font-mono text-[#94a3b8]">Backend Verified</span>
                  </div>

                  <dl className="divide-y divide-[#1f1f23] text-xs font-mono">
                    <div className="py-2.5 flex justify-between gap-4">
                      <dt className="text-[#94a3b8]">Detected IP Address</dt>
                      <dd className="text-emerald-400 font-semibold text-right tabular-nums">{recon.visitor.ip}</dd>
                    </div>
                    <div className="py-2.5 flex justify-between gap-4">
                      <dt className="text-[#94a3b8]">IP Scope & Syntax</dt>
                      <dd className="text-slate-200 text-right">{recon.visitor.ipScope}</dd>
                    </div>
                    <div className="py-2.5 flex justify-between gap-4">
                      <dt className="text-[#94a3b8]">Geo Location (Indicator)</dt>
                      <dd className="text-slate-200 text-right">
                        {[recon.visitor.geo.city, recon.visitor.geo.region, recon.visitor.geo.country].filter(Boolean).join(', ')}
                      </dd>
                    </div>
                    <div className="py-2.5 flex justify-between gap-4">
                      <dt className="text-[#94a3b8]">ISP / Organization</dt>
                      <dd className="text-slate-200 text-right">{recon.visitor.geo.org || recon.visitor.geo.isp || 'N/A'}</dd>
                    </div>
                    <div className="py-2.5 flex justify-between gap-4">
                      <dt className="text-[#94a3b8]">Reverse DNS (PTR)</dt>
                      <dd className="text-slate-200 text-right truncate max-w-[260px]">
                        {recon.visitor.reverseDns.length > 0 ? recon.visitor.reverseDns.join(', ') : 'No PTR record'}
                      </dd>
                    </div>
                    <div className="py-2.5 flex justify-between gap-4">
                      <dt className="text-[#94a3b8]">Forward / Proxy Chain</dt>
                      <dd className="text-slate-200 text-right truncate max-w-[260px]">
                        {recon.visitor.forwardChain.length > 0 ? recon.visitor.forwardChain.join(' -> ') : 'Direct / Single Hop'}
                      </dd>
                    </div>
                    <div className="py-2.5 flex justify-between gap-4">
                      <dt className="text-[#94a3b8]">Edge Proxy Header</dt>
                      <dd className="text-cyan-300 text-right">{recon.visitor.cfRay || 'None Detected'}</dd>
                    </div>
                    <div className="py-2.5 flex justify-between gap-4">
                      <dt className="text-[#94a3b8]">Accept-Language</dt>
                      <dd className="text-slate-200 text-right truncate max-w-[260px]">{recon.visitor.headers.acceptLanguage}</dd>
                    </div>
                  </dl>
                </div>

                <div className="bg-[#0f0f12] border border-[#1f1f23] rounded p-6 flex flex-col justify-between space-y-5">
                  <div className="flex items-center justify-between border-b border-[#1f1f23] pb-3">
                    <div className="flex items-center gap-2.5">
                      <Monitor className="w-4 h-4 text-cyan-400" />
                      <h3 className="text-base font-bold text-white">Local Browser Context</h3>
                    </div>
                    <span className="text-xs font-mono text-[#94a3b8]">Client-Side Only</span>
                  </div>

                  <dl className="divide-y divide-[#1f1f23] text-xs font-mono">
                    <div className="py-2.5 flex justify-between gap-4">
                      <dt className="text-[#94a3b8]">Client Summary</dt>
                      <dd className="text-emerald-400 font-semibold text-right">{recon.visitor.headers.clientSummary}</dd>
                    </div>
                    <div className="py-2.5 flex justify-between gap-4">
                      <dt className="text-[#94a3b8]">Platform Hint</dt>
                      <dd className="text-slate-200 text-right">{recon.visitor.headers.secChPlatform}</dd>
                    </div>
                    <div className="py-2.5 flex justify-between gap-4">
                      <dt className="text-[#94a3b8]">Viewport Dimensions</dt>
                      <dd className="text-slate-200 text-right tabular-nums">{clientTelemetry?.viewport || 'N/A'}</dd>
                    </div>
                    <div className="py-2.5 flex justify-between gap-4">
                      <dt className="text-[#94a3b8]">Local Timezone</dt>
                      <dd className="text-slate-200 text-right">{clientTelemetry?.timezone || 'N/A'}</dd>
                    </div>
                    <div className="py-2.5 flex justify-between gap-4">
                      <dt className="text-[#94a3b8]">Preferred Language</dt>
                      <dd className="text-slate-200 text-right">{clientTelemetry?.language || 'N/A'}</dd>
                    </div>
                    <div className="py-2.5 flex justify-between gap-4">
                      <dt className="text-[#94a3b8]">Network Hint</dt>
                      <dd className="text-slate-200 text-right">{clientTelemetry?.connection || 'N/A'}</dd>
                    </div>
                    <div className="py-2.5 flex justify-between gap-4">
                      <dt className="text-[#94a3b8]">Context & Cookies</dt>
                      <dd className="text-slate-200 text-right">
                        {clientTelemetry?.secureContext} · {clientTelemetry?.cookiesEnabled}
                      </dd>
                    </div>
                  </dl>

                  <div className="p-3 rounded bg-[#050505] border border-[#1f1f23] text-[11px] font-mono text-[#94a3b8] break-all">
                    <span className="text-slate-400 font-semibold block mb-1">Request User-Agent Header:</span>
                    {recon.visitor.headers.userAgent}
                  </div>
                </div>
              </div>

              {/* Safe Passive IP & DNS Indicator Lookup */}
              <div className="bg-[#0f0f12] border border-[#1f1f23] rounded p-6 space-y-5">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-[#1f1f23] pb-4">
                  <div>
                    <h3 className="text-base font-bold text-white flex items-center gap-2">
                      <Globe className="w-4 h-4 text-emerald-400" />
                      <span>Passive IP & DNS Indicator Lookup</span>
                    </h3>
                    <p className="text-xs text-[#94a3b8] mt-1">
                      Inspect public DNS A/AAAA/MX/SPF records and IP ASN classification safely. Active HTTP probing runs only on explicitly allowlisted authorized domains.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
                    <span className="text-[#94a3b8]">Quick Test:</span>
                    {['1.1.1.1', '8.8.8.8', 'cloudflare.com'].map(sample => (
                      <button
                        key={sample}
                        type="button"
                        onClick={() => handleTargetLookup(undefined, sample)}
                        className="px-2.5 py-1 rounded bg-[#050505] border border-[#1f1f23] hover:border-emerald-500/50 text-slate-300 hover:text-emerald-400 transition-colors cursor-pointer"
                      >
                        {sample}
                      </button>
                    ))}
                  </div>
                </div>

                <form onSubmit={e => handleTargetLookup(e)} className="flex flex-col sm:flex-row gap-3">
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 text-[#94a3b8] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={targetInput}
                      onChange={e => setTargetInput(e.target.value)}
                      placeholder="Enter public IP or domain (e.g. 1.1.1.1 or example.com)"
                      className="w-full pl-10 pr-4 py-2.5 rounded bg-[#050505] border border-[#1f1f23] text-xs font-mono text-white placeholder-[#94a3b8] focus:outline-none focus:border-emerald-500/60"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={lookupLoading}
                    className="px-5 py-2.5 rounded bg-emerald-500 hover:bg-emerald-400 text-[#050505] font-bold text-xs font-mono transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
                  >
                    {lookupLoading ? 'Checking...' : 'Run Passive Lookup'}
                  </button>
                </form>

                {lookupError && (
                  <div className="p-3 rounded bg-[#050505] border border-rose-500/40 text-rose-300 text-xs font-mono">
                    {lookupError}
                  </div>
                )}

                {lookupResult && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-5 rounded bg-[#050505] border border-[#1f1f23] space-y-4 font-mono text-xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1f1f23] pb-3">
                      <div>
                        <span className="text-[#94a3b8]">Target: </span>
                        <strong className="text-white text-sm">{lookupResult.target}</strong>
                        <span className="text-[#94a3b8] ml-2">({lookupResult.type.toUpperCase()})</span>
                      </div>
                      <span className={`px-2.5 py-1 rounded border font-bold ${lookupResult.cloudflareIndicator ? 'text-amber-300 border-amber-500/40 bg-[#0f0f12]' : 'text-emerald-400 border-emerald-500/40 bg-[#0f0f12]'}`}>
                        {lookupResult.cloudflareIndicator ? 'Cloudflare / CDN Indicator (ASN/DNS)' : 'No Cloudflare ASN/DNS Indicator'}
                      </span>
                    </div>

                    <p className="text-slate-300 font-sans text-xs">{lookupResult.notes}</p>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {lookupResult.type === 'ip' ? (
                        <>
                          <div className="p-3 rounded bg-[#0f0f12] border border-[#1f1f23] space-y-1">
                            <div className="text-[#94a3b8]">IP Classification</div>
                            <div className="text-emerald-400 font-semibold">{lookupResult.scope}</div>
                          </div>
                          <div className="p-3 rounded bg-[#0f0f12] border border-[#1f1f23] space-y-1">
                            <div className="text-[#94a3b8]">ISP / ASN</div>
                            <div className="text-slate-200">{lookupResult.geo?.isp || 'N/A'} ({lookupResult.geo?.asn || 'N/A'})</div>
                          </div>
                          <div className="p-3 rounded bg-[#0f0f12] border border-[#1f1f23] space-y-1">
                            <div className="text-[#94a3b8]">Reverse DNS</div>
                            <div className="text-slate-200 truncate">
                              {lookupResult.reverseDns && lookupResult.reverseDns.length > 0 ? lookupResult.reverseDns.join(', ') : 'None'}
                            </div>
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="p-3 rounded bg-[#0f0f12] border border-[#1f1f23] space-y-1">
                            <div className="text-[#94a3b8]">Resolved A / AAAA</div>
                            <div className="text-emerald-400 break-all">
                              {lookupResult.resolvedIps?.ipv4.length
                                ? lookupResult.resolvedIps.ipv4.join(', ')
                                : 'No IPv4 A record'}
                            </div>
                            {lookupResult.geo && (
                              <div className="text-[11px] text-[#94a3b8]">
                                {lookupResult.geo.org} · {lookupResult.geo.country}
                              </div>
                            )}
                          </div>

                          <div className="p-3 rounded bg-[#0f0f12] border border-[#1f1f23] space-y-1">
                            <div className="text-[#94a3b8]">MX & SPF Indicators</div>
                            <div className="text-slate-200 break-all">
                              {lookupResult.mxRecords && lookupResult.mxRecords.length > 0
                                ? lookupResult.mxRecords.map(m => m.exchange).slice(0, 2).join(', ')
                                : 'No MX records'}
                            </div>
                            {lookupResult.spfHints && lookupResult.spfHints.length > 0 && (
                              <div className="text-[11px] text-cyan-300 truncate" title={lookupResult.spfHints[0]}>
                                {lookupResult.spfHints[0]}
                              </div>
                            )}
                          </div>

                          <div className="p-3 rounded bg-[#0f0f12] border border-[#1f1f23] space-y-1">
                            <div className="text-[#94a3b8]">HTTP Probe Status</div>
                            {lookupResult.activeProbeAuthorized ? (
                              lookupResult.httpProbe?.reachable ? (
                                <>
                                  <div className="text-slate-200">
                                    HTTP {lookupResult.httpProbe.statusCode} · Server: {lookupResult.httpProbe.server}
                                  </div>
                                  <div className="text-[11px] text-[#94a3b8]">
                                    HSTS: {lookupResult.httpProbe.securityHeaders.hsts ? 'Yes' : 'No'} · CSP: {lookupResult.httpProbe.securityHeaders.csp ? 'Yes' : 'No'}
                                  </div>
                                </>
                              ) : (
                                <div className="text-[#94a3b8]">Authorized target probe unreachable / timed out</div>
                              )
                            ) : (
                              <div className="text-[#94a3b8]">Passive DNS mode only (active HTTPS probing restricted to allowlisted domains)</div>
                            )}
                          </div>
                        </>
                      )}
                    </div>
                  </motion.div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
};
