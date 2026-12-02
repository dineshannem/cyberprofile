import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Terminal, ArrowRight, Radar, Download, ShieldCheck, UserCheck } from 'lucide-react';
import { PROFILE_DATA } from '../data/profile';
import { calculateCybersecurityExperience } from '../utils/experience';
import labCommandCenterImg from '../assets/images/lab_command_center_1796022607010.jpg';

interface HeroProps {
  onOpenResumeModal: () => void;
}

const ILLUSTRATIVE_WORKFLOWS = [
  {
    cmd: 'postman run ecom-checkout.json --env staging',
    result: '[SIMULATED] Price integrity & horizontal order BOLA check verified'
  },
  {
    cmd: 'dns-intel --domain target-shop.example --check spf,mx',
    result: '[SIMULATED] Auditing edge WAF vs origin firewall boundary hygiene'
  },
  {
    cmd: 'proxy-audit --url https://staging.example/admin/export',
    result: '[SIMULATED] Testing URL normalization & rewrite-header enforcement'
  },
  {
    cmd: 'reports --summary --since 2026-03-02',
    result: '[150+ SELF-REPORTED] Critical · High · Medium · Low · Informative'
  }
];

export const Hero: React.FC<HeroProps> = ({ onOpenResumeModal }) => {
  const exp = calculateCybersecurityExperience(PROFILE_DATA.personal.careerStartDate);
  const [probeIdx, setProbeIdx] = useState(0);
  const [avatarFailed, setAvatarFailed] = useState(false);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setProbeIdx(prev => (prev + 1) % ILLUSTRATIVE_WORKFLOWS.length);
    }, 3200);
    return () => window.clearInterval(timer);
  }, []);

  const currentProbe = ILLUSTRATIVE_WORKFLOWS[probeIdx];

  return (
    <section id="hero" className="relative pt-28 pb-16 md:pt-36 md:pb-24 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-10">
        {/* Split-Screen Editorial Hero */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          {/* Left Column */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7 flex flex-col justify-between space-y-6"
          >
            <div className="space-y-4">
              <div className="font-mono text-xs text-emerald-400 flex items-center gap-2">
                <Terminal className="w-4 h-4 shrink-0" />
                <span>{PROFILE_DATA.personal.fullName}</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-[1.06] [text-wrap:balance]">
                {PROFILE_DATA.personal.tagline}
              </h1>

              <p className="text-base sm:text-lg font-semibold text-emerald-400 font-mono">
                {PROFILE_DATA.personal.primaryTitle}
              </p>

              <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">
                {PROFILE_DATA.personal.supportingCopy}
              </p>
            </div>

            {/* Clean Metadata Strip */}
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-mono text-[#94a3b8] border-y border-[#1f1f23] py-3">
              <span>Active Duration: <strong className="text-emerald-400 tabular-nums">{exp.formattedShort}</strong></span>
              <span aria-hidden="true">·</span>
              <span>Since March 2, 2026</span>
              <span aria-hidden="true">·</span>
              <span>{PROFILE_DATA.personal.email}</span>
            </div>

            {/* Action Controls */}
            <div className="flex flex-wrap items-center gap-3 pt-1 text-xs font-mono">
              <motion.a
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                href="#findings"
                className="px-5 py-3 rounded bg-emerald-500 hover:bg-emerald-400 text-[#050505] font-bold inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
              >
                <span>Explore My Work</span>
                <ArrowRight className="w-4 h-4" />
              </motion.a>

              <motion.button
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                onClick={onOpenResumeModal}
                className="px-5 py-3 rounded bg-[#0f0f12] hover:bg-[#141418] border border-[#1f1f23] hover:border-emerald-500/50 text-emerald-400 font-medium inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Download Resume</span>
              </motion.button>

              <motion.a
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                href="#user-recon"
                className="px-5 py-3 rounded bg-[#0f0f12] hover:bg-[#141418] border border-[#1f1f23] hover:border-emerald-500/50 text-white font-medium inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
              >
                <Radar className="w-4 h-4 text-cyan-400" />
                <span>User Recon</span>
              </motion.a>
            </div>
          </motion.div>

          {/* Right Column: Researcher Workstation Frame + Illustrative Console */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5 flex"
          >
            <div className="w-full rounded bg-[#0f0f12]/90 backdrop-blur-md border border-[#1f1f23] p-5 flex flex-col justify-between space-y-4">
              {/* Researcher Visual Slot & Terminal Header */}
              <div className="flex items-center justify-between gap-3 border-b border-[#1f1f23] pb-3 font-mono text-xs">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded overflow-hidden border border-[#1f1f23] bg-[#050505] flex items-center justify-center shrink-0">
                    {avatarFailed ? (
                      <UserCheck className="w-5 h-5 text-emerald-400" />
                    ) : (
                      <img
                        src={labCommandCenterImg}
                        alt="Annem Dinesh Kumar Reddy security workstation"
                        referrerPolicy="no-referrer"
                        onError={() => setAvatarFailed(true)}
                        className="w-full h-full object-cover object-center"
                      />
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="text-white font-semibold truncate">dinesh@recon-lab:~</div>
                    <div className="text-[11px] text-[#94a3b8] truncate">Illustrative Workflow Preview</div>
                  </div>
                </div>
                <span className="text-emerald-400 font-semibold shrink-0">VAPT · API</span>
              </div>

              {/* Console Output */}
              <div className="font-mono text-xs text-slate-300 space-y-2.5 bg-[#050505] p-4 rounded border border-[#1f1f23] flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-emerald-400">$</span>
                  <span className="text-cyan-300">whoami --profile</span>
                </div>
                <div className="text-slate-200 pl-4">
                  {PROFILE_DATA.personal.fullName} · Cybersecurity Engineer
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <span className="text-emerald-400">$</span>
                  <span className="text-cyan-300">reports --summary --since 2026-03-02</span>
                </div>
                <div className="pl-4 space-y-1 text-slate-300">
                  <div>Portfolio Metric: <strong className="text-emerald-400">150+ Self-Reported Findings</strong></div>
                  <div className="text-[#94a3b8]">Domain Focus: E-Commerce Web & REST APIs</div>
                  <div className="text-[#94a3b8]">Severities: Critical · High · Medium · Low · Informative</div>
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <span className="text-emerald-400">$</span>
                  <span className="text-cyan-300">toolkit --core</span>
                </div>
                <div className="pl-4 grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[11px] text-emerald-300">
                  <div>✓ Postman API Testing</div>
                  <div>✓ Burp Suite & OWASP ZAP</div>
                  <div>✓ Header & Origin Checks</div>
                  <div>✓ Kali Linux & Bash CLI</div>
                </div>

                {/* Illustrative Cycling Offensive Workflow */}
                <div className="pt-2 border-t border-[#1f1f23] min-h-[54px]">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={probeIdx}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.25 }}
                      className="space-y-1"
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-emerald-400">$</span>
                        <span className="text-cyan-300 truncate">{currentProbe.cmd}</span>
                      </div>
                      <div className="pl-4 text-emerald-400 text-[11px] truncate">
                        {currentProbe.result}
                        <span className="w-2 h-3.5 bg-emerald-400 animate-cursor inline-block ml-1.5 align-middle" />
                      </div>
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>

              {/* Footer Line inside Console */}
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-[#94a3b8] pt-1">
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Responsible Security Research</span>
                </span>
                <a
                  href="#playground"
                  className="text-cyan-300 hover:text-emerald-300 transition-colors inline-flex items-center gap-1"
                >
                  <span className="tabular-nums">{exp.totalDays} Days</span>
                  <span aria-hidden="true">·</span>
                  <span>Cyber Playground →</span>
                </a>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Full-Width 4-Column KPI Strip Below Hero Split */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              value: '150+',
              title: 'Reports (Self-Reported)',
              sub: 'Documented since March 2, 2026 across web targets',
              accent: 'text-emerald-400'
            },
            {
              value: 'E-Commerce',
              title: 'E-Commerce Security',
              sub: 'Checkout, carts, coupons & order API workflows',
              accent: 'text-white'
            },
            {
              value: 'REST APIs',
              title: 'REST API Testing',
              sub: 'BOLA/IDOR, auth fuzzing & mass assignment via Postman',
              accent: 'text-cyan-400'
            },
            {
              value: 'VAPT / SOC',
              title: 'Security Research',
              sub: 'Access-control testing, origin checks & remediation',
              accent: 'text-white'
            }
          ].map((kpi, idx) => (
            <motion.div
              key={kpi.title}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.18 + idx * 0.06, ease: [0.16, 1, 0.3, 1] }}
              whileHover={{ y: -3 }}
              className="p-5 rounded bg-[#0f0f12]/90 backdrop-blur-sm border border-[#1f1f23] hover:border-emerald-500/45 transition-colors space-y-1"
            >
              <div className={`text-2xl sm:text-3xl font-extrabold font-mono tabular-nums ${kpi.accent}`}>
                {kpi.value}
              </div>
              <div className="text-xs font-semibold text-white">{kpi.title}</div>
              <div className="text-xs text-[#94a3b8]">{kpi.sub}</div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
