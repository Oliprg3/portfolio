import { useEffect } from 'react';
import { Download, X } from 'lucide-react';

interface CvModalProps {
  open: boolean;
  onClose: () => void;
}

const CV_TEXT = `OLIYAD ABENET
AI Systems & Full-Stack Software Engineer
Email: oliyadabenet@gmail.com | Web: rona.pro.et

CORE ARCHITECTURE & STACK
- Machine Learning & AI: PyTorch, Transformers (LoRA/QLoRA, Quantized Inference), Hybrid RAG Systems (pgvector + BM25 + Cross-Encoder Reranking), Computer Vision (TensorRT)
- Full-Stack & Systems: Next.js, NestJS, TypeScript, FastAPI, PostgreSQL (RLS), Docker, AWS

SELECTED PRODUCTION SYSTEMS
1. Rona ERP (rona.pro.et) — Multi-Tenant SaaS ERP
   Multi-tenant inventory, double-entry accounting, and POS platform on Next.js, NestJS, PostgreSQL Row-Level Security, and an isolated FastAPI AI microservice.
2. Production RAG Engine — Hybrid Retrieval & Verification Pipeline
   Dense + sparse Reciprocal Rank Fusion retrieval with cross-encoder reranking and strict citation verification.
3. NeuralForge — Visual ML Workflow Builder
   DAG-based PyTorch training and deployment workflow builder compiling node graphs into reproducible runs.
4. Ethio Impact & Novus — Full-Stack Web Applications
   Production recruitment marketplace and modular digital product platforms built with TypeScript, Next.js, NestJS, and PostgreSQL.
`;

export default function CvModal({ open, onClose }: CvModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleDownloadTxt = () => {
    const blob = new Blob([CV_TEXT], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'Oliyad_Abenet_Engineering_CV.txt';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="cv-modal-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 p-0 sm:p-6"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[92dvh] sm:max-h-[88vh] overflow-y-auto border-t sm:border border-[#0D0D0D] dark:border-white/20 bg-[#F5F4F0] dark:bg-[#111111] text-[#0D0D0D] dark:text-[#F5F4F0] p-5 sm:p-8 shadow-2xl transition-colors"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#0D0D0D]/15 dark:border-white/15 pb-4">
          <div>
            <p className="font-mono-tech text-xs font-medium text-[#C93E0F] dark:text-[#F26430] uppercase tracking-[0.14em]">
              Engineering CV
            </p>
            <h3
              id="cv-modal-title"
              className="mt-1 font-display text-xl sm:text-2xl font-extrabold tracking-[-0.025em] text-[#0D0D0D] dark:text-white"
            >
              Oliyad Abenet
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close CV preview"
            className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center border border-[#0D0D0D]/20 dark:border-white/20 bg-white dark:bg-[#181818] p-2 text-[#0D0D0D] dark:text-white hover:bg-[#0D0D0D] hover:text-white dark:hover:bg-white dark:hover:text-[#0D0D0D] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <pre className="mt-5 whitespace-pre-wrap border border-[#0D0D0D]/12 dark:border-white/12 bg-white dark:bg-[#181818] p-4 sm:p-5 font-mono-tech text-xs leading-relaxed text-[#0D0D0D] dark:text-[#E2DFD9]">
          {CV_TEXT}
        </pre>

        <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] border border-[#0D0D0D]/20 dark:border-white/20 bg-white dark:bg-[#181818] px-5 py-2.5 font-sans-body text-xs font-semibold text-[#0D0D0D] dark:text-white hover:border-[#0D0D0D] dark:hover:border-white transition-colors cursor-pointer"
          >
            Close
          </button>
          <button
            type="button"
            onClick={handleDownloadTxt}
            className="min-h-[44px] inline-flex items-center gap-2 bg-[#DF4B18] px-5 py-2.5 font-sans-body text-xs font-semibold text-white hover:bg-[#B83A12] transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Save CV File</span>
          </button>
        </div>
      </div>
    </div>
  );
}
