import type { AnimationConfig, LogoStyle } from '@logoforge/logo-engine';
import { RotateCcw, Sparkles } from 'lucide-react';
import { getAnimationModeCards } from '../utils/exportHelpers';
import { Tooltip } from './Tooltip';

interface AnimationPanelProps {
  animation: AnimationConfig;
  style: LogoStyle;
  uiTheme: 'dark' | 'light';
  onChange: (next: AnimationConfig) => void;
  onReplayBuild: () => void;
}

/**
 * Interactive Animation Mode Controls for the Left Control Panel.
 * Displays 4 mode cards (`idle`, `build`, `showcase`, `hover`), speed slider,
 * Replay Build / Auto-Loop controls, and 3D Voxel particles toggle.
 */
export function AnimationPanel({
  animation,
  style,
  uiTheme,
  onChange,
  onReplayBuild,
}: AnimationPanelProps) {
  const isDark = uiTheme === 'dark';
  const cards = getAnimationModeCards();

  const update = (patch: Partial<AnimationConfig>) => onChange({ ...animation, ...patch });

  return (
    <div
      className={
        isDark
          ? 'rounded-xl border border-[#06F4FC]/30 bg-[#FFFFFF]/[0.04] p-3.5'
          : 'rounded-xl border border-[#8B3DDF]/30 bg-[#FFFFFF] p-3.5'
      }
    >
      <div className="mb-2.5 flex items-center justify-between">
        <div
          className={`flex items-center text-xs font-bold uppercase tracking-wider ${
            isDark ? 'text-[#06F4FC]' : 'text-[#8B3DDF]'
          }`}
        >
          <Sparkles className="mr-1.5 h-3.5 w-3.5" />
          <span>Animation Mode</span>
          <Tooltip
            label="Pure-CSS & Canvas Animations"
            explanation="SVG styles animate with zero-JS Pure CSS. 3D Voxel animates on HTML5 Canvas. Both respect prefers-reduced-motion."
          />
        </div>
        <span
          className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
            isDark ? 'bg-[#06F4FC]/15 text-[#06F4FC]' : 'bg-[#8B3DDF]/10 text-[#8B3DDF]'
          }`}
        >
          {style === 'voxel-3d' ? 'Canvas 3D' : 'Pure CSS'}
        </span>
      </div>

      {/* 4 Mode Cards */}
      <div className="grid grid-cols-2 gap-2">
        {cards.map((card) => {
          const active = animation.mode === card.id;
          return (
            <button
              key={card.id}
              type="button"
              aria-pressed={active}
              onClick={() => {
                update({ mode: card.id });
                if (card.id === 'build') {
                  onReplayBuild();
                }
              }}
              className={`min-h-[44px] rounded-xl border p-2.5 text-left transition lg:min-h-0 ${
                active
                  ? isDark
                    ? 'border-[#06F4FC] bg-[#06F4FC]/15'
                    : 'border-[#8B3DDF] bg-[#8B3DDF]/10'
                  : isDark
                    ? 'border-[#E5E7EB]/14 bg-[#020408] hover:border-[#E5E7EB]/35'
                    : 'border-[#E5E7EB] bg-[#F5F8FC] hover:border-[#020408]/35'
              }`}
            >
              <div className="mb-1 flex flex-col items-start gap-1">
                <span
                  className={`rounded px-1.5 py-0.5 font-mono text-[9px] uppercase ${
                    isDark
                      ? 'bg-[#FFFFFF]/10 text-[#06F4FC]'
                      : 'bg-[#8B3DDF]/15 text-[#8B3DDF]'
                  }`}
                >
                  {card.badge}
                </span>
                <span className="whitespace-nowrap text-xs font-bold">{card.title}</span>
              </div>
              <p
                className={`text-[10px] leading-snug ${
                  isDark ? 'text-[#E5E7EB]/65' : 'text-[#020408]/65'
                }`}
              >
                {card.description}
              </p>
            </button>
          );
        })}
      </div>

      {/* Speed Slider */}
      <label className="mt-3 block text-[11px]">
        <span
          className={`mb-1 flex justify-between ${
            isDark ? 'text-[#E5E7EB]/70' : 'text-[#020408]/70'
          }`}
        >
          <span>Animation Speed</span>
          <strong className={`font-mono ${isDark ? 'text-[#06F4FC]' : 'text-[#8B3DDF]'}`}>
            {animation.speed.toFixed(2)}x
          </strong>
        </span>
        <input
          type="range"
          min={0.25}
          max={2.5}
          step={0.25}
          value={animation.speed}
          onChange={(e) => update({ speed: Number(e.target.value) })}
          className={`min-h-[44px] w-full lg:min-h-0 ${isDark ? 'accent-[#06F4FC]' : 'accent-[#8B3DDF]'}`}
        />
      </label>

      {/* Build Controls */}
      {animation.mode === 'build' && (
        <div
          className={`mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t pt-2.5 ${
            isDark ? 'border-[#E5E7EB]/14' : 'border-[#E5E7EB]'
          }`}
        >
          <button
            type="button"
            onClick={onReplayBuild}
            className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-bold transition lg:min-h-0 ${
              isDark
                ? 'bg-[#06F4FC] text-[#020408] hover:bg-[#00D4E8]'
                : 'bg-[#8B3DDF] text-[#FFFFFF] hover:bg-[#AA5FFA]'
            }`}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Replay Build
          </button>
          <label className="flex min-h-[44px] cursor-pointer items-center gap-2 text-xs lg:min-h-0">
            <input
              type="checkbox"
              checked={animation.loopBuild}
              onChange={(e) => update({ loopBuild: e.target.checked })}
              className={`h-4 w-4 cursor-pointer rounded ${
                isDark ? 'studio-checkbox-dark' : 'studio-checkbox-light'
              }`}
            />
            Auto-Loop Build
          </label>
        </div>
      )}

      {/* 3D Voxel Particles Toggle */}
      {style === 'voxel-3d' && (
        <label
          className={`mt-2.5 flex min-h-[44px] cursor-pointer items-center gap-2 border-t pt-2.5 text-xs lg:min-h-0 ${
            isDark ? 'border-[#E5E7EB]/14' : 'border-[#E5E7EB]'
          }`}
        >
          <input
            type="checkbox"
            checked={animation.particles}
            onChange={(e) => update({ particles: e.target.checked })}
            className={`h-4 w-4 cursor-pointer rounded ${
              isDark ? 'studio-checkbox-dark' : 'studio-checkbox-light'
            }`}
          />
          Pixel Sparkles / Particles
        </label>
      )}
    </div>
  );
}
