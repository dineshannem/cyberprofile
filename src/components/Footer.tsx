import React from 'react';
import { Shield, Github, Linkedin, Mail, FileText, ArrowUp } from 'lucide-react';
import { PROFILE_DATA } from '../data/profile';

interface FooterProps {
  onOpenResumeModal: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onOpenResumeModal }) => {
  const currentYear = new Date().getFullYear();

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-[#050505] border-t border-[#1f1f23] py-12 text-[#94a3b8] font-mono text-xs relative z-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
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
              {PROFILE_DATA.personal.primaryTitle}
            </div>
            <div className="text-[#94a3b8] text-[11px]">
              E-Commerce VAPT · Postman API Pentesting · Cloudflare Origin Recon · 403 Bypass · SOC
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
              onClick={onOpenResumeModal}
              className="px-3.5 py-2 rounded bg-[#0f0f12] border border-[#1f1f23] text-emerald-300 hover:bg-[#1f1f23] transition-colors flex items-center gap-1.5 font-bold cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Resume</span>
            </button>
          </div>

        </div>

        {/* Section Quick Jump Links */}
        <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] text-[#94a3b8] border-b border-[#1f1f23] pb-6">
          <a href="#user-recon" className="hover:text-emerald-400 transition-colors">User Recon</a>
          <a href="#about" className="hover:text-emerald-400 transition-colors">About</a>
          <a href="#lab-gallery" className="hover:text-emerald-400 transition-colors">Lab Showcase</a>
          <a href="#findings" className="hover:text-emerald-400 transition-colors">Reports</a>
          <a href="#tools" className="hover:text-emerald-400 transition-colors">Toolset</a>
          <a href="#playground" className="hover:text-cyan-300 transition-colors text-emerald-400">Cyber Playground</a>
          <a href="#topology" className="hover:text-emerald-400 transition-colors">Defense Topology</a>
          <a href="#contact" className="hover:text-emerald-400 transition-colors">Contact</a>
        </nav>

        {/* Bottom Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-[#94a3b8] text-[11px]">
          <div>
            © {currentYear} Annem Dinesh Kumar Reddy · {PROFILE_DATA.personal.email}
          </div>

          <button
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
