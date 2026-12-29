import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Camera, Maximize2, X, Shield, Terminal, Network, Lock, ChevronLeft, ChevronRight } from 'lucide-react';
import labCommandCenterImg from '../assets/images/lab_command_center_1796022607010.jpg';
import apiPentestWorkflowImg from '../assets/images/api_pentest_workflow_1796022608760.jpg';
import wafOriginAnalysisImg from '../assets/images/waf_origin_analysis_1796022609353.jpg';
import researcherWorkspaceDetailImg from '../assets/images/researcher_workspace_detail_1796022609055.jpg';

interface GalleryItem {
  id: string;
  index: string;
  title: string;
  domain: string;
  caption: string;
  detail: string;
  image: string;
  alt: string;
  aspect: string;
  icon: 'shield' | 'terminal' | 'network' | 'lock';
}

const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'command-center',
    index: '01',
    title: 'Security Operations & Recon Workstation',
    domain: 'VAPT · Log Triage · Topology Mapping',
    caption: 'Multi-monitor command environment configured for continuous e-commerce surface mapping, origin verification, and packet telemetry inspection.',
    detail: 'Used during authorized web application engagements to correlate HTTP traffic traces, reverse-proxy headers, and active host logs cleanly.',
    image: labCommandCenterImg,
    alt: 'Dark minimalist cybersecurity researcher workstation with multiple monitors showing network topology and terminal telemetry',
    aspect: 'aspect-[16/9]',
    icon: 'shield'
  },
  {
    id: 'api-pentest',
    index: '02',
    title: 'Postman & Linux API Fuzzing Lab',
    domain: 'REST API · BOLA / IDOR · Auth Auditing',
    caption: 'Dedicated Kali Linux testing rig running Postman collections, OWASP ZAP baselines, and access-control test suites.',
    detail: 'Supports dual-token authorization matrix checks, checkout integrity validation, and URL normalization checks across REST endpoints.',
    image: apiPentestWorkflowImg,
    alt: 'Matte black Linux laptop running API penetration testing and vulnerability scanning consoles on a dark slate desk',
    aspect: 'aspect-[4/3]',
    icon: 'terminal'
  },
  {
    id: 'waf-origin',
    index: '03',
    title: 'Edge WAF & Origin Server Infrastructure',
    domain: 'Edge Defense · Origin Boundary Verification',
    caption: 'Visualizing the boundary between edge CDN/WAF inspection blades and underlying origin servers where strict IP allowlisting is verified.',
    detail: 'Demonstrates why DNS/MX/SPF hygiene and origin firewall allowlists are critical to prevent direct-to-origin WAF bypasses.',
    image: wafOriginAnalysisImg,
    alt: 'Dark enterprise network security server blades and firewall nodes illuminated with subtle emerald optical routing lines',
    aspect: 'aspect-[4/3]',
    icon: 'network'
  },
  {
    id: 'research-desk',
    index: '04',
    title: 'Hardware Auth & Report Documentation Desk',
    domain: 'Hardware Tokens · Responsible Disclosure',
    caption: 'Clean documentation workflow pairing FIDO2 hardware keys and structured assessment notes for CVSS v3.1 reporting.',
    detail: 'Every security write-up follows repeatable reproduction notes, CWE/OWASP mappings, and verified remediation guidance.',
    image: researcherWorkspaceDetailImg,
    alt: 'Cybersecurity engineer dark desk setup featuring a hardware security token, notebook, and dual terminal displays',
    aspect: 'aspect-[4/3]',
    icon: 'lock'
  }
];

function renderFallbackIcon(icon: GalleryItem['icon']) {
  switch (icon) {
    case 'shield':
      return <Shield className="w-8 h-8 text-emerald-400/70" />;
    case 'terminal':
      return <Terminal className="w-8 h-8 text-emerald-400/70" />;
    case 'network':
      return <Network className="w-8 h-8 text-cyan-400/70" />;
    case 'lock':
      return <Lock className="w-8 h-8 text-emerald-400/70" />;
  }
}

export const LabGallery: React.FC = () => {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  const featured = GALLERY_ITEMS[0];
  const secondary = GALLERY_ITEMS.slice(1);
  const selectedItem = selectedIndex !== null ? GALLERY_ITEMS[selectedIndex] : null;

  const markBroken = (id: string) => {
    setBrokenImages(prev => ({ ...prev, [id]: true }));
  };

  const handlePrev = useCallback(() => {
    setSelectedIndex(prev => (prev === null ? null : (prev - 1 + GALLERY_ITEMS.length) % GALLERY_ITEMS.length));
  }, []);

  const handleNext = useCallback(() => {
    setSelectedIndex(prev => (prev === null ? null : (prev + 1) % GALLERY_ITEMS.length));
  }, []);

  useEffect(() => {
    if (selectedIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedIndex(null);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePrev();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleNext();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedIndex, handlePrev, handleNext]);

  return (
    <section id="gallery" className="py-12 md:py-14 bg-[#050505]/30 border-t border-[#1f1f23] relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-7">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45 }}
          className="flex flex-col md:flex-row md:items-end justify-between pb-5 border-b border-[#1f1f23] gap-4"
        >
          <div>
            <div className="font-mono text-xs text-emerald-400 mb-2 flex items-center gap-2">
              <Camera className="w-4 h-4" />
              <span>Visual Operations Environment</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              Security Lab & Research Showcase
            </h2>
          </div>
          <p className="text-xs font-mono text-[#94a3b8] max-w-md">
            Inside the offensive testing workstation, API testing setup, and infrastructure defense boundary. Click any frame or use arrow keys in preview.
          </p>
        </motion.div>

        {/* Featured 16:9 Command Center Spotlight */}
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="group relative rounded overflow-hidden border border-[#1f1f23] hover:border-emerald-500/45 bg-[#0f0f12] transition-colors"
        >
          <button
            type="button"
            onClick={() => setSelectedIndex(0)}
            className="block w-full text-left cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
          >
            <div className={`relative w-full ${featured.aspect} max-h-[400px] overflow-hidden bg-[#0a0a0d]`}>
              {brokenImages[featured.id] ? (
                <div className="w-full h-full flex flex-col items-center justify-center gap-3 bg-gradient-to-br from-[#0f0f12] to-[#050505] p-6">
                  {renderFallbackIcon(featured.icon)}
                  <span className="font-mono text-xs text-slate-300">{featured.title}</span>
                </div>
              ) : (
                <img
                  src={featured.image}
                  alt={featured.alt}
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  onError={() => markBroken(featured.id)}
                  className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-[#050505]/45 to-transparent" />

              <div className="absolute top-4 right-4 p-2 rounded bg-[#050505]/80 border border-[#1f1f23] text-slate-200 group-hover:text-emerald-400 group-hover:border-emerald-500/50 transition-colors">
                <Maximize2 className="w-4 h-4" />
              </div>

              <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div className="space-y-2 max-w-2xl">
                  <div className="text-xs font-mono text-emerald-400">
                    {featured.index} · {featured.domain}
                  </div>
                  <h3 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                    {featured.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                    {featured.caption}
                  </p>
                </div>

                <span className="font-mono text-xs text-emerald-400 whitespace-nowrap shrink-0 group-hover:translate-x-1 transition-transform">
                  Inspect Frame →
                </span>
              </div>
            </div>
          </button>
        </motion.div>

        {/* Secondary 3-Column 4:3 Gallery Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {secondary.map((item, idx) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              whileHover={{ y: -4 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, delay: idx * 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="group rounded overflow-hidden border border-[#1f1f23] hover:border-emerald-500/45 bg-[#0f0f12] transition-colors flex flex-col"
            >
              <button
                type="button"
                onClick={() => setSelectedIndex(idx + 1)}
                className="flex flex-col flex-1 text-left cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
              >
                <div className={`relative w-full ${item.aspect} overflow-hidden bg-[#0a0a0d]`}>
                  {brokenImages[item.id] ? (
                    <div className="w-full h-full flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#0f0f12] to-[#050505] p-6">
                      {renderFallbackIcon(item.icon)}
                      <span className="font-mono text-xs text-slate-300">{item.title}</span>
                    </div>
                  ) : (
                    <img
                      src={item.image}
                      alt={item.alt}
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      onError={() => markBroken(item.id)}
                      className="w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-105"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#050505]/80 via-transparent to-transparent opacity-80" />
                  <div className="absolute top-3 right-3 p-1.5 rounded bg-[#050505]/80 border border-[#1f1f23] text-slate-300 group-hover:text-emerald-400 transition-colors">
                    <Maximize2 className="w-3.5 h-3.5" />
                  </div>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                  <div className="space-y-1.5">
                    <div className="text-[11px] font-mono text-emerald-400">
                      {item.index} · {item.domain}
                    </div>
                    <h3 className="text-base font-bold text-white font-mono group-hover:text-emerald-300 transition-colors">
                      {item.title}
                    </h3>
                    <p className="text-xs text-[#94a3b8] leading-relaxed">
                      {item.caption}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[#1f1f23] font-mono text-[11px] text-slate-300 group-hover:text-emerald-400 transition-colors flex items-center justify-between">
                    <span>Open High-Res View</span>
                    <span className="group-hover:translate-x-1 transition-transform">→</span>
                  </div>
                </div>
              </button>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Interactive Lightbox Modal with Full Keyboard & Arrow Navigation */}
      <AnimatePresence>
        {selectedItem && selectedIndex !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedIndex(null)}
            role="dialog"
            aria-modal="true"
            aria-label={selectedItem.title}
            className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 14 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              onClick={e => e.stopPropagation()}
              className="bg-[#0f0f12] border border-[#1f1f23] rounded max-w-4xl w-full overflow-hidden shadow-2xl"
            >
              <div className="relative aspect-[16/9] bg-[#050505]">
                {brokenImages[selectedItem.id] ? (
                  <div className="w-full h-full flex flex-col items-center justify-center gap-3 p-6">
                    {renderFallbackIcon(selectedItem.icon)}
                    <span className="font-mono text-sm text-slate-300">{selectedItem.title}</span>
                  </div>
                ) : (
                  <img
                    src={selectedItem.image}
                    alt={selectedItem.alt}
                    referrerPolicy="no-referrer"
                    onError={() => markBroken(selectedItem.id)}
                    className="w-full h-full object-cover object-center"
                  />
                )}

                <button
                  type="button"
                  onClick={() => setSelectedIndex(null)}
                  aria-label="Close image preview"
                  className="absolute top-4 right-4 p-2 rounded bg-[#050505]/85 border border-[#1f1f23] text-slate-200 hover:text-white cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>

                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="Previous gallery image"
                  className="absolute left-3 top-1/2 -translate-y-1/2 p-2.5 rounded bg-[#050505]/85 border border-[#1f1f23] text-slate-200 hover:text-emerald-400 cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>

                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Next gallery image"
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-2.5 rounded bg-[#050505]/85 border border-[#1f1f23] text-slate-200 hover:text-emerald-400 cursor-pointer"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 space-y-2 border-t border-[#1f1f23]">
                <div className="flex items-center justify-between gap-2 text-xs font-mono">
                  <span className="text-emerald-400">
                    {selectedItem.index} · {selectedItem.domain}
                  </span>
                  <span className="text-[#94a3b8] tabular-nums">
                    Frame {selectedIndex + 1} of {GALLERY_ITEMS.length} · ← / → / Esc
                  </span>
                </div>
                <h3 className="text-xl font-bold text-white font-mono">
                  {selectedItem.title}
                </h3>
                <p className="text-sm text-slate-300 leading-relaxed">
                  {selectedItem.detail}
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
