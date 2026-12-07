import React, { useEffect, useRef, useState } from 'react';

const ACCENT_HEX = '#10b981';
const SECONDARY_HEX = '#22d3ee';

export const CustomCursor: React.FC = () => {
  const [enabled, setEnabled] = useState(false);
  const outerRef = useRef<HTMLDivElement | null>(null);
  const dotRef = useRef<HTMLDivElement | null>(null);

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
    let rafId = 0;

    const updateDom = () => {
      current.x += (target.x - current.x) * 0.22;
      current.y += (target.y - current.y) * 0.22;

      const targetScale = isPressed ? 0.8 : isInteractive ? 1.42 : isTextInput ? 0.65 : 1;
      scaleCurrent += (targetScale - scaleCurrent) * 0.24;

      if (outerRef.current) {
        outerRef.current.style.opacity = isVisible ? '1' : '0';
        outerRef.current.style.transform = `translate3d(${current.x}px, ${current.y}px, 0) translate(-50%, -50%) scale(${scaleCurrent.toFixed(3)})`;
      }

      if (dotRef.current) {
        dotRef.current.style.opacity = isVisible && !isTextInput ? '1' : '0';
        dotRef.current.style.transform = `translate3d(${target.x}px, ${target.y}px, 0) translate(-50%, -50%) scale(${isPressed ? 1.4 : 1})`;
      }

      rafId = window.requestAnimationFrame(updateDom);
    };

    const detectTarget = (el: EventTarget | null) => {
      if (!(el instanceof Element)) {
        isInteractive = false;
        isTextInput = false;
        return;
      }
      isTextInput = Boolean(el.closest('input, textarea, [contenteditable="true"]'));
      isInteractive = !isTextInput && Boolean(el.closest('a, button, select, [role="button"], label'));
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
    };

    const onMouseDown = () => {
      isPressed = true;
    };

    const onMouseUp = () => {
      isPressed = false;
    };

    const onMouseLeave = () => {
      isVisible = false;
    };

    rafId = window.requestAnimationFrame(updateDom);
    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('mousedown', onMouseDown, { passive: true });
    window.addEventListener('mouseup', onMouseUp, { passive: true });
    document.addEventListener('mouseleave', onMouseLeave);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mouseup', onMouseUp);
      document.removeEventListener('mouseleave', onMouseLeave);
    };
  }, []);

  if (!enabled) return null;

  return (
    <div className="fixed inset-0 pointer-events-none z-[90]" aria-hidden="true">
      <div
        ref={outerRef}
        className="fixed top-0 left-0 w-9 h-9 opacity-0 transition-opacity duration-150 will-change-transform"
      >
        <span
          className="absolute top-0 left-0 w-2.5 h-2.5 border-t-[1.5px] border-l-[1.5px] rounded-tl-[2px]"
          style={{ borderColor: ACCENT_HEX }}
        />
        <span
          className="absolute top-0 right-0 w-2.5 h-2.5 border-t-[1.5px] border-r-[1.5px] rounded-tr-[2px]"
          style={{ borderColor: SECONDARY_HEX }}
        />
        <span
          className="absolute bottom-0 left-0 w-2.5 h-2.5 border-b-[1.5px] border-l-[1.5px] rounded-bl-[2px]"
          style={{ borderColor: SECONDARY_HEX }}
        />
        <span
          className="absolute bottom-0 right-0 w-2.5 h-2.5 border-b-[1.5px] border-r-[1.5px] rounded-br-[2px]"
          style={{ borderColor: ACCENT_HEX }}
        />
        <span
          className="absolute inset-2 rounded-[2px] border opacity-25"
          style={{ borderColor: ACCENT_HEX }}
        />
      </div>

      <div
        ref={dotRef}
        className="fixed top-0 left-0 w-1.5 h-1.5 rotate-45 opacity-0 transition-opacity duration-100 will-change-transform"
        style={{
          backgroundColor: ACCENT_HEX,
          boxShadow: `0 0 8px ${ACCENT_HEX}`
        }}
      />
    </div>
  );
};
