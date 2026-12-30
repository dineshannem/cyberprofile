import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Cpu, Shield, Search, Terminal, Zap, Server, Network, Command, FileText, Radar } from 'lucide-react';
import { PROFILE_DATA, ToolItem } from '../data/profile';
import { CyberWaveform } from './CyberAnimations';

interface ToolsSectionProps {
  isHighlighted?: boolean;
}

export const ToolsSection: React.FC<ToolsSectionProps> = ({ isHighlighted = false }) => {
  const [activeCategory, setActiveCategory] = useState<string>('All');

  const tools = PROFILE_DATA.tools as ToolItem[];

  const categories = [
    'All',
    'API & Web Security',
    'Bypass & Origin Research',
    'Network & Recon',
    'Linux',
    'Vulnerability Assessment',
    'Security Intelligence'
  ];

  const getToolIcon = (iconName: string) => {
    switch (iconName) {
      case 'Shield': return <Shield className="w-5 h-5 text-emerald-400" />;
      case 'Search': return <Search className="w-5 h-5 text-cyan-400" />;
      case 'Radar': return <Radar className="w-5 h-5 text-emerald-400" />;
      case 'Network': return <Network className="w-5 h-5 text-emerald-400" />;
      case 'Terminal': return <Terminal className="w-5 h-5 text-emerald-400" />;
      case 'Command': return <Command className="w-5 h-5 text-cyan-400" />;
      case 'Zap': return <Zap className="w-5 h-5 text-amber-400" />;
      case 'Server': return <Server className="w-5 h-5 text-emerald-400" />;
      case 'Cpu': return <Cpu className="w-5 h-5 text-teal-400" />;
      case 'FileText': return <FileText className="w-5 h-5 text-cyan-400" />;
      default: return <Cpu className="w-5 h-5 text-emerald-400" />;
    }
  };

  const filteredTools = activeCategory === 'All'
    ? tools
    : tools.filter(t => t.category === activeCategory);

  return (
    <section
      id="tools"
      data-highlighted={isHighlighted ? 'true' : 'false'}
      className="py-12 md:py-14 bg-[#050505]/30 border-t border-[#1f1f23] relative overflow-hidden"
    >
      {/* Distinct Tools highlight: Dual opposing cyan/emerald telemetry packets & oscilloscope aura */}
      <div className="section-highlight-rail" aria-hidden="true">
        <div className="tools-highlight-packet-r absolute top-0 left-0 h-full w-1/4 bg-gradient-to-r from-transparent via-cyan-400 to-transparent" />
        <div className="tools-highlight-packet-l absolute top-0 left-0 h-full w-1/4 bg-gradient-to-r from-transparent via-emerald-400 to-transparent" />
      </div>
      <div
        aria-hidden="true"
        className="section-highlight-aura tools-header-aura bg-gradient-to-b from-cyan-500/[0.12] via-emerald-500/[0.03] to-transparent"
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45 }}
          className="flex flex-col md:flex-row md:items-end justify-between mb-6 pb-5 border-b border-[#1f1f23] gap-4"
        >
          <div>
            <div className="font-mono text-xs text-cyan-300 mb-2 flex items-center gap-2">
              <Cpu className="w-4 h-4 text-cyan-400 animate-radar-spin" />
              <span>Offensive & Defensive Toolset</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              Tools & Security Technologies
            </h2>
          </div>
          <p className="text-xs font-mono text-[#94a3b8] max-w-md">
            Daily instruments used for Postman API pentesting, Cloudflare origin IP discovery, 403 bypasses, and e-commerce VAPT.
          </p>
        </motion.div>

        {/* Live Encrypted Signal Oscilloscope */}
        <CyberWaveform className="mb-5" />

        {/* Category Filters with Shared Animated Indicator */}
        <div className="flex flex-wrap items-center gap-2 mb-6">
          {categories.map(cat => {
            const active = activeCategory === cat;
            return (
              <motion.button
                key={cat}
                whileTap={{ scale: 0.96 }}
                onClick={() => setActiveCategory(cat)}
                className={`relative px-3.5 py-1.5 rounded text-xs font-mono transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                  active
                    ? 'text-[#050505] font-bold border-emerald-500'
                    : 'bg-[#0f0f12] text-[#94a3b8] hover:text-white border-[#1f1f23]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="tools-active-tab"
                    transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                    className="absolute inset-0 rounded bg-emerald-500 -z-0"
                  />
                )}
                <span className="relative z-10">{cat}</span>
              </motion.button>
            );
          })}
        </div>

        {/* Tools Cards Grid */}
        <motion.div layout className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <AnimatePresence mode="popLayout">
            {filteredTools.map((tool, idx) => (
              <motion.div
                layout
                key={tool.id}
                initial={{ opacity: 0, y: 18, scale: 0.93 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.14 } }}
                transition={{ type: 'spring', stiffness: 300, damping: 24, delay: Math.min(idx * 0.02, 0.16) }}
                whileHover={{ y: -6, scale: 1.025 }}
                className="cyber-card p-4 rounded flex flex-col justify-between space-y-3 group"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <div className="p-2.5 rounded bg-[#050505] border border-[#1f1f23] group-hover:border-cyan-400/55 group-hover:scale-110 transition-all duration-200">
                      {getToolIcon(tool.iconName)}
                    </div>
                    <span className="text-[11px] font-mono text-[#94a3b8]">
                      {tool.category}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-lg font-bold text-white font-mono group-hover:text-emerald-400 transition-colors">
                      {tool.name}
                    </h3>
                    <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
                      {tool.description}
                    </p>
                  </div>
                </div>

                {/* Use Cases */}
                <div className="pt-3 border-t border-[#1f1f23] space-y-1.5">
                  <div className="text-[11px] font-mono text-[#94a3b8]">
                    Primary Workflows:
                  </div>
                  <div className="text-[11px] font-mono text-emerald-400 leading-relaxed">
                    {tool.useCases.join(' · ')}
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
};
