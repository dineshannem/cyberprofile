import matrixPoster from '../assets/images/theme_matrix_rain_1796116755746.jpg';
import cyberpunkPoster from '../assets/images/theme_cyberpunk_city_1796116756608.jpg';
import networkPoster from '../assets/images/theme_network_nodes_1796116755883.jpg';
import socPoster from '../assets/images/lab_command_center_1796022607010.jpg';
import serverPoster from '../assets/images/theme_server_room_1796116756519.jpg';
import firewallPoster from '../assets/images/waf_origin_analysis_1796022609353.jpg';
import spacePoster from '../assets/images/theme_network_nodes_1796116755883.jpg';
import terminalPoster from '../assets/images/api_pentest_workflow_1796022608760.jpg';

export type PlaygroundThemeId =
  | 'default'
  | 'matrix'
  | 'cyberpunk'
  | 'network'
  | 'soc'
  | 'server'
  | 'firewall'
  | 'space'
  | 'terminal';

export interface EnvironmentConfig {
  theme: PlaygroundThemeId;
  autoRandomTheme: boolean;
  animationIntensity: number; // 0..100
  brightness: number;         // 20..120
  blurIntensity: number;      // 0..100
  particleDensity: number;    // 0..100
  videoPlayback: boolean;
  crtEnabled: boolean;
  scanlinesEnabled: boolean;
  soundEnabled: boolean;
}

export const DEFAULT_ENVIRONMENT_CONFIG: EnvironmentConfig = {
  theme: 'default',
  autoRandomTheme: true,
  animationIntensity: 68,
  brightness: 80,
  blurIntensity: 18,
  particleDensity: 65,
  videoPlayback: true,
  crtEnabled: false,
  scanlinesEnabled: true,
  soundEnabled: false
};

export interface PlaygroundThemeMeta {
  id: Exclude<PlaygroundThemeId, 'default'>;
  code: string;
  name: string;
  shortName: string;
  aliases: string[];
  description: string;
  accentHex: string;
  secondaryHex: string;
  posterImage: string;
  fallbackGradient: string;
  /** Optional locally hosted MP4/WebM assets; canvas + poster fallback renders cleanly when absent */
  videoSources?: {
    mp4?: string;
    webm?: string;
  };
}

export const PLAYGROUND_THEMES: PlaygroundThemeMeta[] = [
  {
    id: 'matrix',
    code: 'THEME 01',
    name: 'MATRIX RAIN',
    shortName: 'Matrix Rain',
    aliases: ['matrix', '01', 'rain', 'code'],
    description: 'Falling green characters, digital code rain, and multi-depth dark hacker aesthetic.',
    accentHex: '#10b981',
    secondaryHex: '#34d399',
    posterImage: matrixPoster,
    fallbackGradient: 'radial-gradient(circle at 50% 25%, rgba(16,185,129,0.22), #050505 72%)'
  },
  {
    id: 'cyberpunk',
    code: 'THEME 02',
    name: 'CYBERPUNK CITY',
    shortName: 'Cyberpunk City',
    aliases: ['cyberpunk', '02', 'city', 'neon'],
    description: 'Futuristic neon skyline with blue and violet atmospheric lighting.',
    accentHex: '#22d3ee',
    secondaryHex: '#a855f7',
    posterImage: cyberpunkPoster,
    fallbackGradient: 'linear-gradient(160deg, rgba(168,85,247,0.22), rgba(34,211,238,0.14) 45%, #050505 85%)'
  },
  {
    id: 'network',
    code: 'THEME 03',
    name: 'NETWORK INFRASTRUCTURE',
    shortName: 'Network Nodes',
    aliases: ['network', '03', 'infra', 'nodes'],
    description: 'Animated interconnected optical nodes and flowing telemetry data particles.',
    accentHex: '#10b981',
    secondaryHex: '#22d3ee',
    posterImage: networkPoster,
    fallbackGradient: 'radial-gradient(circle at 60% 40%, rgba(34,211,238,0.2), rgba(16,185,129,0.12) 45%, #050505 85%)'
  },
  {
    id: 'soc',
    code: 'THEME 04',
    name: 'SECURITY OPERATIONS CENTER',
    shortName: 'SOC Center',
    aliases: ['soc', '04', 'operations', 'blue'],
    description: 'Cinematic SOC workstation ambiance with multi-monitor dark blue & emerald telemetry.',
    accentHex: '#38bdf8',
    secondaryHex: '#10b981',
    posterImage: socPoster,
    fallbackGradient: 'linear-gradient(180deg, rgba(56,189,248,0.18), rgba(16,185,129,0.1) 50%, #050505 90%)'
  },
  {
    id: 'server',
    code: 'THEME 05',
    name: 'SERVER ROOM',
    shortName: 'Server Room',
    aliases: ['server', '05', 'rack', 'datacenter'],
    description: 'Enterprise server racks with blinking indicator LEDs and subtle camera sway.',
    accentHex: '#10b981',
    secondaryHex: '#22d3ee',
    posterImage: serverPoster,
    fallbackGradient: 'radial-gradient(ellipse at 50% 35%, rgba(16,185,129,0.18), #050505 78%)'
  },
  {
    id: 'firewall',
    code: 'THEME 06',
    name: 'DIGITAL FIREWALL',
    shortName: 'Digital Firewall',
    aliases: ['firewall', '06', 'waf', 'barrier'],
    description: 'Abstract glowing security barrier intercepting simulated inbound packet streams.',
    accentHex: '#22d3ee',
    secondaryHex: '#10b981',
    posterImage: firewallPoster,
    fallbackGradient: 'linear-gradient(135deg, rgba(34,211,238,0.2), rgba(16,185,129,0.14) 50%, #050505 88%)'
  },
  {
    id: 'space',
    code: 'THEME 07',
    name: 'DEEP SPACE CYBER',
    shortName: 'Deep Space',
    aliases: ['space', '07', 'cosmos', 'orbit'],
    description: 'Futuristic digital space with drifting cosmic particles and deep blue/emerald glow.',
    accentHex: '#22d3ee',
    secondaryHex: '#10b981',
    posterImage: spacePoster,
    fallbackGradient: 'radial-gradient(circle at 30% 30%, rgba(34,211,238,0.2), rgba(16,185,129,0.12) 45%, #050505 85%)'
  },
  {
    id: 'terminal',
    code: 'THEME 08',
    name: 'TERMINAL WORLD',
    shortName: 'Terminal World',
    aliases: ['terminal', '08', 'phosphor', 'shell'],
    description: 'Full-screen terminal-inspired environment with scrolling green phosphor textures.',
    accentHex: '#10b981',
    secondaryHex: '#6ee7b7',
    posterImage: terminalPoster,
    fallbackGradient: 'linear-gradient(180deg, rgba(16,185,129,0.22), #050505 82%)'
  }
];

export function resolvePlaygroundThemeInput(raw: string): PlaygroundThemeId | null {
  const normalized = raw.trim().toLowerCase();
  if (!normalized) return null;
  if (['default', 'reset', 'auto', 'section', 'original', '00'].includes(normalized)) {
    return 'default';
  }
  const match = PLAYGROUND_THEMES.find(
    t => t.id === normalized || t.name.toLowerCase() === normalized || t.aliases.includes(normalized)
  );
  return match ? match.id : null;
}

export function getPlaygroundThemeMeta(id: PlaygroundThemeId): PlaygroundThemeMeta | null {
  if (id === 'default') return null;
  return PLAYGROUND_THEMES.find(t => t.id === id) || null;
}

export function pickRandomPlaygroundTheme(
  excludeTheme?: PlaygroundThemeId
): Exclude<PlaygroundThemeId, 'default'> {
  const pool = PLAYGROUND_THEMES.filter(t => t.id !== excludeTheme);
  const candidates = pool.length > 0 ? pool : PLAYGROUND_THEMES;
  const idx = Math.floor(Math.random() * candidates.length);
  return candidates[idx].id;
}
