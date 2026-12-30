import React, { useState } from 'react';
import { motion } from 'motion/react';
import { UserCheck, Shield, Globe, CheckCircle2 } from 'lucide-react';
import { PROFILE_DATA } from '../data/profile';
import { CyberLockPulse } from './CyberAnimations';

const PORTRAIT_IMAGE_URL = '/assets/aistudio/Picsart_23-10-05_17-56-06-320_d7239b91.jpg';

interface AboutProps {
  isHighlighted?: boolean;
}

export const About: React.FC<AboutProps> = ({ isHighlighted = false }) => {
  const [portraitFailed, setPortraitFailed] = useState(false);

  return (
    <section
      id="about"
      data-highlighted={isHighlighted ? 'true' : 'false'}
      className="py-12 md:py-14 relative bg-[#050505]/30 border-t border-[#1f1f23] overflow-hidden"
    >
      {/* Distinct About highlight: Emerald biometric laser sweep & top aura */}
      <div className="section-highlight-rail" aria-hidden="true">
        <div className="about-highlight-beam h-full w-1/3 bg-gradient-to-r from-transparent via-emerald-400 to-cyan-300/0" />
      </div>
      <div
        aria-hidden="true"
        className="section-highlight-aura bg-gradient-to-b from-emerald-500/[0.11] via-emerald-500/[0.03] to-transparent"
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45 }}
          className="flex flex-col md:flex-row md:items-end justify-between mb-8 pb-5 border-b border-[#1f1f23]"
        >
          <div>
            <div className="font-mono text-xs text-emerald-400 mb-2 flex items-center gap-2">
              <UserCheck className="w-4 h-4" />
              <span>Researcher Profile</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              About Annem Dinesh Kumar Reddy
            </h2>
          </div>
          <div className="mt-4 md:mt-0 flex items-center gap-4">
            <div className="font-mono text-xs text-[#94a3b8]">
              Employee @{' '}
              <a
                href={PROFILE_DATA.personal.companyWebsite}
                target="_blank"
                rel="noopener noreferrer"
                className="text-emerald-400 hover:text-emerald-300 underline underline-offset-4 font-semibold"
              >
                Rednek (rednek.in)
              </a>
              {' · '}
              <span className="text-cyan-300">B.Tech ECE (2021–2025)</span>
            </div>
            <CyberLockPulse className="hidden sm:block w-16 h-16" />
          </div>
        </motion.div>

        {/* Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Main Description */}
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.12 }}
            transition={{ type: 'spring', stiffness: 260, damping: 24 }}
            className="lg:col-span-7 flex flex-col justify-between gap-5"
          >
            <motion.div
              whileHover={{ y: -5, scale: 1.01 }}
              transition={{ type: 'spring', stiffness: 320, damping: 22 }}
              className="cyber-card p-6 rounded space-y-4"
            >
              <h3 className="text-xl font-bold text-white flex items-center gap-2">
                <Shield className="w-5 h-5 text-emerald-400" />
                <span>Cybersecurity Employee & ECE Engineering Background</span>
              </h3>

              <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
                {PROFILE_DATA.about.summary}
              </p>

              <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
                As a B.Tech Electronics and Communication Engineering (ECE, 2021–2025) student who transitioned into offensive security via multiple hands-on lab portals, I pair API-level fuzzing in Postman with edge proxy/origin verification to deliver clear remediation guidance. During my tenure at Rednek, I also earned Employee of the Month and Employee of the Quarter recognition and received a 5 to 8 hike within a 10-month period.
              </p>
            </motion.div>

            {/* Target Application Scopes */}
            <motion.div
              whileHover={{ y: -4, scale: 1.008 }}
              transition={{ type: 'spring', stiffness: 320, damping: 22 }}
              className="cyber-card bg-[#0f0f12] p-6 rounded border border-[#1f1f23] space-y-4"
            >
              <h4 className="text-sm font-mono font-bold text-emerald-400 flex items-center gap-2">
                <Globe className="w-4 h-4 text-emerald-400" />
                <span>Primary Assessment Domains & Targets</span>
              </h4>

              <p className="text-xs text-[#94a3b8]">
                Authorized assessments and responsible vulnerability disclosures across modern web and API stacks:
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                {PROFILE_DATA.about.targetApplications.map((app, idx) => {
                  const isLastOdd =
                    PROFILE_DATA.about.targetApplications.length % 2 === 1 &&
                    idx === PROFILE_DATA.about.targetApplications.length - 1;
                  return (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, scale: 0.94, y: 10 }}
                      whileInView={{ opacity: 1, scale: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.1 }}
                      whileHover={{ y: -3, scale: 1.02 }}
                      transition={{ type: 'spring', stiffness: 320, damping: 22, delay: idx * 0.03 }}
                      className={`p-3 rounded bg-[#050505] border border-[#1f1f23] hover:border-emerald-500/50 text-xs font-mono text-slate-200 flex items-center gap-2.5 transition-colors ${
                        isLastOdd ? 'sm:col-span-2' : ''
                      }`}
                    >
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      <span>{app}</span>
                    </motion.div>
                  );
                })}
              </div>

              <div className="pt-2 text-[11px] font-mono text-[#94a3b8] border-t border-[#1f1f23]">
                Specific merchant domains, program identifiers, and sensitive payloads are sanitized for NDA and responsible disclosure compliance.
              </div>
            </motion.div>
          </motion.div>

          {/* Editorial Portrait + 4 Core Pillars Sidebar */}
          <div className="lg:col-span-5 space-y-5">
            {/* Editorial Portrait Card */}
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.15 }}
              whileHover={{ y: -5, scale: 1.015 }}
              transition={{ type: 'spring', stiffness: 280, damping: 22 }}
              className="cyber-card group rounded bg-[#0f0f12] border border-[#1f1f23] hover:border-emerald-500/50 overflow-hidden transition-colors"
            >
              <div className="relative aspect-[16/10] overflow-hidden bg-[#0a0a0d]">
                {portraitFailed ? (
                  <div className="w-full h-full flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#0f0f12] to-[#050505] p-6">
                    <UserCheck className="w-9 h-9 text-emerald-400/75" />
                    <span className="font-mono text-xs text-slate-300">
                      {PROFILE_DATA.personal.fullName}
                    </span>
                  </div>
                ) : (
                  <img
                    src={PORTRAIT_IMAGE_URL}
                    alt="Annem Dinesh Kumar Reddy — Cybersecurity Engineer at Rednek"
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    onError={() => setPortraitFailed(true)}
                    className="w-full h-full object-cover object-[42%_38%] scale-[1.12] group-hover:scale-[1.15] contrast-[1.06] saturate-[0.88] brightness-[0.92] transition-transform duration-700 ease-out"
                  />
                )}
                {/* Subtle dark vignette scrim to blend edges naturally into obsidian surface */}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#050505] via-[#050505]/20 to-[#050505]/35"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-r from-[#050505]/45 via-transparent to-[#050505]/55"
                />
                {/* Biometric vertical scan highlight */}
                <div
                  aria-hidden="true"
                  className="about-portrait-scan pointer-events-none absolute inset-x-0 top-0 h-6 bg-gradient-to-b from-transparent via-emerald-400/25 to-emerald-300/60 border-b border-emerald-300/60"
                />

                <div className="absolute inset-x-0 bottom-0 p-4 flex items-end justify-between gap-2">
                  <div>
                    <div className="text-sm font-bold text-white tracking-tight">
                      {PROFILE_DATA.personal.fullName}
                    </div>
                    <div className="font-mono text-[11px] text-slate-300">
                      VAPT &amp; API Security · Rednek
                    </div>
                  </div>
                  <div className="font-mono text-[11px] text-[#94a3b8] whitespace-nowrap">
                    ECE 2021–2025
                  </div>
                </div>
              </div>
            </motion.div>

            <div className="space-y-3.5">
              <div className="text-xs font-mono text-[#94a3b8]">
                Core Capabilities
              </div>

              {PROFILE_DATA.about.pillars.map((pillar, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, x: 14, scale: 0.95 }}
                  whileInView={{ opacity: 1, x: 0, scale: 1 }}
                  viewport={{ once: true, amount: 0.1 }}
                  transition={{ type: 'spring', stiffness: 290, damping: 23, delay: idx * 0.055 }}
                  whileHover={{ y: -4, scale: 1.02 }}
                  className="cyber-card p-4 rounded bg-[#0f0f12] border border-[#1f1f23] hover:border-emerald-500/50 transition-colors space-y-1.5 group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-7 h-7 rounded bg-[#050505] border border-[#1f1f23] text-emerald-400 font-mono text-xs flex items-center justify-center font-bold group-hover:bg-emerald-500 group-hover:text-[#050505] transition-colors">
                      0{idx + 1}
                    </div>
                    <h4 className="font-bold text-sm text-slate-100 group-hover:text-emerald-400 transition-colors">
                      {pillar.title}
                    </h4>
                  </div>
                  <p className="text-xs text-[#94a3b8] pl-10 leading-relaxed">
                    {pillar.desc}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
