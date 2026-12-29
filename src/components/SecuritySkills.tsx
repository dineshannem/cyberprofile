import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ShieldAlert, Target, Activity, Terminal, Search } from 'lucide-react';
import { PROFILE_DATA, SkillCategory } from '../data/profile';
import { CyberHexHoneycomb } from './CyberAnimations';

function getProficiencyRatio(level?: string): number {
  switch ((level || '').toLowerCase()) {
    case 'advanced':
      return 0.92;
    case 'proficient':
      return 0.78;
    case 'intermediate':
      return 0.64;
    default:
      return 0.75;
  }
}

export const SecuritySkills: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const getIcon = (iconName: string) => {
    switch (iconName) {
      case 'ShieldAlert':
        return <ShieldAlert className="w-5 h-5 text-emerald-400" />;
      case 'Target':
        return <Target className="w-5 h-5 text-cyan-400" />;
      case 'Activity':
        return <Activity className="w-5 h-5 text-teal-400" />;
      case 'Terminal':
        return <Terminal className="w-5 h-5 text-emerald-400" />;
      default:
        return <ShieldAlert className="w-5 h-5 text-emerald-400" />;
    }
  };

  const categories = PROFILE_DATA.skillsCategories as SkillCategory[];

  const visibleCategories = categories
    .filter(cat => selectedCategory === 'all' || selectedCategory === cat.id)
    .map(cat => ({
      ...cat,
      filteredSkills: cat.skills.filter(
        s =>
          s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          (s.tag && s.tag.toLowerCase().includes(searchQuery.toLowerCase()))
      )
    }))
    .filter(cat => cat.filteredSkills.length > 0 || !searchQuery);

  return (
    <section id="skills" className="py-12 md:py-14 bg-[#050505]/30 border-t border-[#1f1f23] relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45 }}
          className="flex flex-col md:flex-row md:items-end justify-between mb-7 pb-5 border-b border-[#1f1f23]"
        >
          <div>
            <div className="font-mono text-xs text-emerald-400 tracking-widest uppercase mb-2 flex items-center gap-2">
              <Target className="w-4 h-4" />
              <span>Technical Competencies</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              Cybersecurity Expertise
            </h2>
          </div>
          <div className="mt-2 md:mt-0 flex items-center gap-4">
            <p className="text-xs font-mono text-[#94a3b8] max-w-md">
              Structured skillsets across web application security, manual penetration testing, SOC workflows, and Linux system engineering.
            </p>
            <CyberHexHoneycomb className="hidden md:block w-28 h-20" />
          </div>
        </motion.div>

        {/* Filter and Search Bar */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-3 mb-6">
          {/* Category Tabs with Shared Animated Indicator */}
          <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
            <button
              onClick={() => setSelectedCategory('all')}
              className={`relative px-3.5 py-1.5 rounded text-xs font-mono uppercase tracking-wider transition-colors cursor-pointer border ${
                selectedCategory === 'all'
                  ? 'text-[#050505] font-bold border-emerald-500'
                  : 'bg-[#0f0f12] text-[#94a3b8] hover:text-white border-[#1f1f23]'
              }`}
            >
              {selectedCategory === 'all' && (
                <motion.span
                  layoutId="skills-active-tab"
                  transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                  className="absolute inset-0 rounded bg-emerald-500 -z-0"
                />
              )}
              <span className="relative z-10">All Skills</span>
            </button>

            {categories.map(cat => {
              const active = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`relative px-3.5 py-1.5 rounded text-xs font-mono uppercase tracking-wider transition-colors flex items-center gap-1.5 cursor-pointer border ${
                    active
                      ? 'text-[#050505] font-bold border-emerald-500'
                      : 'bg-[#0f0f12] text-[#94a3b8] hover:text-white border-[#1f1f23]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="skills-active-tab"
                      transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                      className="absolute inset-0 rounded bg-emerald-500 -z-0"
                    />
                  )}
                  <span className="relative z-10">{cat.title}</span>
                </button>
              );
            })}
          </div>

          {/* Search Bar */}
          <div className="relative w-full md:w-64">
            <Search className="w-4 h-4 text-[#94a3b8] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              id="skills-search-input"
              name="skillsSearch"
              type="text"
              placeholder="Search skills or tags..."
              aria-label="Search skills or tags"
              autoComplete="off"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 bg-[#0f0f12] border border-[#1f1f23] rounded text-xs font-mono text-slate-200 placeholder-[#94a3b8] focus:outline-none focus:border-emerald-500/60"
            />
          </div>
        </div>

        {/* Skills Categories Display */}
        <AnimatePresence mode="wait">
          <motion.div
            key={`${selectedCategory}-${searchQuery}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22 }}
            className="space-y-6"
          >
            {visibleCategories.length === 0 ? (
              <div className="bg-[#0f0f12] border border-[#1f1f23] rounded p-8 text-center font-mono space-y-3">
                <div className="text-sm text-slate-200">
                  No skills matched &ldquo;{searchQuery}&rdquo;.
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedCategory('all');
                  }}
                  className="px-4 py-2 rounded bg-[#050505] border border-[#1f1f23] hover:border-emerald-500/50 text-xs text-emerald-400 cursor-pointer"
                >
                  Clear Skill Filters
                </button>
              </div>
            ) : (
              visibleCategories.map(cat => (
                <div key={cat.id} className="bg-[#0f0f12] border border-[#1f1f23] rounded p-5 space-y-5">
                  {/* Category Header */}
                  <div className="flex items-center gap-3 border-b border-[#1f1f23] pb-4">
                    <div className="p-2.5 rounded bg-[#050505] border border-[#1f1f23]">
                      {getIcon(cat.iconName)}
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-white font-mono flex items-center gap-2">
                        <span>{cat.title}</span>
                        <span className="text-xs font-normal text-emerald-400">
                          · {cat.filteredSkills.length} Capabilities
                        </span>
                      </h3>
                      <p className="text-xs text-[#94a3b8] font-sans mt-0.5">
                        {cat.description}
                      </p>
                    </div>
                  </div>

                  {/* Skills Grid with Balanced Columns & Animated Proficiency Scale Bars */}
                  <div
                    className={`grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 ${
                      cat.filteredSkills.length === 6 ? 'lg:grid-cols-3' : 'lg:grid-cols-4'
                    } gap-3`}
                  >
                    {cat.filteredSkills.map((skill, idx) => {
                      const ratio = getProficiencyRatio(skill.level);
                      return (
                        <motion.div
                          key={skill.name}
                          initial={{ opacity: 0, y: 12 }}
                          whileInView={{ opacity: 1, y: 0 }}
                          whileHover={{ y: -2 }}
                          viewport={{ once: true, amount: 0.15 }}
                          transition={{ duration: 0.3, delay: (idx % 4) * 0.04 }}
                          className="p-3.5 rounded bg-[#050505] border border-[#1f1f23] hover:border-emerald-500/40 transition-colors flex flex-col justify-between space-y-2.5 group"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <span className="font-mono text-xs font-bold text-slate-200 group-hover:text-emerald-300 transition-colors">
                              {skill.name}
                            </span>
                            {skill.tag && (
                              <span className="text-[10px] font-mono text-emerald-400/90 shrink-0">
                                {skill.tag}
                              </span>
                            )}
                          </div>

                          <div className="space-y-1.5 pt-1">
                            <div className="flex items-center justify-between text-[11px] font-mono text-[#94a3b8]">
                              <span>Proficiency</span>
                              <span className="text-slate-300 font-semibold tabular-nums">
                                {skill.level || 'Proficient'}
                              </span>
                            </div>
                            <div className="h-1 w-full bg-[#121217] rounded-full overflow-hidden">
                              <motion.div
                                initial={{ scaleX: 0 }}
                                whileInView={{ scaleX: ratio }}
                                viewport={{ once: true, amount: 0.2 }}
                                transition={{ duration: 0.65, delay: 0.08 + (idx % 4) * 0.05, ease: 'easeOut' }}
                                className="h-full w-full origin-left bg-gradient-to-r from-emerald-500 to-cyan-400"
                              />
                            </div>
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                </div>
              ))
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
};
