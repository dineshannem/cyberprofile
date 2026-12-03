import React, { useState, useEffect, useMemo } from 'react';
import { MotionConfig } from 'motion/react';
import { CyberBackground } from './components/CyberBackground';
import { EntryLabGate } from './components/EntryLabGate';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { ExperienceCounter } from './components/ExperienceCounter';
import { UserRecon } from './components/UserRecon';
import { About } from './components/About';
import { LabGallery } from './components/LabGallery';
import { SecuritySkills } from './components/SecuritySkills';
import { ToolsSection } from './components/ToolsSection';
import { AssessmentExperience } from './components/AssessmentExperience';
import { VulnerabilityShowcase } from './components/VulnerabilityShowcase';
import { MethodologyPipeline } from './components/MethodologyPipeline';
import { LinuxTerminal } from './components/LinuxTerminal';
import { CyberPlayground } from './components/CyberPlayground';
import { NetworkTopology } from './components/NetworkTopology';
import { Projects } from './components/Projects';
import { Certifications } from './components/Certifications';
import { Education } from './components/Education';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { ResumeModal } from './components/ResumeModal';
import {
  DEFAULT_ENVIRONMENT_CONFIG,
  EnvironmentConfig,
  pickRandomPlaygroundTheme
} from './data/playgroundThemes';
import {
  SECURITY_LABS,
  getSecurityLabById,
  pickRandomSecurityLab
} from './data/securityLabs';

const SECTION_IDS = [
  'hero',
  'experience',
  'user-recon',
  'about',
  'lab-gallery',
  'findings',
  'tools',
  'assessments',
  'expertise',
  'methodology',
  'linux',
  'playground',
  'topology',
  'projects',
  'certifications',
  'education',
  'contact'
] as const;

const SESSION_UNLOCKED_KEY = 'sec_portfolio_unlocked';
const SESSION_ASSIGNED_LAB_KEY = 'sec_portfolio_assigned_lab';
const SESSION_SOLVED_LABS_KEY = 'sec_portfolio_solved_labs';
const LAST_LAB_KEY = 'sec_portfolio_last_lab';

function safeReadSession(key: string): string | null {
  try {
    return window.sessionStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeWriteSession(key: string, value: string): void {
  try {
    window.sessionStorage.setItem(key, value);
  } catch {
    // Ignore storage errors inside restricted iframe contexts
  }
}

function safeRemoveSession(key: string): void {
  try {
    window.sessionStorage.removeItem(key);
  } catch {
    // Ignore storage errors
  }
}

function readLastAssignedLabId(): string | null {
  try {
    return window.localStorage.getItem(LAST_LAB_KEY) || safeReadSession(LAST_LAB_KEY);
  } catch {
    return safeReadSession(LAST_LAB_KEY);
  }
}

function writeLastAssignedLabId(labId: string): void {
  try {
    window.localStorage.setItem(LAST_LAB_KEY, labId);
  } catch {
    // Ignore localStorage restrictions
  }
  safeWriteSession(LAST_LAB_KEY, labId);
}

function readInitialAssignedLabId(): string {
  const existing = safeReadSession(SESSION_ASSIGNED_LAB_KEY);
  if (existing && getSecurityLabById(existing)) {
    return existing;
  }
  const picked = pickRandomSecurityLab(readLastAssignedLabId());
  safeWriteSession(SESSION_ASSIGNED_LAB_KEY, picked.id);
  writeLastAssignedLabId(picked.id);
  return picked.id;
}

function readInitialSolvedLabIds(isUnlocked: boolean, assignedId: string): string[] {
  let parsed: string[] = [];
  const raw = safeReadSession(SESSION_SOLVED_LABS_KEY);
  if (raw) {
    try {
      const candidate = JSON.parse(raw);
      if (Array.isArray(candidate)) {
        parsed = candidate.filter(
          (id): id is string => typeof id === 'string' && Boolean(getSecurityLabById(id))
        );
      }
    } catch {
      parsed = [];
    }
  }
  if (isUnlocked && !parsed.includes(assignedId)) {
    parsed = [...parsed, assignedId];
  }
  return parsed;
}

export default function App() {
  const [isUnlocked, setIsUnlocked] = useState<boolean>(
    () => safeReadSession(SESSION_UNLOCKED_KEY) === '1'
  );
  const [assignedLabId, setAssignedLabId] = useState<string>(() => readInitialAssignedLabId());
  const [solvedLabIds, setSolvedLabIds] = useState<string[]>(() =>
    readInitialSolvedLabIds(
      safeReadSession(SESSION_UNLOCKED_KEY) === '1',
      readInitialAssignedLabId()
    )
  );
  const [resumeModalOpen, setResumeModalOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('hero');
  const [envConfig, setEnvConfig] = useState<EnvironmentConfig>(DEFAULT_ENVIRONMENT_CONFIG);

  const assignedLab = useMemo(
    () => getSecurityLabById(assignedLabId) ?? SECURITY_LABS[0],
    [assignedLabId]
  );

  useEffect(() => {
    if (!isUnlocked) return;

    const visibleRatios = new Map<string, number>();

    const pickActiveSection = () => {
      let bestId = '';
      let bestRatio = 0;
      for (const id of SECTION_IDS) {
        const ratio = visibleRatios.get(id) ?? 0;
        if (ratio > bestRatio) {
          bestRatio = ratio;
          bestId = id;
        }
      }
      if (bestId) {
        setActiveSection(bestId);
        return;
      }

      const probeY = window.scrollY + window.innerHeight * 0.38;
      for (let i = SECTION_IDS.length - 1; i >= 0; i--) {
        const el = document.getElementById(SECTION_IDS[i]);
        if (el && el.offsetTop <= probeY) {
          setActiveSection(SECTION_IDS[i]);
          break;
        }
      }
    };

    const observer = new IntersectionObserver(
      entries => {
        for (const entry of entries) {
          visibleRatios.set(entry.target.id, entry.isIntersecting ? entry.intersectionRatio : 0);
        }
        pickActiveSection();
      },
      {
        rootMargin: '-25% 0px -35% 0px',
        threshold: [0, 0.15, 0.35, 0.6]
      }
    );

    for (const id of SECTION_IDS) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }

    const onScroll = () => {
      if (window.scrollY < 100) {
        setActiveSection('hero');
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', onScroll);
    };
  }, [isUnlocked]);

  // Automatic randomized background theme cycling after random intervals (20s–35s)
  useEffect(() => {
    if (!envConfig.autoRandomTheme || !envConfig.videoPlayback) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let timeoutId = 0;

    const scheduleNextRotation = () => {
      const randomDelayMs = 20000 + Math.floor(Math.random() * 15000);
      timeoutId = window.setTimeout(() => {
        if (!document.hidden) {
          setEnvConfig(prev => {
            if (!prev.autoRandomTheme || !prev.videoPlayback) return prev;
            return {
              ...prev,
              theme: pickRandomPlaygroundTheme(prev.theme)
            };
          });
        }
        scheduleNextRotation();
      }, randomDelayMs);
    };

    scheduleNextRotation();

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [envConfig.autoRandomTheme, envConfig.videoPlayback]);

  const markLabSolved = (labId: string) => {
    setSolvedLabIds(prev => {
      if (prev.includes(labId)) return prev;
      const next = [...prev, labId];
      safeWriteSession(SESSION_SOLVED_LABS_KEY, JSON.stringify(next));
      return next;
    });
  };

  const handleUnlockPortfolio = (solvedLabId: string) => {
    markLabSolved(solvedLabId);
    safeWriteSession(SESSION_UNLOCKED_KEY, '1');
    setActiveSection('hero');
    setIsUnlocked(true);
  };

  const handleRelockGate = () => {
    const nextLab = pickRandomSecurityLab(assignedLab.id);
    setAssignedLabId(nextLab.id);
    safeWriteSession(SESSION_ASSIGNED_LAB_KEY, nextLab.id);
    writeLastAssignedLabId(nextLab.id);
    safeRemoveSession(SESSION_UNLOCKED_KEY);
    setResumeModalOpen(false);
    setIsUnlocked(false);
    window.scrollTo({ top: 0 });
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen bg-[#050505] text-slate-100 overflow-x-hidden">
        {/* Interactive Section-Aware & Playground-Controlled Cybersecurity Background Canvas */}
        <CyberBackground
          activeSection={isUnlocked ? activeSection : 'lab-gallery'}
          envConfig={envConfig}
        />

        {!isUnlocked ? (
          <EntryLabGate
            assignedLab={assignedLab}
            onUnlock={handleUnlockPortfolio}
          />
        ) : (
          <>
            {/* Top Navigation Bar */}
            <Navbar onOpenResumeModal={() => setResumeModalOpen(true)} />

            {/* Main Content Sections */}
            <main className="relative z-10">
              <Hero onOpenResumeModal={() => setResumeModalOpen(true)} />
              <ExperienceCounter />
              <UserRecon />
              <About />
              <LabGallery
                solvedLabIds={solvedLabIds}
                entryLabId={assignedLab.id}
                onSolveLab={markLabSolved}
                onRelockGate={handleRelockGate}
              />
              <VulnerabilityShowcase />
              <ToolsSection />
              <AssessmentExperience />
              <SecuritySkills />
              <MethodologyPipeline />
              <LinuxTerminal />
              <CyberPlayground
                envConfig={envConfig}
                onChangeConfig={setEnvConfig}
                onResetConfig={() => setEnvConfig(DEFAULT_ENVIRONMENT_CONFIG)}
              />
              <NetworkTopology />
              <Projects />
              <Certifications />
              <Education />
              <ContactSection onOpenResumeModal={() => setResumeModalOpen(true)} />
            </main>

            {/* Footer */}
            <Footer onOpenResumeModal={() => setResumeModalOpen(true)} />

            {/* Resume Preview Modal */}
            <ResumeModal
              isOpen={resumeModalOpen}
              onClose={() => setResumeModalOpen(false)}
            />
          </>
        )}
      </div>
    </MotionConfig>
  );
}
