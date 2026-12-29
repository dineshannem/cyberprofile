import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Network,
  ShieldCheck,
  Server,
  Database,
  Globe,
  Lock,
  Cpu,
  AlertTriangle,
  ShieldAlert,
  Play,
  Pause
} from 'lucide-react';
import { CyberRadarVisual } from './CyberRadarVisual';

interface AttackScenario {
  id: 'normal' | 'header-spoof' | 'price-tamper' | 'origin-probe';
  label: string;
  interceptLayer: number;
  verdict: string;
  summary: string;
}

const SCENARIOS: AttackScenario[] = [
  {
    id: 'normal',
    label: 'Normal HTTPS Flow',
    interceptLayer: 4,
    verdict: 'ALLOWED · End-to-End Verified',
    summary: 'Clean TLS 1.3 traffic passes WAF CRS, app RBAC, JWT auth validation, and parameterized DB execution.'
  },
  {
    id: 'header-spoof',
    label: 'Simulate X-Original-URL',
    interceptLayer: 1,
    verdict: 'BLOCKED at Layer 02 (Edge WAF)',
    summary: 'Edge reverse proxy strips untrusted X-Original-URL / X-Rewrite-URL headers and canonicalizes paths before routing.'
  },
  {
    id: 'price-tamper',
    label: 'Simulate Price Tamper',
    interceptLayer: 3,
    verdict: 'REJECTED at Layer 04 (API Gateway)',
    summary: 'API validation rejects client-supplied overrideAmount and recomputes authoritative totals from server catalog records.'
  },
  {
    id: 'origin-probe',
    label: 'Simulate Direct Origin Hit',
    interceptLayer: 1,
    verdict: 'DROPPED at Origin Firewall (mTLS)',
    summary: 'Direct non-CDN socket requests are dropped by IP allowlisting and Authenticated Origin Pulls.'
  }
];

export const NetworkTopology: React.FC = () => {
  const [selectedNode, setSelectedNode] = useState<number>(1);
  const [packetIndex, setPacketIndex] = useState<number>(0);
  const [activeScenarioId, setActiveScenarioId] = useState<AttackScenario['id']>('normal');
  const [traceRunning, setTraceRunning] = useState<boolean>(true);

  const activeScenario = SCENARIOS.find(s => s.id === activeScenarioId) || SCENARIOS[0];

  useEffect(() => {
    if (!traceRunning) return;
    const timer = window.setInterval(() => {
      setPacketIndex(prev => (prev + 1) % (activeScenario.interceptLayer + 1));
    }, 950);
    return () => window.clearInterval(timer);
  }, [traceRunning, activeScenario.interceptLayer]);

  const handleSelectScenario = (scenario: AttackScenario) => {
    setActiveScenarioId(scenario.id);
    setSelectedNode(scenario.interceptLayer);
    setPacketIndex(0);
    setTraceRunning(true);
  };

  const nodes = [
    {
      id: 0,
      title: 'Untrusted Client / Traffic',
      icon: <Globe className="w-5 h-5 text-cyan-400" />,
      tag: 'Edge Traffic',
      inspect: 'Inbound requests originating from external browsers, mobile apps, or automated HTTP tools across public networks.',
      attackSurface: 'Credential stuffing, automated enumeration, spoofed client IP headers (X-Forwarded-For), and protocol downgrade attempts.',
      controls: ['IP Reputation Check', 'Rate Throttling', 'TLS 1.3 Encryption Handshake', 'Strict Header Sanitization']
    },
    {
      id: 1,
      title: 'Edge WAF & Proxy Firewall',
      icon: <ShieldCheck className="w-5 h-5 text-emerald-400" />,
      tag: 'Security Perimeter',
      inspect: 'Inspects HTTP payload headers, URL normalization, and cookies before forwarding validated traffic to origin infrastructure.',
      attackSurface: 'Direct-to-origin IP bypasses if firewalls are misconfigured, rewrite-header overrides, and WAF parser mismatches.',
      controls: ['OWASP Core Rule Set (CRS)', 'Origin IP Allowlisting', 'Security Header Injection (CSP/HSTS)', 'Authenticated Origin Pulls']
    },
    {
      id: 2,
      title: 'Web Application Server',
      icon: <Server className="w-5 h-5 text-teal-400" />,
      tag: 'Application Layer',
      inspect: 'Executes e-commerce business logic, manages authenticated session state, and enforces role-based access rules.',
      attackSurface: '403 path-normalization inconsistencies, XSS/CSRF vectors, broken session revocation, and verbose framework banners.',
      controls: ['Role-Based Access Control (RBAC)', 'CSRF Token Validation', 'Input & Output Encoding', 'Secure Cookie Attributes']
    },
    {
      id: 3,
      title: 'API Gateway & Auth Proxy',
      icon: <Cpu className="w-5 h-5 text-cyan-400" />,
      tag: 'API Perimeter',
      inspect: 'Validates JWT/OAuth tokens, enforces object-level authorization (BOLA/IDOR), and checks schema allowlists.',
      attackSurface: 'Checkout price tampering, horizontal BOLA across order IDs, JSON mass assignment, and unthrottled OTP verification APIs.',
      controls: ['JWT Signature Verification', 'Object Ownership Enforcement', 'Sliding-Window Rate Limits', 'Strict DTO Schema Validation']
    },
    {
      id: 4,
      title: 'Database & Data Storage',
      icon: <Database className="w-5 h-5 text-emerald-400" />,
      tag: 'Data Persistence',
      inspect: 'Stores customer accounts, catalog prices, and order ledgers using parameterized queries and least-privilege roles.',
      attackSurface: 'SQL/NoSQL injection paths, over-privileged service accounts, unencrypted backups, and missing audit trails.',
      controls: ['Parameterized Queries', 'Least-Privilege DB Roles', 'Encryption at Rest', 'Immutable Audit Logs']
    }
  ];

  const currentNode = nodes[selectedNode];

  return (
    <section id="topology" className="py-12 md:py-14 bg-[#050505]/30 border-t border-[#1f1f23] relative overflow-hidden">
      <CyberRadarVisual
        size={340}
        className="hidden lg:flex absolute -top-16 -right-16 opacity-20 z-0"
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45 }}
          className="flex flex-col md:flex-row md:items-end justify-between mb-6 pb-5 border-b border-[#1f1f23] gap-4"
        >
          <div>
            <div className="font-mono text-xs text-emerald-400 mb-2 flex items-center gap-2">
              <Network className="w-4 h-4" />
              <span>Interactive Architecture Simulator</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              Security Defense In-Depth Topology
            </h2>
          </div>
          <p className="text-xs font-mono text-[#94a3b8] max-w-md">
            Trigger simulated attack probes below or click any layer to inspect attack surfaces and defensive controls.
          </p>
        </motion.div>

        {/* Interactive Traffic / Attack Simulation Bar */}
        <div className="mb-6 p-4 rounded bg-[#0f0f12] border border-[#1f1f23] flex flex-col lg:flex-row lg:items-center justify-between gap-4 font-mono text-xs">
          <div className="flex flex-wrap items-center gap-2">
            {SCENARIOS.map(sc => {
              const active = sc.id === activeScenarioId;
              return (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() => handleSelectScenario(sc)}
                  className={`px-3 py-1.5 rounded border transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5 ${
                    active
                      ? sc.id === 'normal'
                        ? 'bg-emerald-500 text-[#050505] border-emerald-500 font-bold'
                        : 'bg-amber-500/20 text-amber-300 border-amber-500 font-bold'
                      : 'bg-[#050505] text-[#94a3b8] hover:text-white border-[#1f1f23]'
                  }`}
                >
                  {sc.id !== 'normal' && <ShieldAlert className="w-3.5 h-3.5" />}
                  <span>{sc.label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between lg:justify-end gap-3">
            <span className={activeScenarioId === 'normal' ? 'text-emerald-400' : 'text-amber-300 font-semibold'}>
              {activeScenario.verdict}
            </span>
            <button
              type="button"
              onClick={() => setTraceRunning(prev => !prev)}
              className="px-2.5 py-1.5 rounded bg-[#050505] border border-[#1f1f23] hover:border-emerald-500/40 text-slate-300 flex items-center gap-1 cursor-pointer shrink-0"
            >
              {traceRunning ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
              <span>{traceRunning ? 'Pause' : 'Play'}</span>
            </button>
          </div>
        </div>

        {/* Nodes Pipeline Bar with Live Animated Packet Hop */}
        <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-5 gap-3 mb-6">
          {nodes.map(node => {
            const isSelected = selectedNode === node.id;
            const hasLivePacket = packetIndex === node.id;
            const isInterceptPoint = activeScenarioId !== 'normal' && activeScenario.interceptLayer === node.id;
            return (
              <motion.button
                key={node.id}
                type="button"
                whileHover={{ y: -3 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setSelectedNode(node.id)}
                className={`p-4 rounded text-left font-mono transition-colors border flex flex-col justify-between space-y-3 relative overflow-hidden cursor-pointer ${
                  isInterceptPoint
                    ? 'bg-[#141418] border-amber-500 text-amber-200'
                    : isSelected
                      ? 'bg-[#141418] border-emerald-500 text-emerald-300'
                      : hasLivePacket
                        ? 'bg-[#0f0f12] border-cyan-500/50 text-slate-200'
                        : 'bg-[#0f0f12] border-[#1f1f23] text-[#94a3b8] hover:border-slate-700 hover:text-slate-200'
                }`}
              >
                {hasLivePacket && (
                  <motion.div
                    layoutId="topology-packet-bar"
                    className={`absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r ${
                      isInterceptPoint ? 'from-amber-400 via-rose-400 to-amber-400' : 'from-emerald-400 via-cyan-400 to-emerald-400'
                    }`}
                    transition={{ duration: 0.35 }}
                  />
                )}

                <div className="flex items-center justify-between">
                  <div className="p-2 rounded bg-[#050505] border border-[#1f1f23]">
                    {node.icon}
                  </div>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded bg-[#050505] border ${
                    isInterceptPoint
                      ? 'border-amber-500/60 text-amber-300'
                      : hasLivePacket
                        ? 'border-cyan-500/50 text-cyan-300'
                        : 'border-[#1f1f23] text-[#94a3b8]'
                  }`}>
                    0{node.id + 1}
                  </span>
                </div>

                <div>
                  <div className="text-xs font-bold text-white truncate">
                    {node.title}
                  </div>
                  <div className={`text-[10px] mt-0.5 ${isInterceptPoint ? 'text-amber-300' : 'text-emerald-400'}`}>
                    {isInterceptPoint ? 'Intercepted Here' : hasLivePacket ? 'Inspecting Hop' : node.tag}
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>

        {/* Selected Layer Inspection Box */}
        <AnimatePresence mode="wait">
          <motion.div
            key={`${currentNode.id}-${activeScenarioId}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22 }}
            className="bg-[#0f0f12] border border-[#1f1f23] rounded p-6 sm:p-8 font-mono space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1f1f23] pb-4">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded bg-[#050505] border border-[#1f1f23]">
                  {currentNode.icon}
                </div>
                <div>
                  <h3 className="text-lg sm:text-xl font-bold text-white">
                    Layer 0{currentNode.id + 1}: {currentNode.title}
                  </h3>
                  <span className="text-xs text-emerald-400">{currentNode.tag} Inspection Boundary</span>
                </div>
              </div>

              <span className="px-3 py-1 rounded bg-[#050505] border border-[#1f1f23] text-emerald-300 text-xs">
                {activeScenario.summary}
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="p-4 rounded bg-[#050505] border border-[#1f1f23] space-y-1.5">
                <div className="text-xs text-emerald-400 font-bold">Architectural Role</div>
                <p className="text-slate-300 text-xs sm:text-sm font-sans leading-relaxed">
                  {currentNode.inspect}
                </p>
              </div>
              <div className="p-4 rounded bg-[#050505] border border-[#1f1f23] space-y-1.5">
                <div className="text-xs text-amber-400 font-bold flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  <span>Attack Surface & Threat Vectors</span>
                </div>
                <p className="text-slate-300 text-xs sm:text-sm font-sans leading-relaxed">
                  {currentNode.attackSurface}
                </p>
              </div>
            </div>

            <div className="space-y-2 pt-2">
              <div className="text-xs text-[#94a3b8] font-bold">
                Layer Security Controls & Audit Rules:
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2">
                {currentNode.controls.map((ctrl, idx) => (
                  <div key={idx} className="p-3 rounded bg-[#050505] border border-[#1f1f23] text-xs text-slate-200 flex items-center gap-2">
                    <Lock className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span>{ctrl}</span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
};
