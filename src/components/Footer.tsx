import React, { useEffect, useState } from 'react';
import { Shield, Github, Linkedin, Mail, FileText, ArrowUp, Clock } from 'lucide-react';
import { PROFILE_DATA } from '../data/profile';
import { SectionId } from '../utils/routes';
import { CyberDataStreamRibbon } from './CyberAnimations';

interface FooterProps {
  onOpenResumeModal: () => void;
  onNavigate?: (sectionId: SectionId) => void;
}

const SESSION_START_KEY = 'dinesh_domain_session_start_v1';

function getOrCreateSessionStart(): number {
  const now = Date.now();
  try {
    const raw = window.sessionStorage.getItem(SESSION_START_KEY);
    if (raw) {
      const parsed = Number(raw);
      if (Number.isFinite(parsed) && parsed > 0 && parsed <= now) {
        return parsed;
      }
    }
    window.sessionStorage.setItem(SESSION_START_KEY, String(now));
  } catch {
    // Fallback to in-memory timestamp if sessionStorage is unavailable
  }
  return now;
}

function formatDomainUptime(elapsedSeconds: number): string {
  const total = Math.max(0, Math.floor(elapsedSeconds));
  const hours = Math.floor(total / 3600);
  const mins = Math.floor((total % 3600) / 60);
  const secs = total % 60;

  const parts: string[] = [];
  if (hours > 0) {
    parts.push(`${hours} ${hours === 1 ? 'hr' : 'hrs'}`);
  }
  if (mins > 0 || hours > 0) {
    parts.push(`${mins} ${mins === 1 ? 'min' : 'mins'}`);
  }
  parts.push(`${secs} ${secs === 1 ? 'sec' : 'secs'}`);

  return parts.join(' ');
}

export const Footer: React.FC<FooterProps> = ({ onOpenResumeModal, onNavigate }) => {
  const currentYear = new Date().getFullYear();
  const [sessionStart] = useState<number>(() => getOrCreateSessionStart());
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(() =>
    Math.max(0, Math.floor((Date.now() - sessionStart) / 1000))
  );

  useEffect(() => {
    const updateUptime = () => {
      setElapsedSeconds(Math.max(0, Math.floor((Date.now() - sessionStart) / 1000)));
    };
    updateUptime();
    const timer = window.setInterval(updateUptime, 1000);
    return () => window.clearInterval(timer);
  }, [sessionStart]);

  const scrollToTop = () => {
    if (onNavigate) {
      onNavigate('hero');
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <footer className="bg-[#050505] border-t border-[#1f1f23] pt-10 pb-16 sm:pb-12 text-[#94a3b8] font-mono text-xs relative z-10">
      <CyberDataStreamRibbon className="absolute top-0 left-0 right-0" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-[#1f1f23] pb-8">
          {/* Brand */}
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded bg-[#0f0f12] border border-[#1f1f23] flex items-center justify-center text-emerald-400">
                <Shield className="w-4 h-4" />
              </div>
              <span className="font-extrabold text-sm text-[#ffffff] tracking-wider">
                {PROFILE_DATA.personal.fullName}
              </span>
            </div>
            <div className="text-emerald-400 font-bold">
              {PROFILE_DATA.personal.primaryTitle} ·{' '}
              <a
                href={PROFILE_DATA.personal.companyWebsite}
                target="_blank"
                rel="noopener noreferrer"
                className="text-cyan-300 hover:underline"
              >
                Rednek (rednek.in)
              </a>
            </div>
            <div className="text-[#94a3b8] text-[11px]">
              E-Commerce VAPT · Postman API Pentesting · Origin Boundary Recon · 403 Bypass · SOC
            </div>
          </div>

          {/* Nav & Social Quick Links */}
          <div className="flex flex-wrap items-center gap-4">
            <a
              href={PROFILE_DATA.personal.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2.5 rounded bg-[#0f0f12] border border-[#1f1f23] hover:border-emerald-500/40 text-slate-300 hover:text-emerald-400 transition-colors"
              aria-label="GitHub Profile"
            >
              <Github className="w-4 h-4" />
            </a>

            <a
              href={PROFILE_DATA.personal.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2.5 rounded bg-[#0f0f12] border border-[#1f1f23] hover:border-emerald-500/40 text-slate-300 hover:text-cyan-400 transition-colors"
              aria-label="LinkedIn Profile"
            >
              <Linkedin className="w-4 h-4" />
            </a>

            <a
              href={`mailto:${PROFILE_DATA.personal.email}`}
              className="p-2.5 rounded bg-[#0f0f12] border border-[#1f1f23] hover:border-emerald-500/40 text-slate-300 hover:text-emerald-400 transition-colors"
              aria-label="Send Email"
            >
              <Mail className="w-4 h-4" />
            </a>

            <button
              type="button"
              onClick={onOpenResumeModal}
              className="px-3.5 py-2 rounded bg-[#0f0f12] border border-[#1f1f23] text-emerald-300 hover:bg-[#1f1f23] transition-colors flex items-center gap-1.5 font-bold cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Resume</span>
            </button>
          </div>
        </div>

        {/* Live Domain Session Uptime + Bottom Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-[#94a3b8] text-[11px]">
          <div className="space-y-1.5">
            <div>
              © {currentYear} Annem Dinesh Kumar Reddy · {PROFILE_DATA.personal.email}
            </div>
            <div className="inline-flex items-center gap-2 text-slate-300 tabular-nums">
              <Clock className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>
                Your uptime in this domain is{' '}
                <strong className="text-emerald-400 font-semibold">
                  {formatDomainUptime(elapsedSeconds)}
                </strong>
              </span>
            </div>
            <div className="text-[#94a3b8]">
              This web application refreshes every 5 mins quietly without interrupting you and resumes right where you stopped.
            </div>
          </div>

          <button
            type="button"
            onClick={scrollToTop}
            className="px-3 py-1.5 rounded bg-[#0f0f12] border border-[#1f1f23] hover:bg-[#1f1f23] text-slate-300 hover:text-emerald-400 transition-colors inline-flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
            aria-label="Scroll back to top"
          >
            <span>Back to top</span>
            <ArrowUp className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </footer>
  );
};
