import { useEffect } from 'react';
import { X } from 'lucide-react';
import { ResearchLog } from '../lib/portfolioData';

interface ResearchModalProps {
  log: ResearchLog | null;
  onClose: () => void;
}

export default function ResearchModal({ log, onClose }: ResearchModalProps) {
  useEffect(() => {
    if (!log) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [log, onClose]);

  if (!log) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="research-modal-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 p-0 sm:p-6"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-3xl max-h-[92dvh] sm:max-h-[88vh] overflow-y-auto border-t sm:border border-[#0D0D0D] dark:border-white/20 bg-[#F5F4F0] dark:bg-[#111111] text-[#0D0D0D] dark:text-[#F5F4F0] p-5 sm:p-10 shadow-2xl transition-colors"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#0D0D0D]/15 dark:border-white/15 pb-4 sm:pb-5">
          <div>
            <div className="flex flex-wrap items-center gap-2 font-mono-tech text-xs font-medium text-[#C93E0F] dark:text-[#F26430] uppercase tracking-[0.14em]">
              <span>{log.venue}</span>
              <span aria-hidden="true">·</span>
              <span>{log.year}</span>
              <span aria-hidden="true">·</span>
              <span className="text-[#4A4741] dark:text-[#B5B0A8]">
                {log.readTime}
              </span>
            </div>
            <h3
              id="research-modal-title"
              className="mt-2 font-display text-xl sm:text-2xl font-extrabold tracking-[-0.025em] text-[#0D0D0D] dark:text-white leading-snug"
            >
              {log.title}
            </h3>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close research brief"
            className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center border border-[#0D0D0D]/20 dark:border-white/20 bg-white dark:bg-[#181818] p-2 text-[#0D0D0D] dark:text-white hover:bg-[#0D0D0D] hover:text-white dark:hover:bg-white dark:hover:text-[#0D0D0D] transition-colors shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-6 space-y-6">
          <div className="border border-[#0D0D0D]/12 dark:border-white/12 bg-white dark:bg-[#181818] p-5">
            <div className="font-mono-tech text-[11px] font-semibold text-[#C93E0F] dark:text-[#F26430] uppercase tracking-[0.16em]">
              Architectural Abstract
            </div>
            <p className="mt-2 font-sans-body text-sm sm:text-base text-[#0D0D0D] dark:text-[#F5F4F0] leading-relaxed">
              {log.abstract}
            </p>
          </div>

          {log.sections.map((sec) => (
            <div key={sec.heading} className="space-y-2">
              <h4 className="font-display text-base font-bold text-[#0D0D0D] dark:text-white">
                {sec.heading}
              </h4>
              <p className="font-sans-body text-sm sm:text-base text-[#4A4741] dark:text-[#B5B0A8] leading-relaxed">
                {sec.body}
              </p>
            </div>
          ))}

          <div className="pt-5 border-t border-[#0D0D0D]/15 dark:border-white/15 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2 font-mono-tech text-xs text-[#4A4741] dark:text-[#B5B0A8]">
              {log.tags.map((tag, idx) => (
                <span key={tag} className="inline-flex items-center gap-2">
                  <span>{tag}</span>
                  {idx < log.tags.length - 1 && <span aria-hidden="true">·</span>}
                </span>
              ))}
            </div>
            <button
              type="button"
              onClick={onClose}
              className="bg-[#DF4B18] px-5 py-2.5 font-sans-body text-xs font-semibold text-white hover:bg-[#B83A12] transition-colors cursor-pointer"
            >
              Close Reader
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
