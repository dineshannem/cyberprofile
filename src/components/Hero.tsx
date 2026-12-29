import React, { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Terminal,
  ArrowRight,
  Radar,
  Download,
  ShieldCheck,
  UserCheck,
  ExternalLink,
  Pause,
  Play,
  RotateCw,
  CornerDownLeft,
  Trophy,
  CheckCircle2,
  Gamepad2
} from 'lucide-react';
import { PROFILE_DATA } from '../data/profile';
import { calculateCybersecurityExperience } from '../utils/experience';
import { FUNNY_QUESTS, BONUS_FUNNY_COMMANDS } from '../data/funnyQuests';
import { SectionId } from '../utils/routes';
import { CyberRadarVisual } from './CyberRadarVisual';

const USER_PORTRAIT_URL = '/assets/aistudio/Picsart_23-10-05_17-56-06-320_d7239b91.jpg';

interface HeroProps {
  onOpenResumeModal: () => void;
  onNavigate?: (sectionId: SectionId) => void;
  unlockedQuests?: string[];
  onUnlockQuest?: (cmd: string) => void;
}

const INTERACTIVE_WORKFLOWS = [
  {
    id: 'api',
    label: 'API Audit',
    cmd: 'postman run ecom-checkout.json --env staging',
    result: '[CHECK] Price integrity & horizontal order BOLA verified',
    detail: 'Replaying dual-token requests across checkout, coupon, and order endpoints.'
  },
  {
    id: 'origin',
    label: 'Origin Recon',
    cmd: 'dns-intel --domain target-shop.example --check spf,mx',
    result: '[CHECK] Edge WAF vs origin firewall boundary verified',
    detail: 'Inspecting A/MX/SPF DNS records and TLS SANs to confirm origin isolation.'
  },
  {
    id: 'bypass',
    label: '403 Bypass',
    cmd: 'proxy-audit --url https://staging.example/admin/export',
    result: '[CHECK] URL normalization & rewrite-header rules tested',
    detail: 'Evaluating X-Original-URL stripping and backend route canonicalization parity.'
  },
  {
    id: 'rednek',
    label: 'Rednek Ops',
    cmd: 'status --employee rednek --since 2026-03-02',
    result: '[ACTIVE EMPLOYEE] Cybersecurity & VAPT @ Rednek (rednek.in)',
    detail: 'Working as an employee at Rednek since March 2, 2026 (B.Tech ECE 2021–2025).'
  }
];

interface MiniShellEntry {
  cmd: string;
  lines: Array<{ text: string; tone?: 'cyan' | 'emerald' | 'amber' | 'rose' | 'white' | 'muted' }>;
}

interface TypedProbeOutputProps {
  probe: (typeof INTERACTIVE_WORKFLOWS)[number];
  replayNonce: number;
}

const TypedProbeOutput: React.FC<TypedProbeOutputProps> = React.memo(({ probe, replayNonce }) => {
  const [typedLength, setTypedLength] = useState(0);

  useEffect(() => {
    const targetCmd = probe.cmd;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setTypedLength(targetCmd.length);
      return;
    }

    setTypedLength(0);
    let i = 0;
    const intervalId = window.setInterval(() => {
      i += 1;
      setTypedLength(i);
      if (i >= targetCmd.length) {
        window.clearInterval(intervalId);
      }
    }, 42);

    return () => window.clearInterval(intervalId);
  }, [probe.cmd, replayNonce]);

  const isTypingDone = typedLength >= probe.cmd.length;
  const typedCmdText = probe.cmd.slice(0, typedLength);

  return (
    <motion.div
      key={`${probe.id}-${replayNonce}`}
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -4 }}
      transition={{ duration: 0.16 }}
      className="space-y-1.5"
    >
      <div className="flex items-start gap-2">
        <span className="text-emerald-400 shrink-0">$</span>
        <span className="text-cyan-300 break-words leading-relaxed">
          {typedCmdText}
          {!isTypingDone && (
            <span
              className="inline-block w-2 h-3.5 bg-emerald-400 animate-cursor align-middle ml-1"
              aria-hidden="true"
            />
          )}
        </span>
      </div>
      {isTypingDone && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.18 }}
          className="space-y-1"
        >
          <div className="pl-4 text-emerald-400 text-[11px] break-words leading-snug">
            {probe.result}
          </div>
          <div className="pl-4 text-[11px] text-[#94a3b8] font-sans leading-snug">
            {probe.detail}
          </div>
        </motion.div>
      )}
    </motion.div>
  );
});
TypedProbeOutput.displayName = 'TypedProbeOutput';

export const Hero: React.FC<HeroProps> = ({
  onOpenResumeModal,
  onNavigate,
  unlockedQuests = [],
  onUnlockQuest
}) => {
  const exp = calculateCybersecurityExperience(PROFILE_DATA.personal.careerStartDate);
  const [probeIdx, setProbeIdx] = useState(0);
  const [autoCycle, setAutoCycle] = useState(true);
  const [replayNonce, setReplayNonce] = useState(0);
  const [avatarFailed, setAvatarFailed] = useState(false);

  // Interactive mini-shell state right inside Hero workstation
  const [shellInput, setShellInput] = useState('');
  const [isShellFocused, setIsShellFocused] = useState(false);
  const [shellEntry, setShellEntry] = useState<MiniShellEntry | null>(null);
  const heroInputRef = useRef<HTMLInputElement | null>(null);

  const currentProbe = INTERACTIVE_WORKFLOWS[probeIdx];

  // Auto-cycle workflow presets when enabled and no manual shell command pinned
  useEffect(() => {
    if (!autoCycle) return;
    const timer = window.setInterval(() => {
      setShellEntry(null);
      setProbeIdx(prev => (prev + 1) % INTERACTIVE_WORKFLOWS.length);
    }, 4800);
    return () => window.clearInterval(timer);
  }, [autoCycle]);

  const runHeroCommand = (raw: string) => {
    const cleaned = raw.trim();
    const cmd = cleaned.toLowerCase();
    if (!cmd) return;

    setShellInput('');
    setAutoCycle(false);

    if (cmd === 'clear') {
      setShellEntry(null);
      setReplayNonce(n => n + 1);
      return;
    }

    const quest = FUNNY_QUESTS.find(q => q.cmd === cmd);
    if (quest) {
      onUnlockQuest?.(quest.cmd);
      setShellEntry({
        cmd: cleaned,
        lines: quest.outputLines
      });
      return;
    }

    if (cmd.startsWith('rm ')) {
      setShellEntry({ cmd: cleaned, lines: BONUS_FUNNY_COMMANDS.rm });
      return;
    }

    if (cmd === 'bug' || cmd === 'ping') {
      setShellEntry({ cmd: cleaned, lines: BONUS_FUNNY_COMMANDS[cmd] });
      return;
    }

    switch (cmd) {
      case 'help':
        setShellEntry({
          cmd: cleaned,
          lines: [
            { text: 'Hero Quick Commands: whoami · rednek · ece · scan · help · clear', tone: 'cyan' },
            { text: 'Funny Quests (Unlock Badges!): coffee · hackerman · ece · employee · pizza · bug · ping', tone: 'amber' }
          ]
        });
        break;
      case 'whoami':
        setShellEntry({
          cmd: cleaned,
          lines: [
            { text: `${PROFILE_DATA.personal.fullName} — Employee @ Rednek (rednek.in)`, tone: 'emerald' },
            { text: 'Degree: B.Tech ECE (2021–2025) · Focus: Web & API VAPT', tone: 'white' }
          ]
        });
        break;
      case 'rednek':
        setShellEntry({
          cmd: cleaned,
          lines: [
            { text: 'Employee @ Rednek (https://rednek.in/) since March 2, 2026', tone: 'emerald' },
            { text: `Active Tenure: ${exp.formatted}`, tone: 'cyan' }
          ]
        });
        break;
      case 'scan':
        setShellEntry({
          cmd: cleaned,
          lines: [
            { text: '[SANDBOX] 80/tcp OPEN · 443/tcp TLSv1.3 · EDGE-WAF ACTIVE', tone: 'cyan' },
            { text: '[OK] Direct-to-origin isolation verified (0 real hosts scanned)', tone: 'emerald' }
          ]
        });
        break;
      default:
        setShellEntry({
          cmd: cleaned,
          lines: [
            { text: `Unknown command '${cmd}'. Try: whoami, rednek, coffee, hackerman, ece, pizza, or help.`, tone: 'rose' }
          ]
        });
        break;
    }
  };

  return (
    <section id="hero" className="relative pt-24 pb-10 md:pt-28 md:pb-14 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-6 md:space-y-8">
        {/* Split-Screen Editorial Hero */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
          {/* Left Column */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7 flex flex-col justify-between space-y-6"
          >
            <div className="space-y-4">
              <div className="font-mono text-xs text-emerald-400 flex flex-wrap items-center gap-2">
                <Terminal className="w-4 h-4 shrink-0" />
                <span>{PROFILE_DATA.personal.fullName}</span>
                <span aria-hidden="true" className="text-[#94a3b8]">·</span>
                <a
                  href={PROFILE_DATA.personal.companyWebsite}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-cyan-300 hover:text-cyan-200 underline underline-offset-4 transition-colors"
                >
                  <span>Employee at {PROFILE_DATA.personal.company}</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-[1.06] [text-wrap:balance]">
                {PROFILE_DATA.personal.tagline}
              </h1>

              <p className="text-base sm:text-lg font-semibold text-emerald-400 font-mono">
                {PROFILE_DATA.personal.primaryTitle}
              </p>

              <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">
                {PROFILE_DATA.personal.supportingCopy}
              </p>
            </div>

            {/* Clean Metadata Strip */}
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-mono text-[#94a3b8] border-y border-[#1f1f23] py-3">
              <span>Active Tenure: <strong className="text-emerald-400 tabular-nums">{exp.formattedShort}</strong></span>
              <span aria-hidden="true">·</span>
              <span>
                Employee @{' '}
                <a
                  href={PROFILE_DATA.personal.companyWebsite}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-white hover:text-emerald-400 underline underline-offset-2 transition-colors"
                >
                  rednek.in
                </a>
              </span>
              <span aria-hidden="true">·</span>
              <span>B.Tech ECE (2021–2025)</span>
              <span aria-hidden="true">·</span>
              <span>{PROFILE_DATA.personal.email}</span>
            </div>

            {/* Action Controls */}
            <div className="flex flex-wrap items-center gap-3 pt-1 text-xs font-mono">
              <motion.a
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                href="/findings"
                onClick={e => {
                  if (!onNavigate || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                  e.preventDefault();
                  onNavigate('findings');
                }}
                className="px-5 py-3 rounded bg-emerald-500 hover:bg-emerald-400 text-[#050505] font-bold inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
              >
                <span>Explore Security Work</span>
                <ArrowRight className="w-4 h-4" />
              </motion.a>

              <motion.button
                type="button"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                onClick={onOpenResumeModal}
                className="px-5 py-3 rounded bg-[#0f0f12] hover:bg-[#141418] border border-[#1f1f23] hover:border-emerald-500/50 text-emerald-400 font-medium inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Download Resume</span>
              </motion.button>

              <motion.a
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                href="/terminal"
                onClick={e => {
                  if (!onNavigate || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                  e.preventDefault();
                  onNavigate('linux');
                }}
                className="px-5 py-3 rounded bg-[#0f0f12] hover:bg-[#141418] border border-[#1f1f23] hover:border-emerald-500/50 text-white font-medium inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
              >
                <Radar className="w-4 h-4 text-cyan-400" />
                <span>Launch Cyber Shell</span>
              </motion.a>

              <motion.a
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                href="/game"
                onClick={e => {
                  if (!onNavigate || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                  e.preventDefault();
                  onNavigate('game');
                }}
                className="px-4 py-3 rounded bg-[#0f0f12] hover:bg-[#141418] border border-[#1f1f23] hover:border-amber-400/50 text-amber-300 font-medium inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
              >
                <Gamepad2 className="w-4 h-4 text-amber-400" />
                <span>Play Game</span>
              </motion.a>
            </div>
          </motion.div>

          {/* Right Column: Interactive Researcher Workstation Console */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5 flex relative"
          >
            {/* Ambient rotating cybersecurity radar shield behind console */}
            <CyberRadarVisual
              size={300}
              className="hidden lg:flex absolute -top-12 -right-10 opacity-40 z-0"
            />
            <div className="w-full rounded bg-[#0f0f12]/95 border border-[#1f1f23] p-4 sm:p-5 flex flex-col justify-between space-y-3.5 relative z-10">
              {/* Researcher Visual Slot & Terminal Header */}
              <div className="flex items-center justify-between gap-2 border-b border-[#1f1f23] pb-3 font-mono text-xs">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded overflow-hidden border border-[#1f1f23] bg-[#050505] flex items-center justify-center shrink-0">
                    {avatarFailed ? (
                      <UserCheck className="w-5 h-5 text-emerald-400" />
                    ) : (
                      <img
                        src={USER_PORTRAIT_URL}
                        alt="Annem Dinesh Kumar Reddy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        onError={() => setAvatarFailed(true)}
                        className="w-full h-full object-cover object-[42%_34%] scale-[1.35] contrast-[1.05] brightness-[0.96]"
                      />
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="text-white font-semibold truncate">dinesh@rednek-sec:~</div>
                    <div className="text-[11px] text-[#94a3b8] truncate">Live Interactive Security Shell</div>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setShellEntry(null);
                      setReplayNonce(n => n + 1);
                    }}
                    className="px-2 py-1 rounded bg-[#050505] border border-[#1f1f23] hover:border-cyan-400/50 text-cyan-300 text-[11px] inline-flex items-center gap-1 cursor-pointer"
                    title="Replay command typing animation"
                  >
                    <RotateCw className="w-3 h-3" />
                    <span>Run</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setAutoCycle(prev => !prev)}
                    className="px-2 py-1 rounded bg-[#050505] border border-[#1f1f23] hover:border-emerald-500/40 text-emerald-400 text-[11px] inline-flex items-center gap-1 cursor-pointer"
                    title={autoCycle ? 'Pause auto rotation' : 'Resume auto rotation'}
                  >
                    {autoCycle ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                    <span>{autoCycle ? 'Auto' : 'Manual'}</span>
                  </button>
                </div>
              </div>

              {/* Clickable Workflow Preset Tabs */}
              <div className="grid grid-cols-4 gap-1.5 font-mono text-[11px]">
                {INTERACTIVE_WORKFLOWS.map((wf, idx) => {
                  const active = !shellEntry && idx === probeIdx;
                  return (
                    <button
                      key={wf.id}
                      type="button"
                      onClick={() => {
                        setShellEntry(null);
                        setProbeIdx(idx);
                        setReplayNonce(n => n + 1);
                        setAutoCycle(false);
                      }}
                      className={`py-1.5 px-2 rounded border transition-colors truncate cursor-pointer ${
                        active
                          ? 'bg-emerald-500 text-[#050505] border-emerald-500 font-bold'
                          : 'bg-[#050505] text-[#94a3b8] hover:text-white border-[#1f1f23]'
                      }`}
                    >
                      {wf.label}
                    </button>
                  );
                })}
              </div>

              {/* Console Output (Clickable to focus interactive input) */}
              <div
                onClick={() => heroInputRef.current?.focus()}
                className="font-mono text-xs text-slate-300 space-y-2.5 bg-[#050505] p-4 rounded border border-[#1f1f23] flex-1 flex flex-col justify-between cursor-text"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center gap-2">
                    <span className="text-emerald-400">$</span>
                    <span className="text-cyan-300">whoami --role</span>
                  </div>
                  <div className="text-slate-200 pl-4 break-words">
                    {PROFILE_DATA.personal.fullName} · Rednek (
                    <a
                      href={PROFILE_DATA.personal.companyWebsite}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={e => e.stopPropagation()}
                      className="text-emerald-400 hover:underline"
                    >
                      rednek.in
                    </a>
                    ) · B.Tech ECE (2021–2025)
                  </div>

                  {/* Active Probe or Manual Command Output */}
                  <div className="pt-2.5 border-t border-[#1f1f23] min-h-[104px]">
                    {shellEntry ? (
                      <motion.div
                        key={`shell-${shellEntry.cmd}`}
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="space-y-1.5"
                      >
                        <div className="flex items-start gap-2">
                          <span className="text-emerald-400 shrink-0">$</span>
                          <span className="text-cyan-300 break-words">{shellEntry.cmd}</span>
                        </div>
                        <div className="pl-4 space-y-1">
                          {shellEntry.lines.map((line, i) => (
                            <div
                              key={i}
                              className={`text-[11px] leading-snug break-words ${
                                line.tone === 'amber'
                                  ? 'text-amber-300'
                                  : line.tone === 'rose'
                                    ? 'text-rose-400'
                                    : line.tone === 'cyan'
                                      ? 'text-cyan-300'
                                      : line.tone === 'emerald'
                                        ? 'text-emerald-400 font-semibold'
                                        : 'text-slate-300'
                              }`}
                            >
                              {line.text}
                            </div>
                          ))}
                        </div>
                      </motion.div>
                    ) : (
                      <AnimatePresence mode="wait">
                        <TypedProbeOutput
                          key={`${currentProbe.id}-${replayNonce}`}
                          probe={currentProbe}
                          replayNonce={replayNonce}
                        />
                      </AnimatePresence>
                    )}
                  </div>
                </div>

                {/* Live Interactive Shell Input Inside Hero */}
                <div className="pt-2.5 border-t border-[#1f1f23] space-y-2">
                  <form
                    onSubmit={e => {
                      e.preventDefault();
                      runHeroCommand(shellInput);
                    }}
                    className="flex items-center gap-2"
                  >
                    <span className="text-emerald-400 font-bold shrink-0">$</span>
                    <div className="relative flex-1 flex items-center min-w-0">
                      {!shellInput && !isShellFocused && (
                        <span
                          className="absolute left-0 inline-block w-2 h-3.5 bg-emerald-400 animate-cursor pointer-events-none"
                          aria-hidden="true"
                        />
                      )}
                      <input
                        id="hero-terminal-input"
                        name="heroCommand"
                        ref={heroInputRef}
                        type="text"
                        value={shellInput}
                        onChange={e => setShellInput(e.target.value)}
                        onFocus={() => setIsShellFocused(true)}
                        onBlur={() => setIsShellFocused(false)}
                        placeholder="type 'coffee', 'hackerman', 'ece', 'help'..."
                        aria-label="Hero interactive terminal prompt"
                        spellCheck={false}
                        autoComplete="off"
                        className={`w-full bg-transparent border-none outline-none text-cyan-300 caret-emerald-400 placeholder:text-[#94a3b8]/60 font-mono text-xs focus:ring-0 ${
                          !shellInput && !isShellFocused ? 'pl-3.5' : ''
                        }`}
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={!shellInput.trim()}
                      aria-label="Run hero terminal command"
                      className="px-2 py-0.5 rounded bg-[#0f0f12] border border-[#1f1f23] hover:border-emerald-500/50 text-emerald-400 disabled:opacity-40 text-[11px] inline-flex items-center gap-1 cursor-pointer shrink-0"
                    >
                      <CornerDownLeft className="w-3 h-3" />
                    </button>
                  </form>

                  {/* Quick Interactive Chips */}
                  <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
                    <span className="text-[#94a3b8]">Try:</span>
                    {['coffee', 'hackerman', 'ece', 'rednek', 'scan', 'help'].map(cmd => {
                      const isDone = unlockedQuests.includes(cmd);
                      return (
                        <button
                          key={cmd}
                          type="button"
                          onClick={e => {
                            e.stopPropagation();
                            runHeroCommand(cmd);
                          }}
                          className={`px-2 py-0.5 rounded border transition-colors cursor-pointer inline-flex items-center gap-1 ${
                            isDone
                              ? 'bg-emerald-500/15 border-emerald-500/50 text-emerald-300'
                              : 'bg-[#0f0f12] border-[#1f1f23] hover:border-amber-400/50 text-slate-300 hover:text-amber-300'
                          }`}
                        >
                          <span>${cmd}</span>
                          {isDone && <CheckCircle2 className="w-2.5 h-2.5 text-emerald-400" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Footer Line inside Console */}
              <div className="flex items-center justify-between text-[11px] font-mono text-[#94a3b8] pt-1">
                <a
                  href="/terminal"
                  onClick={e => {
                    if (!onNavigate || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                    e.preventDefault();
                    onNavigate('linux');
                  }}
                  className="flex items-center gap-1.5 hover:text-amber-300 transition-colors"
                >
                  <Trophy className="w-3.5 h-3.5 text-amber-400" />
                  <span>
                    Quests: <strong className="text-white tabular-nums">{unlockedQuests.length}/{FUNNY_QUESTS.length}</strong>
                  </span>
                </a>
                <span className="flex items-center gap-1.5 tabular-nums text-emerald-400">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>{exp.totalDays} Days Active</span>
                </span>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Full-Width 4-Column KPI Strip Below Hero Split */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <motion.a
            href={PROFILE_DATA.personal.companyWebsite}
            target="_blank"
            rel="noopener noreferrer"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
            whileHover={{ y: -3 }}
            className="p-5 rounded bg-[#0f0f12]/95 border border-[#1f1f23] hover:border-emerald-500/45 transition-colors space-y-1 block group"
          >
            <div className="text-2xl sm:text-3xl font-extrabold font-mono text-emerald-400 flex items-center gap-2">
              <span>Rednek</span>
              <ExternalLink className="w-4 h-4 opacity-70 group-hover:opacity-100" />
            </div>
            <div className="text-xs font-semibold text-white">Employee @ rednek.in · Since March 2, 2026</div>
            <div className="text-xs text-[#94a3b8]">Active cybersecurity & VAPT engineering role</div>
          </motion.a>

          {[
            {
              value: 'E-Commerce',
              title: 'Web & Logic Security',
              sub: 'Checkout, carts, coupons & order API workflows',
              accent: 'text-white'
            },
            {
              value: 'REST APIs',
              title: 'Postman API Testing',
              sub: 'BOLA/IDOR, auth fuzzing & mass assignment checks',
              accent: 'text-cyan-400'
            },
            {
              value: '2021–2025',
              title: 'B.Tech ECE & Lab Portals',
              sub: 'ECE student/grad trained across multiple lab portals',
              accent: 'text-white'
            }
          ].map((kpi, idx) => (
            <motion.div
              key={kpi.title}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.24 + idx * 0.06, ease: [0.16, 1, 0.3, 1] }}
              whileHover={{ y: -3 }}
              className="p-5 rounded bg-[#0f0f12]/95 border border-[#1f1f23] hover:border-emerald-500/45 transition-colors space-y-1"
            >
              <div className={`text-2xl sm:text-3xl font-extrabold font-mono tabular-nums ${kpi.accent}`}>
                {kpi.value}
              </div>
              <div className="text-xs font-semibold text-white">{kpi.title}</div>
              <div className="text-xs text-[#94a3b8]">{kpi.sub}</div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
