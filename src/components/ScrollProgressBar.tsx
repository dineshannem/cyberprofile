import React from 'react';
import { motion, useScroll, useSpring, useTransform, useVelocity } from 'motion/react';

export const ScrollProgressBar: React.FC = () => {
  const { scrollYProgress } = useScroll();

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 24,
    mass: 0.4,
    restDelta: 0.0005
  });

  const scrollVelocity = useVelocity(scrollYProgress);
  const flareScaleX = useTransform(scrollVelocity, [-1.5, 0, 1.5], [2.1, 1, 2.1]);
  const widthPercent = useTransform(smoothProgress, value => `${Math.min(100, Math.max(0, value * 100)).toFixed(3)}%`);
  const headOpacity = useTransform(smoothProgress, [0, 0.004, 1], [0, 1, 1]);

  return (
    <div
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 z-[60] h-[3px] scroll-track-ticks bg-[#050505]/70 pointer-events-none overflow-hidden"
    >
      {/* Dynamic clipped trace bar with internal sweeping energy packet */}
      <motion.div
        style={{ width: widthPercent }}
        className="relative h-full bg-gradient-to-r from-emerald-600 via-emerald-400 to-cyan-400 shadow-[0_0_12px_rgba(16,185,129,0.7)] overflow-hidden"
      >
        <div className="absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/75 to-transparent animate-scan-shimmer" />
      </motion.div>

      {/* Velocity-reactive leading laser scanner beacon */}
      <motion.div
        style={{
          left: widthPercent,
          opacity: headOpacity,
          scaleX: flareScaleX
        }}
        className="absolute top-0 bottom-0 -translate-x-full w-10 origin-right rounded-full bg-gradient-to-r from-transparent via-cyan-300 to-white shadow-[0_0_14px_rgba(34,211,238,0.95),0_0_6px_rgba(255,255,255,0.9)] will-change-transform"
      />
    </div>
  );
};
