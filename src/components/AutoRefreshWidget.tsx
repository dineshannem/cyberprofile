import React, { useEffect, useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { RefreshCw, Pause, Play } from 'lucide-react';

const REFRESH_INTERVAL_SECONDS = 300;
const COUNTDOWN_WARNING_SECONDS = 10;
const RESUME_STATE_KEY = 'dinesh_auto_refresh_resume_v1';

const FUNNY_REFRESH_NOTES = [
  'Synced quietly right where you left off.',
  'Checked under the bed for stray .env files.',
  'Blocked 0 hackers (they saw the code & respected it).',
  'Intern stopped before typing rm -rf /.',
  'Coffee levels re-verified. Production still upright.',
  'X-Original-URL stripped again just in case.',
  'Session refreshed — no Friday 5:59 PM deploys detected.'
];

interface AutoRefreshWidgetProps {
  isGameActive: boolean;
  isModalOpen: boolean;
  onRefresh: (cycle: number, note: string) => void;
}

export const AutoRefreshWidget: React.FC<AutoRefreshWidgetProps> = ({
  isGameActive,
  isModalOpen,
  onRefresh
}) => {
  const [secondsLeft, setSecondsLeft] = useState(REFRESH_INTERVAL_SECONDS);
  const [paused, setPaused] = useState(false);
  const [cycle, setCycle] = useState(1);
  const [isTyping, setIsTyping] = useState(false);
  const [spinning, setSpinning] = useState(false);
  const [toastNote, setToastNote] = useState<string | null>(null);
  const cycleRef = useRef(1);
  const toastTimerRef = useRef<number | null>(null);
  const spinTimerRef = useRef<number | null>(null);
  const resumeCleanupTimerRef = useRef<number | null>(null);
  const restartTimerRef = useRef<number | null>(null);

  const triggerRefresh = useCallback(() => {
    if (restartTimerRef.current !== null) {
      window.clearTimeout(restartTimerRef.current);
      restartTimerRef.current = null;
    }

    const next = cycleRef.current + 1;
    cycleRef.current = next;
    const note = FUNNY_REFRESH_NOTES[(next - 2) % FUNNY_REFRESH_NOTES.length];
    const savedScrollY = window.scrollY;

    // Tag snapshot as app-initiated so an immediate app reload resumes right where the user stopped
    try {
      window.sessionStorage.setItem(
        RESUME_STATE_KEY,
        JSON.stringify({
          source: 'app',
          scrollY: savedScrollY,
          path: `${window.location.pathname}${window.location.search}`,
          cycle: next,
          timestamp: Date.now()
        })
      );
    } catch {
      // Ignore storage quota errors
    }

    // Remove temporary marker shortly after quiet in-place sync so a later manual browser reload goes to '/'
    if (resumeCleanupTimerRef.current !== null) {
      window.clearTimeout(resumeCleanupTimerRef.current);
    }
    resumeCleanupTimerRef.current = window.setTimeout(() => {
      try {
        window.sessionStorage.removeItem(RESUME_STATE_KEY);
      } catch {
        // Ignore storage errors
      }
      resumeCleanupTimerRef.current = null;
    }, 1500);

    setCycle(next);
    setToastNote(note);
    onRefresh(next, note);

    // Keep viewport anchored exactly where the user stopped
    window.requestAnimationFrame(() => {
      if (Math.abs(window.scrollY - savedScrollY) > 2) {
        window.scrollTo({ top: savedScrollY, behavior: 'instant' });
      }
    });

    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastNote(null), 3200);
    setSecondsLeft(REFRESH_INTERVAL_SECONDS);
    setSpinning(true);
    if (spinTimerRef.current !== null) window.clearTimeout(spinTimerRef.current);
    spinTimerRef.current = window.setTimeout(() => setSpinning(false), 850);
  }, [onRefresh]);

  useEffect(() => {
    const onFocusIn = (e: FocusEvent) => {
      const el = e.target as HTMLElement | null;
      if (el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT')) {
        setIsTyping(true);
      }
    };
    const onFocusOut = () => {
      setIsTyping(false);
    };
    document.addEventListener('focusin', onFocusIn);
    document.addEventListener('focusout', onFocusOut);
    return () => {
      document.removeEventListener('focusin', onFocusIn);
      document.removeEventListener('focusout', onFocusOut);
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
      if (spinTimerRef.current !== null) window.clearTimeout(spinTimerRef.current);
      if (resumeCleanupTimerRef.current !== null) window.clearTimeout(resumeCleanupTimerRef.current);
      if (restartTimerRef.current !== null) window.clearTimeout(restartTimerRef.current);
    };
  }, []);

  const deferred = isGameActive || isModalOpen || isTyping;

  useEffect(() => {
    if (paused || deferred) {
      if (restartTimerRef.current !== null) {
        window.clearTimeout(restartTimerRef.current);
        restartTimerRef.current = null;
      }
      return;
    }
    const interval = window.setInterval(() => {
      setSecondsLeft(prev => {
        if (prev <= 0) return 0;
        if (prev === 1) {
          if (restartTimerRef.current !== null) window.clearTimeout(restartTimerRef.current);
          restartTimerRef.current = window.setTimeout(() => {
            restartTimerRef.current = null;
            triggerRefresh();
          }, 350);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => {
      window.clearInterval(interval);
    };
  }, [paused, deferred, triggerRefresh]);

  const showRestartCountdown =
    !paused && !deferred && secondsLeft <= COUNTDOWN_WARNING_SECONDS && secondsLeft >= 0;
  const countdownRatio = Math.max(0, Math.min(1, secondsLeft / COUNTDOWN_WARNING_SECONDS));

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');
  const progress = (REFRESH_INTERVAL_SECONDS - secondsLeft) / REFRESH_INTERVAL_SECONDS;
  const radius = 9;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - progress);

  return (
    <>
      {/* Centered 10-second restart notice with background blur (non-intercepting) */}
      <AnimatePresence>
        {showRestartCountdown && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            aria-live="polite"
            className="fixed inset-0 z-[70] flex items-center justify-center px-4 bg-black/45 backdrop-blur-md pointer-events-none"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: -8 }}
              transition={{ type: 'spring', stiffness: 320, damping: 26 }}
              className="w-full max-w-sm rounded-xl bg-[#0f0f12]/95 border border-emerald-500/45 shadow-2xl px-7 py-6 text-center space-y-4 font-mono"
            >
              <div className="mx-auto w-11 h-11 rounded-full bg-[#050505] border border-cyan-400/45 flex items-center justify-center">
                <RefreshCw className="w-5 h-5 text-emerald-400 animate-spin" />
              </div>

              <div className="space-y-1">
                <div className="text-[11px] font-bold tracking-[0.16em] uppercase text-cyan-300">
                  Domain Restarting
                </div>
                <p className="text-sm text-slate-200 leading-snug">
                  This web application will restart in
                </p>
              </div>

              <motion.div
                key={secondsLeft}
                initial={{ scale: 1.18, opacity: 0.65 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.2 }}
                className="text-5xl font-extrabold text-emerald-400 tabular-nums leading-none"
              >
                {secondsLeft}s
              </motion.div>

              <div className="h-1.5 w-full rounded-full bg-[#1f1f23] overflow-hidden">
                <div
                  className="h-full w-full origin-left bg-gradient-to-r from-emerald-400 to-cyan-400 transition-transform duration-500 ease-linear"
                  style={{ transform: `scaleX(${countdownRatio})` }}
                />
              </div>

              <div className="text-[11px] text-[#94a3b8]">
                Refreshing automatically right where you stopped.
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="fixed bottom-3 right-3 sm:bottom-4 sm:right-4 z-40 flex flex-col items-end gap-2 font-mono text-[11px]">
        <AnimatePresence>
          {toastNote && (
            <motion.div
              initial={{ opacity: 0, y: 8, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 6, scale: 0.97 }}
              transition={{ duration: 0.2 }}
              className="max-w-[248px] px-3 py-2 rounded bg-[#0f0f12]/95 border border-emerald-500/45 text-emerald-300 shadow-lg"
            >
              <div className="text-[10px] text-cyan-300 font-bold mb-0.5">
                5-MIN SYNC #{cycle}
              </div>
              <div className="text-slate-200 leading-snug">{toastNote}</div>
            </motion.div>
          )}
        </AnimatePresence>

      <div className="flex items-center gap-2 px-2.5 py-1.5 rounded bg-[#0f0f12]/95 border border-[#1f1f23] hover:border-emerald-500/40 shadow-lg transition-colors">
        <svg className="w-4 h-4 -rotate-90 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
          <circle
            cx="12"
            cy="12"
            r={radius}
            fill="none"
            stroke="#1f1f23"
            strokeWidth="2.4"
          />
          <circle
            cx="12"
            cy="12"
            r={radius}
            fill="none"
            stroke={paused || deferred ? '#f59e0b' : '#10b981'}
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
          />
        </svg>

        <span
          className={`tabular-nums whitespace-nowrap ${
            paused || deferred ? 'text-amber-300' : 'text-slate-200'
          }`}
          title={
            deferred
              ? '5-min refresh held while you are typing, playing, or viewing a modal'
              : `Auto-refreshes seamlessly every 5 minutes without interrupting you (Cycle #${cycle})`
          }
        >
          <span className="text-[#94a3b8] mr-1.5">5m refresh</span>
          {paused ? 'Paused' : deferred ? 'Held' : `${mins}:${secs}`}
        </span>

        <button
          type="button"
          onClick={() => setPaused(p => !p)}
          aria-label={paused ? 'Resume 5-minute auto-refresh' : 'Pause 5-minute auto-refresh'}
          className="p-1 rounded bg-[#050505] border border-[#1f1f23] text-[#94a3b8] hover:text-emerald-400 hover:border-emerald-500/40 transition-colors cursor-pointer"
        >
          {paused ? <Play className="w-3 h-3" /> : <Pause className="w-3 h-3" />}
        </button>

        <button
          type="button"
          onClick={triggerRefresh}
          aria-label="Refresh view quietly now"
          title="Refresh quietly now"
          className="p-1 rounded bg-[#050505] border border-[#1f1f23] text-[#94a3b8] hover:text-cyan-300 hover:border-cyan-500/40 transition-colors cursor-pointer"
        >
          <RefreshCw className={`w-3 h-3 ${spinning ? 'animate-spin text-emerald-400' : ''}`} />
        </button>
      </div>
      </div>
    </>
  );
};
