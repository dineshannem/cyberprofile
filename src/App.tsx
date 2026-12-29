import React, { useState, useEffect, useCallback, useRef } from 'react';
import { MotionConfig } from 'motion/react';
import { CyberBackground } from './components/CyberBackground';
import { CustomCursor } from './components/CustomCursor';
import { ScrollProgressBar } from './components/ScrollProgressBar';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { ExperienceCounter } from './components/ExperienceCounter';
import { About } from './components/About';
import { LabGallery } from './components/LabGallery';
import { VulnerabilityShowcase } from './components/VulnerabilityShowcase';
import { ToolsSection } from './components/ToolsSection';
import { AssessmentExperience } from './components/AssessmentExperience';
import { SecuritySkills } from './components/SecuritySkills';
import { MethodologyPipeline } from './components/MethodologyPipeline';
import { LinuxTerminal } from './components/LinuxTerminal';
import { PatchOrPanicGame } from './components/PatchOrPanicGame';
import { NetworkTopology } from './components/NetworkTopology';
import { Projects } from './components/Projects';
import { Certifications } from './components/Certifications';
import { Education } from './components/Education';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { ResumeModal } from './components/ResumeModal';
import { AutoRefreshWidget } from './components/AutoRefreshWidget';
import {
  SECTION_IDS,
  SectionId,
  getSectionPath,
  resolveSectionFromLocation
} from './utils/routes';

const CONSTANT_TAB_TITLE =
  'Annem Dinesh Kumar Reddy | Cybersecurity Engineer @ Rednek — VAPT & API Pentesting';

export default function App() {
  const [resumeModalOpen, setResumeModalOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<SectionId>(() => {
    if (typeof window === 'undefined') return 'hero';
    return resolveSectionFromLocation(window.location.pathname, window.location.hash).sectionId;
  });
  const [unlockedQuests, setUnlockedQuests] = useState<string[]>([]);
  const [isGameActive, setIsGameActive] = useState(false);
  const [refreshCycle, setRefreshCycle] = useState(0);
  const isProgrammaticScrollRef = useRef(false);
  const scrollLockTimerRef = useRef<number | null>(null);
  const hasHandledInitialResumeRef = useRef(false);
  const resumeTargetScrollYRef = useRef<number | null>(null);
  const resolvedInitialSectionRef = useRef<SectionId | null>(null);

  const handleAutoRefresh = useCallback((cycle: number) => {
    setRefreshCycle(cycle);
  }, []);

  const handleUnlockQuest = useCallback((cmd: string) => {
    setUnlockedQuests(prev => (prev.includes(cmd) ? prev : [...prev, cmd]));
  }, []);

  const handleResetQuests = useCallback(() => {
    setUnlockedQuests([]);
  }, []);

  const updateBrowserUrl = useCallback((sectionId: SectionId, mode: 'push' | 'replace') => {
    const targetPath = getSectionPath(sectionId);
    const nextUrl = `${targetPath}${window.location.search}`;
    const currentUrl = `${window.location.pathname}${window.location.search}`;
    if (currentUrl !== nextUrl || window.location.hash) {
      try {
        if (mode === 'push') {
          window.history.pushState({ sectionId }, '', nextUrl);
        } else {
          window.history.replaceState({ sectionId }, '', nextUrl);
        }
      } catch {
        // Ignore History API restrictions in sandboxed environments
      }
    }
    if (document.title !== CONSTANT_TAB_TITLE) {
      document.title = CONSTANT_TAB_TITLE;
    }
  }, []);

  const scrollEndCleanupRef = useRef<(() => void) | null>(null);

  const scrollToSection = useCallback((sectionId: SectionId, behavior: ScrollBehavior = 'smooth') => {
    isProgrammaticScrollRef.current = true;
    if (scrollLockTimerRef.current !== null) {
      window.clearTimeout(scrollLockTimerRef.current);
      scrollLockTimerRef.current = null;
    }
    if (scrollEndCleanupRef.current) {
      scrollEndCleanupRef.current();
      scrollEndCleanupRef.current = null;
    }

    const releaseLock = () => {
      if (scrollLockTimerRef.current !== null) {
        window.clearTimeout(scrollLockTimerRef.current);
        scrollLockTimerRef.current = null;
      }
      if (scrollEndCleanupRef.current) {
        scrollEndCleanupRef.current();
        scrollEndCleanupRef.current = null;
      }
      isProgrammaticScrollRef.current = false;
    };

    if (behavior === 'smooth') {
      const onScrollEnd = () => releaseLock();
      window.addEventListener('scrollend', onScrollEnd, { once: true });
      scrollEndCleanupRef.current = () => {
        window.removeEventListener('scrollend', onScrollEnd);
      };
    }

    if (sectionId === 'hero') {
      window.scrollTo({ top: 0, left: 0, behavior });
      if (behavior !== 'smooth') {
        document.documentElement.scrollTop = 0;
      }
    } else {
      const targetEl = document.getElementById(sectionId);
      if (targetEl) {
        targetEl.scrollIntoView({ behavior, block: 'start' });
      }
    }

    scrollLockTimerRef.current = window.setTimeout(
      releaseLock,
      behavior === 'smooth' ? 1400 : 120
    );
  }, []);

  const handleNavigate = useCallback(
    (sectionId: SectionId) => {
      setActiveSection(sectionId);
      updateBrowserUrl(sectionId, 'push');
      scrollToSection(sectionId, 'smooth');
    },
    [scrollToSection, updateBrowserUrl]
  );

  // Sync initial route & scroll position (root '/' always opens cleanly at the top)
  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }

    const initial = resolveSectionFromLocation(window.location.pathname, window.location.hash);

    // Distinguish app-triggered auto-refresh from manual browser reload (F5 / Ctrl+R / Reload)
    if (!hasHandledInitialResumeRef.current) {
      hasHandledInitialResumeRef.current = true;

      let resumedSection: SectionId | null = null;
      try {
        const rawResume = window.sessionStorage.getItem('dinesh_auto_refresh_resume_v1');
        if (rawResume) {
          const parsed = JSON.parse(rawResume) as {
            source?: string;
            scrollY?: number;
            path?: string;
            timestamp?: number;
          };
          const ageMs = typeof parsed.timestamp === 'number' ? Date.now() - parsed.timestamp : Infinity;
          const isAppSource = parsed.source === 'app' || parsed.source === undefined;
          if (
            isAppSource &&
            typeof parsed.scrollY === 'number' &&
            parsed.scrollY >= 0 &&
            ageMs < 15000
          ) {
            resumeTargetScrollYRef.current = parsed.scrollY;
            if (typeof parsed.path === 'string' && parsed.path.trim()) {
              const pathOnly = parsed.path.split('?')[0].split('#')[0];
              resumedSection = resolveSectionFromLocation(pathOnly, '').sectionId;
            }
          }
          window.sessionStorage.removeItem('dinesh_auto_refresh_resume_v1');
        }
      } catch {
        // Ignore storage errors
      }

      const navEntries =
        typeof performance !== 'undefined' && typeof performance.getEntriesByType === 'function'
          ? (performance.getEntriesByType('navigation') as PerformanceNavigationTiming[])
          : [];
      const navType = navEntries[0]?.type;
      const legacyReload =
        typeof performance !== 'undefined' &&
        'navigation' in performance &&
        (performance as unknown as { navigation?: { type?: number } }).navigation?.type === 1;
      const isManualBrowserReload =
        resumeTargetScrollYRef.current === null && (navType === 'reload' || legacyReload);

      if (resumeTargetScrollYRef.current !== null && resumedSection) {
        resolvedInitialSectionRef.current = resumedSection;
      } else if (isManualBrowserReload) {
        resolvedInitialSectionRef.current = 'hero';
      } else {
        resolvedInitialSectionRef.current = initial.sectionId;
      }
    }

    const targetSection = resolvedInitialSectionRef.current ?? initial.sectionId;
    const resumedScrollY = resumeTargetScrollYRef.current;

    setActiveSection(targetSection);
    updateBrowserUrl(targetSection, 'replace');

    const applyInitialScroll = () => {
      if (resumedScrollY !== null) {
        window.scrollTo({ top: resumedScrollY, left: 0, behavior: 'instant' });
      } else {
        scrollToSection(targetSection, 'instant');
      }
    };

    applyInitialScroll();
    const rafId = window.requestAnimationFrame(applyInitialScroll);

    const onPopState = () => {
      const next = resolveSectionFromLocation(window.location.pathname, window.location.hash);
      setActiveSection(next.sectionId);
      if (document.title !== CONSTANT_TAB_TITLE) {
        document.title = CONSTANT_TAB_TITLE;
      }
      scrollToSection(next.sectionId, 'smooth');
    };

    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) {
        const current = resolveSectionFromLocation(window.location.pathname, window.location.hash);
        setActiveSection(current.sectionId);
        scrollToSection(current.sectionId, 'instant');
      }
    };

    window.addEventListener('popstate', onPopState);
    window.addEventListener('pageshow', onPageShow);
    return () => {
      window.cancelAnimationFrame(rafId);
      if (scrollLockTimerRef.current !== null) {
        window.clearTimeout(scrollLockTimerRef.current);
      }
      if (scrollEndCleanupRef.current) {
        scrollEndCleanupRef.current();
      }
      window.removeEventListener('popstate', onPopState);
      window.removeEventListener('pageshow', onPageShow);
    };
  }, [scrollToSection, updateBrowserUrl]);

  // Keep activeSection and URL path extension synced as the user scrolls
  useEffect(() => {
    const visibleRatios = new Map<string, number>();

    let scrollRafId = 0;

    const pickActiveSection = (allowLayoutFallback: boolean) => {
      if (isProgrammaticScrollRef.current) return;

      if (window.scrollY < 100) {
        setActiveSection(prev => (prev === 'hero' ? prev : 'hero'));
        return;
      }

      let bestId: SectionId | '' = '';
      let bestRatio = 0;
      for (const id of SECTION_IDS) {
        const ratio = visibleRatios.get(id) ?? 0;
        if (ratio > bestRatio) {
          bestRatio = ratio;
          bestId = id;
        }
      }
      if (bestId) {
        setActiveSection(prev => (prev === bestId ? prev : bestId));
        return;
      }

      if (!allowLayoutFallback) return;

      const probeY = window.scrollY + window.innerHeight * 0.35;
      for (let i = SECTION_IDS.length - 1; i >= 0; i--) {
        const el = document.getElementById(SECTION_IDS[i]);
        if (el && el.offsetTop <= probeY) {
          const matchedId = SECTION_IDS[i];
          setActiveSection(prev => (prev === matchedId ? prev : matchedId));
          break;
        }
      }
    };

    const observer = new IntersectionObserver(
      entries => {
        for (const entry of entries) {
          visibleRatios.set(entry.target.id, entry.isIntersecting ? entry.intersectionRatio : 0);
        }
        pickActiveSection(false);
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
      if (isProgrammaticScrollRef.current || scrollRafId) return;
      scrollRafId = window.requestAnimationFrame(() => {
        scrollRafId = 0;
        if (window.scrollY < 100) {
          setActiveSection(prev => (prev === 'hero' ? prev : 'hero'));
        } else {
          pickActiveSection(true);
        }
      });
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      if (scrollRafId) window.cancelAnimationFrame(scrollRafId);
      observer.disconnect();
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  // Update the URL pathname with replaceState whenever activeSection changes during natural scrolling
  useEffect(() => {
    if (isProgrammaticScrollRef.current) return;
    updateBrowserUrl(activeSection, 'replace');
  }, [activeSection, updateBrowserUrl]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen bg-[#050505] text-slate-200 overflow-x-hidden">
        <CyberBackground activeSection={activeSection} />
        <CustomCursor />
        <ScrollProgressBar />

        {/* Non-intrusive top hairline pulse during 5-minute sync */}
        {refreshCycle > 0 && (
          <div
            key={refreshCycle}
            aria-hidden="true"
            className="fixed inset-x-0 top-0 h-[2px] z-[58] pointer-events-none bg-gradient-to-r from-emerald-400/0 via-cyan-300/75 to-emerald-400/0 opacity-0 transition-opacity duration-500"
          />
        )}

        <Navbar
          activeSection={activeSection}
          onNavigate={handleNavigate}
          onOpenResumeModal={() => setResumeModalOpen(true)}
        />

        <main className="relative z-10">
          <Hero
            onOpenResumeModal={() => setResumeModalOpen(true)}
            onNavigate={handleNavigate}
            unlockedQuests={unlockedQuests}
            onUnlockQuest={handleUnlockQuest}
          />
          <ExperienceCounter />
          <About isHighlighted={activeSection === 'about'} />
          <LabGallery />
          <VulnerabilityShowcase isHighlighted={activeSection === 'findings'} />
          <ToolsSection isHighlighted={activeSection === 'tools'} />
          <AssessmentExperience />
          <SecuritySkills />
          <MethodologyPipeline />
          <LinuxTerminal
            unlockedQuests={unlockedQuests}
            onUnlockQuest={handleUnlockQuest}
            onResetQuests={handleResetQuests}
          />
          <PatchOrPanicGame onActiveChange={setIsGameActive} />
          <NetworkTopology />
          <Projects />
          <Certifications />
          <Education />
          <ContactSection onOpenResumeModal={() => setResumeModalOpen(true)} />
        </main>

        <Footer
          onOpenResumeModal={() => setResumeModalOpen(true)}
          onNavigate={handleNavigate}
        />

        <AutoRefreshWidget
          isGameActive={isGameActive}
          isModalOpen={resumeModalOpen}
          onRefresh={handleAutoRefresh}
        />

        <ResumeModal
          isOpen={resumeModalOpen}
          onClose={() => setResumeModalOpen(false)}
        />
      </div>
    </MotionConfig>
  );
}
