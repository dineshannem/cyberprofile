import React, { useEffect, useRef, useState } from 'react';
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
  label: string;
}

interface MatrixColumn {
  x: number;
  y: number;
  speed: number;
  token: string;
  alpha: number;
  depth: number;
}

interface RadarBlip {
  angle: number;
  distRatio: number;
  label: string;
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

const TELEMETRY_TOKENS = [
  '403->200',
  'CF-RAY',
  'ORIGIN:443',
  'X-ORIG-URL',
  'POSTMAN',
  'BOLA/IDOR',
  'SYN-ACK',
  '0xA4F9',
  'TLSv1.3',
  'PTR/DNS'
];

const MATRIX_GLYPHS = '01ABCDEF9X7K2M8P4Q$#@%';
const TERMINAL_STREAM_LINES = [
  '$ ssh dinesh@recon-lab',
  'GET /api/v2/orders HTTP/2',
  'TLSv1.3 cipher=AES_256_GCM',
  '[+] WAF policy verified',
  'PTR -> origin-gw.internal',
  'chmod 600 ~/.ssh/id_ed25519',
  'tcpdump -i eth0 port 443',
  'curl -sI https://edge.lab'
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
  const modeRef = useRef<BackgroundAnimationMode>(resolveMode(activeSection, envConfig.theme));
  const envRef = useRef<EnvironmentConfig>(envConfig);
  const [posterFailed, setPosterFailed] = useState<Record<string, boolean>>({});

  useEffect(() => {
    modeRef.current = resolveMode(activeSection, envConfig.theme);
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
      const mapWidth = Math.max(width * 0.98, 920);
      const mapHeight = Math.min(height * 0.88, mapWidth * 0.5);
      const offsetX = (width - mapWidth) * 0.5;
      const offsetY = (height - mapHeight) * 0.48;

      const x = offsetX + ((lon + 180) / 360) * mapWidth;
      const normalizedLat = (82 - lat) / (82 - -60);
      const y = offsetY + normalizedLat * mapHeight;
      return { x, y };
    };

    let mapDots: Array<{ x: number; y: number; phase: number }> = [];
    const buildWorldMapDots = () => {
      mapDots = [];
      const lonStep = width < 768 ? 3.8 : 2.6;
      const latStep = width < 768 ? 3.8 : 2.6;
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
    const packetLanes: PacketLaneItem[] = Array.from({ length: 34 }, (_, i) => ({
      x: Math.random() * width,
      y: ((i + 0.5) / 34) * height,
      speed: (2.2 + Math.random() * 3.4) * (i % 3 === 0 ? -1 : 1),
      length: 55 + Math.random() * 110,
      color: i % 3 === 0 ? '34, 211, 238' : i % 4 === 0 ? '251, 191, 36' : '16, 185, 129',
      label: TELEMETRY_TOKENS[i % TELEMETRY_TOKENS.length]
    }));

    // Matrix state (shared between section matrix-terminal and THEME 01 Matrix Rain)
    const maxCols = 72;
    const matrixCols: MatrixColumn[] = Array.from({ length: maxCols }, (_, i) => ({
      x: (i / maxCols) * width,
      y: Math.random() * height,
      speed: 1.5 + Math.random() * 3.2,
      token: TELEMETRY_TOKENS[i % TELEMETRY_TOKENS.length],
      alpha: 0.16 + Math.random() * 0.4,
      depth: 0.55 + (i % 3) * 0.25
    }));

    // Radar-recon state
    const radarBlips: RadarBlip[] = Array.from({ length: 16 }, (_, i) => ({
      angle: Math.random() * Math.PI * 2,
      distRatio: 0.22 + Math.random() * 0.72,
      label: ['IPV4', 'CF-EDGE', 'PTR-OK', 'TLS1.3', 'SYN', 'SOC-LOG'][i % 6],
      life: Math.random()
    }));

    // Node-constellation state
    const constellationNodes = Array.from({ length: 48 }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.85,
      vy: (Math.random() - 0.5) * 0.85,
      r: i % 4 === 0 ? 3.2 : 2,
      color: i % 3 === 0 ? '34, 211, 238' : '16, 185, 129'
    }));

    // Space particles state (THEME 07)
    const spaceParticles = Array.from({ length: 85 }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      z: 0.3 + Math.random() * 0.9,
      r: 0.9 + Math.random() * 2.1,
      color: i % 3 === 0 ? '34, 211, 238' : i % 5 === 0 ? '56, 189, 248' : '16, 185, 129'
    }));

    // Server rack LED state (THEME 05)
    const serverLeds = Array.from({ length: 90 }, (_, i) => ({
      col: i % 10,
      row: Math.floor(i / 10),
      phase: Math.random() * Math.PI * 2,
      color: i % 4 === 0 ? '34, 211, 238' : i % 11 === 0 ? '251, 191, 36' : '16, 185, 129'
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
        speed: 0.005 + Math.random() * 0.006,
        mode: modes[Math.floor(Math.random() * modes.length)],
        arcLift: 0.16 + Math.random() * 0.25,
        bypassCurveOffset: (Math.random() > 0.5 ? 1 : -1) * (18 + Math.random() * 20)
      };
    };
    for (let i = 0; i < 28; i++) {
      const c = createConnection();
      c.progress = Math.random();
      connections.push(c);
    }

    const handleResize = () => {
      if (!canvas) return;
      configureCanvasSize();
      buildWorldMapDots();
      for (let i = 0; i < matrixCols.length; i++) {
        matrixCols[i].x = (i / matrixCols.length) * width;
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

      if (animate) {
        const beamGrad = ctx.createLinearGradient(sweepPos - 140, 0, sweepPos + 20, 0);
        beamGrad.addColorStop(0, 'rgba(16, 185, 129, 0)');
        beamGrad.addColorStop(0.85, 'rgba(16, 185, 129, 0.06)');
        beamGrad.addColorStop(1, 'rgba(34, 211, 238, 0.14)');
        ctx.fillStyle = beamGrad;
        ctx.fillRect(sweepPos - 140, 0, 160, height);
      }

      for (let i = 0; i < mapDots.length; i++) {
        const dot = mapDots[i];
        let alpha = 0.16 + (animate ? Math.sin(clock * 0.8 + dot.phase) * 0.03 : 0);
        let radius = 1.2;
        let highlighted = false;

        if (animate) {
          const sweepDist = Math.abs(dot.x - sweepPos);
          if (sweepDist < 90) {
            const boost = 1 - sweepDist / 90;
            alpha += boost * 0.32;
            radius += boost * 0.6;
            highlighted = true;
          }
        }
        if (pointer.active) {
          const d = Math.hypot(dot.x - pointer.x, dot.y - pointer.y);
          if (d < 150) {
            const boost = 1 - d / 150;
            alpha += boost * 0.35;
            radius += boost * 0.65;
            highlighted = true;
          }
        }

        ctx.fillStyle = highlighted
          ? `rgba(16, 185, 129, ${Math.min(alpha, 0.72)})`
          : `rgba(148, 163, 184, ${alpha})`;
        ctx.beginPath();
        ctx.arc(dot.x, dot.y, radius, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.save();
      ctx.strokeStyle = 'rgba(16, 185, 129, 0.12)';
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
              maxRadius: conn.mode === 'bypass' ? 28 : 22,
              alpha: 0.72,
              color: conn.mode === 'bypass' ? '34, 211, 238' : conn.mode === 'origin' ? '16, 185, 129' : '251, 191, 36'
            });
          }
          if (conn.progress >= 1.05) {
            connections[i] = createConnection();
            continue;
          }
        }

        ctx.strokeStyle =
          conn.mode === 'bypass'
            ? 'rgba(34, 211, 238, 0.10)'
            : conn.mode === 'origin'
              ? 'rgba(16, 185, 129, 0.12)'
              : 'rgba(251, 191, 36, 0.08)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y);
        ctx.quadraticCurveTo(midX, midY, p1.x, p1.y);
        ctx.stroke();

        const headT = Math.min(conn.progress, 1);
        const tailT = Math.max(0, headT - 0.3);
        ctx.beginPath();
        for (let s = 0; s <= 14; s++) {
          const t = tailT + ((headT - tailT) * s) / 14;
          const pt = getQuadPoint(p0.x, p0.y, midX, midY, p1.x, p1.y, t);
          if (s === 0) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x, pt.y);
        }
        ctx.strokeStyle =
          conn.mode === 'bypass'
            ? 'rgba(34, 211, 238, 0.72)'
            : conn.mode === 'origin'
              ? 'rgba(16, 185, 129, 0.82)'
              : 'rgba(251, 191, 36, 0.62)';
        ctx.lineWidth = 2;
        ctx.stroke();

        const headPt = getQuadPoint(p0.x, p0.y, midX, midY, p1.x, p1.y, headT);
        ctx.fillStyle =
          conn.mode === 'bypass'
            ? 'rgba(165, 243, 252, 1)'
            : conn.mode === 'origin'
              ? 'rgba(110, 231, 183, 1)'
              : 'rgba(253, 230, 138, 1)';
        ctx.beginPath();
        ctx.arc(headPt.x, headPt.y, 2.7, 0, Math.PI * 2);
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
          ctx.rotate(clock * 0.5 + h);
          ctx.setLineDash([5, 4]);
          ctx.strokeStyle = 'rgba(16, 185, 129, 0.44)';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.arc(0, 0, 14, 0, Math.PI * 2);
          ctx.stroke();
          ctx.rotate(-clock * 1.1);
          ctx.setLineDash([8, 10]);
          ctx.strokeStyle = 'rgba(34, 211, 238, 0.38)';
          ctx.beginPath();
          ctx.arc(0, 0, 9, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
        ctx.fillStyle = hub.isOriginTarget ? 'rgba(16, 185, 129, 0.92)' : 'rgba(34, 211, 238, 0.75)';
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, hub.isOriginTarget ? 3.4 : 2.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.font = '10px "JetBrains Mono", monospace';
        ctx.fillStyle = hub.isOriginTarget ? 'rgba(16, 185, 129, 0.5)' : 'rgba(148, 163, 184, 0.35)';
        ctx.fillText(hub.name, pt.x + 8, pt.y + 3);
      }
    };

    const drawRadarRecon = (animate: boolean, accent: string, densityRatio: number) => {
      const cx = width * 0.5;
      const cy = height * 0.52;
      const maxR = Math.min(width, height) * 0.44;

      ctx.save();
      for (let r = 1; r <= 5; r++) {
        const rad = (maxR / 5) * r;
        ctx.strokeStyle = r % 2 === 0 ? 'rgba(34, 211, 238, 0.16)' : `rgba(${accent}, 0.18)`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(cx, cy, rad, 0, Math.PI * 2);
        ctx.stroke();
      }

      for (let a = 0; a < 12; a++) {
        const ang = (a / 12) * Math.PI * 2;
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.08)';
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(ang) * maxR, cy + Math.sin(ang) * maxR);
        ctx.stroke();
      }

      const sweepAngle = clock * 0.75;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, maxR, sweepAngle, sweepAngle + 0.65);
      ctx.closePath();
      const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, maxR);
      grad.addColorStop(0, `rgba(${accent}, 0.24)`);
      grad.addColorStop(1, 'rgba(34, 211, 238, 0.04)');
      ctx.fillStyle = grad;
      ctx.fill();

      const blipCount = Math.max(4, Math.round(radarBlips.length * densityRatio));
      ctx.font = '10px "JetBrains Mono", monospace';
      for (let i = 0; i < blipCount; i++) {
        const blip = radarBlips[i];
        const bx = cx + Math.cos(blip.angle) * (blip.distRatio * maxR);
        const by = cy + Math.sin(blip.angle) * (blip.distRatio * maxR);

        if (animate) {
          const diff = Math.abs((((sweepAngle - blip.angle) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2));
          if (diff < 0.25) blip.life = 1;
          else blip.life = Math.max(0.18, blip.life * 0.985);
        }

        ctx.fillStyle = `rgba(34, 211, 238, ${blip.life * 0.85})`;
        ctx.beginPath();
        ctx.arc(bx, by, 3, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = `rgba(${accent}, ${blip.life * 0.45})`;
        ctx.beginPath();
        ctx.arc(bx, by, 8 + (1 - blip.life) * 12, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = `rgba(${accent}, ${blip.life * 0.7})`;
        ctx.fillText(blip.label, bx + 10, by + 3);
      }
      ctx.restore();
    };

    const drawPacketStorm = (animate: boolean, speedScale: number, densityRatio: number, withBarrier = false) => {
      ctx.save();
      ctx.font = '10px "JetBrains Mono", monospace';
      const count = Math.max(8, Math.round(packetLanes.length * densityRatio));
      const barrierX = width * 0.5;

      if (withBarrier) {
        const shieldGrad = ctx.createLinearGradient(barrierX - 24, 0, barrierX + 24, 0);
        shieldGrad.addColorStop(0, 'rgba(34, 211, 238, 0)');
        shieldGrad.addColorStop(0.5, 'rgba(34, 211, 238, 0.26)');
        shieldGrad.addColorStop(1, 'rgba(16, 185, 129, 0)');
        ctx.fillStyle = shieldGrad;
        ctx.fillRect(barrierX - 24, 0, 48, height);

        ctx.strokeStyle = 'rgba(34, 211, 238, 0.45)';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([10, 6]);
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
        grad.addColorStop(0, `rgba(${pkt.color}, 0.85)`);
        grad.addColorStop(1, `rgba(${pkt.color}, 0)`);

        ctx.strokeStyle = 'rgba(31, 31, 35, 0.45)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, pkt.y);
        ctx.lineTo(width, pkt.y);
        ctx.stroke();

        ctx.strokeStyle = grad;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(pkt.x, pkt.y);
        ctx.lineTo(pkt.x + dir * pkt.length, pkt.y);
        ctx.stroke();

        ctx.fillStyle = `rgba(${pkt.color}, 0.95)`;
        ctx.beginPath();
        ctx.arc(pkt.x, pkt.y, 2.5, 0, Math.PI * 2);
        ctx.fill();

        if (i % 2 === 0) {
          ctx.fillStyle = `rgba(${pkt.color}, 0.4)`;
          ctx.fillText(pkt.label, pkt.x + 8, pkt.y - 6);
        }
      }
      ctx.restore();
    };

    const drawMatrixRain = (animate: boolean, speedScale: number, densityRatio: number, classicGlyphs: boolean) => {
      ctx.save();
      const count = Math.max(12, Math.round(matrixCols.length * Math.max(0.35, densityRatio)));
      for (let i = 0; i < count; i++) {
        const col = matrixCols[i];
        if (animate) {
          col.y += col.speed * col.depth * speedScale;
          if (col.y > height + 60) {
            col.y = -40;
            col.token = TELEMETRY_TOKENS[Math.floor(Math.random() * TELEMETRY_TOKENS.length)];
          }
        }

        const tailLen = classicGlyphs ? 130 : 90;
        const grad = ctx.createLinearGradient(col.x, col.y - tailLen, col.x, col.y);
        grad.addColorStop(0, 'rgba(16, 185, 129, 0)');
        grad.addColorStop(1, `rgba(16, 185, 129, ${Math.min(col.alpha * 1.4, 0.72)})`);
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.2 * col.depth;
        ctx.beginPath();
        ctx.moveTo(col.x, col.y - tailLen);
        ctx.lineTo(col.x, col.y);
        ctx.stroke();

        if (classicGlyphs) {
          ctx.font = `${Math.round(12 * col.depth)}px "JetBrains Mono", monospace`;
          for (let g = 0; g < 6; g++) {
            const gy = col.y - g * 16;
            if (gy < -10 || gy > height + 20) continue;
            const ch = MATRIX_GLYPHS[(i + g + Math.floor(clock * 4)) % MATRIX_GLYPHS.length];
            ctx.fillStyle = g === 0 ? 'rgba(167, 243, 208, 0.92)' : `rgba(16, 185, 129, ${Math.max(0.12, 0.58 - g * 0.09)})`;
            ctx.fillText(ch, col.x - 4, gy);
          }
        } else {
          ctx.font = '11px "JetBrains Mono", monospace';
          ctx.fillStyle = `rgba(16, 185, 129, ${Math.min(col.alpha * 2, 0.58)})`;
          ctx.fillText(col.token, col.x - 20, col.y + 12);

          ctx.fillStyle = 'rgba(34, 211, 238, 0.55)';
          ctx.beginPath();
          ctx.arc(col.x, col.y, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    };

    const drawTerminalWorld = (animate: boolean, speedScale: number, densityRatio: number) => {
      ctx.save();
      ctx.font = '11px "JetBrains Mono", monospace';
      const rows = Math.max(8, Math.round(16 * Math.max(0.4, densityRatio)));
      const stepY = height / rows;

      for (let r = 0; r < rows; r++) {
        const y = (r + 0.5) * stepY;
        const drift = animate ? ((clock * 28 * speedScale * (r % 2 === 0 ? 1 : 0.65)) % (width + 320)) : (r * 95) % width;
        const line = TERMINAL_STREAM_LINES[r % TERMINAL_STREAM_LINES.length];

        ctx.strokeStyle = 'rgba(16, 185, 129, 0.08)';
        ctx.beginPath();
        ctx.moveTo(0, y + 8);
        ctx.lineTo(width, y + 8);
        ctx.stroke();

        ctx.fillStyle = r % 3 === 0 ? 'rgba(110, 231, 183, 0.42)' : 'rgba(16, 185, 129, 0.28)';
        ctx.fillText(line, (drift - 240 + r * 110) % (width + 120) - 80, y);
      }
      ctx.restore();
    };

    const drawCyberpunkCity = (animate: boolean, speedScale: number, densityRatio: number) => {
      ctx.save();
      // Horizon perspective grid
      const horizonY = height * 0.62;
      const vpX = width * 0.5;
      ctx.strokeStyle = 'rgba(168, 85, 247, 0.22)';
      ctx.lineWidth = 1;

      for (let i = -10; i <= 10; i++) {
        ctx.beginPath();
        ctx.moveTo(vpX + i * 32, horizonY);
        ctx.lineTo(vpX + i * 180, height);
        ctx.stroke();
      }

      for (let h = 1; h <= 8; h++) {
        const t = ((h / 8) + (animate ? (clock * 0.12 * speedScale) % (1 / 8) : 0));
        const y = horizonY + Math.pow(t, 1.7) * (height - horizonY);
        ctx.strokeStyle = 'rgba(34, 211, 238, 0.18)';
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // Diagonal neon rain streaks
      const streakCount = Math.max(10, Math.round(matrixCols.length * 0.65 * densityRatio));
      for (let i = 0; i < streakCount; i++) {
        const col = matrixCols[i];
        if (animate) {
          col.y += col.speed * 1.45 * speedScale;
          if (col.y > height + 40) col.y = -40;
        }
        ctx.strokeStyle = i % 2 === 0 ? 'rgba(34, 211, 238, 0.28)' : 'rgba(168, 85, 247, 0.26)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(col.x, col.y - 34);
        ctx.lineTo(col.x - 4, col.y);
        ctx.stroke();
      }
      ctx.restore();
    };

    const drawServerRoom = (animate: boolean, densityRatio: number) => {
      ctx.save();
      const racks = 10;
      const rackWidth = width / racks;
      const ledCount = Math.max(20, Math.round(serverLeds.length * densityRatio));

      for (let c = 0; c < racks; c++) {
        ctx.strokeStyle = 'rgba(16, 185, 129, 0.08)';
        ctx.lineWidth = 1;
        ctx.strokeRect(c * rackWidth + 14, 30, rackWidth - 28, height - 60);
      }

      for (let i = 0; i < ledCount; i++) {
        const led = serverLeds[i];
        const x = led.col * rackWidth + rackWidth * 0.28 + ((i % 3) * 16);
        const y = 70 + led.row * ((height - 140) / 9);
        const pulse = animate ? 0.35 + 0.55 * Math.max(0, Math.sin(clock * 2.4 + led.phase)) : 0.55;

        ctx.fillStyle = `rgba(${led.color}, ${pulse})`;
        ctx.fillRect(x, y, 6, 3);
      }
      ctx.restore();
    };

    const drawDeepSpace = (animate: boolean, speedScale: number, densityRatio: number) => {
      ctx.save();
      const count = Math.max(18, Math.round(spaceParticles.length * densityRatio));
      for (let i = 0; i < count; i++) {
        const p = spaceParticles[i];
        if (animate) {
          p.x += 0.35 * p.z * speedScale;
          p.y -= 0.14 * p.z * speedScale;
          if (p.x > width + 10) p.x = -10;
          if (p.y < -10) p.y = height + 10;
        }
        ctx.fillStyle = `rgba(${p.color}, ${0.28 + p.z * 0.5})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }

      drawChronoOrbit(animate);
      ctx.restore();
    };

    const drawShieldLattice = (animate: boolean) => {
      ctx.save();
      const hexR = 54;
      const dx = hexR * 1.75;
      const dy = hexR * 1.5;
      const cols = Math.ceil(width / dx) + 2;
      const rows = Math.ceil(height / dy) + 2;

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const cx = c * dx + (r % 2 === 1 ? dx * 0.5 : 0);
          const cy = r * dy;
          const wave = animate ? Math.sin(clock * 1.4 - cx * 0.006 - cy * 0.006) : 0;
          const intensity = Math.max(0, wave);

          ctx.strokeStyle = `rgba(16, 185, 129, ${0.06 + intensity * 0.18})`;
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

          if (intensity > 0.72) {
            ctx.fillStyle = `rgba(34, 211, 238, ${(intensity - 0.72) * 0.9})`;
            ctx.beginPath();
            ctx.arc(cx, cy, 2, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
      ctx.restore();
    };

    const drawChronoOrbit = (animate: boolean) => {
      const cx = width * 0.5;
      const cy = height * 0.52;
      const baseR = Math.min(width, height) * 0.42;

      ctx.save();
      for (let ring = 1; ring <= 4; ring++) {
        const rad = (baseR / 4) * ring;
        const speed = (ring % 2 === 0 ? -1 : 1) * (0.28 + ring * 0.08);
        const startAng = animate ? clock * speed : 0;

        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(startAng);
        ctx.setLineDash(ring % 2 === 0 ? [12, 16] : [4, 10]);
        ctx.strokeStyle = ring % 2 === 0 ? 'rgba(34, 211, 238, 0.16)' : 'rgba(16, 185, 129, 0.2)';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.arc(0, 0, rad, 0, Math.PI * 2);
        ctx.stroke();

        const nodeX = Math.cos(ring * 1.4) * rad;
        const nodeY = Math.sin(ring * 1.4) * rad;
        ctx.fillStyle = ring % 2 === 0 ? 'rgba(34, 211, 238, 0.75)' : 'rgba(16, 185, 129, 0.85)';
        ctx.beginPath();
        ctx.arc(nodeX, nodeY, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    };

    const drawBlueprintGrid = (animate: boolean) => {
      ctx.save();
      const spacing = 84;
      const driftX = animate ? (clock * 14) % spacing : 0;
      const driftY = animate ? (clock * 8) % spacing : 0;

      ctx.strokeStyle = 'rgba(16, 185, 129, 0.07)';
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
          ctx.strokeStyle = 'rgba(34, 211, 238, 0.18)';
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
          if (dist < 175) {
            const alpha = (1 - dist / 175) * 0.24;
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
          if (pDist < 200) {
            ctx.strokeStyle = `rgba(34, 211, 238, ${(1 - pDist / 200) * 0.42})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(pointer.x, pointer.y);
            ctx.stroke();
          }
        }
        ctx.fillStyle = `rgba(${a.color}, 0.78)`;
        ctx.beginPath();
        ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    };

    const drawFrame = (animateInput: boolean) => {
      const cfg = envRef.current;
      const speedScale = Math.max(0.15, cfg.animationIntensity / 65);
      const densityRatio = Math.max(0.15, cfg.particleDensity / 100);
      const animate = animateInput && cfg.animationIntensity > 0;

      ctx.clearRect(0, 0, width, height);
      if (animate) {
        clock += 0.03 * speedScale;
        scanX = (scanX + 2.4 * speedScale) % (width + 260);
      }

      const mode = modeRef.current;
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

      if (animate && pointer.active) {
        ctx.save();
        ctx.translate(pointer.x, pointer.y);
        ctx.rotate(clock * 0.8);
        ctx.strokeStyle = 'rgba(34, 211, 238, 0.35)';
        ctx.lineWidth = 1;
        ctx.setLineDash([6, 6]);
        ctx.beginPath();
        ctx.arc(0, 0, 20, 0, Math.PI * 2);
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
  const brightnessFilter = (envConfig.brightness / 100).toFixed(2);
  const blurPx = Math.round((envConfig.blurIntensity / 100) * 14);

  return (
    <div
      className="fixed inset-0 pointer-events-none z-0 overflow-hidden transition-opacity duration-700"
      aria-hidden="true"
    >
      {/* Active Theme Poster / Ambient Backdrop Layer (Crossfade + Brightness + Blur) */}
      {activeThemeMeta && (
        <div
          className="absolute inset-0 transition-all duration-700"
          style={{
            opacity: envConfig.videoPlayback ? 0.34 : 0.22,
            filter: `brightness(${brightnessFilter}) blur(${blurPx}px)`
          }}
        >
          {!posterFailed[activeThemeMeta.id] ? (
            <img
              src={activeThemeMeta.posterImage}
              alt=""
              referrerPolicy="no-referrer"
              onError={() => setPosterFailed(prev => ({ ...prev, [activeThemeMeta.id]: true }))}
              className={`w-full h-full object-cover object-center ${envConfig.videoPlayback ? 'animate-ken-burns' : ''}`}
            />
          ) : (
            <div className="w-full h-full" style={{ background: activeThemeMeta.fallbackGradient }} />
          )}
          <div className="absolute inset-0 bg-gradient-to-b from-[#050505]/70 via-[#050505]/55 to-[#050505]" />
        </div>
      )}

      <div className="absolute inset-0 cyber-grid opacity-25" />

      <canvas
        ref={canvasRef}
        className="absolute inset-0 block w-full h-full transition-opacity duration-300"
        style={{
          opacity: Math.min(1, Math.max(0.25, envConfig.brightness / 100))
        }}
      />

      {envConfig.scanlinesEnabled && (
        <>
          <div className="absolute inset-0 playground-scanlines opacity-20" />
          <div className="absolute inset-x-0 h-px bg-gradient-to-r from-transparent via-emerald-500/25 to-transparent animate-scanline" />
        </>
      )}

      {envConfig.crtEnabled && (
        <div className="absolute inset-0 playground-crt opacity-85" />
      )}
    </div>
  );
};
