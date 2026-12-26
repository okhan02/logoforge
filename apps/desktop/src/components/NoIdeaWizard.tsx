import { renderLogoSvg, type LogoConfig } from '@logoforge/logo-engine';
import { ArrowLeft, ArrowRight, Check, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  generateWizardRecommendations,
  type WizardCategory,
  type WizardVibe,
} from '../utils/wizardRecommendations';
import { BrandMonogram, BrandWordmark } from './BrandLockup';
import { SafeSvg } from './SafeSvg';

interface NoIdeaWizardProps {
  open: boolean;
  uiTheme: 'dark' | 'light';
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
  uiTheme,
  initialBrandName,
  initialBrandAccent,
  initialTagline,
  onClose,
  onSelectConfig,
}: NoIdeaWizardProps) {
  const isDark = uiTheme === 'dark';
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

  const headingCls = isDark ? 'text-[#06F4FC]' : 'text-[#8B3DDF]';
  const mutedCls = isDark ? 'text-[#E5E7EB]/65' : 'text-[#020408]/65';
  const inputCls = isDark
    ? 'w-full rounded-xl border border-[#E5E7EB]/20 bg-[#020408] px-3 py-2 text-sm text-[#FFFFFF] focus:border-[#06F4FC] focus:outline-none'
    : 'w-full rounded-xl border border-[#E5E7EB] bg-[#F5F8FC] px-3 py-2 text-sm text-[#020408] focus:border-[#8B3DDF] focus:outline-none';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="No-Idea Logo Wizard"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#020408]/80 p-4 backdrop-blur-sm"
    >
      <div
        className={`w-full max-w-3xl rounded-2xl border p-6 shadow-2xl ${
          isDark
            ? 'border-[#E5E7EB]/20 bg-[#020408] text-[#FFFFFF]'
            : 'border-[#E5E7EB] bg-[#FFFFFF] text-[#020408]'
        }`}
      >
        {/* Branded Header */}
        <div
          className={`mb-5 flex items-center justify-between border-b pb-3 ${
            isDark ? 'border-[#E5E7EB]/14' : 'border-[#E5E7EB]'
          }`}
        >
          <div className="flex items-center gap-3">
            <BrandMonogram uiTheme={uiTheme} sizeClass="h-8 w-8" />
            <div>
              <h2 className="flex flex-wrap items-baseline gap-1.5 text-base font-bold">
                <BrandWordmark uiTheme={uiTheme} className="text-base" />
                <span>No-Idea Wizard — Step {step} of 4</span>
              </h2>
              <p className={`text-xs ${mutedCls}`}>
                Answer 3 quick questions and pick your favorite starting logo
              </p>
            </div>
          </div>
          <button
            type="button"
            aria-label="Close Wizard"
            onClick={onClose}
            className={`rounded-lg p-1.5 transition ${
              isDark
                ? 'text-[#E5E7EB]/70 hover:bg-[#FFFFFF]/10 hover:text-[#FFFFFF]'
                : 'text-[#020408]/70 hover:bg-[#F5F8FC] hover:text-[#020408]'
            }`}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Step 1: Brand Name */}
        {step === 1 && (
          <div className="space-y-3">
            <h3 className={`text-sm font-semibold ${headingCls}`}>
              1. What is your app, website, or brand called?
            </h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="block text-xs">
                <span className={`mb-1 block ${mutedCls}`}>Main Brand Name</span>
                <input
                  type="text"
                  value={brandName}
                  onChange={(e) => setBrandName(e.target.value)}
                  placeholder="e.g., NOVA"
                  className={inputCls}
                />
              </label>
              <label className="block text-xs">
                <span className={`mb-1 block ${mutedCls}`}>Second Word (Optional)</span>
                <input
                  type="text"
                  value={brandAccent}
                  onChange={(e) => setBrandAccent(e.target.value)}
                  placeholder="e.g., LABS"
                  className={inputCls}
                />
              </label>
            </div>
            <label className="block text-xs">
              <span className={`mb-1 block ${mutedCls}`}>Short Tagline (Optional)</span>
              <input
                type="text"
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
                placeholder="e.g., OPEN STUDIO"
                className={inputCls}
              />
            </label>
          </div>
        )}

        {/* Step 2: Category */}
        {step === 2 && (
          <div>
            <h3 className={`mb-3 text-sm font-semibold ${headingCls}`}>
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
                      ? isDark
                        ? 'border-[#06F4FC] bg-[#06F4FC]/15'
                        : 'border-[#8B3DDF] bg-[#8B3DDF]/10'
                      : isDark
                        ? 'border-[#E5E7EB]/14 bg-[#FFFFFF]/[0.035] hover:border-[#E5E7EB]/35'
                        : 'border-[#E5E7EB] bg-[#F5F8FC] hover:border-[#020408]/35'
                  }`}
                >
                  <div className="text-sm font-semibold">{c.label}</div>
                  <div className={`text-xs ${mutedCls}`}>{c.hint}</div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 3: Visual Vibe */}
        {step === 3 && (
          <div>
            <h3 className={`mb-3 text-sm font-semibold ${headingCls}`}>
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
                      ? isDark
                        ? 'border-[#06F4FC] bg-[#06F4FC]/15'
                        : 'border-[#8B3DDF] bg-[#8B3DDF]/10'
                      : isDark
                        ? 'border-[#E5E7EB]/14 bg-[#FFFFFF]/[0.035] hover:border-[#E5E7EB]/35'
                        : 'border-[#E5E7EB] bg-[#F5F8FC] hover:border-[#020408]/35'
                  }`}
                >
                  <div className="text-sm font-semibold">{v.label}</div>
                  <div className={`text-xs ${mutedCls}`}>{v.hint}</div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 4: 3 Curated Picks */}
        {step === 4 && (
          <div>
            <h3 className={`mb-3 text-sm font-semibold ${headingCls}`}>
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
                    className={`flex flex-col justify-between rounded-xl border p-3 text-left transition ${
                      isDark
                        ? 'border-[#E5E7EB]/18 bg-[#FFFFFF]/[0.035] hover:border-[#06F4FC] hover:bg-[#FFFFFF]/[0.06]'
                        : 'border-[#E5E7EB] bg-[#F5F8FC] hover:border-[#8B3DDF] hover:bg-[#FFFFFF]'
                    }`}
                  >
                    <div>
                      <div className="mb-2 flex items-center justify-between gap-2">
                        <span className="text-xs font-bold">{pick.title}</span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                            isDark
                              ? 'bg-[#06F4FC]/15 text-[#06F4FC]'
                              : 'bg-[#8B3DDF]/15 text-[#8B3DDF]'
                          }`}
                        >
                          {pick.badge}
                        </span>
                      </div>
                      <div className="stage-dark-grid mb-2.5 flex h-28 items-center justify-center overflow-hidden rounded-lg border border-[#E5E7EB]/14 p-2">
                        <SafeSvg
                          svg={previewSvg.svg}
                          className="flex max-h-full max-w-full items-center justify-center [&>svg]:max-h-24 [&>svg]:w-auto"
                        />
                      </div>
                      <p className={`text-[11px] leading-snug ${mutedCls}`}>{pick.reason}</p>
                    </div>
                    <span
                      className={`mt-3 inline-flex items-center gap-1 text-xs font-semibold ${headingCls}`}
                    >
                      <Check className="h-3.5 w-3.5" /> Use This Design
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Footer Navigation */}
        <div
          className={`mt-6 flex items-center justify-between border-t pt-4 ${
            isDark ? 'border-[#E5E7EB]/14' : 'border-[#E5E7EB]'
          }`}
        >
          <button
            type="button"
            disabled={step === 1}
            onClick={() => setStep((s) => (s > 1 ? ((s - 1) as 1 | 2 | 3 | 4) : s))}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-medium transition disabled:opacity-40 ${
              isDark
                ? 'border-[#E5E7EB]/20 text-[#F5F8FC]/85 hover:bg-[#FFFFFF]/10'
                : 'border-[#E5E7EB] text-[#020408]/85 hover:bg-[#F5F8FC]'
            }`}
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back
          </button>

          {step < 4 ? (
            <button
              type="button"
              onClick={() => setStep((s) => (s < 4 ? ((s + 1) as 1 | 2 | 3 | 4) : s))}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition ${
                isDark
                  ? 'bg-[#06F4FC] text-[#020408] hover:bg-[#00D4E8]'
                  : 'bg-[#8B3DDF] text-[#FFFFFF] hover:bg-[#AA5FFA]'
              }`}
            >
              Next <ArrowRight className="h-3.5 w-3.5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onClose}
              className={`rounded-xl border px-4 py-2 text-xs font-medium transition ${
                isDark
                  ? 'border-[#E5E7EB]/20 text-[#F5F8FC]/85 hover:bg-[#FFFFFF]/10'
                  : 'border-[#E5E7EB] text-[#020408]/85 hover:bg-[#F5F8FC]'
              }`}
            >
              Close
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
