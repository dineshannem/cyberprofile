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

interface DataGlyph {
  colRatio: number;
  yRatio: number;
  vy: number;
  glyph: string;
  alpha: number;
  tone: 'primary' | 'secondary';
}

interface CyberNode {
  xRatio: number;
  yRatio: number;
  vx: number;
  vy: number;
  radius: number;
  pulseOffset: number;
}

const CELL_SIZE = 48;
const BOX_COUNT = 52;
const GLYPH_COUNT = 22;
const NODE_COUNT = 14;
const PRIMARY_RGB = '16, 185, 129';
const SECONDARY_RGB = '34, 211, 238';
const HEX_GLYPHS = ['01', '10', 'FF', 'A9', '4F', 'C0', 'DE', '0x', '7B', 'E2', '1F', '88'];

export const CyberBackground: React.FC<CyberBackgroundProps> = ({
  activeSection = 'hero'
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = window.innerWidth;
    let height = window.innerHeight;

    const mouse = { x: -9999, y: -9999 };
    const mouseMaxDistSq = 190 * 190;

    // Pre-allocated offscreen vertical scanner beam canvas to avoid per-frame createLinearGradient
    const BEAM_HEIGHT = 64;
    const beamCanvas = document.createElement('canvas');
    beamCanvas.width = 1;
    beamCanvas.height = BEAM_HEIGHT;
    const beamCtx = beamCanvas.getContext('2d');
    if (beamCtx) {
      const grad = beamCtx.createLinearGradient(0, 0, 0, BEAM_HEIGHT);
      grad.addColorStop(0, `rgba(${SECONDARY_RGB}, 0)`);
      grad.addColorStop(0.85, `rgba(${PRIMARY_RGB}, 0.045)`);
      grad.addColorStop(1, `rgba(${SECONDARY_RGB}, 0.09)`);
      beamCtx.fillStyle = grad;
      beamCtx.fillRect(0, 0, 1, BEAM_HEIGHT);
    }

    // Pre-render hex/binary glyph sprites once so per-frame drawing skips font shaping
    const GLYPH_W = 24;
    const GLYPH_H = 16;
    const glyphSprites: Record<'primary' | 'secondary', HTMLCanvasElement[]> = {
      primary: [],
      secondary: []
    };
    const buildGlyphSprite = (text: string, rgb: string) => {
      const c = document.createElement('canvas');
      c.width = GLYPH_W;
      c.height = GLYPH_H;
      const gctx = c.getContext('2d');
      if (gctx) {
        gctx.font = '10px "JetBrains Mono", monospace';
        gctx.textAlign = 'center';
        gctx.textBaseline = 'middle';
        gctx.fillStyle = `rgb(${rgb})`;
        gctx.fillText(text, GLYPH_W / 2, GLYPH_H / 2);
      }
      return c;
    };
    for (let i = 0; i < HEX_GLYPHS.length; i++) {
      glyphSprites.primary.push(buildGlyphSprite(HEX_GLYPHS[i], PRIMARY_RGB));
      glyphSprites.secondary.push(buildGlyphSprite(HEX_GLYPHS[i], SECONDARY_RGB));
    }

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
        baseAlpha: tone === 'slate' ? 0.14 + Math.random() * 0.12 : 0.25 + Math.random() * 0.16,
        pulseOffset: Math.random() * Math.PI * 2
      };
    });

    const glyphs: Array<DataGlyph & { spriteIdx: number }> = Array.from({ length: GLYPH_COUNT }, (_, i) => {
      const spriteIdx = i % HEX_GLYPHS.length;
      return {
        colRatio: Math.random(),
        yRatio: Math.random(),
        vy: 0.32 + Math.random() * 0.65,
        glyph: HEX_GLYPHS[spriteIdx],
        spriteIdx,
        alpha: 0.08 + Math.random() * 0.12,
        tone: i % 3 === 0 ? 'secondary' : 'primary'
      };
    });

    const nodes: CyberNode[] = Array.from({ length: NODE_COUNT }, (_, i) => ({
      xRatio: Math.random(),
      yRatio: Math.random(),
      vx: (Math.random() - 0.5) * 0.00018,
      vy: (Math.random() - 0.5) * 0.00018,
      radius: 1.5 + (i % 3) * 0.7,
      pulseOffset: Math.random() * Math.PI * 2
    }));

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      // 1x backing resolution for the subtle ambient layer keeps fill-rate minimal on all displays
      canvas.width = width;
      canvas.height = height;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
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
    let scanY = 0;
    let running = true;

    const STROKE_PRIMARY = `rgb(${PRIMARY_RGB})`;
    const STROKE_SECONDARY = `rgb(${SECONDARY_RGB})`;
    const STROKE_SLATE = 'rgb(148, 163, 184)';

    const drawFrame = () => {
      if (!running) return;
      tick += 0.025;
      ctx.globalAlpha = 1;
      ctx.clearRect(0, 0, width, height);

      // 1. Subtle horizontal Pixabay-style cyber scanner beam sweeping vertically
      if (!prefersReduced) {
        scanY = (scanY + 0.55) % (height + 160);
      }
      ctx.drawImage(beamCanvas, 0, scanY - 132, width, BEAM_HEIGHT);

      // 2. Drifting cyber constellation nodes & pulsing fiber-optic links
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        if (!prefersReduced) {
          n.xRatio += n.vx;
          n.yRatio += n.vy;
          if (n.xRatio < -0.02) n.xRatio = 1.02;
          if (n.xRatio > 1.02) n.xRatio = -0.02;
          if (n.yRatio < -0.02) n.yRatio = 1.02;
          if (n.yRatio > 1.02) n.yRatio = -0.02;
        }
      }

      const maxLinkDist = Math.min(220, Math.max(130, width * 0.16));
      const maxLinkDistSq = maxLinkDist * maxLinkDist;
      ctx.lineWidth = 0.85;
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        const ax = a.xRatio * width;
        const ay = a.yRatio * height;
        const isPrimary = i % 2 === 0;
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const bx = b.xRatio * width;
          const by = b.yRatio * height;
          const dx = ax - bx;
          const dy = ay - by;
          const distSq = dx * dx + dy * dy;
          if (distSq < maxLinkDistSq) {
            const dist = Math.sqrt(distSq);
            const linkAlpha = (1 - dist / maxLinkDist) * 0.14;
            ctx.globalAlpha = linkAlpha;
            ctx.strokeStyle = isPrimary ? STROKE_PRIMARY : STROKE_SECONDARY;
            ctx.beginPath();
            ctx.moveTo(ax, ay);
            ctx.lineTo(bx, by);
            ctx.stroke();

            if ((i + j) % 5 === 0 && !prefersReduced) {
              const t = (tick * 0.28 + (i * 0.37 + j * 0.19)) % 1;
              const px = ax + (bx - ax) * t;
              const py = ay + (by - ay) * t;
              ctx.globalAlpha = linkAlpha * 2.4;
              ctx.fillStyle = STROKE_SECONDARY;
              ctx.fillRect(px - 1.2, py - 1.2, 2.4, 2.4);
            }
          }
        }
      }

      ctx.fillStyle = STROKE_PRIMARY;
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        const nx = n.xRatio * width;
        const ny = n.yRatio * height;
        const pulse = 0.65 + 0.35 * Math.sin(tick * 1.4 + n.pulseOffset);
        ctx.globalAlpha = 0.24 * pulse;
        ctx.fillRect(nx - n.radius, ny - n.radius, n.radius * 2, n.radius * 2);
      }

      const cols = Math.max(6, Math.ceil(width / CELL_SIZE));
      const invHeight = 1 / Math.max(height, 680);

      // 3. Falling hex/binary data stream glyphs via cached sprite blits
      for (let i = 0; i < glyphs.length; i++) {
        const g = glyphs[i];
        if (!prefersReduced) {
          g.yRatio += g.vy * invHeight;
          if (g.yRatio > 1.05) {
            g.yRatio = -0.05;
            g.colRatio = Math.random();
            g.spriteIdx = (g.spriteIdx + 1 + Math.floor(Math.random() * 5)) % HEX_GLYPHS.length;
          }
        }
        const gx = Math.min(cols - 1, Math.floor(g.colRatio * cols)) * CELL_SIZE + CELL_SIZE / 2;
        const gy = g.yRatio * height;
        const pulse = 0.75 + 0.25 * Math.sin(tick * 2 + g.colRatio * 12);
        ctx.globalAlpha = g.alpha * pulse;
        const sprite = glyphSprites[g.tone][g.spriteIdx];
        ctx.drawImage(sprite, gx - GLYPH_W / 2, gy - GLYPH_H / 2);
      }

      // 4. Subtle interactive grid cell highlight under mouse cursor
      if (mouse.x >= 0 && mouse.y >= 0) {
        const hoverCol = Math.floor(mouse.x / CELL_SIZE);
        const hoverRow = Math.floor(mouse.y / CELL_SIZE);
        ctx.lineWidth = 1;
        ctx.strokeStyle = STROKE_PRIMARY;
        ctx.fillStyle = STROKE_PRIMARY;
        for (let dc = -1; dc <= 1; dc++) {
          for (let dr = -1; dr <= 1; dr++) {
            const c = hoverCol + dc;
            const r = hoverRow + dr;
            if (c < 0 || r < 0) continue;
            const cellAlpha = dc === 0 && dr === 0 ? 0.13 : 0.045;
            const rx = c * CELL_SIZE + 4;
            const ry = r * CELL_SIZE + 4;
            const rs = CELL_SIZE - 8;
            ctx.globalAlpha = cellAlpha * 0.45;
            ctx.fillRect(rx, ry, rs, rs);
            ctx.globalAlpha = cellAlpha * 1.9;
            ctx.strokeRect(rx, ry, rs, rs);
          }
        }
      }

      // 5. Signature downward-falling Rednek grid checkboxes (zero rgba string allocations)
      const invBoxHeight = 1 / Math.max(height, 640);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      for (let i = 0; i < boxes.length; i++) {
        const b = boxes[i];
        const col = Math.min(cols - 1, Math.floor(b.colRatio * cols));
        const x = col * CELL_SIZE + (CELL_SIZE - b.size) / 2;

        if (!prefersReduced) {
          b.yRatio += b.vy * invBoxHeight;
          if (b.yRatio > 1.06) {
            b.yRatio = -0.06 - Math.random() * 0.08;
            b.colRatio = Math.random();
          }
        }

        const y = b.yRatio * height;
        const topFade = Math.min(1, Math.max(0, (y + b.size) * 0.01));
        const bottomFade = Math.min(1, Math.max(0, (height - y + 40) / 130));
        const edgeFade = topFade < bottomFade ? topFade : bottomFade;

        const cx = x + b.size * 0.5;
        const cy = y + b.size * 0.5;
        let mouseBoost = 0;
        if (mouse.x >= 0) {
          const mdx = mouse.x - cx;
          const mdy = mouse.y - cy;
          const mDistSq = mdx * mdx + mdy * mdy;
          if (mDistSq < mouseMaxDistSq) {
            mouseBoost = (1 - Math.sqrt(mDistSq) / 190) * 0.45;
          }
        }

        const shimmer = 0.85 + 0.15 * Math.sin(tick + b.pulseOffset);
        const alpha = Math.min(0.9, (b.baseAlpha * shimmer + mouseBoost) * edgeFade);
        if (alpha <= 0.01) continue;

        const color =
          mouseBoost > 0.14
            ? STROKE_PRIMARY
            : b.tone === 'primary'
              ? STROKE_PRIMARY
              : b.tone === 'secondary'
                ? STROKE_SECONDARY
                : STROKE_SLATE;

        ctx.strokeStyle = color;
        ctx.fillStyle = color;

        if (b.tone !== 'slate' || mouseBoost > 0.12) {
          ctx.lineWidth = 1;
          ctx.globalAlpha = alpha * 0.32;
          ctx.beginPath();
          ctx.moveTo(cx, y - 24);
          ctx.lineTo(cx, y);
          ctx.stroke();
        }

        ctx.globalAlpha = b.variant === 'filled' ? alpha * 0.25 : alpha * 0.08;
        ctx.fillRect(x, y, b.size, b.size);
        ctx.globalAlpha = alpha * 0.78;
        ctx.lineWidth = 1;
        ctx.strokeRect(x, y, b.size, b.size);

        if (b.variant === 'checked') {
          const inset = Math.max(4, Math.round(b.size * 0.28));
          const innerSize = b.size - inset * 2;
          ctx.globalAlpha = alpha * 0.58;
          ctx.fillRect(x + inset, y + inset, innerSize, innerSize);
        } else if (b.variant === 'filled') {
          ctx.globalAlpha = alpha * 0.92;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(x + b.size * 0.28, y + b.size * 0.52);
          ctx.lineTo(x + b.size * 0.44, y + b.size * 0.68);
          ctx.lineTo(x + b.size * 0.74, y + b.size * 0.34);
          ctx.stroke();
        }
      }

      ctx.globalAlpha = 1;

      if (!prefersReduced) {
        rafId = window.requestAnimationFrame(drawFrame);
      }
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        running = false;
        if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
      } else {
        running = true;
        if (!prefersReduced && !rafId) {
          rafId = window.requestAnimationFrame(drawFrame);
        }
      }
    };

    drawFrame();

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('mouseleave', onMouseLeave, { passive: true });
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      running = false;
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseleave', onMouseLeave);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, []);

  const isLowerGlow =
    activeSection === 'findings' || activeSection === 'topology' || activeSection === 'game';

  return (
    <div
      className="fixed inset-0 pointer-events-none z-0 overflow-hidden bg-[#050505]"
      style={{ contain: 'strict', transform: 'translateZ(0)' }}
      aria-hidden="true"
    >
      <div
        className={`absolute inset-0 transition-opacity duration-700 ${
          isLowerGlow ? 'opacity-0' : 'opacity-100'
        }`}
        style={{
          background: `radial-gradient(ellipse 75% 50% at 50% -5%, rgba(${PRIMARY_RGB}, 0.12), transparent 70%), radial-gradient(ellipse 55% 40% at 90% 15%, rgba(${SECONDARY_RGB}, 0.08), transparent 65%)`
        }}
      />
      <div
        className={`absolute inset-0 transition-opacity duration-700 ${
          isLowerGlow ? 'opacity-100' : 'opacity-0'
        }`}
        style={{
          background: `radial-gradient(ellipse 75% 50% at 50% 18%, rgba(${PRIMARY_RGB}, 0.12), transparent 70%), radial-gradient(ellipse 55% 40% at 90% 15%, rgba(${SECONDARY_RGB}, 0.08), transparent 65%)`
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
