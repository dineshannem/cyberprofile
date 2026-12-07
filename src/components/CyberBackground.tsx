import React, { useEffect, useRef } from 'react';
import {
  DEFAULT_ENVIRONMENT_CONFIG,
  EnvironmentConfig,
  getPlaygroundThemeMeta
} from '../data/playgroundThemes';

interface CyberBackgroundProps {
  activeSection?: string;
  envConfig?: EnvironmentConfig;
}

interface MeshNode {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  tone: 'primary' | 'secondary' | 'slate';
}

function hexToRgbTuple(hex: string): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return '16, 185, 129';
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `${r}, ${g}, ${b}`;
}

export const CyberBackground: React.FC<CyberBackgroundProps> = ({
  activeSection = 'hero',
  envConfig = DEFAULT_ENVIRONMENT_CONFIG
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const configRef = useRef(envConfig);
  configRef.current = envConfig;

  const activeMeta = getPlaygroundThemeMeta(envConfig.theme);
  const primaryRgb = hexToRgbTuple(activeMeta?.accentHex || '#10b981');
  const secondaryRgb = hexToRgbTuple(activeMeta?.secondaryHex || '#22d3ee');
  const bgOpacity = Math.max(0.25, Math.min(1.1, envConfig.brightness / 100));
  const blurPx = Math.round((envConfig.blurIntensity / 100) * 6);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const mouse = { x: -9999, y: -9999 };
    const nodes: MeshNode[] = [];

    const createNodes = () => {
      nodes.length = 0;
      const densityFactor = Math.max(0.2, configRef.current.particleDensity / 65);
      const baseCount = Math.min(64, Math.max(22, Math.floor((width * height) / 28000)));
      const count = Math.max(10, Math.min(84, Math.round(baseCount * densityFactor)));
      for (let i = 0; i < count; i++) {
        const roll = i % 7;
        const tone: MeshNode['tone'] = roll === 0 ? 'primary' : roll === 1 ? 'secondary' : 'slate';
        nodes.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.32,
          vy: (Math.random() - 0.5) * 0.32,
          radius: tone === 'slate' ? 1.4 : 2.1,
          tone
        });
      }
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      createNodes();
    };

    const onMouseMove = (e: MouseEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };

    const onMouseLeave = () => {
      mouse.x = -9999;
      mouse.y = -9999;
    };

    resize();

    let rafId = 0;

    const drawFrame = () => {
      const cfg = configRef.current;
      const meta = getPlaygroundThemeMeta(cfg.theme);
      const pRgb = hexToRgbTuple(meta?.accentHex || '#10b981');
      const sRgb = hexToRgbTuple(meta?.secondaryHex || '#22d3ee');
      const speedMul = cfg.videoPlayback ? Math.max(0, cfg.animationIntensity / 68) : 0;

      ctx.clearRect(0, 0, width, height);

      if (!prefersReduced && speedMul > 0) {
        for (const n of nodes) {
          n.x += n.vx * speedMul;
          n.y += n.vy * speedMul;
          if (n.x < 0 || n.x > width) n.vx *= -1;
          if (n.y < 0 || n.y > height) n.vy *= -1;
        }
      }

      const linkDist = 148;
      const mouseDist = 190;

      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];

        const mdx = mouse.x - a.x;
        const mdy = mouse.y - a.y;
        const mDist = Math.hypot(mdx, mdy);
        if (mDist < mouseDist) {
          const alpha = (1 - mDist / mouseDist) * 0.25;
          ctx.strokeStyle = `rgba(${pRgb}, ${alpha.toFixed(3)})`;
          ctx.lineWidth = 0.85;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.stroke();
        }

        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.hypot(dx, dy);
          if (dist < linkDist) {
            const alpha = (1 - dist / linkDist) * 0.14;
            ctx.strokeStyle =
              a.tone === 'primary' || b.tone === 'primary'
                ? `rgba(${pRgb}, ${(alpha * 1.15).toFixed(3)})`
                : `rgba(148, 163, 184, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 0.7;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }

      for (const n of nodes) {
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.radius, 0, Math.PI * 2);
        if (n.tone === 'primary') {
          ctx.fillStyle = `rgba(${pRgb}, 0.58)`;
        } else if (n.tone === 'secondary') {
          ctx.fillStyle = `rgba(${sRgb}, 0.48)`;
        } else {
          ctx.fillStyle = 'rgba(148, 163, 184, 0.28)';
        }
        ctx.fill();
      }

      if (!prefersReduced) {
        rafId = window.requestAnimationFrame(drawFrame);
      }
    };

    drawFrame();

    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('mouseleave', onMouseLeave);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseleave', onMouseLeave);
    };
  }, [envConfig.particleDensity]);

  const sectionShift = activeSection === 'findings' || activeSection === 'topology' ? '15%' : '-5%';

  return (
    <div
      className="fixed inset-0 pointer-events-none z-0 overflow-hidden bg-[#050505]"
      aria-hidden="true"
    >
      {/* Dynamic Obsidian & Theme Radial Depth */}
      <div
        className="absolute inset-0 transition-all duration-700"
        style={{
          opacity: bgOpacity,
          filter: blurPx > 0 ? `blur(${blurPx}px)` : undefined,
          background: `radial-gradient(ellipse 75% 50% at 50% ${sectionShift}, rgba(${primaryRgb}, 0.12), transparent 70%), radial-gradient(ellipse 55% 40% at 90% 15%, rgba(${secondaryRgb}, 0.08), transparent 65%)`
        }}
      />

      {/* Hairline Coordinate Grid */}
      <div className="absolute inset-0 tactical-grid-bg opacity-60" />

      {/* Interactive Network Topology Mesh Canvas */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full transition-opacity duration-300"
        style={{ opacity: bgOpacity }}
      />

      {envConfig.scanlinesEnabled && (
        <div className="absolute inset-0 playground-scanlines opacity-20" />
      )}
      {envConfig.crtEnabled && (
        <div className="absolute inset-0 playground-crt opacity-50" />
      )}

      {/* Clean Vignette to Preserve Foreground Text Contrast */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 45%, transparent 52%, rgba(5, 5, 5, 0.72) 100%)'
        }}
      />
    </div>
  );
};
