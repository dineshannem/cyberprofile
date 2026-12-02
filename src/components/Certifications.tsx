import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Award, CheckCircle2, ExternalLink, FileBadge } from 'lucide-react';
import { PROFILE_DATA, CertificationItem } from '../data/profile';

export const Certifications: React.FC = () => {
  const certs = PROFILE_DATA.certifications as CertificationItem[];
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  return (
    <section id="certifications" className="py-20 bg-[#050505]/30 border-t border-[#1f1f23] relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45 }}
          className="flex flex-col md:flex-row md:items-end justify-between mb-10 pb-6 border-b border-[#1f1f23]"
        >
          <div>
            <div className="font-mono text-xs text-emerald-400 tracking-widest uppercase mb-2 flex items-center gap-2">
              <Award className="w-4 h-4" />
              <span>Continuous Learning & Labs</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              Certifications & Training
            </h2>
          </div>
          <p className="mt-2 md:mt-0 text-xs font-mono text-[#94a3b8] max-w-md">
            Structured security training tracks, hands-on lab coursework, and ongoing certification preparation.
          </p>
        </motion.div>

        {/* Certifications Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {certs.map((cert, idx) => (
            <motion.div
              key={cert.id}
              initial={{ opacity: 0, scale: 0.95, y: 16 }}
              whileInView={{ opacity: 1, scale: 1, y: 0 }}
              whileHover={{ y: -4 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.4, delay: idx * 0.08 }}
              className="group relative overflow-hidden bg-[#0f0f12] border border-[#1f1f23] hover:border-emerald-500/50 rounded p-6 transition-colors flex flex-col justify-between space-y-4"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 bg-gradient-to-r from-transparent via-emerald-400/10 to-transparent -skew-x-12 translate-x-0 group-hover:translate-x-[350%] transition-transform duration-700 ease-out"
              />

              <div className="space-y-3 relative z-10">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-mono text-emerald-300 font-bold flex items-center gap-1.5 uppercase">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    <span>{cert.status}</span>
                  </span>
                  <span className="text-xs font-mono text-[#94a3b8] tabular-nums">
                    Year: {cert.date}
                  </span>
                </div>

                {cert.certificateImage && !brokenImages[cert.id] ? (
                  <div className="aspect-[16/9] rounded overflow-hidden border border-[#1f1f23] bg-[#050505]">
                    <img
                      src={cert.certificateImage}
                      alt={cert.title}
                      referrerPolicy="no-referrer"
                      onError={() => setBrokenImages(prev => ({ ...prev, [cert.id]: true }))}
                      className="w-full h-full object-cover object-center"
                    />
                  </div>
                ) : cert.certificateImage ? (
                  <div className="aspect-[16/9] rounded border border-[#1f1f23] bg-[#050505] flex flex-col items-center justify-center gap-2 text-xs font-mono text-[#94a3b8]">
                    <FileBadge className="w-6 h-6 text-emerald-400/70" />
                    <span>Certificate Preview Unavailable</span>
                  </div>
                ) : null}

                <div>
                  <h3 className="text-lg font-bold text-white font-mono group-hover:text-emerald-300 transition-colors">
                    {cert.title}
                  </h3>
                  <div className="text-xs text-emerald-400 font-mono mt-0.5">
                    {cert.issuer}
                  </div>
                </div>

                {cert.credentialId && (
                  <div className="text-xs font-mono text-[#94a3b8]">
                    Reference ID: <span className="text-slate-200">{cert.credentialId}</span>
                  </div>
                )}

                <div className="text-[11px] font-mono text-[#94a3b8] pt-1">
                  {cert.topics.join(' · ')}
                </div>
              </div>

              {cert.credentialUrl && (
                <div className="pt-3 border-t border-[#1f1f23] relative z-10">
                  <a
                    href={cert.credentialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-mono text-emerald-400 hover:text-emerald-300 font-bold uppercase"
                  >
                    <span>Inspect Record</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
