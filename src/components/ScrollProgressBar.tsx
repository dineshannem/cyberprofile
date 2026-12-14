import React from 'react';
import { motion, useScroll, useSpring } from 'motion/react';

export const ScrollProgressBar: React.FC = () => {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 280,
    damping: 32,
    restDelta: 0.001
  });

  return (
    <div
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 z-[60] h-[2.5px] bg-[#1f1f23]/35 pointer-events-none"
    >
      <motion.div
        style={{ scaleX }}
        className="h-full w-full origin-left bg-gradient-to-r from-emerald-500 via-emerald-400 to-cyan-300 shadow-[0_0_10px_rgba(16,185,129,0.75),0_0_4px_rgba(34,211,238,0.55)] will-change-transform"
      />
    </div>
  );
};
