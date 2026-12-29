import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Terminal, Play, Trash2, CheckCircle2, Award, Sparkles, Trophy, Lock, Copy, Check } from 'lucide-react';
import { PROFILE_DATA } from '../data/profile';
import { calculateCybersecurityExperience } from '../utils/experience';
import { FUNNY_QUESTS, BONUS_FUNNY_COMMANDS, GRAND_REWARD } from '../data/funnyQuests';

interface TerminalHistoryItem {
  id: string;
  command: string;
  output: string | React.ReactNode;
}

interface LinuxTerminalProps {
  unlockedQuests?: string[];
  onUnlockQuest?: (cmd: string) => void;
  onResetQuests?: () => void;
}

export const LinuxTerminal: React.FC<LinuxTerminalProps> = ({
  unlockedQuests = [],
  onUnlockQuest,
  onResetQuests
}) => {
  const [inputVal, setInputVal] = useState('');
  const [copiedVoucher, setCopiedVoucher] = useState(false);
  const [history, setHistory] = useState<TerminalHistoryItem[]>([
    {
      id: 'init-1',
      command: 'whoami',
      output: `${PROFILE_DATA.personal.fullName} — Employee @ Rednek (rednek.in) · B.Tech ECE (2021–2025)`
    },
    {
      id: 'init-2',
      command: 'reports',
      output: 'E-Commerce Web & REST API VAPT coverage since March 2, 2026 · Try funny commands: coffee, hackerman, ece, employee, pizza!'
    }
  ]);

  const terminalConsoleRef = useRef<HTMLDivElement | null>(null);
  const hasInteractedRef = useRef(false);
  const cmdCounterRef = useRef<number>(3);
  const exp = calculateCybersecurityExperience(PROFILE_DATA.personal.careerStartDate);

  useEffect(() => {
    if (!hasInteractedRef.current) return;
    const container = terminalConsoleRef.current;
    if (container) {
      container.scrollTop = container.scrollHeight;
    }
  }, [history]);

  const handleCommandSubmit = (cmdToRun?: string) => {
    const raw = (cmdToRun || inputVal).trim();
    const cmd = raw.toLowerCase();
    if (!cmd) return;

    let outputResult: string | React.ReactNode = '';

    // Check 5 funny quest commands first
    const matchedQuest = FUNNY_QUESTS.find(q => q.cmd === cmd);
    if (matchedQuest) {
      const alreadyUnlocked = unlockedQuests.includes(matchedQuest.cmd);
      onUnlockQuest?.(matchedQuest.cmd);
      const nextCount = alreadyUnlocked ? unlockedQuests.length : unlockedQuests.length + 1;

      outputResult = (
        <div className="space-y-1">
          {matchedQuest.outputLines.map((line, idx) => (
            <div
              key={idx}
              className={
                line.tone === 'amber'
                  ? 'text-amber-300'
                  : line.tone === 'rose'
                    ? 'text-rose-400'
                    : line.tone === 'cyan'
                      ? 'text-cyan-300'
                      : line.tone === 'emerald'
                        ? 'text-emerald-400 font-semibold'
                        : 'text-slate-300'
              }
            >
              {line.text}
            </div>
          ))}
          <div className="text-[11px] text-cyan-300 pt-1">
            Quest Progress: {Math.min(nextCount, FUNNY_QUESTS.length)}/{FUNNY_QUESTS.length} funny badges unlocked
            {nextCount >= FUNNY_QUESTS.length ? ' — GRAND TROPHY EARNED! Type "rewards" to inspect.' : ''}
          </div>
        </div>
      );
    } else if (cmd.startsWith('rm ')) {
      outputResult = (
        <div className="space-y-0.5">
          {BONUS_FUNNY_COMMANDS.rm.map((line, i) => (
            <div key={i} className={line.tone === 'rose' ? 'text-rose-400' : 'text-emerald-400'}>
              {line.text}
            </div>
          ))}
        </div>
      );
    } else if (cmd in BONUS_FUNNY_COMMANDS) {
      outputResult = (
        <div className="space-y-0.5">
          {BONUS_FUNNY_COMMANDS[cmd].map((line, i) => (
            <div
              key={i}
              className={
                line.tone === 'amber'
                  ? 'text-amber-300'
                  : line.tone === 'rose'
                    ? 'text-rose-400'
                    : line.tone === 'cyan'
                      ? 'text-cyan-300'
                      : 'text-emerald-400'
              }
            >
              {line.text}
            </div>
          ))}
        </div>
      );
    } else {
      switch (cmd) {
        case 'help':
          outputResult = (
            <div className="space-y-1.5 text-slate-300">
              <div>Available Commands:</div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1 text-emerald-400 pl-2">
                <span>whoami</span>
                <span>rednek</span>
                <span>training</span>
                <span>reports</span>
                <span>postman</span>
                <span>bypass</span>
                <span>experience</span>
                <span>tools</span>
                <span>contact</span>
                <span>logs</span>
                <span>clear</span>
              </div>
              <div className="text-amber-300 pt-1">Funny Cybersecurity Quests (Unlock Rewards!):</div>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-1 text-cyan-300 pl-2">
                <span>coffee</span>
                <span>hackerman</span>
                <span>ece</span>
                <span>employee</span>
                <span>pizza</span>
                <span>bug</span>
                <span>ping</span>
                <span>rewards</span>
              </div>
            </div>
          );
          break;

        case 'rewards':
          outputResult = (
            <div className="space-y-1 text-slate-300">
              <div className="text-emerald-400 font-bold">
                Funny Cybersecurity Badges: {unlockedQuests.length}/{FUNNY_QUESTS.length} Unlocked
              </div>
              {FUNNY_QUESTS.map(q => {
                const done = unlockedQuests.includes(q.cmd);
                return (
                  <div key={q.cmd} className={done ? 'text-cyan-300' : 'text-[#94a3b8]'}>
                    {done ? '[UNLOCKED]' : '[LOCKED]  '} ${q.cmd.padEnd(10)} {'->'} {q.badgeTitle} ({q.rewardNote})
                  </div>
                );
              })}
              {unlockedQuests.length === FUNNY_QUESTS.length && (
                <div className="text-amber-300 font-bold pt-1">
                  TROPHY UNLOCKED: {GRAND_REWARD.title} · Voucher: {GRAND_REWARD.voucherCode}
                </div>
              )}
            </div>
          );
          break;

        case 'whoami':
          outputResult = `${PROFILE_DATA.personal.fullName} — Employee @ Rednek (https://rednek.in/) · B.Tech ECE (2021–2025)`;
          break;

        case 'rednek':
          outputResult = (
            <span>
              Working as an Employee at <strong className="text-emerald-400">Rednek</strong> since March 2, 2026 —{' '}
              <a
                href={PROFILE_DATA.personal.companyWebsite}
                target="_blank"
                rel="noopener noreferrer"
                className="text-cyan-300 underline"
              >
                https://rednek.in/
              </a>
            </span>
          );
          break;

        case 'training':
          outputResult = 'Hands-on training completed across multiple security lab portals (Web Logic, Postman API, WAF/Origin Bypass, Linux & SOC). No formal certifications claimed.';
          break;

        case 'reports':
          outputResult = 'Active VAPT & Security Research since March 2, 2026 | Focus: E-Commerce Web Applications & REST APIs | Tiers: Critical, High, Medium, Low & Informative';
          break;

        case 'postman':
          outputResult = 'Postman API Pentesting: Collection fuzzing, dual-token BOLA/IDOR validation, mass assignment testing, checkout tampering & rate-limit auditing.';
          break;

        case 'bypass':
          outputResult = '403 & WAF Bypass Techniques: X-Original-URL / X-Rewrite-URL / X-Forwarded-For spoofing, path normalization (..;/, %2e), HTTP verb tampering & Origin IP boundary audits.';
          break;

        case 'experience':
          outputResult = `Active Duration: ${exp.formatted} (${exp.sinceText} @ Rednek) — ${exp.totalDays} Total Days`;
          break;

        case 'skills':
          outputResult = 'E-Commerce VAPT · Postman API Pentesting · Origin Boundary Recon · 403 Bypass · OWASP Top 10 · SOC Log Analysis · Linux Bash';
          break;

        case 'tools':
          outputResult = 'Postman · Burp Suite · OWASP ZAP · DNS/TLS Inspectors · Nmap · Nuclei · Wireshark · Kali Linux';
          break;

        case 'contact':
          outputResult = `Email: ${PROFILE_DATA.personal.email} · Company: https://rednek.in/`;
          break;

        case 'logs': {
          const nowIso = new Date().toISOString();
          outputResult = (
            <div className="text-slate-400 space-y-0.5 text-[11px] tabular-nums">
              <div>[{nowIso}] [INFO] Auth & WAF log parser active (/var/log/nginx/access.log)</div>
              <div>[{nowIso}] [NOTICE] Direct-to-origin IP verification & Host-header check completed</div>
              <div>[{nowIso}] [SUCCESS] Sanitized e-commerce & API security write-ups indexed</div>
            </div>
          );
          break;
        }

        case 'clear':
          setHistory([]);
          setInputVal('');
          return;

        default:
          outputResult = `command not found: '${cmd}'. Type 'help' or run funny commands like 'coffee', 'hackerman', 'ece', 'employee', 'pizza'.`;
          break;
      }
    }

    hasInteractedRef.current = true;
    const nextId = `cmd-${cmdCounterRef.current++}`;
    setHistory(prev => [...prev, { id: nextId, command: raw, output: outputResult }]);
    setInputVal('');
  };

  return (
    <section id="linux" className="py-12 md:py-14 bg-[#050505]/30 border-t border-[#1f1f23] relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45 }}
          className="flex flex-col md:flex-row md:items-end justify-between mb-7 pb-5 border-b border-[#1f1f23] gap-4"
        >
          <div>
            <div className="font-mono text-xs text-emerald-400 mb-2 flex items-center gap-2">
              <Terminal className="w-4 h-4" />
              <span>Core Engineering Environment</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              Linux Is My Workspace
            </h2>
          </div>
          <p className="text-xs font-mono text-[#94a3b8] max-w-md">
            Primary workstation at Rednek (rednek.in) for Postman/Newman automation, origin IP tracing, 403 bypass scripts, and log triage.
          </p>
        </motion.div>

        {/* Linux Capabilities Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 mb-6">
          {[
            { title: 'CLI & Bash Recon', desc: 'Custom shell pipelines using curl, dig, jq, and ffuf for origin IP & 403 testing.' },
            { title: 'Permissions & ACLs', desc: 'Auditing file access control, privilege escalation vectors, and service permissions.' },
            { title: 'WAF & Access Logs', desc: 'Analyzing Nginx/Apache logs for 403 bypass headers and anomalous API bursts.' },
            { title: 'Networking & Sockets', desc: 'Using netcat, tcpdump, nmap, and curl --resolve for direct origin verification.' }
          ].map((item, idx) => (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              whileHover={{ y: -3 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.35, delay: idx * 0.06 }}
              className="p-4 rounded bg-[#0f0f12] border border-[#1f1f23] hover:border-emerald-500/40 transition-colors space-y-1.5 font-mono"
            >
              <div className="text-emerald-400 text-xs font-bold flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                <span>{item.title}</span>
              </div>
              <p className="text-[#94a3b8] text-xs font-sans">
                {item.desc}
              </p>
            </motion.div>
          ))}
        </div>

        {/* Interactive Terminal Window */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.45 }}
          className="bg-[#0f0f12] border border-[#1f1f23] rounded overflow-hidden font-mono text-xs"
        >
          {/* Header Bar */}
          <div className="bg-[#050505] border-b border-[#1f1f23] px-4 py-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <span className="w-3 h-3 rounded-full bg-rose-500/80 inline-block shrink-0" />
              <span className="w-3 h-3 rounded-full bg-amber-500/80 inline-block shrink-0" />
              <span className="w-3 h-3 rounded-full bg-emerald-500/80 inline-block shrink-0" />
              <span className="text-[#94a3b8] ml-2 font-semibold truncate">dinesh@rednek-ece:~</span>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <span className="px-2.5 py-1 rounded bg-[#0f0f12] border border-emerald-500/30 text-emerald-400 text-[11px] flex items-center gap-1.5 tabular-nums">
                <Award className="w-3.5 h-3.5" />
                <span>Quests: {unlockedQuests.length}/{FUNNY_QUESTS.length}</span>
              </span>

              <motion.button
                whileTap={{ scale: 0.94 }}
                onClick={() => handleCommandSubmit('clear')}
                className="px-2.5 py-1 rounded bg-[#0f0f12] border border-[#1f1f23] text-[#94a3b8] hover:text-white flex items-center gap-1 text-[11px] cursor-pointer"
              >
                <Trash2 className="w-3 h-3" />
                <span>Clear</span>
              </motion.button>
            </div>
          </div>

          {/* Terminal Console Output */}
          <div
            ref={terminalConsoleRef}
            className="p-5 space-y-4 max-h-[360px] overflow-y-auto bg-[#050505]"
          >
            <div className="text-[#94a3b8] text-[11px]">
              Linux Security Environment (B.Tech ECE · Rednek Employee) — Type <span className="text-emerald-400 font-bold">help</span> or run all 5 funny quest commands (<span className="text-cyan-300">coffee, hackerman, ece, employee, pizza</span>) for a reward!
            </div>

            <AnimatePresence initial={false}>
              {history.map(item => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-1"
                >
                  <div className="flex items-center gap-2 text-slate-300">
                    <span className="text-emerald-400">dinesh@rednek-ece:~$</span>
                    <span className="text-cyan-300 font-semibold">{item.command}</span>
                  </div>
                  <div className="pl-4 text-slate-300 font-mono text-xs">
                    {item.output}
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            {/* Input Line */}
            <form
              onSubmit={e => {
                e.preventDefault();
                handleCommandSubmit();
              }}
              className="flex items-center gap-2 pt-2"
            >
              <span className="text-emerald-400 font-bold">dinesh@rednek-ece:~$</span>
              <input
                id="linux-terminal-input"
                name="terminalCommand"
                type="text"
                value={inputVal}
                onChange={e => setInputVal(e.target.value)}
                placeholder="try 'coffee', 'hackerman', 'ece', 'employee', 'pizza', or 'help'..."
                aria-label="Linux terminal command input"
                spellCheck={false}
                autoComplete="off"
                className="bg-transparent border-none outline-none text-cyan-300 flex-1 font-mono text-xs focus:ring-0"
              />
              <motion.button
                whileTap={{ scale: 0.9 }}
                type="submit"
                className="text-emerald-400 text-xs hover:text-emerald-300 cursor-pointer"
                aria-label="Execute command"
              >
                <Play className="w-3.5 h-3.5" />
              </motion.button>
            </form>
          </div>

          {/* Quick Buttons Bar: Security & Funny Quest Commands */}
          <div className="bg-[#050505] border-t border-[#1f1f23] p-3 space-y-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] text-amber-300 font-bold mr-1 flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" />
                Funny Quests:
              </span>
              {FUNNY_QUESTS.map(q => {
                const done = unlockedQuests.includes(q.cmd);
                return (
                  <motion.button
                    key={q.cmd}
                    whileHover={{ y: -1 }}
                    whileTap={{ scale: 0.93 }}
                    onClick={() => handleCommandSubmit(q.cmd)}
                    className={`px-2.5 py-1 rounded border text-[11px] transition-colors cursor-pointer flex items-center gap-1 ${
                      done
                        ? 'bg-emerald-500/15 border-emerald-500/50 text-emerald-300'
                        : 'bg-[#0f0f12] hover:bg-[#141418] border-amber-500/35 hover:border-amber-400 text-amber-200'
                    }`}
                  >
                    <span>${q.cmd}</span>
                    {done && <CheckCircle2 className="w-3 h-3 text-emerald-400" />}
                  </motion.button>
                );
              })}
              {['bug', 'ping', 'rewards'].map(cmd => (
                <motion.button
                  key={cmd}
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.93 }}
                  onClick={() => handleCommandSubmit(cmd)}
                  className="px-2.5 py-1 rounded bg-[#0f0f12] hover:bg-[#141418] border border-[#1f1f23] hover:border-cyan-500/40 text-cyan-300 text-[11px] transition-colors cursor-pointer"
                >
                  ${cmd}
                </motion.button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#1f1f23]/60">
              <span className="text-[11px] text-[#94a3b8] font-bold mr-1">Core CLI:</span>
              {['whoami', 'rednek', 'training', 'reports', 'postman', 'bypass', 'experience', 'tools', 'logs', 'help'].map(cmd => (
                <motion.button
                  key={cmd}
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.93 }}
                  onClick={() => handleCommandSubmit(cmd)}
                  className="px-2.5 py-1 rounded bg-[#0f0f12] hover:bg-[#141418] border border-[#1f1f23] hover:border-emerald-500/40 text-slate-300 hover:text-emerald-400 text-[11px] transition-colors cursor-pointer"
                >
                  ${cmd}
                </motion.button>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Funny Cyber Quests & Completion Trophy Rewards Panel */}
        <div className="mt-8 rounded bg-[#0f0f12] border border-[#1f1f23] p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#1f1f23] pb-4">
            <div>
              <div className="font-mono text-xs text-amber-300 flex items-center gap-2 mb-1">
                <Trophy className="w-4 h-4 text-amber-400" />
                <span>CYBERSECURITY HUMOR QUESTS &amp; COMPLETION REWARDS</span>
              </div>
              <h3 className="text-lg font-bold text-white">
                Execute All 5 Funny Commands to Unlock Your Trophy ({unlockedQuests.length}/{FUNNY_QUESTS.length})
              </h3>
            </div>

            <div className="flex items-center gap-3 shrink-0 font-mono text-xs">
              <div className="w-36 h-2 rounded bg-[#050505] border border-[#1f1f23] overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-emerald-400 to-cyan-400 transition-all duration-300"
                  style={{ width: `${Math.round((unlockedQuests.length / FUNNY_QUESTS.length) * 100)}%` }}
                />
              </div>
              {unlockedQuests.length > 0 && onResetQuests && (
                <button
                  type="button"
                  onClick={onResetQuests}
                  className="px-2.5 py-1 rounded bg-[#050505] border border-[#1f1f23] hover:border-amber-500/40 text-[#94a3b8] hover:text-white text-[11px] cursor-pointer"
                >
                  Reset Quests
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {FUNNY_QUESTS.map(quest => {
              const unlocked = unlockedQuests.includes(quest.cmd);
              return (
                <button
                  key={quest.cmd}
                  type="button"
                  onClick={() => handleCommandSubmit(quest.cmd)}
                  className={`p-4 rounded border text-left transition-colors flex flex-col justify-between space-y-2.5 cursor-pointer ${
                    unlocked
                      ? 'bg-[#050505] border-emerald-500/50'
                      : 'bg-[#050505] border-[#1f1f23] hover:border-amber-400/50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 font-mono text-[11px]">
                    <span className={unlocked ? 'text-emerald-400 font-bold' : 'text-amber-300 font-bold'}>
                      $ {quest.cmd}
                    </span>
                    {unlocked ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    ) : (
                      <Lock className="w-3.5 h-3.5 text-[#94a3b8] shrink-0" />
                    )}
                  </div>

                  <div>
                    <div className="text-xs font-bold text-white flex items-center gap-1.5">
                      <Award className={`w-3.5 h-3.5 shrink-0 ${unlocked ? 'text-emerald-400' : 'text-[#94a3b8]'}`} />
                      <span>{quest.badgeTitle}</span>
                    </div>
                    <p className="text-[11px] text-[#94a3b8] mt-1 leading-snug">
                      {unlocked ? quest.rewardNote : quest.subtitle}
                    </p>
                  </div>

                  <div className="font-mono text-[10px] pt-2 border-t border-[#1f1f23] text-cyan-300">
                    {unlocked ? quest.badgeCode : 'Click or type in terminal'}
                  </div>
                </button>
              );
            })}
          </div>

          {unlockedQuests.length >= FUNNY_QUESTS.length && (
            <div className="p-5 rounded bg-[#050505] border border-emerald-500/60 flex flex-col md:flex-row md:items-center justify-between gap-5">
              <div className="space-y-2">
                <div className="font-mono text-xs text-emerald-400 font-bold flex items-center gap-2">
                  <Trophy className="w-4 h-4 text-amber-400" />
                  <span>5/5 QUESTS COMPLETE · UNLOCKED TROPHY</span>
                </div>
                <h4 className="text-xl font-extrabold text-white tracking-tight">
                  {GRAND_REWARD.title}
                </h4>
                <div className="space-y-1 text-xs text-slate-300">
                  {GRAND_REWARD.perks.map((perk, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span>{perk}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-4 rounded bg-[#0f0f12] border border-[#1f1f23] font-mono text-xs space-y-2 shrink-0">
                <div className="text-[#94a3b8] text-[11px]">Claimable Meme Voucher Code:</div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-base font-bold text-amber-300 tracking-wider">
                    {GRAND_REWARD.voucherCode}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(GRAND_REWARD.voucherCode).catch(() => undefined);
                      setCopiedVoucher(true);
                      window.setTimeout(() => setCopiedVoucher(false), 2000);
                    }}
                    className="px-2.5 py-1 rounded bg-emerald-500 hover:bg-emerald-400 text-[#050505] font-bold text-[11px] flex items-center gap-1 cursor-pointer"
                  >
                    {copiedVoucher ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedVoucher ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
