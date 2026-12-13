import { renderLogoSvg, type LogoConfig } from '@logoforge/logo-engine';
import { RotateCcw } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { VoxelViewport } from './VoxelViewport';

type StageBackground = 'dark-grid' | 'light' | 'checker' | 'transparent';

interface PreviewStageProps {
  config: LogoConfig;
  uiTheme: 'dark' | 'light';
  replayToken: number;
  onReplayBuild: () => void;
  onChangeLogoTheme: (theme: 'dark' | 'light') => void;
}

const SIZE_PRESETS = [16, 32, 64, 128, 256, 380] as const;

/**
 * Center Live Preview Stage with background switchers, size presets (16px to 380px),
 * scale slider, animation hover/replay hints, and 3D Voxel Canvas support.
 */
export function PreviewStage({
  config,
  uiTheme,
  replayToken,
  onReplayBuild,
  onChangeLogoTheme,
}: PreviewStageProps) {
  const isDarkUi = uiTheme === 'dark';
  const [stageBg, setStageBg] = useState<StageBackground>(
    config.theme === 'light' ? 'light' : 'dark-grid',
  );
  const [previewWidth, setPreviewWidth] = useState<number>(256);

  // Keep stage background in sync when Logo Theme Variant changes in ControlPanel
  useEffect(() => {
    setStageBg((prev) => {
      if (config.theme === 'light' && prev === 'dark-grid') return 'light';
      if (config.theme === 'dark' && prev === 'light') return 'dark-grid';
      return prev;
    });
  }, [config.theme]);

  const svgResult = useMemo(() => renderLogoSvg(config), [config]);

  const stageClass =
    stageBg === 'dark-grid'
      ? 'stage-dark-grid border-slate-800'
      : stageBg === 'light'
        ? 'bg-white border-slate-300'
        : stageBg === 'checker'
          ? 'stage-checker border-slate-700'
          : 'stage-transparent border-slate-700';

  const handleBackgroundClick = (bg: StageBackground) => {
    setStageBg(bg);
    if (bg === 'light') {
      onChangeLogoTheme('light');
    } else if (bg === 'dark-grid') {
      onChangeLogoTheme('dark');
    }
  };

  return (
    <div className="flex w-full min-w-0 max-w-full flex-1 flex-col p-5">
      {/* Stage Toolbar */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <span
            className={`mr-1 text-xs font-medium ${isDarkUi ? 'text-slate-400' : 'text-slate-600'}`}
          >
            Stage:
          </span>
          {(
            [
              { id: 'dark-grid', label: 'Dark Grid' },
              { id: 'light', label: 'Light' },
              { id: 'checker', label: 'Checker' },
              { id: 'transparent', label: 'Transparent' },
            ] as const
          ).map((bg) => (
            <button
              key={bg.id}
              type="button"
              onClick={() => handleBackgroundClick(bg.id)}
              className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                stageBg === bg.id
                  ? isDarkUi
                    ? 'border-sky-400 bg-sky-500/20 text-sky-300 font-semibold'
                    : 'border-sky-600 bg-sky-50 text-sky-700 font-semibold'
                  : isDarkUi
                    ? 'border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500'
                    : 'border-slate-300 bg-white text-slate-700 hover:border-slate-400'
              }`}
            >
              {bg.label}
            </button>
          ))}
        </div>

        {/* Size Presets */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span
            className={`mr-1 text-xs font-medium ${isDarkUi ? 'text-slate-400' : 'text-slate-600'}`}
          >
            Size:
          </span>
          {SIZE_PRESETS.map((sz) => (
            <button
              key={sz}
              type="button"
              onClick={() => setPreviewWidth(sz)}
              className={`rounded-lg border px-2 py-1 text-xs font-mono transition ${
                previewWidth === sz
                  ? isDarkUi
                    ? 'border-sky-400 bg-sky-500/20 text-sky-300 font-bold'
                    : 'border-sky-600 bg-sky-50 text-sky-700 font-bold'
                  : isDarkUi
                    ? 'border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500'
                    : 'border-slate-300 bg-white text-slate-700 hover:border-slate-400'
              }`}
            >
              {sz}px
            </button>
          ))}
        </div>
      </div>

      {/* Main Preview Canvas */}
      <div
        className={`relative flex min-h-[340px] flex-1 flex-col items-center justify-center rounded-2xl border p-6 transition-colors ${stageClass}`}
      >
        {/* Top-Left Animation Hint */}
        {config.animation.enabled && (
          <div className="absolute left-4 top-4 flex items-center gap-2">
            {config.animation.mode === 'hover' && (
              <span
                className={`rounded-full border px-3 py-1 text-[11px] font-semibold ${
                  stageBg === 'light'
                    ? 'border-amber-600/40 bg-amber-100 text-amber-800'
                    : 'border-amber-400/40 bg-amber-500/15 text-amber-300'
                }`}
              >
                Hover over logo to trigger
              </span>
            )}
            {config.animation.mode === 'build' && (
              <button
                type="button"
                onClick={onReplayBuild}
                className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-[11px] font-semibold ${
                  stageBg === 'light'
                    ? 'border-sky-600/40 bg-sky-100 text-sky-800 hover:bg-sky-200'
                    : 'border-sky-400/40 bg-sky-500/15 text-sky-300 hover:bg-sky-500/25'
                }`}
              >
                <RotateCcw className="h-3 w-3" />
                Replay Build
              </button>
            )}
          </div>
        )}

        {/* Top-Right HUD */}
        <div className="absolute right-4 top-4 flex items-center gap-2">
          <span className="rounded-full border border-slate-700/80 bg-slate-900/85 px-2.5 py-1 font-mono text-[11px] text-sky-300">
            {config.style === 'voxel-3d'
              ? `3D Voxel • Depth ${config.voxelDepth}`
              : `${svgResult.width}×${svgResult.height} viewBox • ${svgResult.clearSpacePx}px clear space`}
          </span>
        </div>

        {config.style === 'voxel-3d' ? (
          <VoxelViewport config={config} replayToken={replayToken} scalePx={previewWidth} />
        ) : (
          <div
            key={`${replayToken}-${config.animation.enabled}-${config.animation.mode}-${config.animation.speed}-${config.animation.loopBuild}`}
            style={{ width: `${previewWidth}px`, maxWidth: '100%' }}
            className="flex items-center justify-center p-2 transition-all duration-150 [&>svg]:h-auto [&>svg]:w-full"
            dangerouslySetInnerHTML={{ __html: svgResult.svg }}
          />
        )}
      </div>

      {/* Bottom Scale Slider */}
      <div className="mt-3 flex items-center gap-3">
        <span className={`text-xs ${isDarkUi ? 'text-slate-400' : 'text-slate-600'}`}>
          Preview Scale:
        </span>
        <input
          type="range"
          aria-label="Preview Scale"
          min={16}
          max={420}
          step={4}
          value={previewWidth}
          onChange={(e) => setPreviewWidth(Number(e.target.value))}
          className="flex-1 accent-sky-400"
        />
        <span
          className={`w-14 text-right font-mono text-xs font-semibold ${
            isDarkUi ? 'text-sky-400' : 'text-sky-700'
          }`}
        >
          {previewWidth}px
        </span>
      </div>
    </div>
  );
}
