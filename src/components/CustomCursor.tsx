import React, { useEffect, useRef, useState } from 'react';

type CursorMode = 'default' | 'about' | 'labs' | 'findings' | 'tools' | 'projects';

const SECTION_MODE_MAP: Record<string, CursorMode> = {
  about: 'about',
  gallery: 'labs',
  certifications: 'labs',
  findings: 'findings',
  tools: 'tools',
  projects: 'projects'
};

function resolveCursorMode(el: EventTarget | null): CursorMode {
  if (!(el instanceof Element)) return 'default';
  const section = el.closest('#about, #gallery, #certifications, #findings, #tools, #projects');
  if (!section) return 'default';
  return SECTION_MODE_MAP[section.id] || 'default';
}

const MODE_LABELS: Record<CursorMode, string> = {
  default: '',
  about: 'BIO',
  labs: 'LAB',
  findings: 'LOCK',
  tools: 'TOOL',
  projects: 'DEV'
};

export const CustomCursor: React.FC = () => {
  const [enabled, setEnabled] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const outerRef = useRef<HTMLDivElement | null>(null);
  const dotRef = useRef<HTMLDivElement | null>(null);
  const labelRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!finePointer || reducedMotion) {
      setEnabled(false);
      return;
    }

    setEnabled(true);

    const target = { x: -120, y: -120 };
    const current = { x: -120, y: -120 };
    let isVisible = false;
    let isInteractive = false;
    let isTextInput = false;
    let isPressed = false;
    let scaleCurrent = 1;
    let activeMode: CursorMode = 'default';
    let rafId = 0;

    const applyMode = (nextMode: CursorMode) => {
      if (nextMode === activeMode) return;
      activeMode = nextMode;
      if (rootRef.current) {
        rootRef.current.dataset.mode = nextMode;
      }
      if (labelRef.current) {
        labelRef.current.textContent = MODE_LABELS[nextMode];
      }
    };

    const applyInteractive = (nextInteractive: boolean) => {
      if (nextInteractive === isInteractive) return;
      isInteractive = nextInteractive;
      if (rootRef.current) {
        rootRef.current.dataset.interactive = nextInteractive ? 'true' : 'false';
      }
    };

    const updateDom = () => {
      rafId = 0;
      const dx = target.x - current.x;
      const dy = target.y - current.y;
      current.x += dx * 0.26;
      current.y += dy * 0.26;

      const modeBaseScale = activeMode === 'default' ? 1 : 1.1;
      const targetScale = isPressed
        ? 0.84
        : isInteractive
          ? modeBaseScale * 1.24
          : isTextInput
            ? 0.72
            : modeBaseScale;
      const ds = targetScale - scaleCurrent;
      scaleCurrent += ds * 0.26;

      if (outerRef.current) {
        outerRef.current.style.opacity = isVisible ? '1' : '0';
        outerRef.current.style.transform = `translate3d(${current.x.toFixed(2)}px, ${current.y.toFixed(2)}px, 0) translate(-50%, -50%) scale(${scaleCurrent.toFixed(3)})`;
      }

      if (dotRef.current) {
        dotRef.current.style.opacity = isVisible && !isTextInput ? '1' : '0';
        dotRef.current.style.transform = `translate3d(${target.x.toFixed(2)}px, ${target.y.toFixed(2)}px, 0) translate(-50%, -50%) scale(${isPressed ? 1.45 : isInteractive ? 1.2 : 1})`;
      }

      if (Math.abs(dx) > 0.15 || Math.abs(dy) > 0.15 || Math.abs(ds) > 0.005) {
        rafId = window.requestAnimationFrame(updateDom);
      } else {
        current.x = target.x;
        current.y = target.y;
        scaleCurrent = targetScale;
      }
    };

    const scheduleFrame = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateDom);
      }
    };

    const detectTarget = (el: EventTarget | null) => {
      if (!(el instanceof Element)) {
        applyInteractive(false);
        isTextInput = false;
        applyMode('default');
        return;
      }
      isTextInput = Boolean(el.closest('input, textarea, [contenteditable="true"]'));
      const hoveringInteractive =
        !isTextInput && Boolean(el.closest('a, button, select, [role="button"], label, .cyber-card'));
      applyInteractive(hoveringInteractive);
      applyMode(resolveCursorMode(el));
    };

    const onMouseMove = (e: MouseEvent) => {
      target.x = e.clientX;
      target.y = e.clientY;
      if (!isVisible) {
        current.x = e.clientX;
        current.y = e.clientY;
      }
      isVisible = true;
      detectTarget(e.target);
      scheduleFrame();
    };

    let lastScrollProbe = 0;
    let scrollProbeTimer: number | null = null;
    const runScrollProbe = () => {
      if (!isVisible || target.x < 0 || target.y < 0) return;
      const underPointer = document.elementFromPoint(target.x, target.y);
      const prevMode = activeMode;
      detectTarget(underPointer);
      if (activeMode !== prevMode) {
        scheduleFrame();
      }
    };

    const onScrollThrottled = () => {
      if (!isVisible) return;
      const now = performance.now();
      if (now - lastScrollProbe >= 140) {
        lastScrollProbe = now;
        runScrollProbe();
      } else if (scrollProbeTimer === null) {
        scrollProbeTimer = window.setTimeout(() => {
          scrollProbeTimer = null;
          lastScrollProbe = performance.now();
          runScrollProbe();
        }, 140);
      }
    };

    const onMouseDown = () => {
      isPressed = true;
      scheduleFrame();
    };

    const onMouseUp = () => {
      isPressed = false;
      scheduleFrame();
    };

    const onMouseLeave = () => {
      isVisible = false;
      scheduleFrame();
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('scroll', onScrollThrottled, { passive: true });
    window.addEventListener('mousedown', onMouseDown, { passive: true });
    window.addEventListener('mouseup', onMouseUp, { passive: true });
    document.addEventListener('mouseleave', onMouseLeave);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      if (scrollProbeTimer !== null) window.clearTimeout(scrollProbeTimer);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('scroll', onScrollThrottled);
      window.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mouseup', onMouseUp);
      document.removeEventListener('mouseleave', onMouseLeave);
    };
  }, []);

  if (!enabled) return null;

  return (
    <div
      ref={rootRef}
      data-mode="default"
      className="custom-cursor fixed inset-0 pointer-events-none z-[90]"
      aria-hidden="true"
    >
      <div
        ref={outerRef}
        className="cursor-outer fixed top-0 left-0 w-11 h-11 opacity-0 transition-opacity duration-150 will-change-transform"
      >
        {/* Default reticle: 4 corner brackets */}
        <div className="cursor-layer cursor-default absolute inset-1">
          <span className="absolute top-0 left-0 w-2.5 h-2.5 border-t-[1.5px] border-l-[1.5px] rounded-tl-[2px] border-emerald-400" />
          <span className="absolute top-0 right-0 w-2.5 h-2.5 border-t-[1.5px] border-r-[1.5px] rounded-tr-[2px] border-cyan-400" />
          <span className="absolute bottom-0 left-0 w-2.5 h-2.5 border-b-[1.5px] border-l-[1.5px] rounded-bl-[2px] border-cyan-400" />
          <span className="absolute bottom-0 right-0 w-2.5 h-2.5 border-b-[1.5px] border-r-[1.5px] rounded-br-[2px] border-emerald-400" />
          <span className="absolute inset-2 rounded-[2px] border border-emerald-400/25" />
        </div>

        {/* About mode: Biometric dual-arc scanner ring with sweeping laser bar */}
        <div className="cursor-layer cursor-about absolute inset-0.5">
          <span className="cursor-about-ring absolute inset-0 rounded-full border-[1.5px] border-emerald-400/80 border-t-transparent border-b-cyan-400" />
          <span className="cursor-about-inner absolute inset-2 rounded-full border border-dashed border-cyan-300/60" />
          <span className="cursor-about-scan absolute left-2 right-2 top-1/2 h-[1.5px] bg-gradient-to-r from-transparent via-emerald-300 to-transparent" />
        </div>

        {/* Labs mode: Rotating hexagonal optical lens aperture */}
        <div className="cursor-layer cursor-labs absolute inset-0.5">
          <svg
            viewBox="0 0 40 40"
            className="cursor-labs-hex w-full h-full overflow-visible"
            fill="none"
          >
            <polygon
              points="20,2 36,11 36,29 20,38 4,29 4,11"
              stroke="#22d3ee"
              strokeWidth="1.5"
              strokeDasharray="14 6"
            />
          </svg>
          <span className="cursor-labs-ring absolute inset-2.5 rounded-full border border-indigo-400/80" />
          <span className="absolute left-1/2 top-0 w-[1px] h-2 -translate-x-1/2 bg-cyan-300/80" />
          <span className="absolute left-1/2 bottom-0 w-[1px] h-2 -translate-x-1/2 bg-cyan-300/80" />
        </div>

        {/* Findings mode: Amber/rose threat lock diamond with pulsing crosshair */}
        <div className="cursor-layer cursor-findings absolute inset-0.5">
          <span className="cursor-findings-diamond absolute inset-1.5 border-[1.5px] border-amber-400/90 rotate-45 rounded-[2px]" />
          <span className="cursor-findings-outer absolute inset-0 border border-rose-400/65 rotate-45 rounded-[2px]" />
          <span className="absolute left-0 top-1/2 w-2.5 h-[1.5px] -translate-y-1/2 bg-rose-400" />
          <span className="absolute right-0 top-1/2 w-2.5 h-[1.5px] -translate-y-1/2 bg-rose-400" />
          <span className="absolute left-1/2 top-0 w-[1.5px] h-2.5 -translate-x-1/2 bg-amber-300" />
          <span className="absolute left-1/2 bottom-0 w-[1.5px] h-2.5 -translate-x-1/2 bg-amber-300" />
        </div>

        {/* Tools mode: Electric cyan segmented orbital dial */}
        <div className="cursor-layer cursor-tools absolute inset-0.5">
          <svg
            viewBox="0 0 40 40"
            className="cursor-tools-gear w-full h-full"
            fill="none"
          >
            <circle
              cx="20"
              cy="20"
              r="17"
              stroke="#22d3ee"
              strokeWidth="1.6"
              strokeDasharray="6 4"
            />
          </svg>
          <svg
            viewBox="0 0 40 40"
            className="cursor-tools-inner absolute inset-0 w-full h-full"
            fill="none"
          >
            <circle
              cx="20"
              cy="20"
              r="11"
              stroke="#10b981"
              strokeWidth="1.3"
              strokeDasharray="10 8"
            />
          </svg>
        </div>

        {/* Projects mode: Animated violet/cyan code brackets < > */}
        <div className="cursor-layer cursor-projects absolute inset-0.5 flex items-center justify-between px-0.5">
          <span className="cursor-bracket-left block w-2.5 h-5 border-l-[1.8px] border-t-[1.8px] border-b-[1.8px] border-violet-400 rounded-l-[2px]" />
          <span className="cursor-projects-bar block w-[1.5px] h-3.5 bg-cyan-300" />
          <span className="cursor-bracket-right block w-2.5 h-5 border-r-[1.8px] border-t-[1.8px] border-b-[1.8px] border-cyan-400 rounded-r-[2px]" />
        </div>

        <span
          ref={labelRef}
          className="cursor-mode-tag absolute -bottom-4 left-1/2 -translate-x-1/2 font-mono text-[8px] font-bold tracking-[0.14em] leading-none whitespace-nowrap"
        />
      </div>

      <div
        ref={dotRef}
        className="cursor-dot fixed top-0 left-0 w-1.5 h-1.5 rotate-45 opacity-0 transition-opacity duration-100 will-change-transform"
      />
    </div>
  );
};

