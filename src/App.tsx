import { useCallback, useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import { ResearchLog, ShippedSystem, StackTag } from './lib/portfolioData';
import {
  InquiryScope,
  ThemeMode,
  resolveStoredTheme,
  toggleStackTag,
} from './lib/portfolioLogic';
import TopNav, { SectionId } from './components/TopNav';
import HeroSection from './components/HeroSection';
import PixelKineticTicker from './components/PixelKineticTicker';
import AboutSection from './components/AboutSection';
import WorkSection from './components/WorkSection';
import ServicesAndNotesSection from './components/ServicesAndNotesSection';
import ContactSection from './components/ContactSection';
import ProjectDossierModal from './components/ProjectDossierModal';
import ResearchModal from './components/ResearchModal';
import CvModal from './components/CvModal';
import CommandPaletteModal from './components/CommandPaletteModal';

const SECTION_IDS: SectionId[] = ['home', 'about', 'work', 'services', 'contact'];

export default function App() {
  const lenisRef = useRef<Lenis | null>(null);
  const [theme, setTheme] = useState<ThemeMode>(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('portfolio-theme');
      return resolveStoredTheme(stored);
    }
    return 'dark';
  });

  const [activeSection, setActiveSection] = useState<SectionId>('home');
  const [scrolled, setScrolled] = useState(false);
  const [activeTags, setActiveTags] = useState<StackTag[]>([]);
  const [selectedProject, setSelectedProject] = useState<ShippedSystem | null>(
    null
  );
  const [selectedLog, setSelectedLog] = useState<ResearchLog | null>(null);
  const [cvOpen, setCvOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [preferredScope, setPreferredScope] =
    useState<InquiryScope>('AI / RAG Systems');

  // Sync theme with document.documentElement
  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('portfolio-theme', theme);
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  // Keyboard shortcut listener (/ or ⌘K / Ctrl+K)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isInput =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable);

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      } else if (e.key === '/' && !isInput && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        setPaletteOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const updateActiveSection = useCallback((scrollY: number) => {
    setScrolled(scrollY > 48);
    const probeY = scrollY + window.innerHeight * 0.36;
    let current: SectionId = 'home';

    for (const id of SECTION_IDS) {
      const el = document.getElementById(id);
      if (el && el.offsetTop <= probeY) {
        current = id;
      }
    }
    setActiveSection((prev) => (prev !== current ? current : prev));
  }, []);

  // Smooth scroll via Lenis
  useEffect(() => {
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    if (prefersReduced) {
      const onScroll = () => updateActiveSection(window.scrollY);
      window.addEventListener('scroll', onScroll, { passive: true });
      return () => window.removeEventListener('scroll', onScroll);
    }

    const lenis = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    lenis.on('scroll', (e: { scroll: number }) => {
      updateActiveSection(e.scroll);
    });

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [updateActiveSection]);

  const handleNavigate = useCallback((id: SectionId) => {
    setActiveSection(id);
    if (id === 'home') {
      if (lenisRef.current) {
        lenisRef.current.scrollTo(0);
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      return;
    }

    const target = document.getElementById(id);
    if (!target) return;

    if (lenisRef.current) {
      lenisRef.current.scrollTo(target, { offset: -64 });
    } else {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);

  const handleToggleTag = useCallback((tag: StackTag) => {
    setActiveTags((prev) => toggleStackTag(prev, tag));
  }, []);

  const handleClearTags = useCallback(() => {
    setActiveTags([]);
  }, []);

  const handleSelectScopeAndContact = useCallback(
    (scope: InquiryScope) => {
      setPreferredScope(scope);
      handleNavigate('contact');
    },
    [handleNavigate]
  );

  return (
    <div className="min-h-screen overflow-x-clip bg-[#F5F4F0] dark:bg-[#0D0D0D] text-[#0D0D0D] dark:text-[#F5F4F0] transition-colors duration-200">
      <TopNav
        activeSection={activeSection}
        scrolled={scrolled}
        theme={theme}
        onToggleTheme={toggleTheme}
        onNavigate={handleNavigate}
        onOpenCv={() => setCvOpen(true)}
        onOpenPalette={() => setPaletteOpen(true)}
      />

      <main>
        <HeroSection
          onNavigate={handleNavigate}
          onInspectProject={(proj) => setSelectedProject(proj)}
        />

        <PixelKineticTicker
          onSelectStack={(tag) => {
            setActiveTags([tag]);
            handleNavigate('work');
          }}
        />

        <AboutSection
          onNavigate={handleNavigate}
          onOpenCv={() => setCvOpen(true)}
          onInspectProject={(proj) => setSelectedProject(proj)}
        />

        <WorkSection
          activeTags={activeTags}
          onClearTags={handleClearTags}
          onInspectProject={(proj) => setSelectedProject(proj)}
        />

        <ServicesAndNotesSection
          activeTags={activeTags}
          onToggleTag={handleToggleTag}
          onClearTags={handleClearTags}
          onOpenReader={(log) => setSelectedLog(log)}
          onSelectScopeAndContact={handleSelectScopeAndContact}
        />
      </main>

      <ContactSection
        preferredScope={preferredScope}
        onNavigate={handleNavigate}
        onOpenCv={() => setCvOpen(true)}
        onOpenPalette={() => setPaletteOpen(true)}
      />

      <ProjectDossierModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
        onRequestScope={() => handleSelectScopeAndContact('Full-Stack SaaS')}
      />

      <ResearchModal log={selectedLog} onClose={() => setSelectedLog(null)} />
      <CvModal open={cvOpen} onClose={() => setCvOpen(false)} />
      <CommandPaletteModal
        open={paletteOpen}
        theme={theme}
        onToggleTheme={toggleTheme}
        onClose={() => setPaletteOpen(false)}
        onNavigate={handleNavigate}
        onInspectProject={(proj) => setSelectedProject(proj)}
        onOpenReader={(log) => setSelectedLog(log)}
        onOpenCv={() => setCvOpen(true)}
      />
    </div>
  );
}
