import { useEffect } from 'react';
import { ArrowUpRight, X } from 'lucide-react';
import { ShippedSystem } from '../lib/portfolioData';

interface ProjectDossierModalProps {
  project: ShippedSystem | null;
  onClose: () => void;
  onRequestScope: () => void;
}

export default function ProjectDossierModal({
  project,
  onClose,
  onRequestScope,
}: ProjectDossierModalProps) {
  useEffect(() => {
    if (!project) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-dossier-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 p-0 sm:p-6"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[92dvh] sm:max-h-[88vh] overflow-y-auto bg-[#F5F4F0] dark:bg-[#111111] text-[#0D0D0D] dark:text-[#F5F4F0] border-t sm:border border-[#0D0D0D] dark:border-white/20 p-5 sm:p-10 shadow-2xl transition-colors"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#0D0D0D]/15 dark:border-white/15 pb-4 sm:pb-5">
          <div>
            <div className="flex flex-wrap items-center gap-2 font-mono-tech text-xs font-medium text-[#C93E0F] dark:text-[#F26430] uppercase tracking-[0.14em]">
              <span>{project.category}</span>
              <span aria-hidden="true">·</span>
              <span>{project.year}</span>
            </div>
            <h3
              id="project-dossier-title"
              className="mt-2 font-display text-2xl sm:text-4xl font-extrabold tracking-[-0.03em] text-[#0D0D0D] dark:text-white"
            >
              {project.title}
            </h3>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close project brief"
            className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center border border-[#0D0D0D]/20 dark:border-white/20 bg-white dark:bg-[#181818] p-2.5 text-[#0D0D0D] dark:text-white hover:bg-[#0D0D0D] hover:text-white dark:hover:bg-white dark:hover:text-[#0D0D0D] transition-colors shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-6 space-y-6">
          <p className="font-sans-body text-base sm:text-lg leading-relaxed text-[#0D0D0D] dark:text-[#F5F4F0]">
            {project.summary}
          </p>

          <div className="bg-white dark:bg-[#181818] border border-[#0D0D0D]/12 dark:border-white/12 p-5 sm:p-6 space-y-2">
            <div className="font-mono-tech text-[11px] font-semibold text-[#C93E0F] dark:text-[#F26430] uppercase tracking-[0.14em]">
              System Architecture
            </div>
            <p className="font-sans-body text-sm sm:text-base leading-relaxed text-[#4A4741] dark:text-[#B5B0A8]">
              {project.architectureOverview}
            </p>
          </div>

          <div className="space-y-3">
            <div className="font-mono-tech text-[11px] font-semibold text-[#4A4741] dark:text-[#B5B0A8] uppercase tracking-[0.14em]">
              Key Engineering Deliverables
            </div>
            <ul className="divide-y divide-[#0D0D0D]/10 dark:divide-white/10 border-y border-[#0D0D0D]/10 dark:border-white/10 bg-white dark:bg-[#181818]">
              {project.highlights.map((item, idx) => (
                <li
                  key={item}
                  className="px-5 py-3.5 flex items-baseline gap-4 font-sans-body text-sm text-[#0D0D0D] dark:text-[#F5F4F0]"
                >
                  <span className="font-mono-tech text-xs text-[#C93E0F] dark:text-[#F26430] tabular-nums">
                    0{idx + 1}
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="pt-4 border-t border-[#0D0D0D]/15 dark:border-white/15 flex flex-wrap items-center justify-between gap-4">
            <div className="font-mono-tech text-xs text-[#4A4741] dark:text-[#B5B0A8]">
              {project.tags.join(' / ')}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {project.domainUrl && (
                <a
                  href={`https://${project.domainUrl}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 border border-[#0D0D0D] dark:border-white/25 bg-white dark:bg-[#181818] px-4 py-2.5 font-sans-body text-xs font-semibold text-[#0D0D0D] dark:text-white hover:bg-[#0D0D0D] hover:text-white dark:hover:bg-white dark:hover:text-[#0D0D0D] transition-colors cursor-pointer"
                >
                  <span>Visit {project.domainUrl}</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              )}

              <button
                type="button"
                onClick={() => {
                  onClose();
                  onRequestScope();
                }}
                className="inline-flex items-center gap-1.5 bg-[#DF4B18] px-5 py-2.5 font-sans-body text-xs font-semibold text-white hover:bg-[#B83A12] transition-colors cursor-pointer"
              >
                <span>Discuss Similar Scope</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
