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
          ? 'rounded-xl border border-sky-500/30 bg-slate-900/85 p-3.5'
          : 'rounded-xl border border-sky-300 bg-sky-50/60 p-3.5'
      }
    >
      <div className="mb-2.5 flex items-center justify-between">
        <div className="flex items-center text-xs font-bold uppercase tracking-wider text-sky-400">
          <Sparkles className="mr-1.5 h-3.5 w-3.5" />
          <span>Animation Mode</span>
          <Tooltip
            label="Pure-CSS & Canvas Animations"
            explanation="SVG styles animate with zero-JS Pure CSS. 3D Voxel animates on HTML5 Canvas. Both respect prefers-reduced-motion."
          />
        </div>
        <span className="rounded-full bg-sky-500/15 px-2 py-0.5 text-[10px] font-semibold text-sky-300">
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
              onClick={() => {
                update({ mode: card.id });
                if (card.id === 'build') {
                  onReplayBuild();
                }
              }}
              className={`rounded-xl border p-2.5 text-left transition ${
                active
                  ? isDark
                    ? 'border-sky-400 bg-sky-500/20'
                    : 'border-sky-600 bg-sky-100'
                  : isDark
                    ? 'border-slate-800 bg-slate-950/80 hover:border-slate-600'
                    : 'border-slate-200 bg-white hover:border-slate-400'
              }`}
            >
              <div className="mb-1 flex flex-col items-start gap-1">
                <span
                  className={`rounded px-1.5 py-0.5 font-mono text-[9px] uppercase ${
                    isDark ? 'bg-slate-800 text-sky-300' : 'bg-slate-200 text-sky-700'
                  }`}
                >
                  {card.badge}
                </span>
                <span className="whitespace-nowrap text-xs font-bold">{card.title}</span>
              </div>
              <p className={`text-[10px] leading-snug ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                {card.description}
              </p>
            </button>
          );
        })}
      </div>

      {/* Speed Slider */}
      <label className="mt-3 block text-[11px]">
        <span className="mb-1 flex justify-between text-slate-400">
          <span>Animation Speed</span>
          <strong className="font-mono text-sky-400">{animation.speed.toFixed(2)}x</strong>
        </span>
        <input
          type="range"
          min={0.25}
          max={2.5}
          step={0.25}
          value={animation.speed}
          onChange={(e) => update({ speed: Number(e.target.value) })}
          className="w-full accent-sky-400"
        />
      </label>

      {/* Build Controls */}
      {animation.mode === 'build' && (
        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 pt-2.5">
          <button
            type="button"
            onClick={onReplayBuild}
            className="inline-flex items-center gap-1.5 rounded-lg bg-sky-400 px-2.5 py-1.5 text-xs font-bold text-slate-950 hover:bg-sky-300"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Replay Build
          </button>
          <label className="flex cursor-pointer items-center gap-2 text-xs">
            <input
              type="checkbox"
              checked={animation.loopBuild}
              onChange={(e) => update({ loopBuild: e.target.checked })}
              className={`h-4 w-4 cursor-pointer rounded accent-sky-400 ${
                isDark ? 'studio-checkbox-dark' : ''
              }`}
            />
            Auto-Loop Build
          </label>
        </div>
      )}

      {/* 3D Voxel Particles Toggle */}
      {style === 'voxel-3d' && (
        <label className="mt-2.5 flex cursor-pointer items-center gap-2 border-t border-slate-800 pt-2.5 text-xs">
          <input
            type="checkbox"
            checked={animation.particles}
            onChange={(e) => update({ particles: e.target.checked })}
            className={`h-4 w-4 cursor-pointer rounded accent-sky-400 ${
              isDark ? 'studio-checkbox-dark' : ''
            }`}
          />
          Pixel Sparkles / Particles
        </label>
      )}
    </div>
  );
}
