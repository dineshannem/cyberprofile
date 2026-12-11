import React, { useState, useEffect } from 'react';
import { Menu, X, Download } from 'lucide-react';

interface NavbarProps {
  onOpenResumeModal: () => void;
}

const NAV_LINKS = [
  { name: 'About', href: '#about' },
  { name: 'Findings', href: '#findings' },
  { name: 'Skills', href: '#skills' },
  { name: 'Terminal', href: '#linux' },
  { name: 'Contact', href: '#contact' }
];

export const Navbar: React.FC<NavbarProps> = ({ onOpenResumeModal }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('hero');

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
      const sections = [
        'hero',
        'experience',
        'about',
        'gallery',
        'findings',
        'tools',
        'assessments',
        'skills',
        'methodology',
        'linux',
        'topology',
        'projects',
        'certifications',
        'education',
        'contact'
      ];
      const scrollPos = window.scrollY + 130;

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

  const navigateToSection = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    const id = href.replace('#', '');
    if (!id) return;
    e.preventDefault();
    if (id === 'hero') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    if (window.location.hash) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
    setMobileMenuOpen(false);
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled
          ? 'bg-[#050505]/92 backdrop-blur-md border-b border-[#1f1f23] py-3.5'
          : 'bg-transparent py-4'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-8">
        <a
          href="#hero"
          onClick={e => navigateToSection(e, '#hero')}
          className="font-display font-bold text-lg tracking-tight text-white whitespace-nowrap shrink-0 hover:text-emerald-400 transition-colors"
        >
          Dinesh Annem
        </a>

        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#94a3b8]">
          {NAV_LINKS.map(link => {
            const isActive = activeSection === link.href.substring(1);
            return (
              <a
                key={link.name}
                href={link.href}
                onClick={e => navigateToSection(e, link.href)}
                className={`group relative whitespace-nowrap shrink-0 pb-1.5 transition-colors duration-150 ${
                  isActive ? 'text-white' : 'hover:text-white'
                }`}
              >
                <span>{link.name}</span>
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute left-0 right-0 bottom-0 h-[2px] rounded-full bg-emerald-400 origin-left transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                    isActive ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
                  }`}
                />
              </a>
            );
          })}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenResumeModal}
            className="hidden sm:inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-[#050505] font-semibold text-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Resume</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(prev => !prev)}
            className="md:hidden p-2 rounded-lg bg-[#0f0f12] border border-[#1f1f23] text-[#94a3b8] hover:text-white cursor-pointer"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="md:hidden bg-[#0f0f12]/98 border-b border-[#1f1f23] backdrop-blur-xl px-4 py-4 space-y-3">
          <div className="grid grid-cols-2 gap-2">
            {NAV_LINKS.map(link => (
              <a
                key={link.name}
                href={link.href}
                onClick={e => navigateToSection(e, link.href)}
                className="px-3 py-2.5 rounded-lg bg-[#050505] border border-[#1f1f23] text-xs font-medium text-slate-300 hover:text-emerald-400 transition-colors"
              >
                {link.name}
              </a>
            ))}
          </div>
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onOpenResumeModal();
            }}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg bg-emerald-500 text-[#050505] font-semibold text-xs cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Download Resume</span>
          </button>
        </div>
      )}
    </header>
  );
};
