import React, { useState, useEffect } from 'react';
import { Menu, X, Download, Terminal } from 'lucide-react';

interface NavbarProps {
  onOpenResumeModal: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenResumeModal }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('hero');

  const navLinks = [
    { name: 'User Recon', href: '#user-recon' },
    { name: 'About', href: '#about' },
    { name: 'Reports', href: '#findings' },
    { name: 'Toolset', href: '#tools' },
    { name: 'Contact', href: '#contact' },
  ];

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
      const sections = ['hero', 'user-recon', 'about', 'findings', 'tools', 'contact'];
      const scrollPos = window.scrollY + 120;

      for (let i = sections.length - 1; i >= 0; i--) {
        const elem = document.getElementById(sections[i]);
        if (elem && elem.offsetTop <= scrollPos) {
          setActiveSection(sections[i]);
          break;
        }
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-colors duration-200 ${
        isScrolled
          ? 'bg-[#050505]/95 backdrop-blur-md border-b border-[#1f1f23] py-3.5'
          : 'bg-[#050505]/75 backdrop-blur-sm border-b border-transparent py-4'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element Brand wordmark */}
        <a
          href="#hero"
          className="font-display font-bold text-lg tracking-tight text-white whitespace-nowrap shrink-0 hover:text-emerald-400 transition-colors"
        >
          Dinesh Annem
        </a>

        {/* Zone 2: 5 clean single-line text navigation links with left-to-right animated underline */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#94a3b8]">
          {navLinks.map(link => {
            const isActive = activeSection === link.href.substring(1);
            return (
              <a
                key={link.name}
                href={link.href}
                className={`group relative whitespace-nowrap shrink-0 pb-1.5 transition-colors duration-200 ${
                  isActive ? 'text-white' : 'hover:text-white'
                }`}
              >
                <span>{link.name}</span>
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute left-0 right-0 bottom-0 h-[2px] rounded-full bg-gradient-to-r from-emerald-400 to-cyan-400 origin-left transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                    isActive ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
                  }`}
                />
              </a>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={onOpenResumeModal}
            className="hidden sm:inline-flex items-center gap-2 px-4 py-2 rounded bg-emerald-500 hover:bg-emerald-400 text-[#050505] font-semibold text-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Resume</span>
          </button>

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded bg-[#0f0f12] border border-[#1f1f23] text-[#94a3b8] hover:text-white cursor-pointer"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[#0f0f12]/98 border-b border-[#1f1f23] backdrop-blur-xl px-4 py-5 space-y-3">
          <div className="grid grid-cols-2 gap-2">
            {navLinks.map(link => (
              <a
                key={link.name}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2.5 rounded bg-[#050505] border border-[#1f1f23] text-xs font-mono text-[#94a3b8] hover:text-emerald-400 transition-colors flex items-center gap-2"
              >
                <Terminal className="w-3 h-3 text-emerald-400" />
                <span>{link.name}</span>
              </a>
            ))}
          </div>
          <button
            onClick={() => {
              setMobileMenuOpen(false);
              onOpenResumeModal();
            }}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded bg-emerald-500 text-[#050505] font-semibold text-xs cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Download Resume</span>
          </button>
        </div>
      )}
    </header>
  );
};
