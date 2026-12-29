import React from 'react';
import { motion } from 'motion/react';
import { GraduationCap, Calendar, CheckCircle2 } from 'lucide-react';
import { PROFILE_DATA, EducationItem } from '../data/profile';
import { CyberOrbitalKey } from './CyberAnimations';

export const Education: React.FC = () => {
  const eduList = PROFILE_DATA.education as EducationItem[];

  return (
    <section id="education" className="py-12 md:py-14 bg-[#050505]/30 border-t border-[#1f1f23] relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45 }}
          className="flex flex-col md:flex-row md:items-end justify-between mb-6 pb-5 border-b border-[#1f1f23]"
        >
          <div>
            <div className="font-mono text-xs text-emerald-400 tracking-widest uppercase mb-2 flex items-center gap-2">
              <GraduationCap className="w-4 h-4" />
              <span>Academic Background</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              Education
            </h2>
          </div>
          <div className="mt-2 md:mt-0 flex items-center gap-4">
            <p className="text-xs font-mono text-[#94a3b8] max-w-md">
              B.Tech Electronics &amp; Communication Engineering (ECE) foundations paired with networking, signal systems, and hands-on cybersecurity lab training.
            </p>
            <CyberOrbitalKey size={72} className="hidden md:block" />
          </div>
        </motion.div>

        {/* Education Timeline with Animated Drawing Spine */}
        <div className="relative pl-6 sm:pl-10 space-y-8">
          <motion.div
            initial={{ scaleY: 0 }}
            whileInView={{ scaleY: 1 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.75, ease: 'easeOut' }}
            className="absolute left-2 sm:left-3.5 top-2 bottom-2 w-px bg-gradient-to-b from-emerald-400 via-cyan-400/60 to-transparent origin-top"
          />

          {eduList.map((edu, cardIdx) => (
            <motion.div
              key={edu.id}
              initial={{ opacity: 0, x: 18 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, delay: cardIdx * 0.1 }}
              className="relative bg-[#0f0f12] border border-[#1f1f23] hover:border-emerald-500/40 transition-colors rounded p-6 sm:p-8 space-y-4"
            >
              {/* Timeline Node Marker */}
              <motion.span
                initial={{ scale: 0 }}
                whileInView={{ scale: 1 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.35, delay: 0.15 + cardIdx * 0.1 }}
                className="absolute -left-[21px] sm:-left-[31px] top-8 w-3 h-3 rounded-full bg-emerald-400 ring-4 ring-[#050505]"
              />

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#1f1f23] pb-4">
                <div>
                  <h3 className="text-xl font-bold text-white font-mono">
                    {edu.degree}
                  </h3>
                  <div className="text-sm text-emerald-400 font-mono mt-0.5">
                    {edu.institution}
                  </div>
                </div>

                <div className="flex items-center gap-3 font-mono text-xs text-[#94a3b8]">
                  <div className="flex items-center gap-1 tabular-nums">
                    <Calendar className="w-3.5 h-3.5 text-emerald-400" />
                    <span>{edu.timeline}</span>
                  </div>
                  {edu.score && (
                    <span className="px-2.5 py-1 rounded bg-[#050505] text-emerald-300 border border-[#1f1f23] font-bold tabular-nums">
                      {edu.score}
                    </span>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-xs font-mono text-[#94a3b8] uppercase tracking-wider">
                  Highlights & Key Coursework:
                </div>
                <div className="space-y-2">
                  {edu.highlights.map((hl, idx) => (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, x: -8 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true, amount: 0.2 }}
                      transition={{ duration: 0.25, delay: 0.15 + idx * 0.05 }}
                      className="flex items-start gap-2 text-xs text-slate-300 font-sans"
                    >
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <span>{hl}</span>
                    </motion.div>
                  ))}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
