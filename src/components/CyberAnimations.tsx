import React, { useEffect, useRef, useId } from 'react';

/* 1. Digital Padlock & Concentric Biometric Security Pulse (About) */
export const CyberLockPulse: React.FC<{ className?: string }> = ({ className = '' }) => {
  const uid = useId().replace(/:/g, '');
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none select-none relative w-24 h-24 shrink-0 ${className}`}
    >
      <svg viewBox="0 0 120 120" className="w-full h-full" fill="none">
        <defs>
          <radialGradient id={`lockGlow-${uid}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#10b981" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#050505" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="60" cy="60" r="54" fill={`url(#lockGlow-${uid})`} />
        <circle
          cx="60"
          cy="60"
          r="50"
          stroke="#10b981"
          strokeOpacity="0.28"
          strokeWidth="1.1"
          strokeDasharray="10 7"
          className="animate-radar-spin"
          style={{ transformOrigin: '60px 60px' }}
        />
        <circle
          cx="60"
          cy="60"
          r="40"
          stroke="#22d3ee"
          strokeOpacity="0.35"
          strokeWidth="1"
          strokeDasharray="4 6"
          className="animate-radar-spin-reverse"
          style={{ transformOrigin: '60px 60px' }}
        />
        {/* Padlock shackle & body */}
        <g className="animate-lock-glow" style={{ transformOrigin: '60px 60px' }}>
          <path
            d="M46 54 V44 A14 14 0 0 1 74 44 V54"
            stroke="#22d3ee"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <rect
            x="40"
            y="54"
            width="40"
            height="30"
            rx="5"
            fill="#0f0f12"
            fillOpacity="0.88"
            stroke="#10b981"
            strokeWidth="2"
          />
          <circle cx="60" cy="67" r="4.2" fill="#22d3ee" />
          <path d="M60 70 L60 77" stroke="#22d3ee" strokeWidth="2.4" strokeLinecap="round" />
        </g>
        {/* Horizontal scanner bar */}
        <line
          x1="34"
          y1="60"
          x2="86"
          y2="60"
          stroke="#10b981"
          strokeOpacity="0.7"
          strokeWidth="1.5"
          className="animate-bio-scan"
        />
      </svg>
    </div>
  );
};

/* 2. Rotating 3D Wireframe Cyber Threat Globe (VulnerabilityShowcase) */
export const CyberGlobeCanvas: React.FC<{ className?: string; size?: number }> = ({
  className = '',
  size = 160
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    canvas.style.width = `${size}px`;
    canvas.style.height = `${size}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const cx = size / 2;
    const cy = size / 2;
    const r = size * 0.42;
    let rot = 0;
    let rafId = 0;
    let inView = false;
    let isVisible = !document.hidden;

    // Cache outer atmospheric glow gradient once outside draw loop
    const glow = ctx.createRadialGradient(cx, cy, r * 0.3, cx, cy, r * 1.18);
    glow.addColorStop(0, 'rgba(16, 185, 129, 0.16)');
    glow.addColorStop(0.7, 'rgba(34, 211, 238, 0.06)');
    glow.addColorStop(1, 'rgba(5, 5, 5, 0)');

    const geoNodes = [
      { lat: 0.45, lon: 0.3 },
      { lat: -0.35, lon: 1.4 },
      { lat: 0.72, lon: 2.3 },
      { lat: 0.1, lon: 3.6 },
      { lat: -0.5, lon: 4.5 },
      { lat: 0.55, lon: 5.2 }
    ];

    const project = (lat: number, lon: number, angle: number) => {
      const a = lon + angle;
      const x = r * Math.cos(lat) * Math.sin(a);
      const y = r * Math.sin(lat);
      const z = r * Math.cos(lat) * Math.cos(a);
      return { x: cx + x, y: cy - y, z };
    };

    const draw = () => {
      rafId = 0;
      if (!prefersReduced) rot += 0.0085;
      ctx.clearRect(0, 0, size, size);

      // Outer atmospheric glow
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(cx, cy, r * 1.18, 0, Math.PI * 2);
      ctx.fill();

      // Sphere outline
      ctx.strokeStyle = 'rgba(16, 185, 129, 0.45)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();

      // Latitude parallels
      for (let li = -2; li <= 2; li++) {
        const lat = (li * Math.PI) / 7;
        ctx.beginPath();
        let started = false;
        for (let s = 0; s <= 32; s++) {
          const lon = (s / 32) * Math.PI * 2;
          const p = project(lat, lon, rot);
          if (p.z < -r * 0.05) {
            started = false;
            continue;
          }
          if (!started) {
            ctx.moveTo(p.x, p.y);
            started = true;
          } else {
            ctx.lineTo(p.x, p.y);
          }
        }
        ctx.strokeStyle = 'rgba(34, 211, 238, 0.22)';
        ctx.lineWidth = 0.85;
        ctx.stroke();
      }

      // Longitude meridians
      for (let mi = 0; mi < 6; mi++) {
        const lon = (mi * Math.PI) / 3;
        ctx.beginPath();
        let started = false;
        for (let s = 0; s <= 28; s++) {
          const lat = -Math.PI / 2 + (s / 28) * Math.PI;
          const p = project(lat, lon, rot);
          if (p.z < -r * 0.05) {
            started = false;
            continue;
          }
          if (!started) {
            ctx.moveTo(p.x, p.y);
            started = true;
          } else {
            ctx.lineTo(p.x, p.y);
          }
        }
        ctx.strokeStyle = 'rgba(16, 185, 129, 0.25)';
        ctx.lineWidth = 0.85;
        ctx.stroke();
      }

      // Pulsing defense nodes & arcs
      const projected = geoNodes.map((n, i) => ({ ...project(n.lat, n.lon, rot), i }));
      for (let i = 0; i < projected.length; i++) {
        const a = projected[i];
        const b = projected[(i + 1) % projected.length];
        if (a.z > 0 && b.z > 0) {
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.quadraticCurveTo(cx, cy - r * 0.35, b.x, b.y);
          ctx.strokeStyle = 'rgba(34, 211, 238, 0.38)';
          ctx.lineWidth = 1;
          ctx.stroke();
        }
        if (a.z > -4) {
          const pulse = 1 + 0.35 * Math.sin(rot * 5 + i);
          ctx.fillStyle = i % 2 === 0 ? '#10b981' : '#22d3ee';
          ctx.beginPath();
          ctx.arc(a.x, a.y, 2.6 * pulse, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      if (!prefersReduced && inView && isVisible) {
        rafId = window.requestAnimationFrame(draw);
      }
    };

    const syncPlayback = () => {
      if (!prefersReduced && inView && isVisible) {
        if (!rafId) rafId = window.requestAnimationFrame(draw);
      } else if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    draw();

    const observer = new IntersectionObserver(
      entries => {
        inView = entries.some(entry => entry.isIntersecting);
        syncPlayback();
      },
      { threshold: 0.05 }
    );
    observer.observe(canvas);

    const onVisibilityChange = () => {
      isVisible = !document.hidden;
      syncPlayback();
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', onVisibilityChange);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [size]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none select-none shrink-0 ${className}`}
    />
  );
};

/* 3. Dual-Channel Encrypted Signal Waveform / Oscilloscope (ToolsSection) */
export const CyberWaveform: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div
    aria-hidden="true"
    className={`pointer-events-none select-none relative w-full h-11 overflow-hidden rounded bg-[#050505]/70 border border-[#1f1f23] ${className}`}
  >
    <div className="absolute inset-0 flex items-center w-[200%] animate-wave-slide">
      <svg viewBox="0 0 800 44" className="w-1/2 h-full" fill="none" preserveAspectRatio="none">
        <path
          d="M0 22 Q 25 4, 50 22 T 100 22 T 150 22 T 200 22 T 250 22 T 300 22 T 350 22 T 400 22 T 450 22 T 500 22 T 550 22 T 600 22 T 650 22 T 700 22 T 750 22 T 800 22"
          stroke="#10b981"
          strokeOpacity="0.65"
          strokeWidth="1.6"
        />
      </svg>
      <svg viewBox="0 0 800 44" className="w-1/2 h-full" fill="none" preserveAspectRatio="none">
        <path
          d="M0 22 Q 25 4, 50 22 T 100 22 T 150 22 T 200 22 T 250 22 T 300 22 T 350 22 T 400 22 T 450 22 T 500 22 T 550 22 T 600 22 T 650 22 T 700 22 T 750 22 T 800 22"
          stroke="#10b981"
          strokeOpacity="0.65"
          strokeWidth="1.6"
        />
      </svg>
    </div>
    <div className="absolute inset-0 flex items-center w-[200%] animate-wave-slide-slow">
      <svg viewBox="0 0 800 44" className="w-1/2 h-full" fill="none" preserveAspectRatio="none">
        <path
          d="M0 22 L40 22 L52 8 L66 36 L80 22 L180 22 L196 10 L212 34 L228 22 L380 22 L396 6 L412 38 L428 22 L580 22 L598 11 L616 33 L634 22 L800 22"
          stroke="#22d3ee"
          strokeOpacity="0.48"
          strokeWidth="1.25"
        />
      </svg>
      <svg viewBox="0 0 800 44" className="w-1/2 h-full" fill="none" preserveAspectRatio="none">
        <path
          d="M0 22 L40 22 L52 8 L66 36 L80 22 L180 22 L196 10 L212 34 L228 22 L380 22 L396 6 L412 38 L428 22 L580 22 L598 11 L616 33 L634 22 L800 22"
          stroke="#22d3ee"
          strokeOpacity="0.48"
          strokeWidth="1.25"
        />
      </svg>
    </div>
  </div>
);

/* 4. Rippling Hexagonal Shield Honeycomb Mesh (SecuritySkills) */
export const CyberHexHoneycomb: React.FC<{ className?: string }> = ({ className = '' }) => {
  const hexes = [
    { cx: 36, cy: 26, delay: '0s', color: '#10b981' },
    { cx: 74, cy: 26, delay: '0.4s', color: '#22d3ee' },
    { cx: 112, cy: 26, delay: '0.8s', color: '#10b981' },
    { cx: 17, cy: 59, delay: '0.6s', color: '#22d3ee' },
    { cx: 55, cy: 59, delay: '1.1s', color: '#10b981' },
    { cx: 93, cy: 59, delay: '0.2s', color: '#22d3ee' },
    { cx: 131, cy: 59, delay: '1.5s', color: '#10b981' },
    { cx: 36, cy: 92, delay: '1.3s', color: '#10b981' },
    { cx: 74, cy: 92, delay: '0.9s', color: '#22d3ee' },
    { cx: 112, cy: 92, delay: '0.5s', color: '#10b981' }
  ];

  const hexPoints = (cx: number, cy: number, rad = 18) =>
    Array.from({ length: 6 }, (_, i) => {
      const a = (Math.PI / 3) * i - Math.PI / 6;
      return `${(cx + Math.cos(a) * rad).toFixed(1)},${(cy + Math.sin(a) * rad).toFixed(1)}`;
    }).join(' ');

  return (
    <div aria-hidden="true" className={`pointer-events-none select-none w-36 h-28 shrink-0 ${className}`}>
      <svg viewBox="0 0 150 118" className="w-full h-full" fill="none">
        {hexes.map((h, i) => (
          <polygon
            key={i}
            points={hexPoints(h.cx, h.cy)}
            fill={h.color}
            fillOpacity="0.06"
            stroke={h.color}
            strokeWidth="1.2"
            className="animate-hex-ripple"
            style={{ animationDelay: h.delay }}
          />
        ))}
      </svg>
    </div>
  );
};

/* 5. Animated PCB Circuit Board Energy Traces (Projects) */
export const CyberCircuitTraces: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div aria-hidden="true" className={`pointer-events-none select-none w-full h-10 overflow-hidden ${className}`}>
    <svg viewBox="0 0 900 40" className="w-full h-full" fill="none" preserveAspectRatio="none">
      {/* Base dim PCB tracks */}
      <path d="M0 10 H240 L260 22 H520 L545 10 H900" stroke="#1f1f23" strokeWidth="1.5" />
      <path d="M0 30 H180 L205 18 H440 L465 30 H720 L740 20 H900" stroke="#1f1f23" strokeWidth="1.5" />
      {/* Glowing animated light pulses */}
      <path
        d="M0 10 H240 L260 22 H520 L545 10 H900"
        stroke="#10b981"
        strokeWidth="1.8"
        strokeLinecap="round"
        className="animate-circuit-flow"
      />
      <path
        d="M0 30 H180 L205 18 H440 L465 30 H720 L740 20 H900"
        stroke="#22d3ee"
        strokeWidth="1.5"
        strokeLinecap="round"
        className="animate-circuit-flow-slow"
      />
      {[240, 520, 180, 440, 720].map((x, idx) => (
        <circle
          key={x}
          cx={x}
          cy={idx < 2 ? (idx === 0 ? 10 : 22) : idx === 3 ? 18 : 30}
          r="3"
          fill={idx % 2 === 0 ? '#10b981' : '#22d3ee'}
          fillOpacity="0.8"
        />
      ))}
    </svg>
  </div>
);

/* 6. Biometric Fingerprint Laser Scanner (Certifications / Labs) */
export const CyberFingerprintScanner: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div aria-hidden="true" className={`pointer-events-none select-none relative w-20 h-20 shrink-0 ${className}`}>
    <svg viewBox="0 0 100 100" className="w-full h-full" fill="none">
      {/* Corner brackets */}
      <path d="M8 24 V8 H24 M76 8 H92 V24 M92 76 V92 H76 M24 92 H8 V76" stroke="#10b981" strokeOpacity="0.65" strokeWidth="2" />
      {/* Biometric ridge arcs */}
      <path d="M30 62 C30 34 70 34 70 62" stroke="#22d3ee" strokeOpacity="0.35" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M36 66 C36 42 64 42 64 66" stroke="#10b981" strokeOpacity="0.48" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M42 70 C42 48 58 48 58 70" stroke="#22d3ee" strokeOpacity="0.58" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M48 73 C48 56 52 56 52 73" stroke="#10b981" strokeOpacity="0.72" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M24 55 C24 24 76 24 76 55" stroke="#10b981" strokeOpacity="0.24" strokeWidth="1.5" strokeLinecap="round" />
      {/* Oscillating laser read bar */}
      <line
        x1="16"
        y1="50"
        x2="84"
        y2="50"
        stroke="#22d3ee"
        strokeWidth="2"
        className="animate-bio-scan"
      />
    </svg>
  </div>
);

/* 7. Multi-Axis Orbital Encryption Rings (Education / Contact) */
export const CyberOrbitalKey: React.FC<{ className?: string; size?: number }> = ({
  className = '',
  size = 92
}) => (
  <div
    aria-hidden="true"
    className={`pointer-events-none select-none relative shrink-0 ${className}`}
    style={{ width: size, height: size }}
  >
    <svg viewBox="0 0 120 120" className="w-full h-full overflow-visible" fill="none">
      <g className="animate-orbit-fast" style={{ transformOrigin: '60px 60px' }}>
        <ellipse
          cx="60"
          cy="60"
          rx="48"
          ry="18"
          stroke="#10b981"
          strokeOpacity="0.48"
          strokeWidth="1.3"
        />
        <circle cx="108" cy="60" r="3.4" fill="#10b981" />
      </g>
      <g className="animate-orbit-mid" style={{ transformOrigin: '60px 60px' }}>
        <ellipse
          cx="60"
          cy="60"
          rx="18"
          ry="48"
          stroke="#22d3ee"
          strokeOpacity="0.45"
          strokeWidth="1.3"
        />
        <circle cx="60" cy="12" r="3.2" fill="#22d3ee" />
      </g>
      <circle
        cx="60"
        cy="60"
        r="12"
        fill="#0f0f12"
        stroke="#10b981"
        strokeWidth="1.8"
      />
      <circle cx="60" cy="60" r="4" fill="#22d3ee" className="animate-lock-glow" style={{ transformOrigin: '60px 60px' }} />
    </svg>
  </div>
);

/* 8. Flowing Fiber-Optic Packet Stream Divider Ribbon (Pipeline / Terminal / Contact) */
export const CyberDataStreamRibbon: React.FC<{ className?: string }> = ({ className = '' }) => {
  const hasPositionClass = /\b(absolute|fixed|sticky|static)\b/.test(className);
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none select-none ${hasPositionClass ? '' : 'relative'} w-full h-px bg-[#1f1f23] overflow-hidden ${className}`}
    >
      <div className="absolute inset-y-0 left-0 w-36 bg-gradient-to-r from-transparent via-emerald-400 to-transparent animate-packet-run" />
      <div className="absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-transparent via-cyan-300 to-transparent animate-packet-run-delayed" />
    </div>
  );
};
