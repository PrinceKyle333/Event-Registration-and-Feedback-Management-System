import React, { useState } from 'react';
import { ChevronDown, HelpCircle, X, ArrowRight, ArrowLeft, MousePointerClick } from 'lucide-react';
import { User } from '../types';
import { GETTING_STARTED, PAGE_FAQ, FaqItem } from '../help/helpContent';

const guideKey = (userId: number) => `event-portal-guide-done-${userId}`;

/** True when this user has not finished or dismissed the getting-started guide on this browser. */
export const shouldShowGuide = (userId: number) => {
  try {
    return localStorage.getItem(guideKey(userId)) !== '1';
  } catch {
    return false;
  }
};

const markGuideDone = (userId: number) => {
  try {
    localStorage.setItem(guideKey(userId), '1');
  } catch {
    /* guide will just show again next time */
  }
};

interface HelpGuideProps {
  user: User;
  onClose: () => void;
  /** Opens a sidebar page; the guide stays open beside it. */
  onNavigate: (module: string) => void;
  /** Reports the page the current step points to, so the sidebar can highlight it. */
  onHighlight: (module: string | null) => void;
}

/**
 * Step-by-step "Getting started" walkthrough. It floats in the corner instead of
 * covering the page, so users can follow each "click this" instruction while reading it.
 */
export const HelpGuide: React.FC<HelpGuideProps> = ({ user, onClose, onNavigate, onHighlight }) => {
  const steps = GETTING_STARTED[user.role];
  const [index, setIndex] = useState(0);
  const [minimized, setMinimized] = useState(false);
  const step = steps[index];
  const isLast = index === steps.length - 1;

  React.useEffect(() => {
    onHighlight(step.module);
    return () => onHighlight(null);
  }, [step.module]);

  const finish = () => {
    markGuideDone(user.user_id);
    onHighlight(null);
    onClose();
  };

  const go = (next: number) => {
    setIndex(next);
    onNavigate(steps[next].module);
  };

  if (minimized) {
    return (
      <button
        onClick={() => setMinimized(false)}
        className="no-print fixed bottom-5 right-5 z-40 flex items-center gap-2 bg-[#00491E] hover:bg-[#02681E] text-white text-xs font-bold px-4 py-3 rounded-full shadow-2xl border-2 border-[#FFC600]"
      >
        <HelpCircle size={16} className="text-[#FFC600]" />
        Getting started · step {index + 1} of {steps.length}
      </button>
    );
  }

  return (
    <div
      role="dialog"
      aria-label="Getting started guide"
      className="no-print fixed bottom-5 right-5 z-40 w-[min(380px,calc(100vw-2.5rem))] bg-white rounded-2xl shadow-2xl border border-stone-200 overflow-hidden animate-auth-in"
    >
      <div className="bg-[#00491E] text-white px-5 py-3 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="text-[10px] font-black uppercase tracking-wider text-[#FFC600]">
            Getting started · Step {index + 1} of {steps.length}
          </div>
          <div className="font-bold text-sm truncate">{step.title}</div>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <button onClick={() => setMinimized(true)} title="Minimize" className="p-1 rounded hover:bg-white/10">
            <ChevronDown size={16} />
          </button>
          <button onClick={finish} title="Close guide" className="p-1 rounded hover:bg-white/10">
            <X size={16} />
          </button>
        </div>
      </div>

      {/* Progress */}
      <div className="flex gap-1 px-5 pt-3">
        {steps.map((_, i) => (
          <button
            key={i}
            onClick={() => go(i)}
            aria-label={`Go to step ${i + 1}`}
            className={`h-1.5 flex-1 rounded-full transition-colors ${i <= index ? 'bg-[#00491E]' : 'bg-stone-200'}`}
          />
        ))}
      </div>

      <div className="px-5 py-4 space-y-3 max-h-[50vh] overflow-y-auto">
        <p className="text-xs text-stone-600 leading-relaxed">{step.intro}</p>
        <ol className="space-y-2">
          {step.actions.map((action, i) => (
            <li key={i} className="flex gap-2.5 text-xs text-stone-800 leading-relaxed">
              <span className="w-5 h-5 rounded-full bg-[#FFC600] text-stone-950 font-black text-[10px] flex items-center justify-center shrink-0">
                {i + 1}
              </span>
              <span>{action}</span>
            </li>
          ))}
        </ol>
        <button
          onClick={() => onNavigate(step.module)}
          className="w-full flex items-center justify-center gap-1.5 py-2 text-xs font-bold text-[#00491E] bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg"
        >
          <MousePointerClick size={14} />
          Open this page
        </button>
      </div>

      <div className="px-5 py-3 border-t border-stone-100 flex items-center justify-between gap-2">
        <button onClick={finish} className="text-[11px] font-semibold text-stone-500 hover:text-stone-800">
          Skip guide
        </button>
        <div className="flex items-center gap-2">
          {index > 0 && (
            <button
              onClick={() => go(index - 1)}
              className="px-3 py-1.5 text-xs font-bold text-stone-700 bg-stone-100 hover:bg-stone-200 rounded-lg flex items-center gap-1"
            >
              <ArrowLeft size={13} />
              Back
            </button>
          )}
          {isLast ? (
            <button onClick={finish} className="px-4 py-1.5 text-xs font-bold text-stone-950 bg-[#FFC600] hover:bg-amber-400 rounded-lg">
              Finish
            </button>
          ) : (
            <button
              onClick={() => go(index + 1)}
              className="px-4 py-1.5 text-xs font-bold text-white bg-[#00491E] hover:bg-[#02681E] rounded-lg flex items-center gap-1"
            >
              Next
              <ArrowRight size={13} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

interface FaqListProps {
  items: FaqItem[];
  title?: string;
  id?: string;
}

/** Accordion of questions and answers. */
export const FaqList: React.FC<FaqListProps> = ({ items, title = 'Frequently asked questions', id }) => {
  const [open, setOpen] = useState<number | null>(null);
  if (items.length === 0) return null;
  return (
    <section id={id} className="no-print bg-white rounded-2xl border border-stone-200 shadow-xs overflow-hidden scroll-mt-6">
      <div className="px-5 py-4 border-b border-stone-100 flex items-center gap-2">
        <HelpCircle size={18} className="text-[#00491E]" />
        <h3 className="text-xs sm:text-sm font-extrabold tracking-wider uppercase text-stone-900">{title}</h3>
      </div>
      <div className="divide-y divide-stone-100">
        {items.map((item, idx) => {
          const isOpen = open === idx;
          return (
            <div key={item.q}>
              <button
                onClick={() => setOpen(isOpen ? null : idx)}
                aria-expanded={isOpen}
                className="w-full px-5 py-3 flex items-center justify-between gap-4 text-left text-xs font-bold text-stone-800 hover:bg-stone-50"
              >
                <span>{item.q}</span>
                <ChevronDown size={16} className={`shrink-0 text-stone-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
              </button>
              {isOpen && <p className="px-5 pb-4 -mt-1 text-xs text-stone-600 leading-relaxed">{item.a}</p>}
            </div>
          );
        })}
      </div>
    </section>
  );
};

/** FAQ for the page the user is currently on. */
export const PageFaq: React.FC<{ module: string }> = ({ module }) => (
  <FaqList key={module} id="page-faq" items={PAGE_FAQ[module] ?? []} />
);
