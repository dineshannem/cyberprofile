import React from 'react';
import { motion } from 'motion/react';
import { ShieldCheck, Lock, Check, FileText } from 'lucide-react';
import { PROFILE_DATA, AssessmentExp } from '../data/profile';

export const AssessmentExperience: React.FC = () => {
  const experiences = PROFILE_DATA.assessmentExperiences as AssessmentExp[];

  return (
    <section id="assessments" className="py-12 md:py-14 bg-[#050505]/30 border-t border-[#1f1f23] relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45 }}
          className="flex flex-col md:flex-row md:items-end justify-between mb-7 pb-5 border-b border-[#1f1f23]"
        >
          <div>
            <div className="font-mono text-xs text-emerald-400 tracking-widest uppercase mb-2 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4" />
              <span>Assessment Scope & Methodology</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              Security Assessment Experience
            </h2>
          </div>
          <div className="mt-2 md:mt-0 px-3 py-1.5 rounded bg-[#0f0f12] border border-[#1f1f23] text-emerald-400 font-mono text-xs flex items-center gap-2">
            <Lock className="w-3.5 h-3.5" />
            <span>Confidentiality Compliant</span>
          </div>
        </motion.div>

        {/* Assessment Scope Cards with Alternating Lateral Slide-In */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {experiences.map((exp, cardIdx) => {
            const fromLeft = cardIdx % 2 === 0;
            return (
              <motion.div
                key={exp.id}
                initial={{ opacity: 0, x: fromLeft ? -28 : 28 }}
                whileInView={{ opacity: 1, x: 0 }}
                whileHover={{ y: -3 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.45, delay: (cardIdx % 2) * 0.08 }}
                className="bg-[#0f0f12] border border-[#1f1f23] hover:border-emerald-500/40 rounded p-6 transition-colors flex flex-col justify-between space-y-5"
              >
                <div className="space-y-4">
                  {/* Header info */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1f1f23] pb-3">
                    <span className="text-xs font-mono font-semibold text-emerald-400">
                      {exp.category}
                    </span>
                    <span className="text-[11px] font-mono text-[#94a3b8]">
                      Scope: <strong className="text-slate-200">{exp.scope}</strong>
                    </span>
                  </div>

                  <div>
                    <h3 className="text-xl font-bold text-white font-mono">
                      {exp.title}
                    </h3>
                    <p className="text-xs text-slate-300 mt-2 leading-relaxed">
                      {exp.description}
                    </p>
                  </div>

                  {/* Key Activities with Sequential Checklist Reveal */}
                  <div className="space-y-2">
                    <div className="text-xs font-mono text-[#94a3b8] uppercase tracking-wider">
                      Core Security Testing Activities:
                    </div>
                    <div className="space-y-1.5">
                      {exp.keyActivities.map((act, idx) => (
                        <motion.div
                          key={idx}
                          initial={{ opacity: 0, x: -10 }}
                          whileInView={{ opacity: 1, x: 0 }}
                          viewport={{ once: true, amount: 0.2 }}
                          transition={{ duration: 0.28, delay: 0.1 + idx * 0.05 }}
                          className="flex items-start gap-2 text-xs text-slate-300 font-sans"
                        >
                          <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                          <span>{act}</span>
                        </motion.div>
                      ))}
                    </div>
                  </div>

                  {/* Sanitized Findings Note */}
                  <div className="p-3 rounded bg-[#050505] border border-[#1f1f23] text-xs font-mono space-y-1">
                    <div className="text-[10px] text-emerald-400 uppercase font-bold flex items-center gap-1.5">
                      <FileText className="w-3.5 h-3.5" />
                      <span>Sanitized Outcome Example:</span>
                    </div>
                    <p className="text-slate-300 font-sans text-xs">
                      {exp.findingsSanitized}
                    </p>
                  </div>
                </div>

                {/* Tools Used + Confidentiality Footnote */}
                <div className="pt-3 border-t border-[#1f1f23] flex flex-wrap items-center justify-between gap-3 text-xs font-mono">
                  <div className="text-[11px] text-[#94a3b8]">
                    Tools: <span className="text-slate-300">{exp.toolsUsed.join(' · ')}</span>
                  </div>

                  <div className="text-[10px] text-[#94a3b8] italic">
                    {exp.confidentialityNote}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
