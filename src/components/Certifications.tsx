import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Terminal, CheckCircle2, ChevronDown, ChevronUp, ShieldCheck } from 'lucide-react';
import { PROFILE_DATA, CertificationItem } from '../data/profile';
import { CyberFingerprintScanner } from './CyberAnimations';

const TRACK_FILTERS = ['All Tracks', 'Web & Logic', 'API Security', 'Edge & Origin', 'Linux & SOC'] as const;

export const Certifications: React.FC = () => {
  const tracks = PROFILE_DATA.certifications as CertificationItem[];
  const [activeTrack, setActiveTrack] = useState<string>('All Tracks');
  const [expandedId, setExpandedId] = useState<string | null>(tracks[0]?.id ?? null);

  const visibleTracks =
    activeTrack === 'All Tracks'
      ? tracks
      : tracks.filter(t => t.trackCategory === activeTrack);

  return (
    <section id="certifications" className="py-12 md:py-14 bg-[#050505]/30 border-t border-[#1f1f23] relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-6">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45 }}
          className="flex flex-col md:flex-row md:items-end justify-between pb-5 border-b border-[#1f1f23] gap-4"
        >
          <div>
            <div className="font-mono text-xs text-emerald-400 tracking-widest uppercase mb-2 flex items-center gap-2">
              <Terminal className="w-4 h-4" />
              <span>Multi-Portal Practical Training</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              Hands-On Lab Training & Portals
            </h2>
          </div>
          <div className="flex items-center gap-4">
            <p className="text-xs font-mono text-[#94a3b8] max-w-md">
              Practical offensive & defensive skills built through extensive hands-on labs across multiple security portals (no formal certifications claimed).
            </p>
            <CyberFingerprintScanner className="hidden md:block w-16 h-16" />
          </div>
        </motion.div>

        {/* Honest Transparency Banner + Interactive Track Filter */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="inline-flex items-center gap-2.5 text-xs font-mono text-slate-300 bg-[#0f0f12] border border-[#1f1f23] px-4 py-2.5 rounded">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>
              Training Focus: <strong className="text-white">Hands-On Labs Across Multiple Security Portals</strong> · Click any card to inspect practiced drills.
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {TRACK_FILTERS.map(filter => {
              const active = activeTrack === filter;
              return (
                <motion.button
                  key={filter}
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  onClick={() => setActiveTrack(filter)}
                  className={`relative px-3.5 py-1.5 rounded text-xs font-mono transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                    active
                      ? 'text-[#050505] font-bold border-emerald-500'
                      : 'bg-[#0f0f12] text-[#94a3b8] hover:text-white border-[#1f1f23]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="lab-training-active-tab"
                      transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                      className="absolute inset-0 rounded bg-emerald-500 -z-0"
                    />
                  )}
                  <span className="relative z-10">{filter}</span>
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* Lab Training Grid — Preserving the Exact Hover Sweep-Sheen Card Animation */}
        <motion.div layout className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <AnimatePresence mode="popLayout">
            {visibleTracks.map((track, idx) => {
              const isExpanded = expandedId === track.id;
              return (
                <motion.div
                  layout
                  key={track.id}
                  initial={{ opacity: 0, scale: 0.95, y: 16 }}
                  whileInView={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  whileHover={{ y: -4 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.4, delay: idx * 0.08 }}
                  className="group relative overflow-hidden bg-[#0f0f12] border border-[#1f1f23] hover:border-emerald-500/50 rounded p-6 transition-colors flex flex-col justify-between space-y-4"
                >
                  {/* Signature Hover Sweep Sheen Animation */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 bg-gradient-to-r from-transparent via-emerald-400/10 to-transparent -skew-x-12 translate-x-0 group-hover:translate-x-[350%] transition-transform duration-700 ease-out"
                  />

                  <div className="space-y-3 relative z-10">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-mono text-emerald-300 font-bold flex items-center gap-1.5 uppercase">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                        <span>{track.status}</span>
                      </span>
                      <span className="text-xs font-mono text-[#94a3b8] tabular-nums">
                        {track.trackCategory} · {track.date}
                      </span>
                    </div>

                    <div>
                      <h3 className="text-lg font-bold text-white font-mono group-hover:text-emerald-300 transition-colors">
                        {track.title}
                      </h3>
                      <div className="text-xs text-emerald-400 font-mono mt-0.5">
                        {track.issuer}
                      </div>
                    </div>

                    <div className="text-[11px] font-mono text-[#94a3b8] pt-1">
                      {track.topics.join(' · ')}
                    </div>
                  </div>

                  {/* Interactive Expandable Lab Drills */}
                  <div className="relative z-10 pt-3 border-t border-[#1f1f23] space-y-3">
                    <button
                      type="button"
                      onClick={() => setExpandedId(isExpanded ? null : track.id)}
                      className="w-full flex items-center justify-between text-xs font-mono text-emerald-400 hover:text-emerald-300 font-semibold cursor-pointer"
                    >
                      <span>{isExpanded ? 'Hide Practiced Lab Drills' : 'Inspect Practiced Lab Drills'}</span>
                      {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </button>

                    <AnimatePresence initial={false}>
                      {isExpanded && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.22 }}
                          className="overflow-hidden"
                        >
                          <div className="space-y-2 pt-1">
                            {track.labDrills.map((drill, dIdx) => (
                              <div
                                key={dIdx}
                                className="p-2.5 rounded bg-[#050505] border border-[#1f1f23] text-xs text-slate-300 flex items-start gap-2"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                                <span>{drill}</span>
                              </div>
                            ))}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
};
