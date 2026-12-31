import React, { useEffect, useRef, useState, useCallback } from 'react';
import { motion } from 'motion/react';
import {
  Gamepad2,
  Play,
  RotateCcw,
  Pause,
  Trophy,
  Heart,
  Shield,
  Volume2,
  VolumeX,
  Flame,
  Zap
} from 'lucide-react';

type DifficultyId = 'staging' | 'production' | 'blackfriday';
type GameStatus = 'idle' | 'playing' | 'paused' | 'gameover';

interface EnemyEntity {
  id: number;
  kind: 'sqli' | 'boss403' | 'rocket' | 'trojan' | 'meeting' | 'cors' | 'email';
  label: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  hp: number;
  maxHp: number;
  color: string;
  angle: number;
  points: number;
  phase: number;
}

interface WarningLane {
  x: number;
  timer: number;
  duration: number;
}

interface LaserBolt {
  x: number;
  y: number;
  vy: number;
}

interface PowerUpEntity {
  kind: 'coffee' | 'shield' | 'pizza';
  x: number;
  y: number;
  vy: number;
  phase: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

interface FloatingText {
  text: string;
  x: number;
  y: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
}

interface StoredStats {
  bestScore: number;
  bestWave: number;
  totalPatched: number;
}

const STORAGE_KEY = 'dinesh_soc_panic_stats_v1';

const DIFFICULTIES: Record<
  DifficultyId,
  { label: string; subtitle: string; spawnMult: number; speedMult: number; scoreMult: number }
> = {
  staging: {
    label: 'Staging',
    subtitle: 'Normal · Friendly Chaos',
    spawnMult: 1.0,
    speedMult: 0.92,
    scoreMult: 1
  },
  production: {
    label: 'Production',
    subtitle: 'Hard · Sweaty Palms',
    spawnMult: 1.32,
    speedMult: 1.18,
    scoreMult: 1.5
  },
  blackfriday: {
    label: 'Black Friday',
    subtitle: 'Insane · Send Coffee',
    spawnMult: 1.65,
    speedMult: 1.42,
    scoreMult: 2.2
  }
};

const WAVE_NAMES = [
  'Junior Intern Monday',
  'Friday 5:59 PM Deploy',
  'PM: "Just Make It Pop"',
  'Zero-Day Coffee Shortage',
  'LinkedIn Cyber Ninja Raid',
  'Board Demo Mode (BRUTAL)'
];

const HIT_QUIPS = ['PATCHED!', 'DENIED!', 'BLOCKED!', 'HOTFIXED!', 'NOPE!', '403 BYE!', 'LGTM!'];
const MISS_QUIPS = ['OOPS!', 'BREACH!', 'WHOOPS!', 'GG STAGING', 'PAGERDUTY!'];

const GAME_OVER_ROASTS = [
  'Your production database just joined a crypto Discord.',
  'The intern committed .env to a public repo with README emojis.',
  'CVE-2026-OOPS: Forgot to strip X-Original-URL before lunch.',
  'The checkout page now redirects to a rickroll — Dinesh Annem saw that run.',
  'Zero-day defeated you. Fortunately, it was just a 5-minute quick call.',
  'Staging survived longer than this. Slightly embarrassing.'
];

const HIGH_SCORE_QUIP = 'Certified Production Survivor — Dinesh Annem is genuinely impressed with your gaming skills!';

function readStoredStats(): StoredStats {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { bestScore: 0, bestWave: 1, totalPatched: 0 };
    const parsed = JSON.parse(raw) as Partial<StoredStats>;
    return {
      bestScore: typeof parsed.bestScore === 'number' ? parsed.bestScore : 0,
      bestWave: typeof parsed.bestWave === 'number' ? parsed.bestWave : 1,
      totalPatched: typeof parsed.totalPatched === 'number' ? parsed.totalPatched : 0
    };
  } catch {
    return { bestScore: 0, bestWave: 1, totalPatched: 0 };
  }
}

function saveStoredStats(stats: StoredStats) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(stats));
  } catch {
    // Ignore storage quota errors
  }
}

interface PatchOrPanicGameProps {
  onActiveChange?: (active: boolean) => void;
}

export const PatchOrPanicGame: React.FC<PatchOrPanicGameProps> = ({ onActiveChange }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);

  const [status, setStatus] = useState<GameStatus>('idle');
  const [difficulty, setDifficulty] = useState<DifficultyId>('production');
  const [score, setScore] = useState(0);
  const [wave, setWave] = useState(1);
  const [lives, setLives] = useState(3);
  const [combo, setCombo] = useState(1);
  const [hasShield, setHasShield] = useState(false);
  const [coffeeTimer, setCoffeeTimer] = useState(0);
  const [roast, setRoast] = useState(GAME_OVER_ROASTS[0]);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [stats, setStats] = useState<StoredStats>(() => readStoredStats());
  const [patchedThisRun, setPatchedThisRun] = useState(0);

  const stateRef = useRef({
    status: 'idle' as GameStatus,
    width: 820,
    height: 440,
    playerX: 410,
    playerY: 390,
    targetX: 410,
    targetY: 390,
    pointerActive: false,
    firing: false,
    keys: new Set<string>(),
    fireCooldown: 0,
    spawnTimer: 0.8,
    powerUpTimer: 9.5,
    elapsed: 0,
    score: 0,
    wave: 1,
    lives: 3,
    combo: 1,
    comboTimer: 0,
    hasShield: false,
    coffeeTimer: 0,
    invulnTimer: 0,
    shakeTimer: 0,
    shakeAmp: 0,
    patchedThisRun: 0,
    nextId: 1,
    enemies: [] as EnemyEntity[],
    warnings: [] as WarningLane[],
    lasers: [] as LaserBolt[],
    powerUps: [] as PowerUpEntity[],
    particles: [] as Particle[],
    texts: [] as FloatingText[]
  });

  const soundEnabledRef = useRef(soundEnabled);
  soundEnabledRef.current = soundEnabled;
  const difficultyRef = useRef(difficulty);
  difficultyRef.current = difficulty;

  useEffect(() => {
    onActiveChange?.(status === 'playing');
    return () => {
      onActiveChange?.(false);
    };
  }, [status, onActiveChange]);

  const playTone = useCallback((freq: number, duration = 0.08, type: OscillatorType = 'square', vol = 0.035) => {
    if (!soundEnabledRef.current) return;
    try {
      const AudioCtor = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtor) return;
      if (!audioCtxRef.current) audioCtxRef.current = new AudioCtor();
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => undefined);
      }
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(vol, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch {
      // Ignore audio failures
    }
  }, []);

  const spawnBurst = useCallback((x: number, y: number, color: string, count = 12) => {
    const s = stateRef.current;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const speed = 70 + Math.random() * 190;
      s.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 0.35 + Math.random() * 0.25,
        maxLife: 0.55,
        color,
        size: 2 + Math.random() * 3
      });
    }
  }, []);

  const addFloatingText = useCallback((text: string, x: number, y: number, color: string) => {
    stateRef.current.texts.push({
      text,
      x,
      y,
      vy: -56,
      life: 0.85,
      maxLife: 0.85,
      color
    });
  }, []);

  const resetGame = useCallback((nextStatus: GameStatus) => {
    const s = stateRef.current;
    s.status = nextStatus;
    s.playerX = s.width / 2;
    s.playerY = s.height - 44;
    s.targetX = s.playerX;
    s.targetY = s.playerY;
    s.fireCooldown = 0;
    s.spawnTimer = 0.65;
    s.powerUpTimer = 8.5;
    s.elapsed = 0;
    s.score = 0;
    s.wave = 1;
    s.lives = 3;
    s.combo = 1;
    s.comboTimer = 0;
    s.hasShield = false;
    s.coffeeTimer = 0;
    s.invulnTimer = 0;
    s.shakeTimer = 0;
    s.shakeAmp = 0;
    s.patchedThisRun = 0;
    s.enemies = [];
    s.warnings = [];
    s.lasers = [];
    s.powerUps = [];
    s.particles = [];
    s.texts = [];

    setStatus(nextStatus);
    setScore(0);
    setWave(1);
    setLives(3);
    setCombo(1);
    setHasShield(false);
    setCoffeeTimer(0);
    setPatchedThisRun(0);
    if (nextStatus === 'playing') {
      playTone(520, 0.1, 'triangle', 0.045);
    }
  }, [playTone]);

  const togglePause = useCallback(() => {
    const s = stateRef.current;
    if (s.status === 'playing') {
      s.status = 'paused';
      setStatus('paused');
    } else if (s.status === 'paused') {
      s.status = 'playing';
      setStatus('playing');
    }
  }, []);

  // Main 60fps canvas loop
  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      const w = Math.max(300, Math.floor(rect.width));
      const h = w < 520 ? 390 : 440;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      stateRef.current.width = w;
      stateRef.current.height = h;
      stateRef.current.playerX = Math.min(w - 28, Math.max(28, stateRef.current.playerX));
      stateRef.current.playerY = Math.min(h - 32, Math.max(h * 0.55, stateRef.current.playerY));
    };

    resize();

    const spawnEnemy = () => {
      const s = stateRef.current;
      const diff = DIFFICULTIES[difficultyRef.current];
      const roll = Math.random();
      const speedScale = (1 + (s.wave - 1) * 0.13) * diff.speedMult;
      const margin = 38;
      const x = margin + Math.random() * (s.width - margin * 2);

      // Intern rocket lane telegraph (unlocked immediately at Production/Black Friday or wave >= 2)
      if (roll < (s.wave >= 2 || difficultyRef.current !== 'staging' ? 0.16 : 0.08)) {
        s.warnings.push({
          x: Math.max(34, Math.min(s.width - 34, s.playerX + (Math.random() - 0.5) * 90)),
          timer: 0.92,
          duration: 0.92
        });
        playTone(220, 0.12, 'sawtooth', 0.025);
        return;
      }

      if (roll < 0.34) {
        // Angry 403 boss (takes 2 hits, zig-zags)
        s.enemies.push({
          id: s.nextId++,
          kind: 'boss403',
          label: '403',
          x,
          y: -26,
          vx: (Math.random() > 0.5 ? 1 : -1) * 95 * speedScale,
          vy: 96 * speedScale,
          radius: 22,
          hp: 2,
          maxHp: 2,
          color: '#f59e0b',
          angle: 0,
          points: 140,
          phase: Math.random() * Math.PI * 2
        });
      } else if (roll < 0.5) {
        // Corporate 5-min meeting bomb (splits into 2 emails when patched!)
        s.enemies.push({
          id: s.nextId++,
          kind: 'meeting',
          label: '5m CALL',
          x,
          y: -30,
          vx: (Math.random() - 0.5) * 40,
          vy: 74 * speedScale,
          radius: 26,
          hp: 2,
          maxHp: 2,
          color: '#f43f5e',
          angle: 0,
          points: 160,
          phase: Math.random() * 6
        });
      } else if (roll < 0.67) {
        // Homing Free RAM trojan
        s.enemies.push({
          id: s.nextId++,
          kind: 'trojan',
          label: 'FREE RAM',
          x,
          y: -24,
          vx: 0,
          vy: 112 * speedScale,
          radius: 19,
          hp: 1,
          maxHp: 1,
          color: '#a855f7',
          angle: 0,
          points: 110,
          phase: Math.random() * 6
        });
      } else if (roll < 0.82) {
        // Wildcard CORS spinner
        s.enemies.push({
          id: s.nextId++,
          kind: 'cors',
          label: 'CORS *',
          x,
          y: -22,
          vx: (Math.random() > 0.5 ? 1 : -1) * 145 * speedScale,
          vy: 105 * speedScale,
          radius: 18,
          hp: 1,
          maxHp: 1,
          color: '#22d3ee',
          angle: 0,
          points: 100,
          phase: Math.random() * 6
        });
      } else {
        // Classic SQLi drop
        s.enemies.push({
          id: s.nextId++,
          kind: 'sqli',
          label: "' OR 1=1",
          x,
          y: -20,
          vx: 0,
          vy: 148 * speedScale,
          radius: 17,
          hp: 1,
          maxHp: 1,
          color: '#ef4444',
          angle: 0,
          points: 85,
          phase: 0
        });
      }
    };

    const damagePlayer = (reasonLabel: string) => {
      const s = stateRef.current;
      if (s.invulnTimer > 0) return;

      if (s.hasShield) {
        s.hasShield = false;
        setHasShield(false);
        s.invulnTimer = 1.05;
        s.shakeTimer = 0.22;
        s.shakeAmp = 5;
        spawnBurst(s.playerX, s.playerY, '#22d3ee', 18);
        addFloatingText('mTLS SAVED YOU!', s.playerX, s.playerY - 26, '#22d3ee');
        playTone(320, 0.16, 'triangle', 0.05);
        return;
      }

      s.lives -= 1;
      s.combo = 1;
      s.comboTimer = 0;
      setLives(s.lives);
      setCombo(1);
      s.invulnTimer = 1.35;
      s.shakeTimer = 0.34;
      s.shakeAmp = 8;
      spawnBurst(s.playerX, s.playerY, '#f43f5e', 24);
      addFloatingText(
        MISS_QUIPS[Math.floor(Math.random() * MISS_QUIPS.length)],
        s.playerX,
        s.playerY - 26,
        '#f43f5e'
      );
      playTone(135, 0.26, 'sawtooth', 0.055);

      if (s.lives <= 0) {
        s.status = 'gameover';
        setStatus('gameover');
        const nextRoast =
          reasonLabel === 'rm -rf /'
            ? 'The intern actually landed rm -rf /. Production has left the chat.'
            : s.score >= 1000
              ? HIGH_SCORE_QUIP
              : GAME_OVER_ROASTS[Math.floor(Math.random() * GAME_OVER_ROASTS.length)];
        setRoast(nextRoast);
        const currentStats = readStoredStats();
        const updated: StoredStats = {
          bestScore: Math.max(currentStats.bestScore, s.score),
          bestWave: Math.max(currentStats.bestWave, s.wave),
          totalPatched: currentStats.totalPatched + s.patchedThisRun
        };
        saveStoredStats(updated);
        setStats(updated);
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (['arrowleft', 'arrowright', 'arrowup', 'arrowdown', ' '].includes(k)) {
        if (stateRef.current.status === 'playing') {
          e.preventDefault();
        }
      }
      if (k === 'p' && (stateRef.current.status === 'playing' || stateRef.current.status === 'paused')) {
        togglePause();
        return;
      }
      stateRef.current.keys.add(k);
    };

    const onKeyUp = (e: KeyboardEvent) => {
      stateRef.current.keys.delete(e.key.toLowerCase());
    };

    let lastTime = performance.now();
    let rafId = 0;
    let radarAngle = 0;
    let inView = false;
    let tabVisible = !document.hidden;
    let cachedSweepRad = 0;
    let cachedSweepGrad: CanvasGradient | null = null;

    const frame = (now: number) => {
      rafId = 0;
      const dt = Math.min(0.045, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      const s = stateRef.current;
      const w = s.width;
      const h = s.height;
      radarAngle += dt * 0.55;

      // Update game simulation
      if (s.status === 'playing') {
        s.elapsed += dt;
        const nextWave = Math.min(12, 1 + Math.floor(s.elapsed / 16));
        if (nextWave !== s.wave) {
          s.wave = nextWave;
          setWave(nextWave);
          const waveLabel = WAVE_NAMES[Math.min(WAVE_NAMES.length - 1, nextWave - 1)];
          addFloatingText(`WAVE ${nextWave}: ${waveLabel}`, w / 2, h * 0.28, '#22d3ee');
          playTone(660, 0.14, 'triangle', 0.045);
        }

        const speedMult = s.coffeeTimer > 0 ? 1.45 : 1;
        const moveSpeed = 340 * speedMult;
        let dx = 0;
        let dy = 0;
        if (s.keys.has('arrowleft') || s.keys.has('a')) dx -= 1;
        if (s.keys.has('arrowright') || s.keys.has('d')) dx += 1;
        if (s.keys.has('arrowup') || s.keys.has('w')) dy -= 1;
        if (s.keys.has('arrowdown') || s.keys.has('s')) dy += 1;

        if (dx !== 0 || dy !== 0) {
          s.pointerActive = false;
          const len = Math.hypot(dx, dy) || 1;
          s.playerX += (dx / len) * moveSpeed * dt;
          s.playerY += (dy / len) * moveSpeed * dt;
        } else if (s.pointerActive) {
          const lerp = 1 - Math.pow(0.0005, dt);
          s.playerX += (s.targetX - s.playerX) * lerp;
          s.playerY += (s.targetY - s.playerY) * lerp;
        }

        s.playerX = Math.max(26, Math.min(w - 26, s.playerX));
        s.playerY = Math.max(h * 0.56, Math.min(h - 28, s.playerY));

        // Timers
        if (s.invulnTimer > 0) s.invulnTimer = Math.max(0, s.invulnTimer - dt);
        if (s.coffeeTimer > 0) {
          s.coffeeTimer = Math.max(0, s.coffeeTimer - dt);
          setCoffeeTimer(Number(s.coffeeTimer.toFixed(1)));
        }
        if (s.shakeTimer > 0) s.shakeTimer = Math.max(0, s.shakeTimer - dt);
        if (s.comboTimer > 0) {
          s.comboTimer -= dt;
          if (s.comboTimer <= 0 && s.combo > 1) {
            s.combo = 1;
            setCombo(1);
          }
        }

        // Firing Hotfix Lasers
        s.fireCooldown -= dt;
        const wantsFire = s.firing || s.keys.has(' ');
        if (wantsFire && s.fireCooldown <= 0) {
          const rate = s.coffeeTimer > 0 ? 0.11 : 0.21;
          s.fireCooldown = rate;
          s.lasers.push({ x: s.playerX, y: s.playerY - 18, vy: -580 });
          if (s.coffeeTimer > 0) {
            s.lasers.push({ x: s.playerX - 11, y: s.playerY - 12, vy: -560 });
            s.lasers.push({ x: s.playerX + 11, y: s.playerY - 12, vy: -560 });
          }
          playTone(760, 0.045, 'square', 0.02);
        }

        // Spawning enemies
        const diff = DIFFICULTIES[difficultyRef.current];
        const baseInterval = Math.max(0.32, (1.12 - (s.wave - 1) * 0.08) / diff.spawnMult);
        s.spawnTimer -= dt;
        if (s.spawnTimer <= 0) {
          spawnEnemy();
          s.spawnTimer = baseInterval * (0.78 + Math.random() * 0.42);
        }

        // Spawning funny power-ups
        s.powerUpTimer -= dt;
        if (s.powerUpTimer <= 0) {
          const kinds: PowerUpEntity['kind'][] = ['coffee', 'shield', 'pizza'];
          const kind = kinds[Math.floor(Math.random() * kinds.length)];
          s.powerUps.push({
            kind,
            x: 42 + Math.random() * (w - 84),
            y: -24,
            vy: 92,
            phase: Math.random() * 6
          });
          s.powerUpTimer = 10 + Math.random() * 5;
        }

        // Update warning lanes (spawn blazing intern rocket!)
        for (let i = s.warnings.length - 1; i >= 0; i--) {
          const lane = s.warnings[i];
          lane.timer -= dt;
          if (lane.timer <= 0) {
            s.enemies.push({
              id: s.nextId++,
              kind: 'rocket',
              label: 'rm -rf /',
              x: lane.x,
              y: -36,
              vx: 0,
              vy: 420 * diff.speedMult,
              radius: 17,
              hp: 1,
              maxHp: 1,
              color: '#ff3b5c',
              angle: 0,
              points: 180,
              phase: 0
            });
            s.warnings.splice(i, 1);
            playTone(460, 0.14, 'sawtooth', 0.03);
          }
        }

        // Update lasers
        for (let i = s.lasers.length - 1; i >= 0; i--) {
          s.lasers[i].y += s.lasers[i].vy * dt;
          if (s.lasers[i].y < -20) s.lasers.splice(i, 1);
        }

        // Update enemies & collisions
        for (let i = s.enemies.length - 1; i >= 0; i--) {
          const e = s.enemies[i];
          e.angle += dt * (e.kind === 'cors' ? 4.2 : 1.1);

          if (e.kind === 'boss403') {
            e.x += e.vx * dt;
            if (e.x < e.radius + 8 || e.x > w - e.radius - 8) e.vx *= -1;
          } else if (e.kind === 'cors') {
            e.x += e.vx * dt;
            if (e.x < e.radius + 8 || e.x > w - e.radius - 8) e.vx *= -1;
          } else if (e.kind === 'trojan') {
            const steer = Math.sign(s.playerX - e.x);
            e.x += steer * 58 * dt;
          } else if (e.kind === 'email') {
            e.x += e.vx * dt;
            if (e.x < e.radius + 8 || e.x > w - e.radius - 8) e.vx *= -1;
          }
          e.y += e.vy * dt;

          // Laser hits
          let destroyed = false;
          for (let j = s.lasers.length - 1; j >= 0; j--) {
            const b = s.lasers[j];
            if (Math.hypot(b.x - e.x, b.y - e.y) < e.radius + 8) {
              s.lasers.splice(j, 1);
              e.hp -= 1;
              spawnBurst(b.x, b.y, e.color, 6);
              if (e.hp <= 0) {
                destroyed = true;
                s.combo = Math.min(5, s.combo + 1);
                s.comboTimer = 2.6;
                const earned = Math.round(e.points * s.combo * diff.scoreMult);
                s.score += earned;
                s.patchedThisRun += 1;
                setScore(s.score);
                setCombo(s.combo);
                setPatchedThisRun(s.patchedThisRun);
                spawnBurst(e.x, e.y, e.color, 15);
                addFloatingText(
                  `${HIT_QUIPS[Math.floor(Math.random() * HIT_QUIPS.length)]} +${earned}`,
                  e.x,
                  e.y,
                  '#10b981'
                );
                playTone(540 + s.combo * 65, 0.09, 'triangle', 0.035);

                // Meeting bomb splits into 2 spicy follow-up EMAIL shards!
                if (e.kind === 'meeting') {
                  for (const dir of [-1, 1]) {
                    s.enemies.push({
                      id: s.nextId++,
                      kind: 'email',
                      label: 'FYI',
                      x: e.x + dir * 18,
                      y: e.y,
                      vx: dir * 130,
                      vy: 145 * diff.speedMult,
                      radius: 13,
                      hp: 1,
                      maxHp: 1,
                      color: '#fb7185',
                      angle: 0,
                      points: 60,
                      phase: 0
                    });
                  }
                }
                break;
              } else {
                addFloatingText('CRACKED!', e.x, e.y - 10, '#f59e0b');
                playTone(400, 0.06, 'square', 0.02);
              }
            }
          }

          if (destroyed) {
            s.enemies.splice(i, 1);
            continue;
          }

          // Player collision
          if (Math.hypot(e.x - s.playerX, e.y - s.playerY) < e.radius + 17) {
            s.enemies.splice(i, 1);
            damagePlayer(e.label);
            continue;
          }

          // Bottom cleanup (give small survival score when dodging rockets/bombs!)
          if (e.y > h + 40) {
            if (e.kind === 'rocket' || e.kind === 'sqli') {
              s.score += Math.round(15 * diff.scoreMult);
              setScore(s.score);
            }
            s.enemies.splice(i, 1);
          }
        }

        // Update power-ups
        for (let i = s.powerUps.length - 1; i >= 0; i--) {
          const p = s.powerUps[i];
          p.phase += dt * 4;
          p.y += p.vy * dt;
          if (Math.hypot(p.x - s.playerX, p.y - s.playerY) < 32) {
            if (p.kind === 'coffee') {
              s.coffeeTimer = 5.0;
              setCoffeeTimer(5.0);
              addFloatingText('ESPRESSO 3x LASER!', p.x, p.y, '#f59e0b');
            } else if (p.kind === 'shield') {
              s.hasShield = true;
              setHasShield(true);
              addFloatingText('mTLS SHIELD ON!', p.x, p.y, '#22d3ee');
            } else {
              s.lives = Math.min(3, s.lives + 1);
              setLives(s.lives);
              addFloatingText('2AM PIZZA +1 HP!', p.x, p.y, '#10b981');
            }
            spawnBurst(p.x, p.y, '#22d3ee', 12);
            playTone(880, 0.12, 'triangle', 0.04);
            s.powerUps.splice(i, 1);
            continue;
          }
          if (p.y > h + 30) s.powerUps.splice(i, 1);
        }
      }

      // Particles & floating texts update always
      for (let i = s.particles.length - 1; i >= 0; i--) {
        const pt = s.particles[i];
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.vx *= 0.94;
        pt.vy *= 0.94;
        pt.life -= dt;
        if (pt.life <= 0) s.particles.splice(i, 1);
      }
      for (let i = s.texts.length - 1; i >= 0; i--) {
        const t = s.texts[i];
        t.y += t.vy * dt;
        t.life -= dt;
        if (t.life <= 0) s.texts.splice(i, 1);
      }

      // RENDER
      ctx.save();
      if (s.shakeTimer > 0) {
        const sx = (Math.random() - 0.5) * s.shakeAmp * 2;
        const sy = (Math.random() - 0.5) * s.shakeAmp * 2;
        ctx.translate(sx, sy);
      }

      ctx.fillStyle = '#050505';
      ctx.fillRect(0, 0, w, h);

      // Subtle grid + rotating threat radar in background
      ctx.strokeStyle = 'rgba(16, 185, 129, 0.06)';
      ctx.lineWidth = 1;
      for (let gx = 0; gx < w; gx += 44) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, h);
        ctx.stroke();
      }
      for (let gy = 0; gy < h; gy += 44) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(w, gy);
        ctx.stroke();
      }

      // Radar circle
      const rCx = w / 2;
      const rCy = h * 0.52;
      const rRad = Math.min(w, h) * 0.38;
      ctx.strokeStyle = 'rgba(34, 211, 238, 0.09)';
      ctx.beginPath();
      ctx.arc(rCx, rCy, rRad, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(rCx, rCy, rRad * 0.62, 0, Math.PI * 2);
      ctx.stroke();

      ctx.save();
      ctx.translate(rCx, rCy);
      ctx.rotate(radarAngle);
      if (!cachedSweepGrad || Math.abs(cachedSweepRad - rRad) > 0.5) {
        cachedSweepRad = rRad;
        cachedSweepGrad = ctx.createLinearGradient(0, 0, rRad, 0);
        cachedSweepGrad.addColorStop(0, 'rgba(16, 185, 129, 0.16)');
        cachedSweepGrad.addColorStop(1, 'rgba(34, 211, 238, 0)');
      }
      ctx.fillStyle = cachedSweepGrad;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, rRad, -0.35, 0.08);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Warning rocket lanes
      for (const lane of s.warnings) {
        const blink = Math.sin(now * 0.025) > 0;
        ctx.fillStyle = blink ? 'rgba(244, 63, 94, 0.16)' : 'rgba(244, 63, 94, 0.06)';
        ctx.fillRect(lane.x - 18, 0, 36, h);
        ctx.strokeStyle = 'rgba(244, 63, 94, 0.55)';
        ctx.setLineDash([6, 6]);
        ctx.beginPath();
        ctx.moveTo(lane.x, 0);
        ctx.lineTo(lane.x, h);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = '#fb7185';
        ctx.font = 'bold 11px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText('! rm -rf /', lane.x, 22);
      }

      // Lasers (two-pass glow avoids slow Canvas2D shadowBlur stalls)
      if (s.lasers.length > 0) {
        const coreColor = s.coffeeTimer > 0 ? '#f59e0b' : '#10b981';
        const haloColor = s.coffeeTimer > 0 ? 'rgba(245, 158, 11, 0.28)' : 'rgba(16, 185, 129, 0.28)';
        ctx.fillStyle = haloColor;
        for (const b of s.lasers) {
          ctx.fillRect(b.x - 5, b.y - 12, 10, 22);
        }
        ctx.fillStyle = coreColor;
        for (const b of s.lasers) {
          ctx.fillRect(b.x - 2, b.y - 10, 4, 18);
        }
      }

      // Power-ups
      for (const p of s.powerUps) {
        const bob = Math.sin(p.phase) * 3;
        ctx.save();
        ctx.translate(p.x, p.y + bob);
        ctx.fillStyle = '#0f0f12';
        ctx.strokeStyle = p.kind === 'coffee' ? '#f59e0b' : p.kind === 'shield' ? '#22d3ee' : '#10b981';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.font = '14px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(p.kind === 'coffee' ? '☕' : p.kind === 'shield' ? '🛡' : '🍕', 0, 1);
        ctx.restore();
      }

      // Enemies
      for (const e of s.enemies) {
        ctx.save();
        ctx.translate(e.x, e.y);

        if (e.kind === 'cors') {
          ctx.rotate(e.angle);
          ctx.fillStyle = 'rgba(34, 211, 238, 0.14)';
          ctx.strokeStyle = e.color;
          ctx.lineWidth = 2;
          ctx.beginPath();
          for (let k = 0; k < 6; k++) {
            const ang = (Math.PI * 2 * k) / 6;
            const px = Math.cos(ang) * e.radius;
            const py = Math.sin(ang) * e.radius;
            if (k === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.rotate(-e.angle);
        } else if (e.kind === 'rocket') {
          ctx.fillStyle = '#ff3b5c';
          ctx.beginPath();
          ctx.moveTo(0, e.radius + 8);
          ctx.lineTo(-12, -e.radius);
          ctx.lineTo(12, -e.radius);
          ctx.closePath();
          ctx.fill();
        } else {
          ctx.fillStyle = 'rgba(15, 15, 18, 0.92)';
          ctx.strokeStyle = e.color;
          ctx.lineWidth = e.hp > 1 ? 2.5 : 1.8;
          ctx.beginPath();
          ctx.roundRect(-e.radius * 1.15, -e.radius * 0.72, e.radius * 2.3, e.radius * 1.44, 5);
          ctx.fill();
          ctx.stroke();
        }

        ctx.fillStyle = '#f8fafc';
        ctx.font = e.kind === 'meeting' ? 'bold 9.5px "JetBrains Mono", monospace' : 'bold 10px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(e.label, 0, e.kind === 'rocket' ? -3 : 0);

        if (e.maxHp > 1) {
          const bw = e.radius * 1.6;
          ctx.fillStyle = '#1f1f23';
          ctx.fillRect(-bw / 2, -e.radius - 7, bw, 3);
          ctx.fillStyle = e.color;
          ctx.fillRect(-bw / 2, -e.radius - 7, (bw * e.hp) / e.maxHp, 3);
        }
        ctx.restore();
      }

      // Player defender shield
      const flash = s.invulnTimer > 0 && Math.floor(now / 70) % 2 === 0;
      if (!flash && s.status !== 'gameover') {
        ctx.save();
        ctx.translate(s.playerX, s.playerY);
        if (s.hasShield) {
          ctx.strokeStyle = 'rgba(34, 211, 238, 0.75)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(0, 0, 29, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.fillStyle = s.coffeeTimer > 0 ? 'rgba(245, 158, 11, 0.25)' : 'rgba(16, 185, 129, 0.22)';
        ctx.strokeStyle = s.coffeeTimer > 0 ? '#f59e0b' : '#10b981';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, -19);
        ctx.lineTo(18, -8);
        ctx.lineTo(14, 13);
        ctx.lineTo(0, 20);
        ctx.lineTo(-14, 13);
        ctx.lineTo(-18, -8);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#22d3ee';
        ctx.beginPath();
        ctx.arc(0, 0, 4.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Particles
      for (const pt of s.particles) {
        ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
        ctx.fillStyle = pt.color;
        ctx.fillRect(pt.x - pt.size / 2, pt.y - pt.size / 2, pt.size, pt.size);
      }
      ctx.globalAlpha = 1;

      // Floating text popups
      ctx.font = 'bold 12px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      for (const t of s.texts) {
        ctx.globalAlpha = Math.max(0, t.life / t.maxLife);
        ctx.fillStyle = t.color;
        ctx.fillText(t.text, t.x, t.y);
      }
      ctx.globalAlpha = 1;

      ctx.restore();
      if (tabVisible && (inView || s.status === 'playing')) {
        rafId = window.requestAnimationFrame(frame);
      }
    };

    const syncGameLoop = () => {
      if (tabVisible && (inView || stateRef.current.status === 'playing')) {
        if (!rafId) {
          lastTime = performance.now();
          rafId = window.requestAnimationFrame(frame);
        }
      } else if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    // Draw one initial frame immediately so the arena looks crisp when scrolled to
    frame(performance.now());

    const observer = new IntersectionObserver(
      entries => {
        inView = entries.some(entry => entry.isIntersecting);
        syncGameLoop();
      },
      { threshold: 0.05 }
    );
    observer.observe(wrap);

    const onVisibilityChange = () => {
      tabVisible = !document.hidden;
      syncGameLoop();
    };

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', onVisibilityChange);
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [addFloatingText, playTone, spawnBurst, togglePause]);

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const s = stateRef.current;
    if (s.status !== 'playing') return;
    const rect = e.currentTarget.getBoundingClientRect();
    s.pointerActive = true;
    s.targetX = e.clientX - rect.left;
    s.targetY = e.clientY - rect.top;
  };

  const waveName = WAVE_NAMES[Math.min(WAVE_NAMES.length - 1, wave - 1)];

  return (
    <section id="game" className="py-12 md:py-14 bg-[#050505]/30 border-t border-[#1f1f23] relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45 }}
          className="flex flex-col md:flex-row md:items-end justify-between mb-6 pb-5 border-b border-[#1f1f23] gap-4"
        >
          <div>
            <div className="font-mono text-xs text-amber-300 mb-2 flex items-center gap-2">
              <Gamepad2 className="w-4 h-4" />
              <span>Hard-Mode Cybersecurity Mini-Game</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              SOC Panic: Patch or Crash
            </h2>
          </div>
          <p className="text-xs font-mono text-[#94a3b8] max-w-md">
            Dodge angry 403s, splitting 5-minute calls, and intern <span className="text-rose-400">rm -rf /</span> rockets while blasting bugs with hotfix lasers. Use mouse/touch or Arrow/WASD + Space!
          </p>
        </motion.div>

        {/* Top HUD Strip */}
        <div className="mb-3 p-3 rounded bg-[#0f0f12] border border-[#1f1f23] flex flex-wrap items-center justify-between gap-3 font-mono text-xs">
          <div className="flex flex-wrap items-center gap-4 tabular-nums">
            <span className="text-slate-300">
              Score: <strong className="text-emerald-400">{score.toLocaleString()}</strong>
            </span>
            <span className="text-slate-300">
              Wave <strong className="text-cyan-300">{wave}</strong>: <span className="text-[#94a3b8]">{waveName}</span>
            </span>
            <span className="text-slate-300 flex items-center gap-1">
              <Flame className="w-3.5 h-3.5 text-amber-400" />
              <strong className="text-amber-300">x{combo}</strong>
            </span>
            <span className="flex items-center gap-1" aria-label={`Lives remaining: ${lives}`}>
              {[0, 1, 2].map(i => (
                <Heart
                  key={i}
                  className={`w-3.5 h-3.5 ${
                    i < lives ? 'text-rose-500 fill-rose-500' : 'text-[#1f1f23]'
                  }`}
                />
              ))}
            </span>
            {hasShield && (
              <span className="text-cyan-300 flex items-center gap-1">
                <Shield className="w-3.5 h-3.5" />
                mTLS
              </span>
            )}
            {coffeeTimer > 0 && (
              <span className="text-amber-300 flex items-center gap-1">
                <Zap className="w-3.5 h-3.5" />
                {coffeeTimer.toFixed(1)}s
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[#94a3b8] flex items-center gap-1 tabular-nums mr-1">
              <Trophy className="w-3.5 h-3.5 text-amber-400" />
              Best: <strong className="text-white">{stats.bestScore.toLocaleString()}</strong>
            </span>

            <button
              type="button"
              onClick={() => setSoundEnabled(v => !v)}
              aria-label={soundEnabled ? 'Mute game audio' : 'Enable game audio'}
              className="p-1.5 rounded bg-[#050505] border border-[#1f1f23] text-[#94a3b8] hover:text-emerald-400 cursor-pointer"
            >
              {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            </button>

            {(status === 'playing' || status === 'paused') && (
              <button
                type="button"
                onClick={togglePause}
                className="px-2.5 py-1 rounded bg-[#050505] border border-[#1f1f23] hover:border-amber-400/50 text-slate-200 flex items-center gap-1 cursor-pointer"
              >
                {status === 'paused' ? <Play className="w-3 h-3" /> : <Pause className="w-3 h-3" />}
                <span>{status === 'paused' ? 'Resume' : 'Pause'}</span>
              </button>
            )}
          </div>
        </div>

        {/* Game Arena */}
        <div
          ref={wrapRef}
          className="relative w-full rounded border border-[#1f1f23] overflow-hidden bg-[#050505] select-none"
        >
          <canvas
            ref={canvasRef}
            onPointerMove={handlePointerMove}
            onPointerDown={e => {
              handlePointerMove(e);
              stateRef.current.firing = true;
            }}
            onPointerUp={() => {
              stateRef.current.firing = false;
            }}
            onPointerLeave={() => {
              stateRef.current.firing = false;
            }}
            className="block w-full touch-none cursor-crosshair"
          />

          {/* Idle Start Overlay */}
          {status === 'idle' && (
            <div className="absolute inset-0 bg-[#050505]/78 backdrop-blur-[2px] flex flex-col items-center justify-center p-6 text-center space-y-5 font-mono">
              <div className="space-y-1.5">
                <div className="text-xs text-emerald-400 uppercase tracking-widest">
                  Defend Production Checkout
                </div>
                <h3 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                  Choose Your Chaos Level
                </h3>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2.5">
                {(Object.keys(DIFFICULTIES) as DifficultyId[]).map(key => {
                  const cfg = DIFFICULTIES[key];
                  const active = difficulty === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setDifficulty(key)}
                      className={`px-3.5 py-2 rounded border text-left transition-colors cursor-pointer ${
                        active
                          ? 'bg-emerald-500/15 border-emerald-400 text-white'
                          : 'bg-[#0f0f12] border-[#1f1f23] text-[#94a3b8] hover:text-white'
                      }`}
                    >
                      <div className="text-xs font-bold">{cfg.label}</div>
                      <div className="text-[10px] opacity-80">{cfg.subtitle}</div>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => resetGame('playing')}
                className="px-6 py-3 rounded bg-emerald-500 hover:bg-emerald-400 text-[#050505] font-bold text-xs uppercase flex items-center gap-2 cursor-pointer"
              >
                <Play className="w-4 h-4" />
                <span>Start Defending Production</span>
              </button>

              <div className="text-[11px] text-[#94a3b8] max-w-md">
                Controls: Move with <strong className="text-slate-200">Mouse / Touch / WASD</strong> · Fire with <strong className="text-slate-200">Click / Space</strong> · Catch ☕ Espresso, 🛡 mTLS, 🍕 2AM Pizza.
              </div>
            </div>
          )}

          {/* Paused Overlay */}
          {status === 'paused' && (
            <div className="absolute inset-0 bg-[#050505]/78 backdrop-blur-[2px] flex flex-col items-center justify-center gap-4 font-mono">
              <div className="text-xl font-bold text-amber-300">Game Paused (Coffee Break)</div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={togglePause}
                  className="px-5 py-2.5 rounded bg-emerald-500 text-[#050505] font-bold text-xs flex items-center gap-2 cursor-pointer"
                >
                  <Play className="w-4 h-4" />
                  <span>Resume</span>
                </button>
                <button
                  type="button"
                  onClick={() => resetGame('playing')}
                  className="px-4 py-2.5 rounded bg-[#0f0f12] border border-[#1f1f23] text-slate-200 text-xs flex items-center gap-2 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Restart</span>
                </button>
              </div>
            </div>
          )}

          {/* Game Over Overlay */}
          {status === 'gameover' && (
            <div className="absolute inset-0 bg-[#050505]/86 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center space-y-4 font-mono">
              <div className="text-xs text-rose-400 font-bold uppercase tracking-widest">
                Production Incident #500
              </div>
              <h3 className="text-2xl sm:text-3xl font-extrabold text-white">
                Score: <span className="text-emerald-400 tabular-nums">{score.toLocaleString()}</span>
              </h3>
              <p className="text-xs sm:text-sm text-amber-200 max-w-md leading-relaxed">
                &ldquo;{roast}&rdquo;
              </p>
              <div className="flex flex-wrap items-center justify-center gap-4 text-[11px] text-[#94a3b8] tabular-nums">
                <span>Wave Reached: <strong className="text-cyan-300">{wave}</strong></span>
                <span>Bugs Patched: <strong className="text-emerald-400">{patchedThisRun}</strong></span>
                <span>All-Time Best: <strong className="text-white">{stats.bestScore.toLocaleString()}</strong></span>
              </div>
              {score >= 1000 && (
                <div className="px-3 py-1 rounded bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-[11px] font-bold">
                  Badge Earned: Certified Production Survivor
                </div>
              )}
              <button
                type="button"
                onClick={() => resetGame('playing')}
                className="px-6 py-3 rounded bg-emerald-500 hover:bg-emerald-400 text-[#050505] font-bold text-xs uppercase flex items-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Deploy Hotfix &amp; Retry</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
