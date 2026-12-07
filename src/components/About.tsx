import React from 'react';
import { motion } from 'motion/react';
import { UserCheck, Shield, Globe, CheckCircle2 } from 'lucide-react';
import { PROFILE_DATA } from '../data/profile';

export const About: React.FC = () => {
  return (
    <section id="about" className="py-20 relative bg-[#050505]/30 border-t border-[#1f1f23]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45 }}
          className="flex flex-col md:flex-row md:items-end justify-between mb-12 pb-6 border-b border-[#1f1f23]"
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
          <div className="mt-4 md:mt-0 font-mono text-xs text-[#94a3b8]">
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
        </motion.div>

        {/* Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Main Description */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-7 space-y-6"
          >
            <div className="cyber-card p-6 rounded space-y-4">
              <h3 className="text-xl font-bold text-white flex items-center gap-2">
                <Shield className="w-5 h-5 text-emerald-400" />
                <span>Cybersecurity Employee & ECE Engineering Background</span>
              </h3>

              <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
                {PROFILE_DATA.about.summary}
              </p>

              <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
                As a B.Tech Electronics and Communication Engineering (ECE, 2021–2025) student who transitioned into offensive security via multiple hands-on lab portals, I pair API-level fuzzing in Postman with edge proxy/origin verification to deliver clear remediation guidance.
              </p>
            </div>

            {/* Target Application Scopes */}
            <div className="bg-[#0f0f12] p-6 rounded border border-[#1f1f23] space-y-4">
              <h4 className="text-sm font-mono font-bold text-emerald-400 flex items-center gap-2">
                <Globe className="w-4 h-4 text-emerald-400" />
                <span>Primary Assessment Domains & Targets</span>
              </h4>

              <p className="text-xs text-[#94a3b8]">
                Authorized assessments and responsible vulnerability disclosures across modern web and API stacks:
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                {PROFILE_DATA.about.targetApplications.map((app, idx) => (
                  <motion.div
                    key={idx}
                    whileHover={{ x: 3 }}
                    transition={{ duration: 0.15 }}
                    className="p-3 rounded bg-[#050505] border border-[#1f1f23] hover:border-emerald-500/40 text-xs font-mono text-slate-200 flex items-center gap-2.5 transition-colors"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>{app}</span>
                  </motion.div>
                ))}
              </div>

              <div className="pt-2 text-[11px] font-mono text-[#94a3b8] border-t border-[#1f1f23]">
                Specific merchant domains, program identifiers, and sensitive payloads are sanitized for NDA and responsible disclosure compliance.
              </div>
            </div>
          </motion.div>

          {/* 4 Core Pillars Sidebar */}
          <div className="lg:col-span-5 space-y-4">
            <div className="text-xs font-mono text-[#94a3b8] mb-1">
              Core Capabilities
            </div>

            {PROFILE_DATA.about.pillars.map((pillar, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, x: 14 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.35, delay: idx * 0.07 }}
                whileHover={{ y: -2 }}
                className="p-4 rounded bg-[#0f0f12] border border-[#1f1f23] hover:border-emerald-500/40 transition-colors space-y-1.5 group"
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
    </section>
  );
};
