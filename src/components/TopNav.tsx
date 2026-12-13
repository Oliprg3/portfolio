import { useEffect, useState } from 'react';
import { ArrowUpRight, Moon, Sun, X } from 'lucide-react';
import { formatAddisAbabaTime } from '../lib/portfolioLogic';

export type SectionId = 'home' | 'about' | 'work' | 'services' | 'contact';

interface TopNavProps {
  activeSection: SectionId;
  scrolled: boolean;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onNavigate: (id: SectionId) => void;
  onOpenCv: () => void;
  onOpenPalette: () => void;
}

const NAV_ITEMS: { id: SectionId; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'work', label: 'Work' },
  { id: 'services', label: 'Services' },
  { id: 'contact', label: 'Contact' },
];

export default function TopNav({
  activeSection,
  scrolled,
  theme,
  onToggleTheme,
  onNavigate,
  onOpenCv,
  onOpenPalette,
}: TopNavProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [eatTime, setEatTime] = useState(() => formatAddisAbabaTime(new Date()));

  useEffect(() => {
    if (!drawerOpen) return;
    const tick = window.setInterval(() => {
      setEatTime(formatAddisAbabaTime(new Date()));
    }, 1000);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearInterval(tick);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [drawerOpen]);

  const handleLinkClick = (id: SectionId) => {
    setDrawerOpen(false);
    onNavigate(id);
  };

  return (
    <>
      <header
        className={`fixed top-0 inset-x-0 z-40 transition-colors duration-200 ${
          scrolled
            ? 'bg-[#F5F4F0]/95 dark:bg-[#0D0D0D]/95 border-b border-[#0D0D0D]/12 dark:border-white/12 text-[#0D0D0D] dark:text-white shadow-sm backdrop-blur-sm'
            : 'bg-transparent text-white'
        }`}
      >
        <div className="mx-auto flex max-w-[1360px] items-center justify-between gap-4 sm:gap-8 px-4 py-3 sm:px-10 sm:py-4">
          {/* Zone 1: Single-line Brand Wordmark */}
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              handleLinkClick('home');
            }}
            className="font-display text-lg sm:text-xl font-bold tracking-[-0.03em] whitespace-nowrap shrink-0"
          >
            Oliyad<sup className="text-[10px] font-semibold ml-0.5">®</sup>
          </a>

          {/* Zone 2: Clean Single-Line Nav Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 lg:gap-10"
          >
            {NAV_ITEMS.map((item) => {
              const active = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleLinkClick(item.id)}
                  className={`group inline-flex items-baseline gap-1 font-sans-body text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer pb-0.5 ${
                    active
                      ? scrolled
                        ? 'font-semibold text-[#0D0D0D] dark:text-white border-b border-[#DF4B18]'
                        : 'font-semibold text-white border-b border-white'
                      : scrolled
                        ? 'font-medium text-[#4A4741] dark:text-white/80 hover:text-[#0D0D0D] dark:hover:text-white'
                        : 'font-medium text-white/85 hover:text-white'
                  }`}
                >
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Theme Toggle + Minimal Two-Line Index Menu Trigger */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={onToggleTheme}
              data-testid="theme-toggle-btn"
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className={`inline-flex h-11 w-11 sm:h-9 sm:w-9 items-center justify-center border transition-colors cursor-pointer ${
                scrolled
                  ? 'border-[#0D0D0D]/20 dark:border-white/20 text-[#0D0D0D] dark:text-white hover:border-[#DF4B18] hover:text-[#DF4B18]'
                  : 'border-white/25 text-white hover:bg-white/10'
              }`}
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open navigation index"
              aria-expanded={drawerOpen}
              className="flex h-11 w-11 sm:h-10 sm:w-10 flex-col items-end justify-center gap-1.5 cursor-pointer group"
            >
              <span
                className={`h-[2px] w-7 transition-all duration-200 group-hover:w-8 ${
                  scrolled ? 'bg-[#0D0D0D] dark:bg-white' : 'bg-white'
                }`}
              />
              <span
                className={`h-[2px] w-7 transition-all duration-200 group-hover:w-5 ${
                  scrolled ? 'bg-[#0D0D0D] dark:bg-white' : 'bg-white'
                }`}
              />
            </button>
          </div>
        </div>
      </header>

      {/* Editorial Index Drawer */}
      {drawerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Site index navigation"
          className="fixed inset-0 z-50 overflow-y-auto bg-[#0D0D0D] text-white flex flex-col justify-between p-5 sm:p-10"
        >
          <div className="mx-auto flex w-full max-w-[1360px] items-center justify-between border-b border-white/15 pb-4 sm:pb-5">
            <span className="font-display text-xl font-bold tracking-[-0.03em]">
              Oliyad<sup className="text-[10px] ml-0.5">®</sup>
            </span>
            <div className="flex items-center gap-2.5 sm:gap-3">
              <button
                type="button"
                onClick={onToggleTheme}
                aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
                className="inline-flex h-11 w-11 sm:h-10 sm:w-10 items-center justify-center border border-white/25 text-white hover:border-[#DF4B18] transition-colors cursor-pointer"
              >
                {theme === 'dark' ? (
                  <Sun className="w-4 h-4" />
                ) : (
                  <Moon className="w-4 h-4" />
                )}
              </button>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close navigation index"
                className="inline-flex h-11 w-11 sm:h-10 sm:w-10 items-center justify-center border border-white/25 text-white hover:bg-white hover:text-[#0D0D0D] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          <nav
            aria-label="Drawer navigation"
            className="mx-auto w-full max-w-[1360px] divide-y divide-white/12 border-y border-white/12 my-6 sm:my-auto"
          >
            {NAV_ITEMS.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleLinkClick(item.id)}
                className="w-full py-4 sm:py-6 flex items-center justify-between text-left group cursor-pointer"
              >
                <div className="flex items-baseline gap-4 sm:gap-5">
                  <span className="font-mono-tech text-xs text-[#DF4B18] tabular-nums">
                    0{idx + 1}
                  </span>
                  <span className="font-display text-2xl sm:text-5xl font-extrabold tracking-[-0.04em] text-white group-hover:text-[#DF4B18] transition-colors">
                    {item.label}
                  </span>
                </div>
                <ArrowUpRight className="w-5 h-5 sm:w-6 sm:h-6 text-white/50 group-hover:text-white transition-colors" />
              </button>
            ))}
          </nav>

          <div className="mx-auto flex w-full max-w-[1360px] flex-wrap items-center justify-between gap-4 pt-4 sm:pt-5 text-xs text-white/70">
            <div className="flex flex-wrap items-center gap-4 sm:gap-6">
              <a
                href="mailto:oliyadabenet@gmail.com"
                className="hover:text-white transition-colors"
              >
                oliyadabenet@gmail.com
              </a>
              <span className="font-mono-tech tabular-nums">
                Addis Ababa · {eatTime} EAT
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
              <button
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  onOpenPalette();
                }}
                className="inline-flex min-h-[44px] items-center gap-2 border border-white/25 px-4 py-2 font-mono-tech text-xs text-white hover:border-[#DF4B18] transition-colors cursor-pointer"
              >
                <span>Quick Search (/ or ⌘K)</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  onOpenCv();
                }}
                className="inline-flex min-h-[44px] items-center gap-2 bg-[#DF4B18] px-4 py-2 font-sans-body text-xs font-semibold text-white hover:bg-[#F05822] transition-colors cursor-pointer"
              >
                <span>Download CV</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
