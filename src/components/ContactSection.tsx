import { FormEvent, useEffect, useState } from 'react';
import {
  ArrowUp,
  ArrowUpRight,
  Check,
  Clock,
  Copy,
  Send,
} from 'lucide-react';
import {
  InquiryScope,
  InquiryValidationResult,
  buildInquiryMailtoUrl,
  formatAddisAbabaTime,
  validateInquiryForm,
} from '../lib/portfolioLogic';
import ArchitecturalGrid from './ArchitecturalGrid';
import InteractivePixelWord from './InteractivePixelWord';
import PixelMatrixGridBackdrop from './PixelMatrixGridBackdrop';
import { SectionId } from './TopNav';

interface ContactSectionProps {
  preferredScope: InquiryScope;
  onNavigate: (id: SectionId) => void;
  onOpenCv: () => void;
  onOpenPalette: () => void;
}

const INQUIRY_SCOPES: InquiryScope[] = [
  'AI / RAG Systems',
  'Full-Stack SaaS',
  'Advisory',
];

const DIRECT_LINKS = [
  {
    label: 'GitHub',
    href: 'https://github.com/oliyadabenet',
  },
  {
    label: 'LinkedIn',
    href: 'https://www.linkedin.com/in/oliyad-abenet',
  },
  {
    label: 'YouTube',
    href: 'https://www.youtube.com/@oliyadabenet',
  },
];

const INQUIRY_TIMELINES = ['2–4 Weeks', '1–3 Months', 'Ongoing'] as const;

export default function ContactSection({
  preferredScope,
  onNavigate,
  onOpenCv,
  onOpenPalette,
}: ContactSectionProps) {
  const [copied, setCopied] = useState(false);
  const [eatTime, setEatTime] = useState(() => formatAddisAbabaTime(new Date()));

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [scope, setScope] = useState<InquiryScope>(preferredScope);
  const [timeline, setTimeline] = useState<string>(INQUIRY_TIMELINES[1]);
  const [message, setMessage] = useState('');
  const [validation, setValidation] =
    useState<InquiryValidationResult | null>(null);
  const [submittedSnapshot, setSubmittedSnapshot] = useState<{
    name: string;
    scope: InquiryScope;
    timeline: string;
  } | null>(null);

  const contactEmail = 'oliyadabenet@gmail.com';

  useEffect(() => {
    setScope(preferredScope);
  }, [preferredScope]);

  useEffect(() => {
    const id = window.setInterval(() => {
      setEatTime(formatAddisAbabaTime(new Date()));
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(contactEmail);
    } catch {
      // Fallback visual feedback
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2200);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const result = validateInquiryForm({ name, email, scope, message });
    setValidation(result);
    if (!result.valid) return;

    setSubmittedSnapshot({
      name: name.trim(),
      scope,
      timeline,
    });
    setName('');
    setEmail('');
    setMessage('');
    setValidation(null);
  };

  const draftMailtoHref = buildInquiryMailtoUrl(contactEmail, {
    name,
    email,
    scope,
    timeline,
    message,
  });

  return (
    <footer
      id="contact"
      aria-labelledby="contact-heading"
      className="relative hero-orange-canvas text-white border-t border-white/15 pt-16 pb-12 sm:pt-28 sm:pb-16 lg:pt-32 lg:pb-20 overflow-hidden"
    >
      <PixelMatrixGridBackdrop variant="orange" />
      <ArchitecturalGrid variant="orange" mode="columns" />

      <div className="relative z-10 mx-auto max-w-[1360px] px-4 sm:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
          {/* Left Column: Massive Display Title + Direct Email + Clock */}
          <div className="lg:col-span-6 space-y-6 sm:space-y-8">
            <div>
              <div className="flex items-center gap-3 font-mono-tech text-xs text-white/90 uppercase tracking-[0.14em]">
                <span className="tabular-nums">04</span>
                <span className="h-px w-8 bg-white/40" />
                <span>Let&apos;s Talk</span>
              </div>

              <h2
                id="contact-heading"
                className="mt-4 font-display text-[clamp(2.05rem,8vw,4.5rem)] sm:text-[clamp(2.5rem,5.2vw,4.5rem)] font-extrabold uppercase leading-[0.92] tracking-[-0.045em] text-white"
              >
                LET&apos;S BUILD{' '}
                <InteractivePixelWord
                  text="RESILIENT SYSTEMS."
                  accentColor="#0D0D0D"
                />
              </h2>

              <p className="mt-5 font-sans-body text-base text-white/90 max-w-xl leading-relaxed">
                Available for senior AI systems architecture, hybrid RAG pipelines,
                multi-tenant SaaS engineering, and technical advisory.
              </p>
            </div>

            {/* Direct Email Box */}
            <div className="bg-[#0D0D0D] p-5 sm:p-6">
              <div className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-white/60">
                Direct Email
              </div>
              <div className="mt-2 flex flex-wrap items-center justify-between gap-4">
                <a
                  href={`mailto:${contactEmail}`}
                  className="font-display text-lg sm:text-xl font-bold text-white hover:text-[#DF4B18] transition-colors break-all"
                >
                  {contactEmail}
                </a>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  data-testid="copy-email-btn"
                  className="inline-flex min-h-[42px] items-center gap-2 bg-white px-4 py-2 font-sans-body text-xs font-semibold text-[#0D0D0D] hover:bg-[#DF4B18] hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy Email</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Live Clock + Socials */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-[#0D0D0D] p-5">
                <div className="flex items-center gap-2 font-mono-tech text-[11px] uppercase tracking-[0.14em] text-white/60">
                  <Clock className="w-3.5 h-3.5 text-[#DF4B18]" />
                  <span>Addis Ababa (EAT / UTC+3)</span>
                </div>
                <div
                  data-testid="addis-ababa-clock"
                  className="mt-2 font-mono-tech text-2xl font-medium text-white tabular-nums"
                >
                  {eatTime}
                </div>
              </div>

              <div className="bg-[#0D0D0D] p-5 flex flex-col justify-between">
                <div className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-white/60">
                  Profiles &amp; CV
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 font-sans-body text-sm font-medium">
                  {DIRECT_LINKS.map((link) => (
                    <a
                      key={link.label}
                      href={link.href}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-white hover:text-[#DF4B18] transition-colors"
                    >
                      <span>{link.label}</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  ))}
                  <button
                    type="button"
                    onClick={onOpenCv}
                    className="inline-flex items-center gap-1 text-white hover:text-[#DF4B18] transition-colors cursor-pointer"
                  >
                    <span>CV</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Void Black Interactive Quick-Inquiry Card */}
          <div className="lg:col-span-6">
            <div className="bg-[#0D0D0D] p-5 sm:p-8 shadow-2xl">
              <div className="border-b border-white/12 pb-4 flex items-center justify-between gap-4">
                <div>
                  <h3 className="font-display text-xl font-bold tracking-[-0.02em] text-white">
                    Project Inquiry
                  </h3>
                  <p className="mt-1 font-sans-body text-sm text-white/65">
                    Share your scope and timeline for a direct response.
                  </p>
                </div>
                <span aria-hidden="true" className="text-sm text-[#DF4B18]">
                  ✳
                </span>
              </div>

              {submittedSnapshot ? (
                <div
                  data-testid="inquiry-confirmation"
                  className="mt-6 border border-white/15 bg-[#161616] p-6 space-y-4"
                >
                  <div className="inline-flex items-center gap-2 font-sans-body text-sm font-semibold text-white">
                    <Check className="w-4 h-4 text-[#DF4B18]" />
                    <span>Inquiry prepared for Oliyad Abenet</span>
                  </div>
                  <p className="font-sans-body text-sm text-white/75 leading-relaxed">
                    Thank you, {submittedSnapshot.name}. Your{' '}
                    <span className="text-white font-semibold">
                      {submittedSnapshot.scope}
                    </span>{' '}
                    ({submittedSnapshot.timeline}) brief has been queued. You can
                    also send attachments directly to{' '}
                    <a
                      href={`mailto:${contactEmail}?subject=${encodeURIComponent(
                        `[${submittedSnapshot.scope}] Inquiry from ${submittedSnapshot.name}`
                      )}`}
                      className="underline text-[#DF4B18]"
                    >
                      {contactEmail}
                    </a>
                    .
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubmittedSnapshot(null)}
                    className="border border-white/25 px-4 py-2 font-sans-body text-xs font-semibold text-white hover:bg-white hover:text-[#0D0D0D] transition-colors cursor-pointer"
                  >
                    Send another inquiry
                  </button>
                </div>
              ) : (
                <form
                  onSubmit={handleSubmit}
                  noValidate
                  className="mt-6 space-y-5"
                  data-testid="inquiry-form"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="inquiry-name"
                        className="block font-sans-body text-xs font-medium text-white/85 mb-1.5"
                      >
                        Name
                      </label>
                      <input
                        id="inquiry-name"
                        name="name"
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Alex Bekele"
                        className="w-full border border-white/15 bg-[#161616] px-3.5 py-3 sm:py-2.5 font-sans-body text-base sm:text-sm text-white placeholder:text-white/40 focus:border-[#DF4B18] focus:outline-none"
                      />
                      {validation?.errors.name && (
                        <p
                          role="alert"
                          className="mt-1.5 font-sans-body text-xs text-[#FF8A65]"
                        >
                          {validation.errors.name}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="inquiry-email"
                        className="block font-sans-body text-xs font-medium text-white/85 mb-1.5"
                      >
                        Email
                      </label>
                      <input
                        id="inquiry-email"
                        name="email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="alex@company.com"
                        className="w-full border border-white/15 bg-[#161616] px-3.5 py-3 sm:py-2.5 font-sans-body text-base sm:text-sm text-white placeholder:text-white/40 focus:border-[#DF4B18] focus:outline-none"
                      />
                      {validation?.errors.email && (
                        <p
                          role="alert"
                          className="mt-1.5 font-sans-body text-xs text-[#FF8A65]"
                        >
                          {validation.errors.email}
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <span className="block font-sans-body text-xs font-medium text-white/85 mb-2">
                      Scope
                    </span>
                    <div
                      role="radiogroup"
                      aria-label="Engagement scope"
                      className="grid grid-cols-1 sm:grid-cols-3 gap-2.5"
                    >
                      {INQUIRY_SCOPES.map((option) => {
                        const active = scope === option;
                        return (
                          <button
                            key={option}
                            type="button"
                            role="radio"
                            aria-checked={active}
                            onClick={() => setScope(option)}
                            className={`min-h-[44px] border px-3 py-2.5 font-sans-body text-xs font-semibold transition-colors cursor-pointer ${
                              active
                                ? 'border-[#DF4B18] bg-[#DF4B18] text-white'
                                : 'border-white/15 bg-[#161616] text-white/80 hover:border-white/40'
                            }`}
                          >
                            {option}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <span className="block font-sans-body text-xs font-medium text-white/85 mb-2">
                      Target Timeline
                    </span>
                    <div
                      role="radiogroup"
                      aria-label="Target timeline"
                      className="grid grid-cols-3 gap-2 sm:gap-2.5"
                    >
                      {INQUIRY_TIMELINES.map((item) => {
                        const active = timeline === item;
                        return (
                          <button
                            key={item}
                            type="button"
                            role="radio"
                            aria-checked={active}
                            onClick={() => setTimeline(item)}
                            className={`min-h-[44px] border px-2 sm:px-3 py-2 font-sans-body text-[11px] sm:text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                              active
                                ? 'border-white bg-white text-[#0D0D0D]'
                                : 'border-white/15 bg-[#161616] text-white/75 hover:border-white/40'
                            }`}
                          >
                            {item}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="inquiry-message"
                      className="block font-sans-body text-xs font-medium text-white/85 mb-1.5"
                    >
                      Project Brief
                    </label>
                    <textarea
                      id="inquiry-message"
                      name="message"
                      rows={4}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Outline your architecture goals, target throughput, or product constraints..."
                      className="w-full border border-white/15 bg-[#161616] px-3.5 py-3 sm:py-2.5 font-sans-body text-base sm:text-sm text-white placeholder:text-white/40 focus:border-[#DF4B18] focus:outline-none resize-y"
                    />
                    {validation?.errors.message && (
                      <p
                        role="alert"
                        className="mt-1.5 font-sans-body text-xs text-[#FF8A65]"
                      >
                        {validation.errors.message}
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                    <button
                      type="submit"
                      data-testid="submit-inquiry-btn"
                      className="sm:col-span-8 inline-flex items-center justify-center gap-2 bg-white px-6 py-3.5 font-sans-body text-sm font-semibold text-[#0D0D0D] hover:bg-[#DF4B18] hover:text-white transition-colors cursor-pointer"
                    >
                      <Send className="w-4 h-4" />
                      <span>Send Inquiry</span>
                    </button>

                    <a
                      href={draftMailtoHref}
                      className="sm:col-span-4 inline-flex items-center justify-center gap-1.5 border border-white/25 bg-[#161616] px-4 py-3.5 font-sans-body text-xs font-semibold text-white hover:border-[#DF4B18] hover:text-[#DF4B18] transition-colors whitespace-nowrap"
                    >
                      <span>Open Email</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>

        {/* Bottom Architectural Footer Strip */}
        <div className="mt-16 pt-8 border-t border-white/25 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex flex-wrap items-center gap-6 font-sans-body text-sm text-white/85">
            {(
              [
                { id: 'home', label: 'Home' },
                { id: 'about', label: 'About' },
                { id: 'work', label: 'Work' },
                { id: 'services', label: 'Services' },
                { id: 'contact', label: 'Contact' },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className="hover:text-white underline-offset-4 hover:underline transition-colors cursor-pointer"
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <span className="font-mono-tech text-xs text-white/85">
              Oliyad® ©2026
            </span>
            <div className="flex items-center gap-3 font-sans-body text-xs text-white/75">
              <a
                href="https://github.com/oliyadabenet"
                target="_blank"
                rel="noreferrer"
                className="hover:text-white transition-colors"
              >
                GitHub
              </a>
              <span aria-hidden="true">·</span>
              <a
                href="https://www.linkedin.com/in/oliyad-abenet"
                target="_blank"
                rel="noreferrer"
                className="hover:text-white transition-colors"
              >
                LinkedIn
              </a>
            </div>
            <button
              type="button"
              onClick={onOpenPalette}
              className="inline-flex min-h-[42px] items-center gap-1.5 border border-white/30 px-3.5 py-2 font-mono-tech text-xs text-white hover:bg-[#0D0D0D] hover:border-[#0D0D0D] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>Quick Index (/ or ⌘K)</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('home')}
              data-testid="scroll-top-btn"
              className="inline-flex min-h-[42px] items-center gap-1.5 bg-[#0D0D0D] px-4 py-2 font-sans-body text-xs font-semibold text-white hover:bg-white hover:text-[#0D0D0D] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>Back to top</span>
              <ArrowUp className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
