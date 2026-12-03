import React, { useEffect, useRef } from 'react';
import {
  DEFAULT_ENVIRONMENT_CONFIG,
  EnvironmentConfig,
  getPlaygroundThemeMeta,
  PlaygroundThemeId
} from '../data/playgroundThemes';

export type BackgroundAnimationMode =
  | 'world-bypass'
  | 'chrono-orbit'
  | 'radar-recon'
  | 'blueprint-grid'
  | 'packet-storm'
  | 'node-constellation'
  | 'matrix-terminal'
  | 'shield-lattice'
  | 'theme-matrix'
  | 'theme-cyberpunk'
  | 'theme-network'
  | 'theme-soc'
  | 'theme-server'
  | 'theme-firewall'
  | 'theme-space'
  | 'theme-terminal';

interface CyberBackgroundProps {
  activeSection?: string;
  envConfig?: EnvironmentConfig;
}

interface GeoHub {
  name: string;
  lon: number;
  lat: number;
  isOriginTarget?: boolean;
}

interface GlobalConnection {
  from: GeoHub;
  to: GeoHub;
  progress: number;
  speed: number;
  mode: 'bypass' | 'origin' | 'recon';
  arcLift: number;
  bypassCurveOffset: number;
}

interface Shockwave {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  color: string;
}

interface PacketLaneItem {
  x: number;
  y: number;
  speed: number;
  length: number;
  color: string;
  deflected: boolean;
}

interface MatrixColumn {
  x: number;
  y: number;
  speed: number;
  alpha: number;
  depth: number;
  length: number;
}

interface RadarBlip {
  angle: number;
  distRatio: number;
  life: number;
}

const CONTINENT_POLYGONS: Array<Array<[number, number]>> = [
  [
    [-168, 66], [-152, 71], [-130, 70], [-95, 72], [-78, 63], [-60, 52],
    [-66, 44], [-75, 36], [-81, 25], [-90, 29], [-97, 26], [-96, 19],
    [-87, 21], [-83, 10], [-78, 8], [-85, 11], [-94, 15], [-105, 20],
    [-112, 28], [-117, 32], [-124, 42], [-125, 49], [-136, 58], [-155, 58], [-166, 61]
  ],
  [[-55, 60], [-42, 60], [-22, 70], [-20, 81], [-50, 82], [-68, 76], [-58, 68]],
  [
    [-78, 9], [-72, 12], [-62, 10], [-50, 1], [-35, -6], [-38, -15],
    [-40, -22], [-48, -28], [-54, -34], [-62, -41], [-67, -50], [-72, -55],
    [-75, -48], [-73, -36], [-71, -18], [-81, -5], [-79, 2]
  ],
  [
    [-9, 37], [-9, 43], [-2, 43], [-5, 48], [2, 51], [8, 54], [6, 61],
    [15, 69], [28, 71], [40, 67], [44, 58], [38, 46], [29, 41], [23, 38],
    [16, 38], [12, 44], [5, 43], [0, 39], [-5, 36]
  ],
  [
    [-17, 15], [-13, 28], [-6, 36], [10, 37], [15, 32], [32, 31],
    [39, 21], [44, 12], [51, 12], [45, 2], [40, -10], [35, -24],
    [28, -33], [18, -35], [14, -22], [12, -6], [9, 4], [-8, 5], [-16, 11]
  ],
  [
    [28, 41], [36, 36], [35, 30], [43, 13], [59, 22], [68, 24],
    [77, 8], [82, 16], [90, 22], [98, 15], [103, 2], [106, 10],
    [109, 20], [121, 24], [122, 32], [119, 39], [129, 41], [135, 45],
    [142, 54], [160, 60], [175, 66], [150, 71], [110, 74], [75, 72],
    [58, 69], [52, 55], [44, 43]
  ],
  [[130, 31], [136, 34], [141, 38], [145, 44], [140, 44], [136, 37], [131, 34]],
  [[96, 5], [105, -6], [115, -8], [118, 1], [108, 2]],
  [
    [114, -22], [122, -17], [131, -12], [136, -15], [142, -11], [150, -22],
    [153, -28], [150, -37], [141, -38], [134, -33], [122, -34], [115, -34], [113, -26]
  ]
];

const GLOBAL_HUBS: GeoHub[] = [
  { name: 'SFO', lon: -122.4, lat: 37.7 },
  { name: 'IAD', lon: -77.0, lat: 38.9, isOriginTarget: true },
  { name: 'GRU', lon: -46.6, lat: -23.5 },
  { name: 'LHR', lon: -0.1, lat: 51.5, isOriginTarget: true },
  { name: 'FRA', lon: 8.6, lat: 50.1 },
  { name: 'CAI', lon: 31.2, lat: 30.0 },
  { name: 'DXB', lon: 55.2, lat: 25.2 },
  { name: 'HYD', lon: 78.4, lat: 17.3, isOriginTarget: true },
  { name: 'BOM', lon: 72.8, lat: 19.0 },
  { name: 'SIN', lon: 103.8, lat: 1.3, isOriginTarget: true },
  { name: 'NRT', lon: 139.7, lat: 35.6 },
  { name: 'SYD', lon: 151.2, lat: -33.8 }
];

const MATRIX_GLYPHS = '01ABCDEF9X7K2M8P4Q';
const TERMINAL_STREAM_CODES = [
  '0x4F · TLSv1.3 AES_256_GCM',
  '0x8A · BOLA_CHECK_VERIFIED',
  '0x2C · WAF_RULE_ENFORCED',
  '0x91 · ORIGIN_MTLS_ACTIVE',
  '0x3E · CSP_NONCE_ROTATED',
  '0x7D · JWT_SIG_VALIDATED',
  '0x1B · RATE_GUARD_NOMINAL',
  '0x64 · ZERO_TRUST_BOUNDARY'
];

function resolveMode(section: string, theme: PlaygroundThemeId): BackgroundAnimationMode {
  if (theme !== 'default') {
    switch (theme) {
      case 'matrix': return 'theme-matrix';
      case 'cyberpunk': return 'theme-cyberpunk';
      case 'network': return 'theme-network';
      case 'soc': return 'theme-soc';
      case 'server': return 'theme-server';
      case 'firewall': return 'theme-firewall';
      case 'space': return 'theme-space';
      case 'terminal': return 'theme-terminal';
    }
  }

  switch (section) {
    case 'experience':
      return 'chrono-orbit';
    case 'user-recon':
      return 'radar-recon';
    case 'about':
    case 'lab-gallery':
      return 'blueprint-grid';
    case 'findings':
    case 'assessments':
      return 'packet-storm';
    case 'tools':
    case 'methodology':
      return 'node-constellation';
    case 'expertise':
    case 'linux':
    case 'playground':
      return 'matrix-terminal';
    case 'topology':
    case 'projects':
    case 'certifications':
    case 'education':
    case 'contact':
      return 'shield-lattice';
    case 'hero':
    default:
      return 'world-bypass';
  }
}

function getModeAmbientGradient(mode: BackgroundAnimationMode): string {
  switch (mode) {
    case 'theme-cyberpunk':
      return 'radial-gradient(ellipse 75% 55% at 50% 85%, rgba(34, 211, 238, 0.14), rgba(99, 102, 241, 0.08) 45%, transparent 78%)';
    case 'theme-soc':
    case 'radar-recon':
      return 'radial-gradient(circle at 50% 48%, rgba(56, 189, 248, 0.12), rgba(16, 185, 129, 0.06) 42%, transparent 75%)';
    case 'theme-space':
      return 'radial-gradient(circle at 28% 25%, rgba(34, 211, 238, 0.12), transparent 55%), radial-gradient(circle at 75% 70%, rgba(16, 185, 129, 0.09), transparent 55%)';
    case 'theme-firewall':
    case 'packet-storm':
      return 'radial-gradient(ellipse 65% 75% at 50% 50%, rgba(34, 211, 238, 0.09), rgba(16, 185, 129, 0.05) 45%, transparent 76%)';
    default:
      return 'radial-gradient(ellipse 70% 55% at 50% 22%, rgba(16, 185, 129, 0.10), rgba(34, 211, 238, 0.04) 48%, transparent 78%)';
  }
}

function pointInPolygon(lon: number, lat: number, polygon: Array<[number, number]>): boolean {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const xi = polygon[i][0];
    const yi = polygon[i][1];
    const xj = polygon[j][0];
    const yj = polygon[j][1];
    const intersect = yi > lat !== yj > lat && lon < ((xj - xi) * (lat - yi)) / (yj - yi + 1e-9) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

export const CyberBackground: React.FC<CyberBackgroundProps> = ({
  activeSection = 'hero',
  envConfig = DEFAULT_ENVIRONMENT_CONFIG
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const resolvedMode = resolveMode(activeSection, envConfig.theme);
  const targetModeRef = useRef<BackgroundAnimationMode>(resolvedMode);
  const currentModeRef = useRef<BackgroundAnimationMode>(resolvedMode);
  const prevModeRef = useRef<BackgroundAnimationMode | null>(null);
  const fadeProgressRef = useRef<number>(1);
  const envRef = useRef<EnvironmentConfig>(envConfig);

  useEffect(() => {
    const nextMode = resolveMode(activeSection, envConfig.theme);
    if (nextMode !== targetModeRef.current) {
      prevModeRef.current = currentModeRef.current;
      currentModeRef.current = nextMode;
      targetModeRef.current = nextMode;
      fadeProgressRef.current = 0;
    }
  }, [activeSection, envConfig.theme]);

  useEffect(() => {
    envRef.current = envConfig;
  }, [envConfig]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let animationFrameId = 0;
    let isPageHidden = document.hidden;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const configureCanvasSize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    configureCanvasSize();

    const pointer = { x: -9999, y: -9999, active: false };

    const project = (lon: number, lat: number): { x: number; y: number } => {
      const mapWidth = Math.max(width * 0.96, 940);
      const mapHeight = Math.min(height * 0.84, mapWidth * 0.49);
      const offsetX = (width - mapWidth) * 0.5;
      const offsetY = (height - mapHeight) * 0.46;

      const x = offsetX + ((lon + 180) / 360) * mapWidth;
      const normalizedLat = (82 - lat) / (82 - -60);
      const y = offsetY + normalizedLat * mapHeight;
      return { x, y };
    };

    let mapDots: Array<{ x: number; y: number; phase: number }> = [];
    const buildWorldMapDots = () => {
      mapDots = [];
      const lonStep = width < 768 ? 3.5 : 2.35;
      const latStep = width < 768 ? 3.5 : 2.35;
      for (let lon = -170; lon <= 178; lon += lonStep) {
        for (let lat = -58; lat <= 82; lat += latStep) {
          for (let p = 0; p < CONTINENT_POLYGONS.length; p++) {
            if (pointInPolygon(lon, lat, CONTINENT_POLYGONS[p])) {
              const pt = project(lon, lat);
              mapDots.push({ x: pt.x, y: pt.y, phase: Math.random() * Math.PI * 2 });
              break;
            }
          }
        }
      }
    };
    buildWorldMapDots();

    // Packet-storm state
    const packetLanes: PacketLaneItem[] = Array.from({ length: 28 }, (_, i) => ({
      x: Math.random() * width,
      y: ((i + 0.5) / 28) * height,
      speed: (2.0 + Math.random() * 2.8) * (i % 3 === 0 ? -1 : 1),
      length: 65 + Math.random() * 120,
      color: i % 3 === 0 ? '34, 211, 238' : '16, 185, 129',
      deflected: false
    }));

    // Matrix cipher state
    const maxCols = 68;
    const matrixCols: MatrixColumn[] = Array.from({ length: maxCols }, (_, i) => ({
      x: ((i + 0.5) / maxCols) * width,
      y: Math.random() * height,
      speed: 1.2 + Math.random() * 2.5,
      alpha: 0.22 + Math.random() * 0.42,
      depth: 0.6 + (i % 3) * 0.22,
      length: 80 + (i % 4) * 28
    }));

    // Radar-recon blips
    const radarBlips: RadarBlip[] = Array.from({ length: 14 }, () => ({
      angle: Math.random() * Math.PI * 2,
      distRatio: 0.24 + Math.random() * 0.7,
      life: Math.random()
    }));

    // Node-constellation state
    const constellationNodes = Array.from({ length: 44 }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.65,
      vy: (Math.random() - 0.5) * 0.65,
      r: i % 4 === 0 ? 3.2 : 2,
      color: i % 3 === 0 ? '34, 211, 238' : '16, 185, 129'
    }));

    // Deep space starfield (THEME 07)
    const spaceParticles = Array.from({ length: 110 }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      z: 0.25 + Math.random() * 0.95,
      r: 0.8 + Math.random() * 1.9,
      phase: Math.random() * Math.PI * 2,
      color: i % 4 === 0 ? '34, 211, 238' : i % 9 === 0 ? '167, 243, 208' : '148, 163, 184'
    }));

    // World connections
    const connections: GlobalConnection[] = [];
    const shockwaves: Shockwave[] = [];
    const createConnection = (): GlobalConnection => {
      const fromIdx = Math.floor(Math.random() * GLOBAL_HUBS.length);
      let toIdx = Math.floor(Math.random() * GLOBAL_HUBS.length);
      if (toIdx === fromIdx) toIdx = (fromIdx + 4) % GLOBAL_HUBS.length;
      const modes: Array<GlobalConnection['mode']> = ['bypass', 'origin', 'recon'];
      return {
        from: GLOBAL_HUBS[fromIdx],
        to: GLOBAL_HUBS[toIdx],
        progress: 0,
        speed: 0.0045 + Math.random() * 0.005,
        mode: modes[Math.floor(Math.random() * modes.length)],
        arcLift: 0.16 + Math.random() * 0.24,
        bypassCurveOffset: (Math.random() > 0.5 ? 1 : -1) * (16 + Math.random() * 18)
      };
    };
    for (let i = 0; i < 24; i++) {
      const c = createConnection();
      c.progress = Math.random();
      connections.push(c);
    }

    const handleResize = () => {
      if (!canvas) return;
      configureCanvasSize();
      buildWorldMapDots();
      for (let i = 0; i < matrixCols.length; i++) {
        matrixCols[i].x = ((i + 0.5) / matrixCols.length) * width;
      }
    };

    const handleMouseMove = (e: MouseEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
    };

    const handleMouseLeave = () => {
      pointer.active = false;
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('mouseleave', handleMouseLeave);

    let clock = 0;
    let scanX = 0;

    const getQuadPoint = (
      x0: number,
      y0: number,
      cx: number,
      cy: number,
      x1: number,
      y1: number,
      t: number
    ) => {
      const inv = 1 - t;
      return {
        x: inv * inv * x0 + 2 * inv * t * cx + t * t * x1,
        y: inv * inv * y0 + 2 * inv * t * cy + t * t * y1
      };
    };

    const drawWorldBypass = (animate: boolean, speedScale: number, densityRatio: number) => {
      const sweepPos = scanX - 130;

      // Subtle latitude/longitude graticule arcs
      ctx.save();
      ctx.strokeStyle = 'rgba(31, 41, 55, 0.42)';
      ctx.lineWidth = 0.7;
      for (let lat = -40; lat <= 60; lat += 25) {
        const left = project(-175, lat);
        const right = project(175, lat);
        ctx.beginPath();
        ctx.moveTo(left.x, left.y);
        ctx.lineTo(right.x, right.y);
        ctx.stroke();
      }
      for (let lon = -150; lon <= 150; lon += 50) {
        const top = project(lon, 80);
        const bottom = project(lon, -56);
        ctx.beginPath();
        ctx.moveTo(top.x, top.y);
        ctx.lineTo(bottom.x, bottom.y);
        ctx.stroke();
      }
      ctx.restore();

      if (animate) {
        const beamGrad = ctx.createLinearGradient(sweepPos - 140, 0, sweepPos + 20, 0);
        beamGrad.addColorStop(0, 'rgba(16, 185, 129, 0)');
        beamGrad.addColorStop(0.85, 'rgba(16, 185, 129, 0.05)');
        beamGrad.addColorStop(1, 'rgba(34, 211, 238, 0.14)');
        ctx.fillStyle = beamGrad;
        ctx.fillRect(sweepPos - 140, 0, 160, height);
      }

      for (let i = 0; i < mapDots.length; i++) {
        const dot = mapDots[i];
        let alpha = 0.2 + (animate ? Math.sin(clock * 0.7 + dot.phase) * 0.04 : 0);
        let radius = 1.35;
        let highlighted = false;

        if (animate) {
          const sweepDist = Math.abs(dot.x - sweepPos);
          if (sweepDist < 95) {
            const boost = 1 - sweepDist / 95;
            alpha += boost * 0.35;
            radius += boost * 0.55;
            highlighted = true;
          }
        }
        if (pointer.active) {
          const d = Math.hypot(dot.x - pointer.x, dot.y - pointer.y);
          if (d < 160) {
            const boost = 1 - d / 160;
            alpha += boost * 0.42;
            radius += boost * 0.7;
            highlighted = true;
          }
        }

        ctx.fillStyle = highlighted
          ? `rgba(16, 185, 129, ${Math.min(alpha, 0.82)})`
          : `rgba(148, 163, 184, ${alpha})`;
        ctx.beginPath();
        ctx.arc(dot.x, dot.y, radius, 0, Math.PI * 2);
        ctx.fill();
      }

      // Coastal outline glow
      ctx.save();
      ctx.strokeStyle = 'rgba(16, 185, 129, 0.16)';
      ctx.lineWidth = 0.9;
      for (let p = 0; p < CONTINENT_POLYGONS.length; p++) {
        const poly = CONTINENT_POLYGONS[p];
        ctx.beginPath();
        for (let k = 0; k < poly.length; k++) {
          const pt = project(poly[k][0], poly[k][1]);
          if (k === 0) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x, pt.y);
        }
        ctx.closePath();
        ctx.stroke();
      }
      ctx.restore();

      const activeConnCount = Math.max(6, Math.round(connections.length * densityRatio));
      for (let i = 0; i < activeConnCount; i++) {
        const conn = connections[i];
        const p0 = project(conn.from.lon, conn.from.lat);
        const p1 = project(conn.to.lon, conn.to.lat);
        const dist = Math.hypot(p1.x - p0.x, p1.y - p0.y);
        const midX = (p0.x + p1.x) * 0.5 + (conn.mode === 'bypass' ? conn.bypassCurveOffset : 0);
        const midY = (p0.y + p1.y) * 0.5 - conn.arcLift * Math.max(dist * 0.45, 65);

        if (animate) {
          conn.progress += conn.speed * speedScale;
          if (conn.progress >= 1.0 && conn.progress - conn.speed * speedScale < 1.0) {
            shockwaves.push({
              x: p1.x,
              y: p1.y,
              radius: 3,
              maxRadius: conn.mode === 'bypass' ? 30 : 24,
              alpha: 0.72,
              color: conn.mode === 'bypass' ? '34, 211, 238' : '16, 185, 129'
            });
          }
          if (conn.progress >= 1.05) {
            connections[i] = createConnection();
            continue;
          }
        }

        ctx.strokeStyle =
          conn.mode === 'bypass'
            ? 'rgba(34, 211, 238, 0.12)'
            : 'rgba(16, 185, 129, 0.14)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y);
        ctx.quadraticCurveTo(midX, midY, p1.x, p1.y);
        ctx.stroke();

        const headT = Math.min(conn.progress, 1);
        const tailT = Math.max(0, headT - 0.32);
        ctx.beginPath();
        for (let s = 0; s <= 14; s++) {
          const t = tailT + ((headT - tailT) * s) / 14;
          const pt = getQuadPoint(p0.x, p0.y, midX, midY, p1.x, p1.y, t);
          if (s === 0) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x, pt.y);
        }
        ctx.strokeStyle =
          conn.mode === 'bypass'
            ? 'rgba(34, 211, 238, 0.8)'
            : 'rgba(16, 185, 129, 0.85)';
        ctx.lineWidth = 2;
        ctx.stroke();

        const headPt = getQuadPoint(p0.x, p0.y, midX, midY, p1.x, p1.y, headT);
        ctx.fillStyle = conn.mode === 'bypass' ? 'rgba(165, 243, 252, 0.95)' : 'rgba(167, 243, 208, 0.95)';
        ctx.beginPath();
        ctx.arc(headPt.x, headPt.y, 2.6, 0, Math.PI * 2);
        ctx.fill();
      }

      for (let s = shockwaves.length - 1; s >= 0; s--) {
        const sw = shockwaves[s];
        if (animate) {
          sw.radius += 0.8 * speedScale;
          sw.alpha *= 0.93;
        }
        if (sw.alpha < 0.04 || sw.radius > sw.maxRadius) {
          shockwaves.splice(s, 1);
          continue;
        }
        ctx.strokeStyle = `rgba(${sw.color}, ${sw.alpha})`;
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
        ctx.stroke();
      }

      for (let h = 0; h < GLOBAL_HUBS.length; h++) {
        const hub = GLOBAL_HUBS[h];
        const pt = project(hub.lon, hub.lat);
        if (hub.isOriginTarget) {
          ctx.save();
          ctx.translate(pt.x, pt.y);
          ctx.rotate(clock * 0.45 + h);
          ctx.setLineDash([5, 4]);
          ctx.strokeStyle = 'rgba(16, 185, 129, 0.48)';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.arc(0, 0, 14, 0, Math.PI * 2);
          ctx.stroke();
          ctx.rotate(-clock * 0.95);
          ctx.setLineDash([8, 10]);
          ctx.strokeStyle = 'rgba(34, 211, 238, 0.38)';
          ctx.beginPath();
          ctx.arc(0, 0, 9, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
        ctx.fillStyle = hub.isOriginTarget ? 'rgba(16, 185, 129, 0.95)' : 'rgba(34, 211, 238, 0.75)';
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, hub.isOriginTarget ? 3.4 : 2.3, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const drawRadarRecon = (animate: boolean, accent: string, densityRatio: number) => {
      const cx = width * 0.5;
      const cy = height * 0.5;
      const maxR = Math.min(width, height) * 0.43;

      ctx.save();
      for (let r = 1; r <= 5; r++) {
        const rad = (maxR / 5) * r;
        ctx.strokeStyle = r % 2 === 0 ? 'rgba(34, 211, 238, 0.15)' : `rgba(${accent}, 0.18)`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(cx, cy, rad, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Precision azimuth degree ticks on outer ring
      for (let deg = 0; deg < 72; deg++) {
        const ang = (deg / 72) * Math.PI * 2;
        const inner = deg % 6 === 0 ? maxR - 10 : maxR - 4;
        ctx.strokeStyle = deg % 6 === 0 ? `rgba(${accent}, 0.3)` : 'rgba(148, 163, 184, 0.12)';
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(ang) * inner, cy + Math.sin(ang) * inner);
        ctx.lineTo(cx + Math.cos(ang) * maxR, cy + Math.sin(ang) * maxR);
        ctx.stroke();
      }

      const sweepAngle = clock * 0.65;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, maxR, sweepAngle - 0.65, sweepAngle);
      ctx.closePath();
      const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, maxR);
      grad.addColorStop(0, `rgba(${accent}, 0.24)`);
      grad.addColorStop(1, 'rgba(34, 211, 238, 0.03)');
      ctx.fillStyle = grad;
      ctx.fill();

      // Leading edge beam
      ctx.strokeStyle = `rgba(${accent}, 0.55)`;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(sweepAngle) * maxR, cy + Math.sin(sweepAngle) * maxR);
      ctx.stroke();

      const blipCount = Math.max(4, Math.round(radarBlips.length * densityRatio));
      for (let i = 0; i < blipCount; i++) {
        const blip = radarBlips[i];
        const bx = cx + Math.cos(blip.angle) * (blip.distRatio * maxR);
        const by = cy + Math.sin(blip.angle) * (blip.distRatio * maxR);

        if (animate) {
          const diff = Math.abs((((sweepAngle - blip.angle) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2));
          if (diff < 0.22) blip.life = 1;
          else blip.life = Math.max(0.16, blip.life * 0.985);
        }

        ctx.fillStyle = `rgba(34, 211, 238, ${blip.life * 0.85})`;
        ctx.beginPath();
        ctx.arc(bx, by, 2.8, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = `rgba(${accent}, ${blip.life * 0.48})`;
        ctx.beginPath();
        ctx.arc(bx, by, 7 + (1 - blip.life) * 14, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    };

    const drawPacketStorm = (animate: boolean, speedScale: number, densityRatio: number, withBarrier = false) => {
      ctx.save();
      const count = Math.max(8, Math.round(packetLanes.length * densityRatio));
      const barrierX = width * 0.5;

      if (withBarrier) {
        const shieldGrad = ctx.createLinearGradient(barrierX - 36, 0, barrierX + 36, 0);
        shieldGrad.addColorStop(0, 'rgba(34, 211, 238, 0)');
        shieldGrad.addColorStop(0.5, 'rgba(34, 211, 238, 0.2)');
        shieldGrad.addColorStop(1, 'rgba(16, 185, 129, 0)');
        ctx.fillStyle = shieldGrad;
        ctx.fillRect(barrierX - 36, 0, 72, height);

        ctx.strokeStyle = 'rgba(34, 211, 238, 0.42)';
        ctx.lineWidth = 1.4;
        ctx.setLineDash([10, 8]);
        ctx.beginPath();
        ctx.moveTo(barrierX, 0);
        ctx.lineTo(barrierX, height);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      for (let i = 0; i < count; i++) {
        const pkt = packetLanes[i];
        if (animate) {
          pkt.x += pkt.speed * speedScale;
          if (pkt.speed > 0 && pkt.x - pkt.length > width) pkt.x = -20;
          if (pkt.speed < 0 && pkt.x + pkt.length < 0) pkt.x = width + 20;
        }

        const dir = pkt.speed > 0 ? -1 : 1;
        const grad = ctx.createLinearGradient(pkt.x, pkt.y, pkt.x + dir * pkt.length, pkt.y);
        grad.addColorStop(0, `rgba(${pkt.color}, 0.82)`);
        grad.addColorStop(0.55, `rgba(${pkt.color}, 0.25)`);
        grad.addColorStop(1, `rgba(${pkt.color}, 0)`);

        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(pkt.x, pkt.y);
        ctx.lineTo(pkt.x + dir * pkt.length, pkt.y);
        ctx.stroke();

        ctx.fillStyle = `rgba(${pkt.color}, 0.95)`;
        ctx.beginPath();
        ctx.arc(pkt.x, pkt.y, 2.2, 0, Math.PI * 2);
        ctx.fill();

        if (withBarrier && Math.abs(pkt.x - barrierX) < 12) {
          ctx.strokeStyle = 'rgba(16, 185, 129, 0.55)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(barrierX, pkt.y, 9, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
      ctx.restore();
    };

    const drawMatrixRain = (animate: boolean, speedScale: number, densityRatio: number, classicGlyphs: boolean) => {
      ctx.save();
      const count = Math.max(14, Math.round(matrixCols.length * Math.max(0.35, densityRatio)));
      for (let i = 0; i < count; i++) {
        const col = matrixCols[i];
        if (animate) {
          col.y += col.speed * col.depth * speedScale;
          if (col.y > height + col.length) {
            col.y = -20;
          }
        }

        const grad = ctx.createLinearGradient(col.x, col.y - col.length, col.x, col.y);
        grad.addColorStop(0, 'rgba(16, 185, 129, 0)');
        grad.addColorStop(0.75, `rgba(16, 185, 129, ${Math.min(col.alpha * 1.15, 0.55)})`);
        grad.addColorStop(1, 'rgba(110, 231, 183, 0.85)');
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.2 * col.depth;
        ctx.beginPath();
        ctx.moveTo(col.x, col.y - col.length);
        ctx.lineTo(col.x, col.y);
        ctx.stroke();

        if (classicGlyphs) {
          ctx.font = `${Math.round(12 * col.depth)}px "JetBrains Mono", monospace`;
          for (let g = 0; g < 6; g++) {
            const gy = col.y - g * 16;
            if (gy < -10 || gy > height + 20) continue;
            const ch = MATRIX_GLYPHS[(i * 3 + g + Math.floor(clock * 4)) % MATRIX_GLYPHS.length];
            ctx.fillStyle = g === 0 ? 'rgba(209, 250, 229, 0.92)' : `rgba(16, 185, 129, ${Math.max(0.1, 0.55 - g * 0.08)})`;
            ctx.fillText(ch, col.x - 4, gy);
          }
        } else {
          ctx.fillStyle = i % 3 === 0 ? 'rgba(34, 211, 238, 0.8)' : 'rgba(167, 243, 208, 0.82)';
          ctx.beginPath();
          ctx.arc(col.x, col.y, 1.8 * col.depth, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    };

    const drawTerminalWorld = (animate: boolean, speedScale: number, densityRatio: number) => {
      ctx.save();
      ctx.font = '11px "JetBrains Mono", monospace';
      const rows = Math.max(8, Math.round(14 * Math.max(0.45, densityRatio)));
      const stepY = height / rows;

      for (let r = 0; r < rows; r++) {
        const y = (r + 0.5) * stepY;
        const speed = (r % 2 === 0 ? 1 : 0.7) * 24 * speedScale;
        const offset = animate ? (clock * speed + r * 140) % (width + 380) : (r * 130) % width;
        const x = offset - 220;
        const codeText = TERMINAL_STREAM_CODES[r % TERMINAL_STREAM_CODES.length];

        ctx.strokeStyle = 'rgba(16, 185, 129, 0.06)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, y + 7);
        ctx.lineTo(width, y + 7);
        ctx.stroke();

        ctx.fillStyle = r % 3 === 0 ? 'rgba(34, 211, 238, 0.28)' : 'rgba(16, 185, 129, 0.25)';
        ctx.fillText(codeText, x, y);
      }
      ctx.restore();
    };

    const drawCyberpunkCity = (animate: boolean, speedScale: number, densityRatio: number) => {
      ctx.save();
      const horizonY = height * 0.62;
      const vpX = width * 0.5;

      // Subtle atmospheric horizon glow
      const horizonGlow = ctx.createRadialGradient(vpX, horizonY, 10, vpX, horizonY, width * 0.55);
      horizonGlow.addColorStop(0, 'rgba(34, 211, 238, 0.18)');
      horizonGlow.addColorStop(0.45, 'rgba(99, 102, 241, 0.09)');
      horizonGlow.addColorStop(1, 'rgba(5, 5, 5, 0)');
      ctx.fillStyle = horizonGlow;
      ctx.fillRect(0, horizonY - 260, width, 340);

      // Minimalist architectural skyline silhouettes
      const towerCount = Math.max(12, Math.round(width / 72));
      const towerW = width / towerCount;
      for (let b = 0; b < towerCount; b++) {
        const seed = ((b * 73 + 19) % 100) / 100;
        const towerH = 65 + seed * 155;
        const tx = b * towerW + 4;
        const ty = horizonY - towerH;
        const w = towerW - 8;

        ctx.fillStyle = 'rgba(10, 12, 18, 0.85)';
        ctx.fillRect(tx, ty, w, towerH);
        ctx.strokeStyle = b % 2 === 0 ? 'rgba(34, 211, 238, 0.22)' : 'rgba(16, 185, 129, 0.18)';
        ctx.lineWidth = 1;
        ctx.strokeRect(tx, ty, w, towerH);

        // Subtle lit micro-windows
        ctx.fillStyle = b % 3 === 0 ? 'rgba(34, 211, 238, 0.35)' : 'rgba(16, 185, 129, 0.28)';
        for (let wy = ty + 10; wy < horizonY - 10; wy += 14) {
          for (let wx = tx + 6; wx < tx + w - 8; wx += 10) {
            if (((wx + wy + b) % 5) === 0) {
              ctx.fillRect(wx, wy, 3, 2);
            }
          }
        }
      }

      // Perspective synth grid below horizon
      ctx.strokeStyle = 'rgba(34, 211, 238, 0.16)';
      ctx.lineWidth = 1;
      for (let i = -12; i <= 12; i++) {
        ctx.beginPath();
        ctx.moveTo(vpX + i * 28, horizonY);
        ctx.lineTo(vpX + i * 190, height);
        ctx.stroke();
      }
      for (let h = 1; h <= 8; h++) {
        const t = ((h / 8) + (animate ? (clock * 0.12 * speedScale) % (1 / 8) : 0));
        const y = horizonY + Math.pow(t, 1.75) * (height - horizonY);
        ctx.strokeStyle = `rgba(16, 185, 129, ${0.08 + t * 0.18})`;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // Gentle ambient rain motes
      const rainCount = Math.max(8, Math.round(matrixCols.length * 0.4 * densityRatio));
      for (let i = 0; i < rainCount; i++) {
        const col = matrixCols[i];
        if (animate) {
          col.y += col.speed * 1.2 * speedScale;
          if (col.y > horizonY) col.y = -20;
        }
        ctx.fillStyle = i % 2 === 0 ? 'rgba(34, 211, 238, 0.35)' : 'rgba(167, 243, 208, 0.25)';
        ctx.fillRect(col.x, col.y, 1.2, 10);
      }
      ctx.restore();
    };

    const drawServerRoom = (animate: boolean, densityRatio: number) => {
      ctx.save();
      const vpX = width * 0.5;
      const vpY = height * 0.42;

      // Perspective data-center aisle lines
      ctx.strokeStyle = 'rgba(16, 185, 129, 0.14)';
      ctx.lineWidth = 1;
      for (let corner = 0; corner < 4; corner++) {
        const x = corner % 2 === 0 ? 0 : width;
        const y = corner < 2 ? 0 : height;
        ctx.beginPath();
        ctx.moveTo(vpX, vpY);
        ctx.lineTo(x, y);
        ctx.stroke();
      }

      // Depth bays receding into vanishing corridor
      const depthSteps = 6;
      for (let d = 1; d <= depthSteps; d++) {
        const scale = d / depthSteps;
        const rackW = width * 0.32 * scale;
        const rackH = height * 0.68 * scale;
        const yTop = vpY - rackH * 0.48;

        // Left & right symmetric server rack frames
        const leftX = vpX - rackW * 1.45;
        const rightX = vpX + rackW * 0.45;

        ctx.strokeStyle = `rgba(34, 211, 238, ${0.06 + scale * 0.14})`;
        ctx.strokeRect(leftX, yTop, rackW * 0.48, rackH);
        ctx.strokeRect(rightX, yTop, rackW * 0.48, rackH);

        // LED blade telemetry strips
        const blades = Math.max(4, Math.round(10 * densityRatio));
        for (let b = 0; b < blades; b++) {
          const by = yTop + ((b + 0.5) / blades) * rackH;
          const pulse = animate ? 0.25 + 0.65 * Math.max(0, Math.sin(clock * 2.2 + d * 0.9 + b)) : 0.45;
          ctx.fillStyle = b % 3 === 0 ? `rgba(34, 211, 238, ${pulse})` : `rgba(16, 185, 129, ${pulse})`;
          ctx.fillRect(leftX + 6 * scale, by, Math.max(3, 18 * scale), Math.max(1.5, 2.5 * scale));
          ctx.fillRect(rightX + rackW * 0.48 - 24 * scale, by, Math.max(3, 18 * scale), Math.max(1.5, 2.5 * scale));
        }
      }
      ctx.restore();
    };

    const drawChronoOrbit = (animate: boolean) => {
      const cx = width * 0.5;
      const cy = height * 0.5;
      const baseR = Math.min(width, height) * 0.42;

      ctx.save();
      for (let ring = 1; ring <= 4; ring++) {
        const rad = (baseR / 4) * ring;
        const speed = (ring % 2 === 0 ? -1 : 1) * (0.24 + ring * 0.07);
        const startAng = animate ? clock * speed : 0;

        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(startAng);
        ctx.setLineDash(ring % 2 === 0 ? [14, 18] : [5, 12]);
        ctx.strokeStyle = ring % 2 === 0 ? 'rgba(34, 211, 238, 0.18)' : 'rgba(16, 185, 129, 0.22)';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.arc(0, 0, rad, 0, Math.PI * 2);
        ctx.stroke();

        const nodeX = Math.cos(ring * 1.4) * rad;
        const nodeY = Math.sin(ring * 1.4) * rad;
        ctx.fillStyle = ring % 2 === 0 ? 'rgba(34, 211, 238, 0.85)' : 'rgba(16, 185, 129, 0.9)';
        ctx.beginPath();
        ctx.arc(nodeX, nodeY, 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    };

    const drawDeepSpace = (animate: boolean, speedScale: number, densityRatio: number) => {
      ctx.save();
      const count = Math.max(24, Math.round(spaceParticles.length * densityRatio));
      const parallaxX = pointer.active ? (pointer.x - width * 0.5) * 0.015 : 0;
      const parallaxY = pointer.active ? (pointer.y - height * 0.5) * 0.015 : 0;

      for (let i = 0; i < count; i++) {
        const p = spaceParticles[i];
        if (animate) {
          p.x += 0.28 * p.z * speedScale;
          p.y -= 0.1 * p.z * speedScale;
          if (p.x > width + 10) p.x = -10;
          if (p.y < -10) p.y = height + 10;
        }
        const twinkle = animate ? 0.6 + 0.4 * Math.sin(clock * 1.8 + p.phase) : 0.8;
        ctx.fillStyle = `rgba(${p.color}, ${(0.25 + p.z * 0.48) * twinkle})`;
        ctx.beginPath();
        ctx.arc(p.x - parallaxX * p.z, p.y - parallaxY * p.z, p.r, 0, Math.PI * 2);
        ctx.fill();
      }

      drawChronoOrbit(animate);
      ctx.restore();
    };

    const drawShieldLattice = (animate: boolean) => {
      ctx.save();
      const hexR = 56;
      const dx = hexR * 1.75;
      const dy = hexR * 1.5;
      const cols = Math.ceil(width / dx) + 2;
      const rows = Math.ceil(height / dy) + 2;

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const cx = c * dx + (r % 2 === 1 ? dx * 0.5 : 0);
          const cy = r * dy;
          const wave = animate ? Math.sin(clock * 1.15 - cx * 0.0055 - cy * 0.0055) : 0;
          const intensity = Math.max(0, wave);

          let cursorBoost = 0;
          if (pointer.active) {
            const d = Math.hypot(cx - pointer.x, cy - pointer.y);
            if (d < 190) cursorBoost = (1 - d / 190) * 0.35;
          }

          ctx.strokeStyle = `rgba(16, 185, 129, ${0.055 + intensity * 0.16 + cursorBoost})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          for (let k = 0; k < 6; k++) {
            const ang = (Math.PI / 3) * k + Math.PI / 6;
            const hx = cx + Math.cos(ang) * (hexR * 0.88);
            const hy = cy + Math.sin(ang) * (hexR * 0.88);
            if (k === 0) ctx.moveTo(hx, hy);
            else ctx.lineTo(hx, hy);
          }
          ctx.closePath();
          ctx.stroke();

          if (intensity > 0.78 || cursorBoost > 0.2) {
            ctx.fillStyle = `rgba(34, 211, 238, ${Math.max((intensity - 0.78) * 1.1, cursorBoost)})`;
            ctx.beginPath();
            ctx.arc(cx, cy, 2, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
      ctx.restore();
    };

    const drawBlueprintGrid = (animate: boolean) => {
      ctx.save();
      const spacing = 84;
      const driftX = animate ? (clock * 12) % spacing : 0;
      const driftY = animate ? (clock * 7) % spacing : 0;

      ctx.strokeStyle = 'rgba(16, 185, 129, 0.075)';
      ctx.lineWidth = 1;
      for (let x = -spacing + driftX; x < width + spacing; x += spacing) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = -spacing + driftY; y < height + spacing; y += spacing) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      for (let x = -spacing + driftX; x < width + spacing; x += spacing * 2) {
        for (let y = -spacing + driftY; y < height + spacing; y += spacing * 2) {
          ctx.strokeStyle = 'rgba(34, 211, 238, 0.2)';
          ctx.beginPath();
          ctx.moveTo(x - 6, y);
          ctx.lineTo(x + 6, y);
          ctx.moveTo(x, y - 6);
          ctx.lineTo(x, y + 6);
          ctx.stroke();
        }
      }
      ctx.restore();
    };

    const drawNodeConstellation = (animate: boolean, speedScale: number, densityRatio: number) => {
      ctx.save();
      const count = Math.max(12, Math.round(constellationNodes.length * densityRatio));
      for (let i = 0; i < count; i++) {
        const n = constellationNodes[i];
        if (animate) {
          n.x += n.vx * speedScale;
          n.y += n.vy * speedScale;
          if (n.x < 0 || n.x > width) n.vx *= -1;
          if (n.y < 0 || n.y > height) n.vy *= -1;
        }
      }

      for (let i = 0; i < count; i++) {
        const a = constellationNodes[i];
        for (let j = i + 1; j < count; j++) {
          const b = constellationNodes[j];
          const dist = Math.hypot(a.x - b.x, a.y - b.y);
          if (dist < 185) {
            const alpha = (1 - dist / 185) * 0.28;
            ctx.strokeStyle = `rgba(16, 185, 129, ${alpha})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
        if (pointer.active) {
          const pDist = Math.hypot(a.x - pointer.x, a.y - pointer.y);
          if (pDist < 210) {
            ctx.strokeStyle = `rgba(34, 211, 238, ${(1 - pDist / 210) * 0.45})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(pointer.x, pointer.y);
            ctx.stroke();
          }
        }
        ctx.fillStyle = `rgba(${a.color}, 0.85)`;
        ctx.beginPath();
        ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    };

    const renderModeLayer = (
      mode: BackgroundAnimationMode,
      animate: boolean,
      speedScale: number,
      densityRatio: number
    ) => {
      if (mode === 'world-bypass') drawWorldBypass(animate, speedScale, densityRatio);
      else if (mode === 'chrono-orbit') drawChronoOrbit(animate);
      else if (mode === 'radar-recon') drawRadarRecon(animate, '16, 185, 129', densityRatio);
      else if (mode === 'blueprint-grid') drawBlueprintGrid(animate);
      else if (mode === 'packet-storm') drawPacketStorm(animate, speedScale, densityRatio, false);
      else if (mode === 'node-constellation' || mode === 'theme-network') drawNodeConstellation(animate, speedScale, densityRatio);
      else if (mode === 'matrix-terminal') drawMatrixRain(animate, speedScale, densityRatio, false);
      else if (mode === 'theme-matrix') drawMatrixRain(animate, speedScale, densityRatio, true);
      else if (mode === 'theme-cyberpunk') drawCyberpunkCity(animate, speedScale, densityRatio);
      else if (mode === 'theme-soc') drawRadarRecon(animate, '56, 189, 248', densityRatio);
      else if (mode === 'theme-server') drawServerRoom(animate, densityRatio);
      else if (mode === 'theme-firewall') drawPacketStorm(animate, speedScale, densityRatio, true);
      else if (mode === 'theme-space') drawDeepSpace(animate, speedScale, densityRatio);
      else if (mode === 'theme-terminal') drawTerminalWorld(animate, speedScale, densityRatio);
      else drawShieldLattice(animate);
    };

    const drawFrame = (animateInput: boolean) => {
      const cfg = envRef.current;
      const speedScale = Math.max(0.15, cfg.animationIntensity / 65);
      const densityRatio = Math.max(0.15, cfg.particleDensity / 100);
      const animate = animateInput && cfg.animationIntensity > 0;

      ctx.clearRect(0, 0, width, height);
      if (animate) {
        clock += 0.028 * speedScale;
        scanX = (scanX + 2.3 * speedScale) % (width + 260);
      }

      if (fadeProgressRef.current < 1) {
        fadeProgressRef.current = Math.min(1, fadeProgressRef.current + (animate ? 0.032 : 1));
      }

      const fade = fadeProgressRef.current;
      if (fade < 1 && prevModeRef.current && prevModeRef.current !== currentModeRef.current) {
        ctx.save();
        ctx.globalAlpha = 1 - fade;
        renderModeLayer(prevModeRef.current, animate, speedScale, densityRatio);
        ctx.restore();
      }

      ctx.save();
      ctx.globalAlpha = fade;
      renderModeLayer(currentModeRef.current, animate, speedScale, densityRatio);
      ctx.restore();

      if (animate && pointer.active) {
        ctx.save();
        ctx.translate(pointer.x, pointer.y);
        ctx.rotate(clock * 0.75);
        ctx.strokeStyle = 'rgba(34, 211, 238, 0.34)';
        ctx.lineWidth = 1;
        ctx.setLineDash([6, 6]);
        ctx.beginPath();
        ctx.arc(0, 0, 19, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    };

    const renderLoop = () => {
      if (isPageHidden) return;
      drawFrame(true);
      animationFrameId = requestAnimationFrame(renderLoop);
    };

    const handleVisibilityChange = () => {
      isPageHidden = document.hidden;
      if (!isPageHidden && !prefersReducedMotion) {
        cancelAnimationFrame(animationFrameId);
        animationFrameId = requestAnimationFrame(renderLoop);
      } else if (isPageHidden) {
        cancelAnimationFrame(animationFrameId);
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    if (prefersReducedMotion) {
      drawFrame(false);
    } else if (!isPageHidden) {
      animationFrameId = requestAnimationFrame(renderLoop);
    }

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseleave', handleMouseLeave);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  const activeThemeMeta = getPlaygroundThemeMeta(envConfig.theme);
  const ambientGradient = getModeAmbientGradient(resolvedMode);
  const blurPx = Math.round((envConfig.blurIntensity / 100) * 10);

  return (
    <div
      className="fixed inset-0 pointer-events-none z-0 overflow-hidden bg-[#050505]"
      aria-hidden="true"
    >
      {/* Volumetric Obsidian Radial Lighting (replaces muddy blurred photos behind text) */}
      <div
        className="absolute inset-0 transition-all duration-1000"
        style={{
          background: activeThemeMeta ? `${ambientGradient}, ${activeThemeMeta.fallbackGradient}` : ambientGradient,
          opacity: Math.min(1, Math.max(0.35, envConfig.brightness / 100))
        }}
      />

      {/* Subtle Architectural Hairline Grid */}
      <div className="absolute inset-0 cyber-grid opacity-20" />

      {/* Smooth Crossfading Vector & Telemetry Canvas */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 block w-full h-full transition-all duration-300"
        style={{
          opacity: Math.min(1, Math.max(0.3, envConfig.brightness / 100)),
          filter: blurPx > 0 ? `blur(${blurPx}px)` : undefined
        }}
      />

      {/* Soft Radial Vignette Framing for Typography Contrast */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 45%, transparent 45%, rgba(5, 5, 5, 0.65) 100%)'
        }}
      />

      {/* Optional Playground Scanlines & CRT */}
      {envConfig.scanlinesEnabled && (
        <>
          <div className="absolute inset-0 playground-scanlines opacity-15" />
          <div className="absolute inset-x-0 h-px bg-gradient-to-r from-transparent via-emerald-500/25 to-transparent animate-scanline" />
        </>
      )}

      {envConfig.crtEnabled && (
        <div className="absolute inset-0 playground-crt opacity-80" />
      )}
    </div>
  );
};
