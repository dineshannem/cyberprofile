import React, { useId } from 'react';

interface CyberRadarVisualProps {
  size?: number;
  className?: string;
  showShieldCore?: boolean;
}

/**
 * Lightweight SVG cybersecurity HUD radar animation inspired by
 * classic rotating shield, concentric telemetry rings, and sonar sweep loops.
 */
export const CyberRadarVisual: React.FC<CyberRadarVisualProps> = ({
  size = 320,
  className = '',
  showShieldCore = true
}) => {
  const uid = useId().replace(/:/g, '');
  const glowId = `cyberRadarGlow-${uid}`;
  const sweepId = `cyberSweepGrad-${uid}`;

  const hasPositionClass = /\b(absolute|fixed|sticky|static)\b/.test(className);

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none select-none ${hasPositionClass ? '' : 'relative'} flex items-center justify-center ${className}`}
      style={{ width: size, height: size }}
    >
      <svg
        viewBox="0 0 240 240"
        className="w-full h-full overflow-visible"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <radialGradient id={glowId} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#10b981" stopOpacity="0.18" />
            <stop offset="55%" stopColor="#22d3ee" stopOpacity="0.06" />
            <stop offset="100%" stopColor="#050505" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={sweepId} x1="120" y1="120" x2="210" y2="60" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#10b981" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#22d3ee" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Soft core glow */}
        <circle cx="120" cy="120" r="112" fill={`url(#${glowId})`} />

        {/* Static crosshair grid */}
        <line x1="120" y1="14" x2="120" y2="226" stroke="#10b981" strokeOpacity="0.1" strokeWidth="1" />
        <line x1="14" y1="120" x2="226" y2="120" stroke="#22d3ee" strokeOpacity="0.1" strokeWidth="1" />

        {/* Outer rotating segmented ring */}
        <g className="animate-radar-spin-slow" style={{ transformOrigin: '120px 120px' }}>
          <circle
            cx="120"
            cy="120"
            r="108"
            stroke="#10b981"
            strokeOpacity="0.28"
            strokeWidth="1.2"
            strokeDasharray="18 10 4 10"
          />
          <circle cx="120" cy="12" r="2.6" fill="#22d3ee" fillOpacity="0.85" />
          <circle cx="228" cy="120" r="2" fill="#10b981" fillOpacity="0.8" />
          <circle cx="120" cy="228" r="2.2" fill="#10b981" fillOpacity="0.65" />
        </g>

        {/* Middle counter-rotating dashed ring */}
        <g className="animate-radar-spin-reverse" style={{ transformOrigin: '120px 120px' }}>
          <circle
            cx="120"
            cy="120"
            r="84"
            stroke="#22d3ee"
            strokeOpacity="0.26"
            strokeWidth="1.2"
            strokeDasharray="6 8 28 8"
          />
          <path
            d="M 120 36 A 84 84 0 0 1 192.7 78"
            stroke="#10b981"
            strokeOpacity="0.55"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M 120 204 A 84 84 0 0 1 47.3 162"
            stroke="#22d3ee"
            strokeOpacity="0.45"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </g>

        {/* Rotating sonar sweep wedge */}
        <g className="animate-radar-spin" style={{ transformOrigin: '120px 120px' }}>
          <path
            d="M120 120 L120 28 A92 92 0 0 1 199.7 74 Z"
            fill={`url(#${sweepId})`}
          />
          <line
            x1="120"
            y1="120"
            x2="120"
            y2="28"
            stroke="#22d3ee"
            strokeOpacity="0.55"
            strokeWidth="1.4"
          />
        </g>

        {/* Inner pulsing telemetry ring */}
        <circle
          cx="120"
          cy="120"
          r="56"
          stroke="#10b981"
          strokeOpacity="0.32"
          strokeWidth="1"
          strokeDasharray="3 5"
          className="animate-cyber-pulse-ring"
          style={{ transformOrigin: '120px 120px' }}
        />

        {/* Hexagon shield core */}
        {showShieldCore && (
          <g>
            <polygon
              points="120,82 153,101 153,139 120,158 87,139 87,101"
              fill="#050505"
              fillOpacity="0.55"
              stroke="#10b981"
              strokeOpacity="0.55"
              strokeWidth="1.5"
            />
            <polygon
              points="120,94 142,106.5 142,133.5 120,146 98,133.5 98,106.5"
              stroke="#22d3ee"
              strokeOpacity="0.4"
              strokeWidth="1"
              strokeDasharray="4 4"
            />
            <path
              d="M120 104 L132 109.5 V119.5 C132 127 126.8 133.2 120 135.5 C113.2 133.2 108 127 108 119.5 V109.5 L120 104 Z"
              fill="#10b981"
              fillOpacity="0.16"
              stroke="#10b981"
              strokeOpacity="0.85"
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
            <path
              d="M115.5 119.5 L118.8 122.8 L125.2 115.8"
              stroke="#22d3ee"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        )}
      </svg>
    </div>
  );
};
