import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Layers, CheckCircle2, FileText } from 'lucide-react';
import { PROFILE_DATA, MethodologyStep } from '../data/profile';
import { CyberDataStreamRibbon } from './CyberAnimations';

export const MethodologyPipeline: React.FC = () => {
  const [activeStep, setActiveStep] = useState<number>(0);

  const steps = PROFILE_DATA.methodology as MethodologyStep[];
  const currentStep = steps[activeStep];

  return (
    <section id="methodology" className="py-12 md:py-14 bg-[#050505]/30 border-t border-[#1f1f23] relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45 }}
          className="flex flex-col md:flex-row md:items-end justify-between mb-7 pb-5 border-b border-[#1f1f23] gap-4"
        >
          <div>
            <div className="font-mono text-xs text-emerald-400 mb-2 flex items-center gap-2">
              <Layers className="w-4 h-4" />
              <span>Systematic Testing Workflow</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              Security Assessment Methodology
            </h2>
          </div>
          <p className="text-xs font-mono text-[#94a3b8] max-w-md">
            A 10-phase pipeline covering origin IP discovery, 403 probing, Postman API mapping, and verified reporting.
          </p>
        </motion.div>

        {/* Optical Packet Stream Flow */}
        <CyberDataStreamRibbon className="mb-6" />

        {/* Horizontal / Grid Timeline Pipeline */}
        <div className="grid grid-cols-2 sm:grid-cols-5 md:grid-cols-10 gap-2 mb-6">
          {steps.map((s, idx) => {
            const isSelected = activeStep === idx;
            return (
              <motion.button
                key={s.number}
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => setActiveStep(idx)}
                className={`p-2.5 rounded text-center font-mono transition-colors flex flex-col items-center justify-center gap-1 border cursor-pointer ${
                  isSelected
                    ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300 z-10'
                    : 'bg-[#0f0f12] border-[#1f1f23] text-[#94a3b8] hover:text-white hover:border-slate-700'
                }`}
              >
                <span className={`text-xs font-extrabold tabular-nums ${isSelected ? 'text-emerald-400' : 'text-[#94a3b8]'}`}>
                  {s.number}
                </span>
                <span className="text-[10px] truncate max-w-full font-semibold">
                  {s.title.split(' ')[0]}
                </span>
              </motion.button>
            );
          })}
        </div>

        {/* Selected Step Detail Panel */}
        <AnimatePresence mode="wait">
          <motion.div
            key={currentStep.number}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22 }}
            className="bg-[#0f0f12] border border-[#1f1f23] rounded p-6 sm:p-8 relative overflow-hidden"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Step Overview */}
              <div className="lg:col-span-7 space-y-4">
                <div className="flex items-center gap-3">
                  <span className="w-10 h-10 rounded bg-emerald-500 text-[#050505] font-mono font-extrabold text-lg flex items-center justify-center shrink-0 tabular-nums">
                    {currentStep.number}
                  </span>
                  <div>
                    <h3 className="text-xl sm:text-2xl font-bold text-white font-mono">
                      {currentStep.title}
                    </h3>
                    <div className="text-xs font-mono text-emerald-400">
                      Phase: {currentStep.subtitle}
                    </div>
                  </div>
                </div>

                <p className="text-slate-300 text-sm sm:text-base leading-relaxed font-sans pt-2">
                  {currentStep.description}
                </p>

                <div className="space-y-2 pt-3">
                  <div className="text-xs font-mono text-[#94a3b8]">
                    Key Phase Activities:
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {currentStep.activities.map((act, idx) => (
                      <div key={idx} className="p-2.5 rounded bg-[#050505] border border-[#1f1f23] text-xs font-mono text-slate-200 flex items-center gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                        <span>{act}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Deliverable Box */}
              <div className="lg:col-span-5 bg-[#050505] p-6 rounded border border-[#1f1f23] space-y-4 font-mono">
                <div className="text-xs text-emerald-400 font-bold flex items-center gap-2">
                  <FileText className="w-4 h-4" />
                  <span>Phase Output & Deliverables</span>
                </div>

                <div className="p-4 rounded bg-[#0f0f12] border border-[#1f1f23] text-emerald-300 text-sm font-semibold">
                  {currentStep.deliverables}
                </div>

                <div className="p-3.5 rounded bg-[#0f0f12] border border-[#1f1f23] space-y-1">
                  <div className="text-[11px] text-cyan-300 font-bold">Defensive Recommendation:</div>
                  <p className="text-xs text-slate-300 font-sans leading-relaxed">
                    {currentStep.defensiveRecommendations}
                  </p>
                </div>

                <div className="pt-2 text-xs text-[#94a3b8] space-y-2">
                  <div className="flex justify-between">
                    <span>Pipeline Progress:</span>
                    <span className="text-emerald-400 font-bold tabular-nums">{(activeStep + 1) * 10}%</span>
                  </div>
                  <div className="w-full bg-[#0f0f12] h-2 rounded overflow-hidden border border-[#1f1f23]">
                    <div
                      className="bg-emerald-500 h-full origin-left transition-transform duration-300"
                      style={{ transform: `scaleX(${(activeStep + 1) / 10})` }}
                    />
                  </div>
                </div>

                {/* Step Prev/Next Controls */}
                <div className="flex items-center justify-between pt-4 border-t border-[#1f1f23]">
                  <button
                    disabled={activeStep === 0}
                    onClick={() => setActiveStep(prev => Math.max(0, prev - 1))}
                    className="px-3 py-1.5 rounded bg-[#0f0f12] text-xs text-slate-300 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[#141418] border border-[#1f1f23] cursor-pointer"
                  >
                    ← Previous
                  </button>

                  <span className="text-xs text-[#94a3b8] tabular-nums">
                    Step {activeStep + 1} of 10
                  </span>

                  <button
                    disabled={activeStep === steps.length - 1}
                    onClick={() => setActiveStep(prev => Math.min(steps.length - 1, prev + 1))}
                    className="px-3 py-1.5 rounded bg-emerald-500 text-[#050505] font-bold text-xs disabled:opacity-40 disabled:cursor-not-allowed hover:bg-emerald-400 cursor-pointer"
                  >
                    Next Phase →
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
};
