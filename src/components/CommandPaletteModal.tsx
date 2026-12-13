import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Copy,
  FileText,
  Moon,
  Search,
  Sun,
  X,
} from 'lucide-react';
import {
  ProjectCategoryGroup,
  RESEARCH_LOGS,
  ResearchLog,
  SHIPPED_SYSTEMS,
  ShippedSystem,
} from '../lib/portfolioData';
import { searchPortfolioItems } from '../lib/portfolioLogic';
import { SectionId } from './TopNav';

interface CommandPaletteModalProps {
  open: boolean;
  theme?: 'light' | 'dark';
  onToggleTheme?: () => void;
  onClose: () => void;
  onNavigate: (id: SectionId) => void;
  onInspectProject: (project: ShippedSystem) => void;
  onOpenReader: (log: ResearchLog) => void;
  onOpenCv: () => void;
}

const SECTION_SHORTCUTS: { id: SectionId; label: string; hint: string }[] = [
  { id: 'home', label: 'Home / Hero', hint: '00' },
  { id: 'about', label: 'About Practice', hint: '01' },
  { id: 'work', label: 'Shipped Systems', hint: '02' },
  { id: 'services', label: 'Services & Engineering Notes', hint: '03' },
  { id: 'contact', label: 'Contact & Inquiry', hint: '04' },
];

const QUICK_CATEGORIES: ProjectCategoryGroup[] = [
  'All',
  'SaaS & ERP',
  'AI & RAG',
  'ML Tooling',
  'Web Apps',
];

export default function CommandPaletteModal({
  open,
  theme = 'dark',
  onToggleTheme,
  onClose,
  onNavigate,
  onInspectProject,
  onOpenReader,
  onOpenCv,
}: CommandPaletteModalProps) {
  const [query, setQuery] = useState('');
  const [selectedCat, setSelectedCat] = useState<ProjectCategoryGroup>('All');
  const [copiedEmail, setCopiedEmail] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) {
      setQuery('');
      setSelectedCat('All');
      return;
    }
    const timer = window.setTimeout(() => inputRef.current?.focus(), 30);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  const matches = useMemo(() => {
    let items = searchPortfolioItems(query, SHIPPED_SYSTEMS, RESEARCH_LOGS);
    if (selectedCat !== 'All') {
      items = items.filter((item) => {
        if (item.kind === 'system') {
          const sys = SHIPPED_SYSTEMS.find((s) => s.id === item.id);
          return sys && sys.categoryGroup === selectedCat;
        }
        return true;
      });
    }
    return items;
  }, [query, selectedCat]);

  if (!open) return null;

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText('oliyadabenet@gmail.com');
    } catch {
      // Clipboard fallback
    }
    setCopiedEmail(true);
    window.setTimeout(() => setCopiedEmail(false), 1800);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Quick command and search bar"
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/80 backdrop-blur-sm p-2.5 pt-8 sm:p-4 sm:pt-24"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-[#0D0D0D] text-white border border-white/20 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input Header */}
        <div className="flex items-center gap-3 border-b border-white/15 px-4 sm:px-5 py-3.5 sm:py-4">
          <Search className="w-4 h-4 text-[#DF4B18] shrink-0" />
          <label htmlFor="cmd-palette-input" className="sr-only">
            Search projects, architecture notes, and sections
          </label>
          <input
            ref={inputRef}
            id="cmd-palette-input"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search projects, stack, sections..."
            className="w-full bg-transparent font-sans-body text-base sm:text-sm text-white placeholder:text-white/45 focus:outline-none"
          />
          <span className="font-mono-tech text-[10px] text-white/45 hidden sm:inline-block whitespace-nowrap shrink-0">
            / or ⌘K
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close quick command bar"
            className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center border border-white/20 p-1.5 text-white/75 hover:bg-white hover:text-[#0D0D0D] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Quick Category Filters */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar sm:flex-wrap px-4 sm:px-5 py-2.5 border-b border-white/10 bg-[#141414]">
          <span className="font-mono-tech text-[10px] uppercase tracking-[0.14em] text-white/50 mr-1.5 shrink-0">
            Filter:
          </span>
          {QUICK_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCat(cat)}
              className={`min-h-[34px] px-2.5 py-1 font-sans-body text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selectedCat === cat
                  ? 'bg-[#DF4B18] text-white'
                  : 'bg-[#1D1D1D] text-white/70 hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Scrollable Results */}
        <div className="max-h-[72dvh] sm:max-h-[60vh] overflow-y-auto divide-y divide-white/10">
          {!query.trim() && selectedCat === 'All' && (
            <div className="p-4 sm:p-5">
              <div className="font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[#9D9890] mb-3">
                Jump to Section
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {SECTION_SHORTCUTS.map((sec) => (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => {
                      onClose();
                      onNavigate(sec.id);
                    }}
                    className="flex items-center justify-between border border-white/12 bg-[#161616] px-3.5 py-2.5 text-left hover:border-[#DF4B18] transition-colors cursor-pointer"
                  >
                    <span className="font-sans-body text-xs font-semibold text-white">
                      {sec.label}
                    </span>
                    <span className="font-mono-tech text-[11px] text-[#DF4B18]">
                      {sec.hint}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="p-4 sm:p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[#9D9890]">
                Systems &amp; Architecture Notes
              </span>
              <span className="font-mono-tech text-[10px] text-white/50 tabular-nums">
                {matches.length} items
              </span>
            </div>

            {matches.length === 0 ? (
              <div className="border border-white/10 bg-[#161616] p-6 text-center text-xs text-[#9D9890]">
                No matches for &ldquo;{query}&rdquo;. Try searching Rona, RAG, PyTorch, or NestJS.
              </div>
            ) : (
              <div className="divide-y divide-white/10 border border-white/12 bg-[#161616]">
                {matches.map((item) => (
                  <button
                    key={`${item.kind}-${item.id}`}
                    type="button"
                    onClick={() => {
                      onClose();
                      if (item.kind === 'system') {
                        const sys = SHIPPED_SYSTEMS.find((s) => s.id === item.id);
                        if (sys) onInspectProject(sys);
                      } else {
                        const log = RESEARCH_LOGS.find((l) => l.id === item.id);
                        if (log) onOpenReader(log);
                      }
                    }}
                    className="w-full px-4 py-3 flex items-center justify-between gap-4 text-left hover:bg-[#1E1E1E] transition-colors cursor-pointer"
                  >
                    <div className="min-w-0">
                      <div className="font-sans-body text-sm font-semibold text-white truncate">
                        {item.title}
                      </div>
                      <div className="mt-0.5 font-mono-tech text-[11px] text-[#9D9890] truncate">
                        {item.kind === 'system' ? 'Project' : 'Note'} · {item.subtitle}
                      </div>
                    </div>
                    <ArrowUpRight className="w-4 h-4 text-[#DF4B18] shrink-0" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Quick Utilities */}
          <div className="p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3 bg-[#141414]">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleCopyEmail}
                className="inline-flex items-center gap-1.5 border border-white/20 bg-[#0D0D0D] px-3 py-1.5 font-sans-body text-xs font-medium text-white hover:border-[#DF4B18] transition-colors cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5 text-[#DF4B18]" />
                <span>{copiedEmail ? 'Email Copied' : 'Copy Email'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenCv();
                }}
                className="inline-flex items-center gap-1.5 border border-white/20 bg-[#0D0D0D] px-3 py-1.5 font-sans-body text-xs font-medium text-white hover:border-[#DF4B18] transition-colors cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5 text-[#DF4B18]" />
                <span>Open CV</span>
              </button>

              {onToggleTheme && (
                <button
                  type="button"
                  onClick={() => {
                    onToggleTheme();
                  }}
                  className="inline-flex items-center gap-1.5 border border-white/20 bg-[#0D0D0D] px-3 py-1.5 font-sans-body text-xs font-medium text-white hover:border-[#DF4B18] transition-colors cursor-pointer"
                >
                  {theme === 'dark' ? (
                    <>
                      <Sun className="w-3.5 h-3.5 text-[#DF4B18]" />
                      <span>Light Theme</span>
                    </>
                  ) : (
                    <>
                      <Moon className="w-3.5 h-3.5 text-[#DF4B18]" />
                      <span>Dark Theme</span>
                    </>
                  )}
                </button>
              )}
            </div>

            <span className="font-mono-tech text-[10px] text-white/45">
              ESC TO CLOSE · PRESS / OR ⌘K
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
