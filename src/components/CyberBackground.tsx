import React, { useEffect, useRef } from 'react';

interface CyberBackgroundProps {
  activeSection?: string;
}

interface FallingBox {
  colRatio: number;
  yRatio: number;
  size: number;
  vy: number;
  variant: 'hollow' | 'checked' | 'filled';
  tone: 'primary' | 'secondary' | 'slate';
  baseAlpha: number;
  pulseOffset: number;
}

const CELL_SIZE = 48;
const BOX_COUNT = 108;
const PRIMARY_RGB = '16, 185, 129';
const SECONDARY_RGB = '34, 211, 238';

export const CyberBackground: React.FC<CyberBackgroundProps> = ({
  activeSection = 'hero'
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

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

    const boxes: FallingBox[] = Array.from({ length: BOX_COUNT }, (_, i) => {
      const sizeRoll = i % 3;
      const size = sizeRoll === 0 ? 16 : sizeRoll === 1 ? 22 : 28;
      const variantRoll = i % 5;
      const variant: FallingBox['variant'] =
        variantRoll === 0 ? 'filled' : variantRoll <= 2 ? 'checked' : 'hollow';
      const toneRoll = i % 7;
      const tone: FallingBox['tone'] =
        toneRoll === 0 ? 'primary' : toneRoll === 1 ? 'secondary' : 'slate';
      return {
        colRatio: Math.random(),
        yRatio: Math.random(),
        size,
        vy: 0.45 + Math.random() * 0.78,
        variant,
        tone,
        baseAlpha: tone === 'slate' ? 0.16 + Math.random() * 0.14 : 0.28 + Math.random() * 0.18,
        pulseOffset: Math.random() * Math.PI * 2
      };
    });

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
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
    let tick = 0;

    const drawRoundedBox = (x: number, y: number, s: number, r: number) => {
      ctx.beginPath();
      ctx.roundRect(x, y, s, s, r);
    };

    const drawFrame = () => {
      tick += 0.025;
      ctx.clearRect(0, 0, width, height);

      const cols = Math.max(6, Math.ceil(width / CELL_SIZE));

      // Subtle interactive grid cell highlight under mouse cursor
      if (mouse.x >= 0 && mouse.y >= 0) {
        const hoverCol = Math.floor(mouse.x / CELL_SIZE);
        const hoverRow = Math.floor(mouse.y / CELL_SIZE);
        for (let dc = -1; dc <= 1; dc++) {
          for (let dr = -1; dr <= 1; dr++) {
            const c = hoverCol + dc;
            const r = hoverRow + dr;
            if (c < 0 || r < 0) continue;
            const dist = Math.hypot(dc, dr);
            const cellAlpha = dist === 0 ? 0.13 : 0.045;
            ctx.strokeStyle = `rgba(${PRIMARY_RGB}, ${(cellAlpha * 1.9).toFixed(3)})`;
            ctx.fillStyle = `rgba(${PRIMARY_RGB}, ${(cellAlpha * 0.45).toFixed(3)})`;
            ctx.lineWidth = 1;
            ctx.fillRect(c * CELL_SIZE + 4, r * CELL_SIZE + 4, CELL_SIZE - 8, CELL_SIZE - 8);
            ctx.strokeRect(c * CELL_SIZE + 4, r * CELL_SIZE + 4, CELL_SIZE - 8, CELL_SIZE - 8);
          }
        }
      }

      for (const b of boxes) {
        const col = Math.min(cols - 1, Math.floor(b.colRatio * cols));
        const x = col * CELL_SIZE + (CELL_SIZE - b.size) / 2;

        if (!prefersReduced) {
          b.yRatio += b.vy / Math.max(height, 640);
          if (b.yRatio > 1.06) {
            b.yRatio = -0.06 - Math.random() * 0.08;
            b.colRatio = Math.random();
          }
        }

        const y = b.yRatio * height;
        const topFade = Math.min(1, Math.max(0, (y + b.size) / 100));
        const bottomFade = Math.min(1, Math.max(0, (height - y + 40) / 130));
        const edgeFade = Math.min(topFade, bottomFade);

        const cx = x + b.size / 2;
        const cy = y + b.size / 2;
        const mDist = mouse.x >= 0 ? Math.hypot(mouse.x - cx, mouse.y - cy) : 9999;
        const mouseBoost = mDist < 190 ? (1 - mDist / 190) * 0.45 : 0;

        const shimmer = 0.85 + 0.15 * Math.sin(tick + b.pulseOffset);
        const alpha = Math.min(0.9, (b.baseAlpha * shimmer + mouseBoost) * edgeFade);
        if (alpha <= 0.01) continue;

        const rgb =
          mouseBoost > 0.14
            ? PRIMARY_RGB
            : b.tone === 'primary'
              ? PRIMARY_RGB
              : b.tone === 'secondary'
                ? SECONDARY_RGB
                : '148, 163, 184';

        // Trailing vertical drop stem behind falling checkbox
        if (b.tone !== 'slate' || mouseBoost > 0.12) {
          const grad = ctx.createLinearGradient(cx, y - 28, cx, y);
          grad.addColorStop(0, `rgba(${rgb}, 0)`);
          grad.addColorStop(1, `rgba(${rgb}, ${(alpha * 0.48).toFixed(3)})`);
          ctx.strokeStyle = grad;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(cx, y - 28);
          ctx.lineTo(cx, y);
          ctx.stroke();
        }

        // Outer checkbox frame
        drawRoundedBox(x, y, b.size, 3);
        ctx.fillStyle =
          b.variant === 'filled'
            ? `rgba(${rgb}, ${(alpha * 0.25).toFixed(3)})`
            : `rgba(${rgb}, ${(alpha * 0.08).toFixed(3)})`;
        ctx.fill();
        ctx.strokeStyle = `rgba(${rgb}, ${(alpha * 0.78).toFixed(3)})`;
        ctx.lineWidth = 1;
        ctx.stroke();

        // Inner checkmark or square motif
        if (b.variant === 'checked') {
          const inset = Math.max(4, Math.round(b.size * 0.28));
          const innerSize = b.size - inset * 2;
          drawRoundedBox(x + inset, y + inset, innerSize, 1.5);
          ctx.fillStyle = `rgba(${rgb}, ${(alpha * 0.58).toFixed(3)})`;
          ctx.fill();
        } else if (b.variant === 'filled') {
          ctx.beginPath();
          ctx.moveTo(x + b.size * 0.28, y + b.size * 0.52);
          ctx.lineTo(x + b.size * 0.44, y + b.size * 0.68);
          ctx.lineTo(x + b.size * 0.74, y + b.size * 0.34);
          ctx.strokeStyle = `rgba(${rgb}, ${(alpha * 0.92).toFixed(3)})`;
          ctx.lineWidth = 1.4;
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          ctx.stroke();
        }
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
  }, []);

  const sectionShift = activeSection === 'findings' || activeSection === 'topology' ? '15%' : '-5%';

  return (
    <div
      className="fixed inset-0 pointer-events-none z-0 overflow-hidden bg-[#050505]"
      aria-hidden="true"
    >
      <div
        className="absolute inset-0 transition-all duration-700"
        style={{
          background: `radial-gradient(ellipse 75% 50% at 50% ${sectionShift}, rgba(${PRIMARY_RGB}, 0.12), transparent 70%), radial-gradient(ellipse 55% 40% at 90% 15%, rgba(${SECONDARY_RGB}, 0.08), transparent 65%)`
        }}
      />
      <div className="absolute inset-0 tactical-grid-bg opacity-65" />
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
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
