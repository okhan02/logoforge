import { HelpCircle } from 'lucide-react';
import { useState } from 'react';

interface TooltipProps {
  label: string;
  explanation: string;
}

/**
 * Beginner-friendly `?` tooltip explaining design terms in plain English.
 * Opens on hover or keyboard focus for WCAG accessibility.
 */
export function Tooltip({ label, explanation }: TooltipProps) {
  const [open, setOpen] = useState(false);

  return (
    <span className="relative inline-flex items-center">
      <button
        type="button"
        aria-label={`Explain ${label}`}
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onClick={() => setOpen((prev) => !prev)}
        className="ml-1.5 inline-flex h-4 w-4 items-center justify-center rounded-full text-slate-400 transition-colors hover:text-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-400"
      >
        <HelpCircle className="h-3.5 w-3.5" />
      </button>
      {open && (
        <span
          role="tooltip"
          className="absolute bottom-full left-1/2 z-50 mb-2 w-60 -translate-x-1/2 rounded-lg border border-slate-700 bg-slate-900 p-2.5 text-xs font-normal leading-relaxed text-slate-200 shadow-xl"
        >
          <strong className="mb-0.5 block text-sky-300">{label}</strong>
          {explanation}
        </span>
      )}
    </span>
  );
}
