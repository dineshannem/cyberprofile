import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Terminal as TerminalIcon,
  Sliders,
  Maximize2,
  Minimize2,
  Expand,
  Shrink,
  Trash2,
  RotateCcw,
  Volume2,
  VolumeX,
  Play,
  Pause,
  Monitor,
  ScanLine,
  Sparkles,
  CornerDownLeft,
  Shuffle
} from 'lucide-react';
import {
  EnvironmentConfig,
  PLAYGROUND_THEMES,
  PlaygroundThemeId,
  getPlaygroundThemeMeta,
  pickRandomPlaygroundTheme,
  resolvePlaygroundThemeInput
} from '../data/playgroundThemes';
import { PROFILE_DATA } from '../data/profile';
import { calculateCybersecurityExperience } from '../utils/experience';

interface CyberPlaygroundProps {
  envConfig: EnvironmentConfig;
  onChangeConfig: React.Dispatch<React.SetStateAction<EnvironmentConfig>>;
  onResetConfig: () => void;
}

interface TerminalLine {
  id: string;
  text: string;
  tone?: 'command' | 'cyan' | 'emerald' | 'muted' | 'amber' | 'rose' | 'white';
}

const COMMAND_LIST = [
  'help',
  'whoami',
  'date',
  'neofetch',
  'about',
  'skills',
  'tools',
  'reports',
  'scan',
  'matrix',
  'hack',
  'firewall',
  'network',
  'clear',
  'exit',
  'sudo',
  'banner',
  'theme',
  'joke',
  'quote'
] as const;

const CYBER_JOKES = [
  'Why did the WAF take a day off? Someone kept sending X-Original-URL: /vacation.',
  'There are 10 types of people: those who understand CIDR notation and 192.168.1.0/24.',
  'Why do penetration testers love dark mode? Because bugs prefer hiding in unlogged shadows.',
  'A QA engineer walks into an e-commerce API and orders -1 jackets. Security gets paged.'
];

const CYBER_QUOTES = [
  '"Security is not a one-time audit; it is continuous verification of every assumption."',
  '"Every bypassed perimeter teaches you where trust boundaries should actually live."',
  '"Offensive clarity exists to build stronger defensive architecture."',
  '"Treat client input as untrusted until server-side validation proves otherwise."'
];

const BOOT_SEQUENCE: Array<{ text: string; tone: TerminalLine['tone']; delayMs: number }> = [
  { text: '[BOOT] Mounting isolated cyber-playground sandbox (frontend-only)...', tone: 'muted', delayMs: 80 },
  { text: '[SYNC] Linking live canvas backdrop & theme telemetry bus... OK', tone: 'emerald', delayMs: 220 },
  { text: 'ANNEM DINESH KUMAR REDDY – CYBER PLAYGROUND', tone: 'cyan', delayMs: 380 },
  { text: 'Welcome to the interactive security terminal.', tone: 'white', delayMs: 500 },
  { text: "Type 'help' to explore available commands.", tone: 'emerald', delayMs: 620 }
];

export const CyberPlayground: React.FC<CyberPlaygroundProps> = ({
  envConfig,
  onChangeConfig,
  onResetConfig
}) => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const terminalBodyRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const timersRef = useRef<number[]>([]);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const lineIdRef = useRef<number>(1);

  const [lines, setLines] = useState<TerminalLine[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [cmdHistory, setCmdHistory] = useState<string[]>([]);
  const [historyCursor, setHistoryCursor] = useState<number>(-1);
  const [isExecuting, setIsExecuting] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [isMaximized, setIsMaximized] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [sessionSuspended, setSessionSuspended] = useState(false);
  const [isInViewport, setIsInViewport] = useState(true);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [previewPosterFailed, setPreviewPosterFailed] = useState<Record<string, boolean>>({});
  const [previewGlitch, setPreviewGlitch] = useState(false);
  const [spotlight, setSpotlight] = useState<{ x: number; y: number; active: boolean }>({
    x: 50,
    y: 50,
    active: false
  });

  const jokeIdxRef = useRef(0);
  const quoteIdxRef = useRef(0);

  const clearScheduledTimers = useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
  }, []);

  const nextLineId = () => `pg-line-${lineIdRef.current++}`;

  const appendLines = useCallback((entries: Array<{ text: string; tone?: TerminalLine['tone'] }>) => {
    setLines(prev => [
      ...prev,
      ...entries.map(e => ({
        id: nextLineId(),
        text: e.text,
        tone: e.tone || 'white'
      }))
    ]);
  }, []);

  const playClickTone = useCallback(
    (freq = 660, durationSec = 0.045) => {
      if (!envConfig.soundEnabled || prefersReducedMotion) return;
      try {
        const AudioCtor =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtor) return;
        if (!audioCtxRef.current) {
          audioCtxRef.current = new AudioCtor();
        }
        const ctx = audioCtxRef.current;
        if (ctx.state === 'suspended') {
          ctx.resume().catch(() => undefined);
        }
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.03, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + durationSec);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + durationSec);
      } catch {
        // Audio gracefully skipped when blocked by browser policy
      }
    },
    [envConfig.soundEnabled, prefersReducedMotion]
  );

  // Detect reduced motion
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Run boot welcome message on mount
  const runWelcomeSequence = useCallback(() => {
    clearScheduledTimers();
    setLines([]);
    setSessionSuspended(false);
    setIsMinimized(false);

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setLines(
        BOOT_SEQUENCE.slice(2).map(item => ({
          id: nextLineId(),
          text: item.text,
          tone: item.tone
        }))
      );
      return;
    }

    for (const step of BOOT_SEQUENCE) {
      const tid = window.setTimeout(() => {
        appendLines([{ text: step.text, tone: step.tone }]);
      }, step.delayMs);
      timersRef.current.push(tid);
    }
  }, [appendLines, clearScheduledTimers]);

  useEffect(() => {
    runWelcomeSequence();
    return () => clearScheduledTimers();
  }, [runWelcomeSequence, clearScheduledTimers]);

  // Keep terminal scrolled to latest output
  useEffect(() => {
    const container = terminalBodyRef.current;
    if (!container) return;
    container.scrollTop = container.scrollHeight;
  }, [lines, isExecuting]);

  // IntersectionObserver for section visibility (pauses preview video/motion off-screen)
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      entries => {
        const entry = entries[0];
        setIsInViewport(Boolean(entry?.isIntersecting));
      },
      { threshold: 0.05 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Control optional <video> playback when active/paused/offscreen
  useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return;
    if (isInViewport && envConfig.videoPlayback && !prefersReducedMotion) {
      vid.play().catch(() => undefined);
    } else {
      vid.pause();
    }
  }, [isInViewport, envConfig.videoPlayback, envConfig.theme, prefersReducedMotion]);

  // Subtle preview flash when theme changes
  useEffect(() => {
    if (prefersReducedMotion) return;
    setPreviewGlitch(true);
    const tid = window.setTimeout(() => setPreviewGlitch(false), 260);
    return () => window.clearTimeout(tid);
  }, [envConfig.theme, prefersReducedMotion]);

  // Sync native fullscreen changes + Escape fallback
  useEffect(() => {
    const onFsChange = () => {
      if (!document.fullscreenElement) {
        setIsFullscreen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isFullscreen) {
          if (document.fullscreenElement) {
            document.exitFullscreen().catch(() => undefined);
          }
          setIsFullscreen(false);
        } else if (isMaximized) {
          setIsMaximized(false);
        }
      }
    };
    document.addEventListener('fullscreenchange', onFsChange);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('fullscreenchange', onFsChange);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isFullscreen, isMaximized]);

  const toggleFullscreen = async () => {
    if (isFullscreen) {
      if (document.fullscreenElement) {
        try {
          await document.exitFullscreen();
        } catch {
          // Ignore sandbox error
        }
      }
      setIsFullscreen(false);
      return;
    }

    setIsFullscreen(true);
    if (sectionRef.current?.requestFullscreen) {
      try {
        await sectionRef.current.requestFullscreen();
      } catch {
        // CSS fixed-inset fullscreen stays active gracefully inside sandboxed iframes
      }
    }
  };

  const applyTheme = useCallback(
    (themeId: PlaygroundThemeId, keepAutoCycle = false) => {
      onChangeConfig(prev => ({
        ...prev,
        theme: themeId,
        autoRandomTheme: keepAutoCycle
      }));
    },
    [onChangeConfig]
  );

  const shuffleThemeNow = useCallback(
    (keepAutoCycle = true) => {
      onChangeConfig(prev => ({
        ...prev,
        theme: pickRandomPlaygroundTheme(prev.theme),
        autoRandomTheme: keepAutoCycle
      }));
    },
    [onChangeConfig]
  );

  const runStagedLines = useCallback(
    (steps: Array<{ text: string; tone?: TerminalLine['tone']; delayMs: number }>, finishDelayMs: number) => {
      setIsExecuting(true);
      if (prefersReducedMotion) {
        appendLines(steps.map(s => ({ text: s.text, tone: s.tone })));
        setIsExecuting(false);
        return;
      }

      for (const step of steps) {
        const tid = window.setTimeout(() => {
          appendLines([{ text: step.text, tone: step.tone }]);
        }, step.delayMs);
        timersRef.current.push(tid);
      }

      const endTid = window.setTimeout(() => {
        setIsExecuting(false);
      }, finishDelayMs);
      timersRef.current.push(endTid);
    },
    [appendLines, prefersReducedMotion]
  );

  const executeCommand = useCallback(
    (rawInput: string) => {
      const trimmed = rawInput.trim();
      if (!trimmed) return;

      playClickTone(680, 0.04);
      setSessionSuspended(false);
      setIsMinimized(false);
      setCmdHistory(prev => [trimmed, ...prev.slice(0, 49)]);
      setHistoryCursor(-1);
      setInputValue('');

      appendLines([{ text: `$ ${trimmed}`, tone: 'command' }]);

      const [cmdRaw, ...args] = trimmed.split(/\s+/);
      const cmd = cmdRaw.toLowerCase();
      const arg = args.join(' ').toLowerCase();

      switch (cmd) {
        case 'help':
          appendLines([
            { text: 'AVAILABLE PLAYGROUND COMMANDS (SIMULATED FRONTEND SHELL):', tone: 'cyan' },
            { text: '  help       whoami     date       neofetch   about', tone: 'emerald' },
            { text: '  skills     tools      reports    scan       matrix', tone: 'emerald' },
            { text: '  hack       firewall   network    clear      exit', tone: 'emerald' },
            { text: '  sudo       banner     theme      joke       quote', tone: 'emerald' },
            {
              text: "Tip: Try 'theme cyberpunk', 'theme server', 'theme random', 'theme auto', or 'theme default'.",
              tone: 'muted'
            }
          ]);
          break;

        case 'whoami':
          appendLines([
            { text: 'Cybersecurity Engineer', tone: 'cyan' },
            { text: 'VAPT Researcher', tone: 'white' },
            { text: 'Penetration Tester', tone: 'white' },
            { text: 'Linux Enthusiast', tone: 'emerald' }
          ]);
          break;

        case 'date': {
          const now = new Date();
          const exp = calculateCybersecurityExperience(PROFILE_DATA.personal.careerStartDate, now);
          appendLines([
            { text: `Local System Time : ${now.toLocaleString()}`, tone: 'cyan' },
            { text: `UTC Timestamp     : ${now.toISOString()}`, tone: 'white' },
            { text: `Experience Active : ${exp.formatted} (${exp.sinceText})`, tone: 'emerald' }
          ]);
          break;
        }

        case 'neofetch': {
          const exp = calculateCybersecurityExperience(PROFILE_DATA.personal.careerStartDate);
          const themeLabel =
            envConfig.theme === 'default'
              ? 'Section-Aware Auto'
              : getPlaygroundThemeMeta(envConfig.theme)?.name || envConfig.theme;
          appendLines([
            { text: '       .---.         guest@cyber-playground', tone: 'emerald' },
            { text: '      /     \\        -----------------------------------', tone: 'emerald' },
            { text: `      \\.@-@./        Engineer : ${PROFILE_DATA.personal.fullName}`, tone: 'cyan' },
            { text: '      /`\\_/`\\        OS       : Kali Linux Rolling x86_64', tone: 'white' },
            { text: `     //  _  \\\\       Focus    : ${PROFILE_DATA.personal.primaryDomain}`, tone: 'white' },
            { text: `    | \\     )|_      Reports  : ${PROFILE_DATA.personal.reportsCount} (Critical -> Informative)`, tone: 'white' },
            { text: `   /\`\\_\`>  <_/ \\     Uptime   : ${exp.formatted}`, tone: 'emerald' },
            { text: `   \\__/'---'\\__/     Theme    : ${themeLabel}`, tone: 'cyan' }
          ]);
          break;
        }

        case 'about':
          appendLines([
            { text: `${PROFILE_DATA.personal.fullName} — ${PROFILE_DATA.personal.primaryTitle}`, tone: 'cyan' },
            { text: PROFILE_DATA.about.summary, tone: 'white' },
            { text: `GitHub Repo : ${PROFILE_DATA.personal.reportsRepoUrl}`, tone: 'cyan' },
            { text: `Contact     : ${PROFILE_DATA.personal.email}`, tone: 'emerald' }
          ]);
          break;

        case 'skills':
          appendLines([
            { text: '[+] Web Application Security', tone: 'cyan' },
            { text: '[+] REST API Security (Postman Collections)', tone: 'cyan' },
            { text: '[+] Authentication Testing', tone: 'emerald' },
            { text: '[+] IDOR / BOLA Research', tone: 'emerald' },
            { text: '[+] Linux & Network Reconnaissance', tone: 'white' },
            { text: '[+] Edge Firewall & Origin Verification', tone: 'white' }
          ]);
          break;

        case 'tools':
          appendLines([
            { text: 'Burp Suite', tone: 'cyan' },
            { text: 'Postman', tone: 'cyan' },
            { text: 'Kali Linux', tone: 'emerald' },
            { text: 'Nmap', tone: 'white' },
            { text: 'Wireshark', tone: 'white' },
            { text: 'Nuclei', tone: 'emerald' }
          ]);
          break;

        case 'reports':
          appendLines([
            { text: '168 Real Security Reports Documented Across 34 Scopes (Since March 2, 2026)', tone: 'cyan' },
            { text: 'Repository     : https://github.com/dineshannem/cybersecurity', tone: 'cyan' },
            { text: 'Flagship Bugs  :', tone: 'emerald' },
            { text: '  [CRITICAL] 000 → 200 WAF Bypass (Server Response Manipulation) [sva]', tone: 'white' },
            { text: '  [CRITICAL] Exposure of 298+ API Keys & SQL Injection (Time & Union) [sva]', tone: 'white' },
            { text: '  [CRITICAL] BOLA Unauthenticated Checkout/Payment Bypass [ikkatdoor.com · katansi.com]', tone: 'white' },
            { text: '  [CRITICAL] Chained Session Hijacking & CSRF Account Takeover [muhurth]', tone: 'white' },
            { text: '  [HIGH]     SSRF in UCP/MCP Agent Profile Discovery [ourdve.com]', tone: 'white' },
            { text: '  [HIGH]     Unbounded Cart Integer Overflow & OTP Bypass [mytabi.in · shopdrawn]', tone: 'white' },
            { text: 'Disclosure     : Live GitHub sync active in #findings archive', tone: 'muted' }
          ]);
          break;

        case 'scan':
          runStagedLines(
            [
              { text: 'Initializing simulated security environment...', tone: 'muted', delayMs: 120 },
              { text: 'Analyzing sample network [10.24.0.0/24 sandbox]...', tone: 'cyan', delayMs: 420 },
              { text: 'Checking simulated ports: 80/tcp OPEN · 443/tcp TLSv1.3 · 8443/tcp EDGE-WAF', tone: 'white', delayMs: 760 },
              { text: 'Verifying HTTP security headers & origin firewall isolation...', tone: 'emerald', delayMs: 1080 },
              { text: '[COMPLETE] Simulated surface scan finished (0 real hosts contacted).', tone: 'cyan', delayMs: 1350 }
            ],
            1420
          );
          break;

        case 'matrix':
          applyTheme('matrix');
          playClickTone(880, 0.06);
          appendLines([
            { text: 'Applying THEME 01 – MATRIX RAIN to global cyber environment...', tone: 'emerald' },
            { text: '01001101 01000001 01010100 01010010 01001001 01011000', tone: 'cyan' },
            { text: '[OK] Digital code rain streams synchronized.', tone: 'emerald' }
          ]);
          break;

        case 'hack':
          playClickTone(920, 0.07);
          runStagedLines(
            [
              { text: '[SIM] Initializing cryptographic handshake...', tone: 'muted', delayMs: 120 },
              { text: '[SIM] Routing through encrypted relay nodes [SFO -> LHR -> HYD]...', tone: 'cyan', delayMs: 380 },
              { text: '[SIM] Decoupling holographic workspace barriers...', tone: 'emerald', delayMs: 680 },
              { text: '========================================', tone: 'emerald', delayMs: 920 },
              { text: 'ACCESS GRANTED', tone: 'cyan', delayMs: 980 },
              { text: 'WELCOME TO THE CYBER PLAYGROUND', tone: 'emerald', delayMs: 1040 },
              { text: '========================================', tone: 'emerald', delayMs: 1100 }
            ],
            1160
          );
          break;

        case 'firewall':
          applyTheme('firewall');
          runStagedLines(
            [
              { text: '[WAF] Activating THEME 06 – DIGITAL FIREWALL telemetry...', tone: 'cyan', delayMs: 120 },
              { text: '[ALLOW] HTTPS/2 verified edge proxy traffic -> ORIGIN:443', tone: 'emerald', delayMs: 400 },
              { text: '[BLOCK] Untrusted X-Original-URL override normalized & dropped', tone: 'amber', delayMs: 680 },
              { text: '[OK] Defensive edge perimeter simulation active.', tone: 'emerald', delayMs: 920 }
            ],
            980
          );
          break;

        case 'network':
          applyTheme('network');
          runStagedLines(
            [
              { text: 'Switching backdrop to THEME 03 – NETWORK INFRASTRUCTURE...', tone: 'cyan', delayMs: 120 },
              { text: 'Hop 1  [EDGE-POP]   198.51.100.12   2.1 ms  TLSv1.3', tone: 'white', delayMs: 360 },
              { text: 'Hop 2  [WAF-FILTER] 198.51.100.44   4.8 ms  mTLS-OK', tone: 'emerald', delayMs: 620 },
              { text: 'Hop 3  [ORIGIN-GW]  10.0.14.8       6.4 ms  ISOLATED', tone: 'cyan', delayMs: 880 }
            ],
            940
          );
          break;

        case 'clear':
          clearScheduledTimers();
          setIsExecuting(false);
          setLines([]);
          break;

        case 'exit':
          clearScheduledTimers();
          setIsExecuting(false);
          setSessionSuspended(true);
          appendLines([
            { text: 'logout', tone: 'muted' },
            { text: 'Playground session suspended cleanly. Run any command or click Resume to re-enter.', tone: 'amber' }
          ]);
          break;

        case 'sudo':
          appendLines([
            { text: '[sudo] password for visitor: ********', tone: 'muted' },
            {
              text: 'visitor is not in the sudoers file. Nice try! Zero-trust lab enforces least privilege.',
              tone: 'rose'
            }
          ]);
          break;

        case 'banner':
          appendLines([
            { text: '  ____ _   _ ____  _____ ____    ____  _        _ __   ______ ____   ___  _   _ _   _ ____  ', tone: 'cyan' },
            { text: ' / ___\\ \\ / / __ )| ____|  _ \\  |  _ \\| |      / \\\\ \\ / / ___|  _ \\ / _ \\| | | | \\ | |  _ \\ ', tone: 'emerald' },
            { text: '| |    \\ V /|  _ \\|  _| | |_) | | |_) | |     / _ \\\\ V / |  _| |_) | | | | | | |  \\| | | | |', tone: 'emerald' },
            { text: '| |___  | | | |_) | |___|  _ <  |  __/| |___ / ___ \\| || |_| |  _ <| |_| | |_| | |\\  | |_| |', tone: 'cyan' },
            { text: ' \\____| |_| |____/|_____|_| \\_\\ |_|   |_____/_/   \\_\\_| \\____|_| \\_\\\\___/ \\___/|_| \\_|____/ ', tone: 'cyan' }
          ]);
          break;

        case 'theme': {
          if (!arg || arg === 'list') {
            appendLines([
              { text: 'AVAILABLE CYBER ENVIRONMENT THEMES:', tone: 'cyan' },
              { text: '  default   — Section-Aware Automatic Backdrop', tone: 'white' },
              ...PLAYGROUND_THEMES.map(t => ({
                text: `  ${t.id.padEnd(9)} — ${t.code} · ${t.name}`,
                tone: (t.id === envConfig.theme ? 'emerald' : 'white') as TerminalLine['tone']
              })),
              {
                text: "Commands: 'theme <name>', 'theme random', 'theme auto', or 'theme lock'",
                tone: 'muted'
              }
            ]);
            break;
          }

          if (arg === 'random' || arg === 'shuffle') {
            const nextTheme = pickRandomPlaygroundTheme(envConfig.theme);
            onChangeConfig(prev => ({ ...prev, theme: nextTheme, autoRandomTheme: true }));
            playClickTone(860, 0.055);
            const meta = getPlaygroundThemeMeta(nextTheme);
            appendLines([
              {
                text: `[THEME] Shuffled environment to ${meta?.code || ''} – ${meta?.name || nextTheme} (random auto-cycle active)`,
                tone: 'emerald'
              }
            ]);
            break;
          }

          if (arg === 'auto' || arg === 'cycle') {
            onChangeConfig(prev => ({ ...prev, autoRandomTheme: true }));
            appendLines([
              {
                text: '[THEME] Random background theme auto-cycling enabled (transitions every 12–26s).',
                tone: 'emerald'
              }
            ]);
            break;
          }

          if (arg === 'lock' || arg === 'fixed') {
            onChangeConfig(prev => ({ ...prev, autoRandomTheme: false }));
            appendLines([
              {
                text: '[THEME] Auto-cycling paused; current theme locked.',
                tone: 'cyan'
              }
            ]);
            break;
          }

          const resolved = resolvePlaygroundThemeInput(arg);
          if (!resolved) {
            appendLines([
              { text: `Unknown theme '${arg}'.`, tone: 'rose' },
              { text: "Type 'theme list' to inspect supported background themes.", tone: 'muted' }
            ]);
            break;
          }

          applyTheme(resolved, false);
          playClickTone(840, 0.055);
          const meta = getPlaygroundThemeMeta(resolved);
          appendLines([
            {
              text: meta
                ? `[THEME] Switched environment to ${meta.code} – ${meta.name} (manual lock)`
                : '[THEME] Restored Section-Aware Default Environment',
              tone: 'emerald'
            }
          ]);
          break;
        }

        case 'joke': {
          const joke = CYBER_JOKES[jokeIdxRef.current % CYBER_JOKES.length];
          jokeIdxRef.current += 1;
          appendLines([{ text: joke, tone: 'cyan' }]);
          break;
        }

        case 'quote': {
          const quote = CYBER_QUOTES[quoteIdxRef.current % CYBER_QUOTES.length];
          quoteIdxRef.current += 1;
          appendLines([{ text: quote, tone: 'emerald' }]);
          break;
        }

        default:
          appendLines([
            { text: 'Command not found.', tone: 'rose' },
            { text: "Type 'help' to view available commands.", tone: 'muted' }
          ]);
          break;
      }
    },
    [
      appendLines,
      applyTheme,
      clearScheduledTimers,
      envConfig.theme,
      onChangeConfig,
      playClickTone,
      runStagedLines
    ]
  );

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (cmdHistory.length === 0) return;
      const nextCursor = Math.min(historyCursor + 1, cmdHistory.length - 1);
      setHistoryCursor(nextCursor);
      setInputValue(cmdHistory[nextCursor]);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyCursor <= 0) {
        setHistoryCursor(-1);
        setInputValue('');
      } else {
        const nextCursor = historyCursor - 1;
        setHistoryCursor(nextCursor);
        setInputValue(cmdHistory[nextCursor]);
      }
    } else if (e.key === 'Tab') {
      e.preventDefault();
      const partial = inputValue.trim().toLowerCase();
      if (!partial) return;
      const match = COMMAND_LIST.find(c => c.startsWith(partial));
      if (match) setInputValue(match);
    } else if (e.ctrlKey && e.key.toLowerCase() === 'l') {
      e.preventDefault();
      executeCommand('clear');
    }
  };

  const activeMeta = getPlaygroundThemeMeta(envConfig.theme);
  const previewThemeMeta = activeMeta || PLAYGROUND_THEMES[2]; // Network infrastructure fallback preview when 'default'
  const previewBrightness = (envConfig.brightness / 100).toFixed(2);
  const previewBlur = Math.round((envConfig.blurIntensity / 100) * 10);

  const getToneClass = (tone: TerminalLine['tone']) => {
    switch (tone) {
      case 'command':
        return 'text-emerald-400 font-semibold';
      case 'cyan':
        return 'text-cyan-300';
      case 'emerald':
        return 'text-emerald-400';
      case 'amber':
        return 'text-amber-300';
      case 'rose':
        return 'text-rose-400';
      case 'muted':
        return 'text-[#94a3b8]';
      default:
        return 'text-slate-100';
    }
  };

  return (
    <section
      id="playground"
      ref={sectionRef}
      className={
        isFullscreen
          ? 'fixed inset-0 z-50 bg-[#050505]/95 backdrop-blur-md overflow-y-auto py-8 px-4 sm:px-6 lg:px-8'
          : 'py-20 bg-[#050505]/45 border-t border-[#1f1f23] relative'
      }
    >
      <div className="max-w-7xl mx-auto px-0 sm:px-6 lg:px-8 relative z-10">
        {/* Section Heading */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between mb-10 pb-6 border-b border-[#1f1f23] gap-4">
          <div>
            <div className="font-mono text-xs text-emerald-400 mb-2 flex items-center gap-2 uppercase tracking-wider">
              <Sparkles className="w-4 h-4 shrink-0" />
              <span>Interactive Security Workstation</span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight">
              ENTER THE CYBER PLAYGROUND
            </h2>
            <p className="text-sm sm:text-base text-[#94a3b8] mt-2 max-w-2xl">
              Explore the terminal. Manipulate the environment. Experience the digital world.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={toggleFullscreen}
              className="min-h-[40px] px-4 py-2 rounded bg-[#0f0f12] hover:bg-[#141418] border border-[#1f1f23] hover:border-emerald-500/50 text-xs font-mono text-slate-200 flex items-center gap-2 transition-colors whitespace-nowrap cursor-pointer"
            >
              {isFullscreen ? (
                <>
                  <Shrink className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                  <span>Exit Fullscreen</span>
                </>
              ) : (
                <>
                  <Expand className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>Fullscreen Playground</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onResetConfig}
              className="min-h-[40px] px-4 py-2 rounded bg-[#0f0f12] hover:bg-[#141418] border border-[#1f1f23] hover:border-cyan-500/50 text-xs font-mono text-[#94a3b8] hover:text-white flex items-center gap-2 transition-colors whitespace-nowrap cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5 shrink-0" />
              <span>Reset Environment</span>
            </button>
          </div>
        </div>

        {/* Main Workspace Split Grid */}
        <div
          className={`grid gap-6 items-start ${
            isMaximized ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-12'
          }`}
        >
          {/* LEFT: Interactive Simulated Linux Terminal */}
          <div className={isMaximized ? 'col-span-1' : 'lg:col-span-7 min-w-0'}>
            <div className="rounded bg-[#050505] border border-[#1f1f23] overflow-hidden shadow-2xl">
              {/* Terminal Window Bar */}
              <div className="bg-[#0f0f12] border-b border-[#1f1f23] px-4 py-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="w-3 h-3 rounded-full bg-rose-500/80 shrink-0" />
                  <span className="w-3 h-3 rounded-full bg-amber-500/80 shrink-0" />
                  <span className="w-3 h-3 rounded-full bg-emerald-500/80 shrink-0" />
                  <span className="ml-2 font-mono text-xs text-slate-200 font-semibold truncate">
                    playground@dinesh-sec:~$
                  </span>
                  <span className="hidden sm:inline font-mono text-[11px] text-[#94a3b8]">
                    · Simulated Shell
                  </span>
                </div>

                {/* Terminal Controls */}
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      onChangeConfig(prev => ({ ...prev, soundEnabled: !prev.soundEnabled }))
                    }
                    title={envConfig.soundEnabled ? 'Mute terminal sound' : 'Enable subtle command beep'}
                    aria-label="Toggle command sound"
                    className={`min-h-[34px] px-2.5 py-1 rounded border text-[11px] font-mono flex items-center gap-1.5 transition-colors cursor-pointer ${
                      envConfig.soundEnabled
                        ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                        : 'bg-[#050505] border-[#1f1f23] text-[#94a3b8] hover:text-white'
                    }`}
                  >
                    {envConfig.soundEnabled ? (
                      <Volume2 className="w-3.5 h-3.5" />
                    ) : (
                      <VolumeX className="w-3.5 h-3.5" />
                    )}
                    <span className="hidden sm:inline">Sound</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => executeCommand('clear')}
                    title="Clear terminal"
                    className="min-h-[34px] px-2.5 py-1 rounded bg-[#050505] border border-[#1f1f23] text-[#94a3b8] hover:text-white text-[11px] font-mono flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Clear</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsMinimized(prev => !prev)}
                    title={isMinimized ? 'Restore terminal' : 'Minimize terminal'}
                    aria-label={isMinimized ? 'Restore terminal' : 'Minimize terminal'}
                    className="min-h-[34px] w-[34px] rounded bg-[#050505] border border-[#1f1f23] text-[#94a3b8] hover:text-white flex items-center justify-center cursor-pointer"
                  >
                    <Minimize2 className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setIsMinimized(false);
                      setIsMaximized(prev => !prev);
                    }}
                    title={isMaximized ? 'Restore split view' : 'Maximize terminal'}
                    aria-label={isMaximized ? 'Restore split view' : 'Maximize terminal'}
                    className="min-h-[34px] w-[34px] rounded bg-[#050505] border border-[#1f1f23] text-[#94a3b8] hover:text-cyan-300 flex items-center justify-center cursor-pointer"
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {isMinimized ? (
                <div className="p-6 bg-[#050505] flex flex-wrap items-center justify-between gap-4 font-mono text-xs">
                  <div className="text-[#94a3b8]">
                    Terminal minimized · Active theme:{' '}
                    <span className="text-emerald-400 font-semibold">
                      {activeMeta ? `${activeMeta.code} – ${activeMeta.name}` : 'Default Section-Aware'}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsMinimized(false)}
                    className="min-h-[38px] px-4 py-1.5 rounded bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 hover:bg-emerald-500/25 cursor-pointer"
                  >
                    Restore Terminal
                  </button>
                </div>
              ) : (
                <>
                  {/* Scrollable Terminal Body */}
                  <div
                    ref={terminalBodyRef}
                    onClick={() => inputRef.current?.focus()}
                    className={`relative p-4 sm:p-5 bg-[#050505] font-mono text-xs sm:text-[13px] leading-relaxed overflow-y-auto cursor-text ${
                      isMaximized || isFullscreen ? 'h-[480px]' : 'h-[420px]'
                    }`}
                  >
                    <div className="space-y-1.5 pb-3">
                      {lines.map(line => (
                        <div
                          key={line.id}
                          className={`whitespace-pre-wrap break-words ${getToneClass(line.tone)}`}
                        >
                          {line.text}
                        </div>
                      ))}

                      {sessionSuspended && (
                        <div className="pt-2">
                          <button
                            type="button"
                            onClick={runWelcomeSequence}
                            className="px-3 py-1.5 rounded bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 hover:bg-emerald-500/25 text-xs cursor-pointer"
                          >
                            Resume Playground Session
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Active Prompt Line */}
                    <form
                      onSubmit={e => {
                        e.preventDefault();
                        executeCommand(inputValue);
                      }}
                      className="flex items-center gap-2 pt-2 border-t border-[#1f1f23]/60"
                    >
                      <span className="text-emerald-400 font-bold shrink-0">$</span>
                      <div className="relative flex-1 flex items-center min-w-0">
                        <input
                          ref={inputRef}
                          type="text"
                          value={inputValue}
                          onChange={e => setInputValue(e.target.value)}
                          onKeyDown={handleInputKeyDown}
                          disabled={isExecuting}
                          placeholder={
                            isExecuting
                              ? 'Executing simulated sequence...'
                              : "Type 'help', 'neofetch', 'scan', 'matrix', 'theme cyberpunk'..."
                          }
                          aria-label="Cyber Playground Terminal Input"
                          spellCheck={false}
                          autoComplete="off"
                          className="w-full bg-transparent border-none outline-none text-emerald-300 placeholder:text-[#94a3b8]/55 font-mono text-xs sm:text-[13px] focus:ring-0"
                        />
                        {!inputValue && !isExecuting && (
                          <span
                            className="inline-block w-2 h-4 bg-emerald-400 animate-cursor shrink-0 ml-1 pointer-events-none"
                            aria-hidden="true"
                          />
                        )}
                      </div>
                      <button
                        type="submit"
                        disabled={isExecuting || !inputValue.trim()}
                        aria-label="Run command"
                        className="min-h-[34px] px-2.5 py-1 rounded bg-[#0f0f12] border border-[#1f1f23] hover:border-emerald-500/50 text-cyan-300 disabled:opacity-40 flex items-center gap-1 text-[11px] shrink-0 cursor-pointer"
                      >
                        <CornerDownLeft className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">Run</span>
                      </button>
                    </form>
                  </div>

                  {/* Command Suggestion Strip */}
                  <div className="bg-[#0f0f12] border-t border-[#1f1f23] px-4 py-3">
                    <div className="flex items-center gap-2 overflow-x-auto pb-1">
                      <span className="text-[11px] font-mono text-[#94a3b8] shrink-0 mr-1 flex items-center gap-1">
                        <TerminalIcon className="w-3.5 h-3.5 text-emerald-400" />
                        Commands:
                      </span>
                      {[
                        'help',
                        'whoami',
                        'neofetch',
                        'skills',
                        'tools',
                        'reports',
                        'scan',
                        'matrix',
                        'hack',
                        'firewall',
                        'network',
                        'theme cyberpunk',
                        'joke',
                        'quote'
                      ].map(cmd => (
                        <button
                          key={cmd}
                          type="button"
                          onClick={() => executeCommand(cmd)}
                          disabled={isExecuting}
                          className="min-h-[32px] px-2.5 py-1 rounded bg-[#050505] hover:bg-[#141418] border border-[#1f1f23] hover:border-emerald-500/45 text-slate-200 hover:text-emerald-300 font-mono text-[11px] transition-colors whitespace-nowrap shrink-0 disabled:opacity-45 cursor-pointer"
                        >
                          $ {cmd}
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* RIGHT: Live Preview & Environment Theme Controller */}
          <div className={isMaximized ? 'col-span-1' : 'lg:col-span-5 min-w-0 space-y-5'}>
            {/* Background Preview Panel */}
            <div
              onMouseMove={e => {
                const rect = e.currentTarget.getBoundingClientRect();
                const x = ((e.clientX - rect.left) / rect.width) * 100;
                const y = ((e.clientY - rect.top) / rect.height) * 100;
                setSpotlight({ x, y, active: true });
              }}
              onMouseLeave={() => setSpotlight(prev => ({ ...prev, active: false }))}
              className={`relative rounded overflow-hidden border border-[#1f1f23] bg-[#0f0f12] aspect-[16/9] ${
                previewGlitch ? 'animate-glitch-once' : ''
              }`}
            >
              {/* Optional HTML5 Video Layer + High-Res Local Poster & Fallback Gradient */}
              <div
                className="absolute inset-0 transition-all duration-500"
                style={{
                  filter: `brightness(${previewBrightness}) blur(${previewBlur}px)`
                }}
              >
                {previewThemeMeta.videoSources?.mp4 || previewThemeMeta.videoSources?.webm ? (
                  <video
                    ref={videoRef}
                    autoPlay
                    muted
                    loop
                    playsInline
                    preload="none"
                    poster={previewThemeMeta.posterImage}
                    className="w-full h-full object-cover object-center"
                  >
                    {previewThemeMeta.videoSources.webm && (
                      <source src={previewThemeMeta.videoSources.webm} type="video/webm" />
                    )}
                    {previewThemeMeta.videoSources.mp4 && (
                      <source src={previewThemeMeta.videoSources.mp4} type="video/mp4" />
                    )}
                  </video>
                ) : !previewPosterFailed[previewThemeMeta.id] ? (
                  <img
                    src={previewThemeMeta.posterImage}
                    alt={`${previewThemeMeta.name} cyber environment preview`}
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setPreviewPosterFailed(prev => ({ ...prev, [previewThemeMeta.id]: true }))
                    }
                    className={`w-full h-full object-cover object-center ${
                      envConfig.videoPlayback && isInViewport && !prefersReducedMotion
                        ? 'animate-ken-burns'
                        : ''
                    }`}
                  />
                ) : (
                  <div
                    className="w-full h-full"
                    style={{ background: previewThemeMeta.fallbackGradient }}
                  />
                )}
              </div>

              {/* Dark Overlay & Optional CRT/Scanlines */}
              <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-[#050505]/45 to-[#050505]/65 pointer-events-none" />
              {envConfig.scanlinesEnabled && (
                <div className="absolute inset-0 playground-scanlines opacity-35 pointer-events-none" />
              )}
              {envConfig.crtEnabled && (
                <div className="absolute inset-0 playground-crt opacity-90 pointer-events-none" />
              )}

              {/* Mouse-Reactive Ambient Spotlight */}
              {spotlight.active && !prefersReducedMotion && (
                <div
                  className="absolute inset-0 pointer-events-none transition-opacity duration-200"
                  style={{
                    background: `radial-gradient(240px circle at ${spotlight.x}% ${spotlight.y}%, rgba(16, 185, 129, 0.2), rgba(34, 211, 238, 0.08) 45%, transparent 72%)`
                  }}
                />
              )}

              {/* Preview Metadata Bar */}
              <div className="relative z-10 h-full flex flex-col justify-between p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] text-emerald-400 uppercase tracking-wider">
                    {activeMeta ? `${activeMeta.code} · LIVE` : 'AUTO · SECTION-AWARE'}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      onChangeConfig(prev => ({ ...prev, videoPlayback: !prev.videoPlayback }))
                    }
                    className="min-h-[32px] px-2.5 py-1 rounded bg-[#050505]/80 border border-[#1f1f23] hover:border-emerald-500/50 text-[11px] font-mono text-slate-200 flex items-center gap-1.5 cursor-pointer"
                  >
                    {envConfig.videoPlayback ? (
                      <>
                        <Pause className="w-3 h-3 text-cyan-400" />
                        <span>Pause Backdrop</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-3 h-3 text-emerald-400" />
                        <span>Play Backdrop</span>
                      </>
                    )}
                  </button>
                </div>

                <div>
                  <h3 className="text-base sm:text-lg font-bold text-white tracking-tight">
                    {activeMeta ? activeMeta.name : 'SECTION-AWARE COMMAND BACKDROP'}
                  </h3>
                  <p className="text-xs text-slate-300 mt-1 line-clamp-2">
                    {activeMeta
                      ? activeMeta.description
                      : 'Canvas dynamically adapts per portfolio section; pick any theme below or via terminal.'}
                  </p>
                </div>
              </div>
            </div>

            {/* Theme Controller Panel */}
            <div className="rounded bg-[#0f0f12] border border-[#1f1f23] p-5 space-y-5">
              <div className="flex items-center justify-between border-b border-[#1f1f23] pb-3 gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <Sliders className="w-4 h-4 text-emerald-400 shrink-0" />
                  <h3 className="font-mono text-xs font-bold text-white uppercase tracking-wider truncate">
                    MANIPULATE THE ENVIRONMENT
                  </h3>
                </div>
                <span className="font-mono text-[11px] text-[#94a3b8] tabular-nums shrink-0">
                  {activeMeta ? activeMeta.code : 'AUTO'}{envConfig.autoRandomTheme ? ' · Random' : ' · Locked'}
                </span>
              </div>

              {/* Theme Selector: Horizontal scroll on mobile, clean grid on md+ */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="font-mono text-[11px] text-[#94a3b8]">
                    Select Background Theme (8 Cinematic Modes + Default)
                  </span>
                </div>
                <div className="flex md:grid md:grid-cols-3 gap-2 overflow-x-auto md:overflow-visible pb-2 md:pb-0">
                  <button
                    type="button"
                    onClick={() => applyTheme('default')}
                    className={`min-h-[42px] px-3 py-2 rounded border text-left font-mono transition-colors shrink-0 md:shrink cursor-pointer ${
                      envConfig.theme === 'default'
                        ? 'bg-emerald-500/15 border-emerald-500 text-white'
                        : 'bg-[#050505] border-[#1f1f23] text-[#94a3b8] hover:text-white hover:border-[#2d2d35]'
                    }`}
                  >
                    <div className="text-[10px] text-emerald-400">AUTO</div>
                    <div className="text-xs font-semibold whitespace-nowrap">Section Default</div>
                  </button>

                  {PLAYGROUND_THEMES.map(theme => {
                    const isSelected = envConfig.theme === theme.id;
                    return (
                      <button
                        key={theme.id}
                        type="button"
                        onClick={() => applyTheme(theme.id)}
                        className={`min-h-[42px] px-3 py-2 rounded border text-left font-mono transition-colors shrink-0 md:shrink cursor-pointer ${
                          isSelected
                            ? 'bg-emerald-500/15 border-emerald-500 text-white'
                            : 'bg-[#050505] border-[#1f1f23] text-[#94a3b8] hover:text-white hover:border-[#2d2d35]'
                        }`}
                      >
                        <div className="text-[10px] text-cyan-400">{theme.code}</div>
                        <div className="text-xs font-semibold whitespace-nowrap">
                          {theme.shortName}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Environment Adjustment Sliders */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                <label className="block space-y-1.5">
                  <div className="flex items-center justify-between font-mono text-[11px]">
                    <span className="text-slate-300">Brightness</span>
                    <span className="text-emerald-400 tabular-nums">{envConfig.brightness}%</span>
                  </div>
                  <input
                    type="range"
                    min={20}
                    max={120}
                    value={envConfig.brightness}
                    onChange={e =>
                      onChangeConfig(prev => ({ ...prev, brightness: Number(e.target.value) }))
                    }
                    className="w-full accent-emerald-500 cursor-pointer"
                  />
                </label>

                <label className="block space-y-1.5">
                  <div className="flex items-center justify-between font-mono text-[11px]">
                    <span className="text-slate-300">Animation Speed</span>
                    <span className="text-cyan-400 tabular-nums">
                      {envConfig.animationIntensity}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={envConfig.animationIntensity}
                    onChange={e =>
                      onChangeConfig(prev => ({
                        ...prev,
                        animationIntensity: Number(e.target.value)
                      }))
                    }
                    className="w-full accent-cyan-400 cursor-pointer"
                  />
                </label>

                <label className="block space-y-1.5">
                  <div className="flex items-center justify-between font-mono text-[11px]">
                    <span className="text-slate-300">Blur Depth</span>
                    <span className="text-emerald-400 tabular-nums">
                      {envConfig.blurIntensity}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={envConfig.blurIntensity}
                    onChange={e =>
                      onChangeConfig(prev => ({
                        ...prev,
                        blurIntensity: Number(e.target.value)
                      }))
                    }
                    className="w-full accent-emerald-500 cursor-pointer"
                  />
                </label>

                <label className="block space-y-1.5">
                  <div className="flex items-center justify-between font-mono text-[11px]">
                    <span className="text-slate-300">Particle Density</span>
                    <span className="text-cyan-400 tabular-nums">
                      {envConfig.particleDensity}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={envConfig.particleDensity}
                    onChange={e =>
                      onChangeConfig(prev => ({
                        ...prev,
                        particleDensity: Number(e.target.value)
                      }))
                    }
                    className="w-full accent-cyan-400 cursor-pointer"
                  />
                </label>
              </div>

              {/* Display, Auto-Cycle & Effects Toggles */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-2 border-t border-[#1f1f23]">
                <button
                  type="button"
                  onClick={() =>
                    onChangeConfig(prev => ({
                      ...prev,
                      autoRandomTheme: !prev.autoRandomTheme
                    }))
                  }
                  className={`min-h-[40px] px-3 py-2 rounded border font-mono text-[11px] flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer ${
                    envConfig.autoRandomTheme
                      ? 'bg-emerald-500/15 border-emerald-500 text-emerald-300'
                      : 'bg-[#050505] border-[#1f1f23] text-[#94a3b8] hover:text-white'
                  }`}
                >
                  <Shuffle className="w-3.5 h-3.5 shrink-0" />
                  <span>{envConfig.autoRandomTheme ? 'Auto-Cycle On' : 'Auto-Cycle Off'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => shuffleThemeNow(envConfig.autoRandomTheme)}
                  className="min-h-[40px] px-3 py-2 rounded border bg-[#050505] border-[#1f1f23] hover:border-cyan-500/50 text-cyan-300 hover:text-cyan-200 font-mono text-[11px] flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5 shrink-0" />
                  <span>Shuffle Now</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    onChangeConfig(prev => ({ ...prev, crtEnabled: !prev.crtEnabled }))
                  }
                  className={`min-h-[40px] px-3 py-2 rounded border font-mono text-[11px] flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer ${
                    envConfig.crtEnabled
                      ? 'bg-emerald-500/15 border-emerald-500 text-emerald-300'
                      : 'bg-[#050505] border-[#1f1f23] text-[#94a3b8] hover:text-white'
                  }`}
                >
                  <Monitor className="w-3.5 h-3.5 shrink-0" />
                  <span>CRT Effect</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    onChangeConfig(prev => ({
                      ...prev,
                      scanlinesEnabled: !prev.scanlinesEnabled
                    }))
                  }
                  className={`min-h-[40px] px-3 py-2 rounded border font-mono text-[11px] flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer ${
                    envConfig.scanlinesEnabled
                      ? 'bg-cyan-500/15 border-cyan-500 text-cyan-300'
                      : 'bg-[#050505] border-[#1f1f23] text-[#94a3b8] hover:text-white'
                  }`}
                >
                  <ScanLine className="w-3.5 h-3.5 shrink-0" />
                  <span>Scanlines</span>
                </button>

                <button
                  type="button"
                  onClick={onResetConfig}
                  className="col-span-2 sm:col-span-2 min-h-[40px] px-3 py-2 rounded border bg-[#050505] border-[#1f1f23] hover:border-emerald-500/45 text-[#94a3b8] hover:text-white font-mono text-[11px] flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5 shrink-0" />
                  <span>Reset Defaults</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
