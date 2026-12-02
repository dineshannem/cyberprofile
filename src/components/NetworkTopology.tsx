import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Network, ShieldCheck, Server, Database, Globe, Lock, Cpu, AlertTriangle } from 'lucide-react';

export const NetworkTopology: React.FC = () => {
  const [selectedNode, setSelectedNode] = useState<number>(1);
  const [packetIndex, setPacketIndex] = useState<number>(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setPacketIndex(prev => (prev + 1) % 5);
    }, 1100);
    return () => window.clearInterval(timer);
  }, []);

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
      title: 'Cloudflare WAF & Edge Proxy',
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
    <section id="topology" className="py-20 bg-[#050505]/30 border-t border-[#1f1f23] relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45 }}
          className="flex flex-col md:flex-row md:items-end justify-between mb-10 pb-6 border-b border-[#1f1f23] gap-4"
        >
          <div>
            <div className="font-mono text-xs text-emerald-400 mb-2 flex items-center gap-2">
              <Network className="w-4 h-4" />
              <span>Interactive Architecture</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              Security Defense In-Depth Topology
            </h2>
          </div>
          <p className="text-xs font-mono text-[#94a3b8] max-w-md">
            Interactive inspection of attack surfaces and defensive controls across edge WAF, proxy, application server, API gateway, and database layers.
          </p>
        </motion.div>

        {/* Nodes Pipeline Bar with Live Animated Packet Hop */}
        <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-5 gap-3 mb-8">
          {nodes.map(node => {
            const isSelected = selectedNode === node.id;
            const hasLivePacket = packetIndex === node.id;
            return (
              <motion.button
                key={node.id}
                whileHover={{ y: -3 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setSelectedNode(node.id)}
                className={`p-4 rounded text-left font-mono transition-colors border flex flex-col justify-between space-y-3 relative overflow-hidden cursor-pointer ${
                  isSelected
                    ? 'bg-[#141418] border-emerald-500 text-emerald-300'
                    : hasLivePacket
                      ? 'bg-[#0f0f12] border-cyan-500/50 text-slate-200'
                      : 'bg-[#0f0f12] border-[#1f1f23] text-[#94a3b8] hover:border-slate-700 hover:text-slate-200'
                }`}
              >
                {hasLivePacket && (
                  <motion.div
                    layoutId="topology-packet-bar"
                    className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-emerald-400 via-cyan-400 to-emerald-400"
                    transition={{ duration: 0.35 }}
                  />
                )}

                <div className="flex items-center justify-between">
                  <div className="p-2 rounded bg-[#050505] border border-[#1f1f23]">
                    {node.icon}
                  </div>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded bg-[#050505] border ${hasLivePacket ? 'border-cyan-500/50 text-cyan-300' : 'border-[#1f1f23] text-[#94a3b8]'}`}>
                    0{node.id + 1}
                  </span>
                </div>

                <div>
                  <div className="text-xs font-bold text-white truncate">
                    {node.title}
                  </div>
                  <div className="text-[10px] text-emerald-400 mt-0.5">
                    {hasLivePacket ? 'Inspecting Hop' : node.tag}
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>

        {/* Selected Layer Inspection Box */}
        <AnimatePresence mode="wait">
          <motion.div
            key={currentNode.id}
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
                LAYER SELECTED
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
