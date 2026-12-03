import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Terminal, Play, Trash2, CheckCircle2 } from 'lucide-react';
import { PROFILE_DATA } from '../data/profile';
import { calculateCybersecurityExperience } from '../utils/experience';

interface TerminalHistoryItem {
  id: string;
  command: string;
  output: string | React.ReactNode;
}

export const LinuxTerminal: React.FC = () => {
  const [inputVal, setInputVal] = useState('');
  const [history, setHistory] = useState<TerminalHistoryItem[]>([
    {
      id: 'init-1',
      command: 'whoami',
      output: `${PROFILE_DATA.personal.fullName} — ${PROFILE_DATA.personal.primaryTitle}`
    },
    {
      id: 'init-2',
      command: 'reports',
      output: '168 Real Reports Across 34 Scopes (github.com/dineshannem/cybersecurity) — WAF Bypass, SQLi, BOLA, SSRF, Integer Overflow & Secret Exposure'
    }
  ]);

  const terminalEndRef = useRef<HTMLDivElement | null>(null);
  const cmdCounterRef = useRef<number>(3);
  const exp = calculateCybersecurityExperience(PROFILE_DATA.personal.careerStartDate);

  useEffect(() => {
    terminalEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [history]);

  const handleCommandSubmit = (cmdToRun?: string) => {
    const cmd = (cmdToRun || inputVal).trim().toLowerCase();
    if (!cmd) return;

    let outputResult: string | React.ReactNode = '';

    switch (cmd) {
      case 'help':
        outputResult = (
          <div className="space-y-1 text-slate-300">
            <div>Available Commands:</div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1 text-emerald-400 pl-2">
              <span>whoami</span>
              <span>reports</span>
              <span>postman</span>
              <span>bypass</span>
              <span>recon</span>
              <span>experience</span>
              <span>tools</span>
              <span>contact</span>
              <span>logs</span>
              <span>clear</span>
              <span>help</span>
            </div>
          </div>
        );
        break;

      case 'whoami':
        outputResult = `${PROFILE_DATA.personal.fullName} — ${PROFILE_DATA.personal.primaryTitle}`;
        break;

      case 'reports':
        outputResult = '168 Real Reports in github.com/dineshannem/cybersecurity | Top Findings: 000→200 WAF Bypass, 298+ API Keys, SQLi (Time/Union), Checkout BOLA, UCP/MCP SSRF, Cart Integer Overflow & Subdomain Takeover.';
        break;

      case 'postman':
        outputResult = 'Postman API Pentesting: Collection fuzzing, dual-token BOLA/IDOR validation, mass assignment testing, checkout tampering & rate-limit auditing.';
        break;

      case 'bypass':
        outputResult = '403 & WAF Bypass Techniques: X-Original-URL / X-Rewrite-URL / X-Forwarded-For spoofing, path normalization (..;/, %2e), HTTP verb tampering & Cloudflare Origin IP discovery.';
        break;

      case 'recon':
        outputResult = 'Scroll to #user-recon or inspect /api/recon for live IP validation, Cloudflare/proxy trace, PTR reverse DNS, and visitor telemetry.';
        break;

      case 'experience':
        outputResult = `Active Duration: ${exp.formatted} (${exp.sinceText}) — ${exp.totalDays} Total Days`;
        break;

      case 'skills':
        outputResult = 'E-Commerce VAPT · Postman API Pentesting · Cloudflare Origin IP Recon · 403 Bypass · OWASP Top 10 · SOC Log Analysis · Linux Bash';
        break;

      case 'tools':
        outputResult = 'Postman · Burp Suite · Cloudflare Origin Finder · 403 Bypass Tools · Nmap · Nuclei · Wireshark · Kali Linux';
        break;

      case 'contact':
        outputResult = `Email: ${PROFILE_DATA.personal.email}`;
        break;

      case 'logs': {
        const nowIso = new Date().toISOString();
        outputResult = (
          <div className="text-slate-400 space-y-0.5 text-[11px] tabular-nums">
            <div>[{nowIso}] [INFO] Auth & WAF log parser active (/var/log/nginx/access.log)</div>
            <div>[{nowIso}] [NOTICE] Direct-to-origin IP verification & Host-header check completed</div>
            <div>[{nowIso}] [SUCCESS] 150+ sanitized e-commerce security findings indexed</div>
          </div>
        );
        break;
      }

      case 'clear':
        setHistory([]);
        setInputVal('');
        return;

      default:
        outputResult = `command not found: '${cmd}'. Type 'help' for available security commands.`;
        break;
    }

    const nextId = `cmd-${cmdCounterRef.current++}`;
    setHistory(prev => [...prev, { id: nextId, command: cmd, output: outputResult }]);
    setInputVal('');
  };

  return (
    <section id="linux" className="py-20 bg-[#050505]/30 border-t border-[#1f1f23] relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45 }}
          className="flex flex-col md:flex-row md:items-end justify-between mb-12 pb-6 border-b border-[#1f1f23] gap-4"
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
            Primary workstation for Postman/Newman automation, Cloudflare origin IP tracing, 403 bypass scripts, and log triage.
          </p>
        </motion.div>

        {/* Linux Capabilities Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-10">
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
          <div className="bg-[#050505] border-b border-[#1f1f23] px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-rose-500/80 inline-block" />
              <span className="w-3 h-3 rounded-full bg-amber-500/80 inline-block" />
              <span className="w-3 h-3 rounded-full bg-emerald-500/80 inline-block" />
              <span className="text-[#94a3b8] ml-2 font-semibold">dinesh@recon-lab:~</span>
            </div>

            <motion.button
              whileTap={{ scale: 0.94 }}
              onClick={() => handleCommandSubmit('clear')}
              className="px-2.5 py-1 rounded bg-[#0f0f12] border border-[#1f1f23] text-[#94a3b8] hover:text-white flex items-center gap-1 text-[11px] cursor-pointer"
            >
              <Trash2 className="w-3 h-3" />
              <span>Clear</span>
            </motion.button>
          </div>

          {/* Terminal Console Output */}
          <div className="p-5 space-y-4 max-h-[360px] overflow-y-auto bg-[#050505]">
            <div className="text-[#94a3b8] text-[11px]">
              Linux Security Environment (GNU/Linux x86_64) — Type <span className="text-emerald-400 font-bold">help</span> for commands.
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
                    <span className="text-emerald-400">dinesh@recon-lab:~$</span>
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
              <span className="text-emerald-400 font-bold">dinesh@recon-lab:~$</span>
              <input
                type="text"
                value={inputVal}
                onChange={e => setInputVal(e.target.value)}
                placeholder="type 'reports', 'postman', 'bypass', 'recon', 'help'..."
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

            <div ref={terminalEndRef} />
          </div>

          {/* Quick Buttons Bar with Tactile Keycap Feedback */}
          <div className="bg-[#050505] border-t border-[#1f1f23] p-3 flex flex-wrap items-center gap-2">
            <span className="text-[11px] text-[#94a3b8] font-bold mr-1">Quick Run:</span>
            {['whoami', 'reports', 'postman', 'bypass', 'recon', 'experience', 'tools', 'logs', 'contact', 'help'].map(cmd => (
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
        </motion.div>
      </div>
    </section>
  );
};
