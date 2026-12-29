import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Clock, Calendar, Zap } from 'lucide-react';
import { PROFILE_DATA } from '../data/profile';
import { calculateCybersecurityExperience } from '../utils/experience';
import { CyberRadarVisual } from './CyberRadarVisual';

export const ExperienceCounter: React.FC = () => {
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const exp = calculateCybersecurityExperience(PROFILE_DATA.personal.careerStartDate, now);

  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  const seconds = String(now.getSeconds()).padStart(2, '0');

  // Never show a "0 Years" metric tile when elapsed duration is under 1 full year
  const durationTiles = [
    ...(exp.years > 0
      ? [{ val: exp.years, label: exp.years === 1 ? 'Year' : 'Years', color: 'text-emerald-400' }]
      : []),
    { val: exp.months, label: exp.months === 1 ? 'Month' : 'Months', color: 'text-emerald-400' },
    { val: exp.days, label: exp.days === 1 ? 'Day' : 'Days', color: 'text-emerald-400' },
    { val: exp.totalDays, label: 'Total Days', color: 'text-cyan-400' }
  ];

  return (
    <section id="experience" className="py-10 md:py-12 bg-[#050505]/30 border-y border-[#1f1f23] relative overflow-hidden">
      <CyberRadarVisual
        size={420}
        showShieldCore={false}
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-20 z-0"
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.45 }}
          className="text-center max-w-3xl mx-auto mb-6"
        >
          <div className="inline-flex items-center gap-2 font-mono text-xs text-emerald-400 mb-3">
            <Clock className="w-4 h-4" />
            <span>Dynamic Research Tenure</span>
          </div>

          <h2 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
            Cybersecurity Research Tenure
          </h2>

          <p className="mt-2 text-sm sm:text-base text-[#94a3b8]">
            Calculated dynamically from <span className="text-emerald-400 font-mono font-semibold">March 2, 2026</span> — tracking continuous cybersecurity engineering at{' '}
            <a
              href={PROFILE_DATA.personal.companyWebsite}
              target="_blank"
              rel="noopener noreferrer"
              className="text-cyan-300 hover:text-cyan-200 underline underline-offset-4 font-mono"
            >
              Rednek (rednek.in)
            </a>.
          </p>
        </motion.div>

        {/* Primary Display Box */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5 }}
          className="max-w-4xl mx-auto bg-[#0f0f12]/95 border border-[#1f1f23] rounded p-5 sm:p-6 relative overflow-hidden"
        >
          {/* Subtle animated sweep line */}
          <motion.div
            aria-hidden="true"
            initial={{ x: '-100%' }}
            animate={{ x: '220%' }}
            transition={{ duration: 4.5, repeat: Infinity, ease: 'linear', repeatDelay: 1.5 }}
            className="pointer-events-none absolute top-0 left-0 w-1/2 h-px bg-gradient-to-r from-transparent via-emerald-400/70 to-transparent"
          />

          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#1f1f23] pb-4 mb-6 font-mono text-xs">
            <div className="flex items-center gap-2 text-slate-300">
              <Calendar className="w-4 h-4 text-emerald-400" />
              <span>Start Date: <strong className="text-emerald-400">March 2, 2026</strong></span>
            </div>

            <div className="text-[#94a3b8] tabular-nums">
              Current Clock: <strong className="text-slate-200">{now.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })} · {hours}:{minutes}:{seconds}</strong>
            </div>
          </div>

          <div className="text-center py-4 my-2">
            <div className="text-xs font-mono text-[#94a3b8] mb-2">
              Exact Active Duration
            </div>
            <div className="text-3xl sm:text-5xl lg:text-6xl font-extrabold font-mono text-emerald-400 tracking-tight tabular-nums">
              {exp.formatted}
            </div>
            <div className="mt-3 text-slate-300 font-mono text-xs">
              {exp.sinceText} · <span className="tabular-nums text-emerald-400">{exp.totalDays}</span> Total Days Elapsed · <a href={PROFILE_DATA.personal.companyWebsite} target="_blank" rel="noopener noreferrer" className="text-white font-semibold hover:text-emerald-400 underline underline-offset-2">Employee @ Rednek</a>
            </div>
          </div>

          <div className={`grid grid-cols-1 sm:grid-cols-3 ${durationTiles.length === 4 ? 'md:grid-cols-4' : 'md:grid-cols-3'} gap-4 mt-8 pt-6 border-t border-[#1f1f23]`}>
            {durationTiles.map((item, idx) => (
              <motion.div
                key={item.label}
                whileHover={{ y: -3 }}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.35, delay: idx * 0.05 }}
                className="p-4 rounded bg-[#050505] border border-[#1f1f23] hover:border-emerald-500/40 transition-colors text-center font-mono"
              >
                <div className={`text-2xl sm:text-3xl font-extrabold tabular-nums ${item.color}`}>
                  {item.val}
                </div>
                <div className="text-xs text-[#94a3b8] mt-1 font-medium">
                  {item.label}
                </div>
              </motion.div>
            ))}
          </div>

          <div className="mt-6 text-center font-mono text-[11px] text-[#94a3b8] flex items-center justify-center gap-2">
            <Zap className="w-3.5 h-3.5 text-emerald-400" />
            <span>Auto-calculates exact calendar duration across leap years and month boundaries.</span>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
