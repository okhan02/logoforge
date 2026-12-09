import { renderLogoSvg, type LogoConfig } from '@logoforge/logo-engine';
import { ArrowLeft, ArrowRight, Check, Sparkles, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  generateWizardRecommendations,
  type WizardCategory,
  type WizardVibe,
} from '../utils/wizardRecommendations';

interface NoIdeaWizardProps {
  open: boolean;
  initialBrandName: string;
  initialBrandAccent: string;
  initialTagline: string;
  onClose: () => void;
  onSelectConfig: (config: LogoConfig) => void;
}

const CATEGORIES: Array<{ id: WizardCategory; label: string; hint: string }> = [
  { id: 'tech-saas', label: 'Tech / App / SaaS', hint: 'Software, AI tools, developer platforms' },
  { id: 'gaming-creative', label: 'Gaming / Creative', hint: 'Games, streaming, indie studios' },
  { id: 'finance-trust', label: 'Finance / Security', hint: 'Fintech, business, consulting' },
  { id: 'minimal-luxury', label: 'Minimal / Luxury', hint: 'Design brands, fashion, editorial' },
  { id: 'eco-wellness', label: 'Eco / Wellness', hint: 'Health, nature, sustainability' },
  { id: 'personal-creator', label: 'Personal / Creator', hint: 'Portfolios, newsletters, makers' },
];

const VIBES: Array<{ id: WizardVibe; label: string; hint: string }> = [
  { id: 'clean-modern', label: 'Clean & Modern', hint: 'Smooth gradients & friendly sans-serif' },
  { id: 'geometric-tech', label: 'Geometric Tech', hint: 'Sharp grid symmetry & precision' },
  { id: 'retro-pixel', label: '16-Bit Pixel Art', hint: 'Crisp retro sprites & bitmap font' },
  { id: 'voxel-3d', label: '3D Voxel Blocks', hint: 'Interactive 3D extruded blocks' },
  { id: 'classic-editorial', label: 'Classic Vintage', hint: 'Timeless serif & emblem rings' },
];

/**
 * Interactive 4-Step Guided "No-Idea Wizard" modal for beginners.
 * Produces 3 tailored live-rendered LogoForge picks that load into the Studio on click.
 */
export function NoIdeaWizard({
  open,
  initialBrandName,
  initialBrandAccent,
  initialTagline,
  onClose,
  onSelectConfig,
}: NoIdeaWizardProps) {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [brandName, setBrandName] = useState(initialBrandName || 'NOVA');
  const [brandAccent, setBrandAccent] = useState(initialBrandAccent || 'LABS');
  const [tagline, setTagline] = useState(initialTagline || 'BUILD FAST');
  const [category, setCategory] = useState<WizardCategory>('tech-saas');
  const [vibe, setVibe] = useState<WizardVibe>('clean-modern');

  const picks = useMemo(
    () =>
      generateWizardRecommendations({
        brandName,
        brandAccent,
        tagline,
        category,
        vibe,
      }),
    [brandName, brandAccent, tagline, category, vibe],
  );

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="No-Idea Logo Wizard"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm"
    >
      <div className="w-full max-w-3xl rounded-2xl border border-slate-700 bg-[#0F172A] p-6 text-slate-100 shadow-2xl">
        {/* Header */}
        <div className="mb-5 flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-sky-400" />
            <div>
              <h2 className="text-base font-bold">No-Idea Wizard — Step {step} of 4</h2>
              <p className="text-xs text-slate-400">
                Answer 3 quick questions and pick your favorite starting logo
              </p>
            </div>
          </div>
          <button
            type="button"
            aria-label="Close Wizard"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Step 1: Brand Name */}
        {step === 1 && (
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-sky-300">
              1. What is your app, website, or brand called?
            </h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="block text-xs">
                <span className="mb-1 block text-slate-400">Main Brand Name</span>
                <input
                  type="text"
                  value={brandName}
                  onChange={(e) => setBrandName(e.target.value)}
                  placeholder="e.g., NOVA"
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-sky-400 focus:outline-none"
                />
              </label>
              <label className="block text-xs">
                <span className="mb-1 block text-slate-400">Second Word (Optional)</span>
                <input
                  type="text"
                  value={brandAccent}
                  onChange={(e) => setBrandAccent(e.target.value)}
                  placeholder="e.g., LABS"
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-sky-400 focus:outline-none"
                />
              </label>
            </div>
            <label className="block text-xs">
              <span className="mb-1 block text-slate-400">Short Tagline (Optional)</span>
              <input
                type="text"
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
                placeholder="e.g., OPEN STUDIO"
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-sky-400 focus:outline-none"
              />
            </label>
          </div>
        )}

        {/* Step 2: Category */}
        {step === 2 && (
          <div>
            <h3 className="mb-3 text-sm font-semibold text-sky-300">
              2. What kind of project is this?
            </h3>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {CATEGORIES.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setCategory(c.id)}
                  className={`rounded-xl border p-3 text-left transition ${
                    category === c.id
                      ? 'border-sky-400 bg-sky-500/15'
                      : 'border-slate-800 bg-slate-950/70 hover:border-slate-600'
                  }`}
                >
                  <div className="text-sm font-semibold">{c.label}</div>
                  <div className="text-xs text-slate-400">{c.hint}</div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 3: Visual Vibe */}
        {step === 3 && (
          <div>
            <h3 className="mb-3 text-sm font-semibold text-sky-300">
              3. Which visual style feels right?
            </h3>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {VIBES.map((v) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setVibe(v.id)}
                  className={`rounded-xl border p-3 text-left transition ${
                    vibe === v.id
                      ? 'border-sky-400 bg-sky-500/15'
                      : 'border-slate-800 bg-slate-950/70 hover:border-slate-600'
                  }`}
                >
                  <div className="text-sm font-semibold">{v.label}</div>
                  <div className="text-xs text-slate-400">{v.hint}</div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 4: 3 Curated Picks */}
        {step === 4 && (
          <div>
            <h3 className="mb-3 text-sm font-semibold text-sky-300">
              4. Click any design to load it into LogoForge Studio
            </h3>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              {picks.map((pick) => {
                const previewSvg = renderLogoSvg({
                  ...pick.config,
                  theme: 'dark',
                });
                return (
                  <button
                    key={pick.id}
                    type="button"
                    onClick={() => {
                      onSelectConfig(pick.config);
                      onClose();
                    }}
                    className="flex flex-col justify-between rounded-xl border border-slate-700 bg-slate-950 p-3 text-left transition hover:border-sky-400 hover:bg-slate-900"
                  >
                    <div>
                      <div className="mb-2 flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-white">{pick.title}</span>
                        <span className="rounded-full bg-sky-500/15 px-2 py-0.5 text-[10px] font-semibold text-sky-300">
                          {pick.badge}
                        </span>
                      </div>
                      <div className="stage-dark-grid mb-2.5 flex h-28 items-center justify-center overflow-hidden rounded-lg border border-slate-800 p-2">
                        <div
                          className="flex max-h-full max-w-full items-center justify-center [&>svg]:max-h-24 [&>svg]:w-auto"
                          dangerouslySetInnerHTML={{ __html: previewSvg.svg }}
                        />
                      </div>
                      <p className="text-[11px] leading-snug text-slate-400">{pick.reason}</p>
                    </div>
                    <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-sky-400">
                      <Check className="h-3.5 w-3.5" /> Use This Design
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Footer Navigation */}
        <div className="mt-6 flex items-center justify-between border-t border-slate-800 pt-4">
          <button
            type="button"
            disabled={step === 1}
            onClick={() => setStep((s) => (s > 1 ? ((s - 1) as 1 | 2 | 3 | 4) : s))}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 px-3.5 py-2 text-xs font-medium text-slate-300 hover:bg-slate-800 disabled:opacity-40"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back
          </button>

          {step < 4 ? (
            <button
              type="button"
              onClick={() => setStep((s) => (s < 4 ? ((s + 1) as 1 | 2 | 3 | 4) : s))}
              className="inline-flex items-center gap-1.5 rounded-xl bg-sky-400 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-sky-300"
            >
              Next <ArrowRight className="h-3.5 w-3.5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-700 px-4 py-2 text-xs font-medium text-slate-300 hover:bg-slate-800"
            >
              Close
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
