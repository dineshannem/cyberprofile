import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { Shield, Lock, Unlock, Terminal, FileCode2, Cpu, ArrowRight } from 'lucide-react';
import { SecurityLabDefinition } from '../data/securityLabs';
import { LabWorkbench } from './LabWorkbench';

interface EntryLabGateProps {
  assignedLab: SecurityLabDefinition;
  onUnlock: (solvedLabId: string) => void;
}

export const EntryLabGate: React.FC<EntryLabGateProps> = ({ assignedLab, onUnlock }) => {
  const [granted, setGranted] = useState(false);
  const unlockTimerRef = useRef<number | null>(null);

  useEffect(() => {
    setGranted(false);
    return () => {
      if (unlockTimerRef.current !== null) {
        window.clearTimeout(unlockTimerRef.current);
      }
    };
  }, [assignedLab.id]);

  const triggerImmediateEntry = (labId: string) => {
    if (unlockTimerRef.current !== null) {
      window.clearTimeout(unlockTimerRef.current);
      unlockTimerRef.current = null;
    }
    window.scrollTo({ top: 0 });
    onUnlock(labId);
  };

  const handleLabSolved = (labId: string) => {
    if (granted) return;
    setGranted(true);
    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const delayMs = reducedMotion ? 150 : 850;
    unlockTimerRef.current = window.setTimeout(() => {
      triggerImmediateEntry(labId);
    }, delayMs);
  };

  return (
    <div className="relative z-10 min-h-screen flex flex-col justify-between">
      {/* Compact Entry Header */}
      <header className="border-b border-[#1f1f23] bg-[#050505]/75 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-8 h-8 rounded bg-[#0f0f12] border border-[#1f1f23] flex items-center justify-center shrink-0">
              <Shield className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-bold text-white tracking-tight truncate">
                Annem Dinesh Kumar Reddy
              </div>
              <div className="text-[11px] font-mono text-[#94a3b8] truncate">
                Cybersecurity Portfolio · Security Clearance Gate
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 font-mono text-xs shrink-0">
            {granted ? (
              <span className="text-emerald-400 inline-flex items-center gap-1.5 font-semibold">
                <Unlock className="w-3.5 h-3.5" />
                <span>Clearance Granted</span>
              </span>
            ) : (
              <span className="text-amber-300 inline-flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Locked Until Solved ·</span>
                <span>{assignedLab.code}</span>
              </span>
            )}
          </div>
        </div>
      </header>

      {/* Main Entry Gate Grid */}
      <main className="flex-1 flex items-center py-10 sm:py-14">
        <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            {/* Left Column: Mission Briefing & Unlocked Scope */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-5 space-y-6"
            >
              <div className="space-y-3">
                <div className="font-mono text-xs text-emerald-400 flex items-center gap-2">
                  <Terminal className="w-4 h-4" />
                  <span>Interactive Security Challenge · {assignedLab.difficulty} Level</span>
                </div>

                <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight leading-[1.12]">
                  Verify Security Clearance to Enter Portfolio
                </h1>

                <p className="text-sm text-slate-300 leading-relaxed">
                  Every visit assigns one randomized simple-to-medium web security lab inspired by real vulnerability disclosures. Complete the challenge below to unlock the full portfolio.
                </p>
              </div>

              {/* Lab Scenario Briefing */}
              <div className="bg-[#0f0f12]/90 border border-[#1f1f23] rounded p-5 space-y-3">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-cyan-300 font-semibold">Scenario Briefing</span>
                  <span className="text-[#94a3b8]">
                    {assignedLab.code} · {assignedLab.difficulty}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  {assignedLab.briefing}
                </p>
                <div className="pt-3 border-t border-[#1f1f23] text-[11px] font-mono text-[#94a3b8] leading-relaxed">
                  Strict Gate Rule: This session is locked to <span className="text-white">{assignedLab.code}</span> until solved. You have unlimited retries, and progressive hints unlock after 2 attempts.
                </div>
              </div>

              {/* Inside the Portfolio Summary */}
              <div className="bg-[#0f0f12]/90 border border-[#1f1f23] rounded p-5 space-y-3.5">
                <div className="text-xs font-mono text-white font-semibold">
                  Unlocked Inside Portfolio
                </div>

                <div className="space-y-3 text-xs">
                  <div className="flex items-start gap-3">
                    <FileCode2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <div>
                      <div className="text-slate-200 font-semibold">
                        168 Real Vulnerability &amp; Recon Reports
                      </div>
                      <div className="text-[#94a3b8] leading-relaxed">
                        Live-synced bug disclosures across 34 target scopes with PoC methodology and remediation notes.
                      </div>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Cpu className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                    <div>
                      <div className="text-slate-200 font-semibold">
                        Rotating Practice Labs &amp; Linux Recon Shell
                      </div>
                      <div className="text-[#94a3b8] leading-relaxed">
                        Test all 6 rotating labs, explore the network topology map, and inspect interactive background themes.
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Right Column: Interactive Security Lab Workbench */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-7 space-y-4"
            >
              {granted && (
                <div className="p-4 rounded bg-emerald-950/45 border border-emerald-500/60 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 text-xs font-mono text-emerald-200">
                    <Unlock className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Clearance verified — unlocking Annem Dinesh&apos;s cybersecurity portfolio...</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => triggerImmediateEntry(assignedLab.id)}
                    className="px-3.5 py-1.5 rounded bg-emerald-500 hover:bg-emerald-400 text-[#050505] font-mono text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>Enter Now</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              <LabWorkbench
                lab={assignedLab}
                isSolved={granted}
                onSolve={handleLabSolved}
                submitLabel="Verify & Enter Portfolio"
              />
            </motion.div>
          </div>
        </div>
      </main>

      {/* Compact Footer */}
      <footer className="border-t border-[#1f1f23] bg-[#050505]/75 py-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-[#94a3b8]">
          <span>Sandboxed Defensive Security Assessment Gate</span>
          <span>100% Client-Side Safe Simulation · Unlimited Retries</span>
        </div>
      </footer>
    </div>
  );
};
