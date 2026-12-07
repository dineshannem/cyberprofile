import React, { useState, useEffect, useCallback } from 'react';
import { MotionConfig } from 'motion/react';
import { CyberBackground } from './components/CyberBackground';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { ExperienceCounter } from './components/ExperienceCounter';
import { UserRecon } from './components/UserRecon';
import { About } from './components/About';
import { LabGallery } from './components/LabGallery';
import { VulnerabilityShowcase } from './components/VulnerabilityShowcase';
import { ToolsSection } from './components/ToolsSection';
import { AssessmentExperience } from './components/AssessmentExperience';
import { SecuritySkills } from './components/SecuritySkills';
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

const SECTION_IDS = [
  'hero',
  'experience',
  'user-recon',
  'about',
  'gallery',
  'findings',
  'tools',
  'assessments',
  'skills',
  'methodology',
  'linux',
  'playground',
  'topology',
  'projects',
  'certifications',
  'education',
  'contact'
] as const;

export default function App() {
  const [resumeModalOpen, setResumeModalOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('hero');
  const [unlockedQuests, setUnlockedQuests] = useState<string[]>([]);
  const [envConfig, setEnvConfig] = useState<EnvironmentConfig>(() => {
    const initialTheme = pickRandomPlaygroundTheme();
    return {
      ...DEFAULT_ENVIRONMENT_CONFIG,
      theme: initialTheme
    };
  });

  const handleUnlockQuest = useCallback((cmd: string) => {
    setUnlockedQuests(prev => (prev.includes(cmd) ? prev : [...prev, cmd]));
  }, []);

  const handleResetQuests = useCallback(() => {
    setUnlockedQuests([]);
  }, []);

  const handleResetEnv = () => {
    setEnvConfig(DEFAULT_ENVIRONMENT_CONFIG);
  };

  useEffect(() => {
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

      const probeY = window.scrollY + window.innerHeight * 0.35;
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
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen bg-[#050505] text-slate-200 overflow-x-hidden">
        <CyberBackground activeSection={activeSection} envConfig={envConfig} />

        <Navbar onOpenResumeModal={() => setResumeModalOpen(true)} />

        <main className="relative z-10">
          <Hero
            onOpenResumeModal={() => setResumeModalOpen(true)}
            unlockedQuests={unlockedQuests}
            onUnlockQuest={handleUnlockQuest}
          />
          <ExperienceCounter />
          <UserRecon />
          <About />
          <LabGallery />
          <VulnerabilityShowcase />
          <ToolsSection />
          <AssessmentExperience />
          <SecuritySkills />
          <MethodologyPipeline />
          <LinuxTerminal
            unlockedQuests={unlockedQuests}
            onUnlockQuest={handleUnlockQuest}
          />
          <CyberPlayground
            envConfig={envConfig}
            onChangeConfig={setEnvConfig}
            onResetConfig={handleResetEnv}
            unlockedQuests={unlockedQuests}
            onUnlockQuest={handleUnlockQuest}
            onResetQuests={handleResetQuests}
          />
          <NetworkTopology />
          <Projects />
          <Certifications />
          <Education />
          <ContactSection onOpenResumeModal={() => setResumeModalOpen(true)} />
        </main>

        <Footer onOpenResumeModal={() => setResumeModalOpen(true)} />

        <ResumeModal
          isOpen={resumeModalOpen}
          onClose={() => setResumeModalOpen(false)}
        />
      </div>
    </MotionConfig>
  );
}
