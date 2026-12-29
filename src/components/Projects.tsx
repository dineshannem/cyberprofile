import React from 'react';
import { motion } from 'motion/react';
import { Cpu, Github, CheckCircle2 } from 'lucide-react';
import { PROFILE_DATA, ProjectItem } from '../data/profile';
import { CyberCircuitTraces } from './CyberAnimations';

export const Projects: React.FC = () => {
  const projects = PROFILE_DATA.projects as ProjectItem[];

  return (
    <section id="projects" className="py-12 md:py-14 bg-[#050505]/30 border-t border-[#1f1f23] relative">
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
            <div className="font-mono text-xs text-emerald-400 mb-2 flex items-center gap-2">
              <Cpu className="w-4 h-4" />
              <span>Technical Implementations</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              Cybersecurity Projects & Labs
            </h2>
          </div>
          <p className="text-xs font-mono text-[#94a3b8] max-w-md">
            Cloudflare origin recon & 403 bypass scripts, Postman e-commerce audit collections, and SOC log parsers.
          </p>
        </motion.div>

        {/* Animated PCB Circuit Energy Pathways */}
        <CyberCircuitTraces className="mb-6" />

        {/* Projects Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {projects.map((project, idx) => (
            <motion.div
              key={project.id}
              initial={{ opacity: 0, y: 20, scale: 0.97 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, delay: idx * 0.09, ease: [0.16, 1, 0.3, 1] }}
              whileHover={{ y: -5 }}
              className="cyber-card relative overflow-hidden p-6 rounded flex flex-col justify-between space-y-5 group"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-emerald-400 to-cyan-400 origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-300 ease-out"
              />
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
                  <span className="text-emerald-400">{project.securityDomain}</span>
                  <span className="text-[#94a3b8]">{project.status}</span>
                </div>

                <div>
                  <h3 className="text-xl font-bold text-white font-mono group-hover:text-emerald-400 transition-colors">
                    {project.title}
                  </h3>
                  <p className="text-xs text-slate-300 font-sans mt-2 leading-relaxed">
                    {project.description}
                  </p>
                </div>

                <div className="space-y-1.5 pt-1">
                  <div className="text-[11px] font-mono text-[#94a3b8]">
                    Key Deliverables:
                  </div>
                  <div className="space-y-1">
                    {project.keyFeatures.map((feat, fIdx) => (
                      <div key={fIdx} className="flex items-start gap-2 text-xs text-slate-300 font-sans">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="p-3 rounded bg-[#050505] border border-[#1f1f23] text-xs font-mono space-y-1">
                  <span className="text-emerald-400 font-bold text-[11px] block">
                    Security Impact:
                  </span>
                  <p className="text-slate-300 font-sans text-xs">
                    {project.securityOutcome}
                  </p>
                </div>
              </div>

              <div className="pt-3 border-t border-[#1f1f23] space-y-3">
                <div className="text-[11px] font-mono text-[#94a3b8]">
                  {project.technologies.join(' · ')}
                </div>

                <div className="flex items-center gap-3 pt-1">
                  {project.githubUrl && (
                    <a
                      href={project.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1.5 text-xs font-mono text-emerald-400 hover:text-emerald-300 font-semibold transition-colors"
                    >
                      <Github className="w-4 h-4" />
                      <span>View Code</span>
                    </a>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
