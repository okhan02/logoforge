import { renderLogoSvg, type LogoConfig } from '@logoforge/logo-engine';
import { RotateCcw } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { SafeSvg } from './SafeSvg';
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

  // Keep stage background in sync when Logo Theme Variant or Studio Day/Night changes
  useEffect(() => {
    setStageBg(config.theme === 'light' ? 'light' : 'dark-grid');
  }, [config.theme]);

  const svgResult = useMemo(() => renderLogoSvg(config), [config]);

  const stageClass =
    stageBg === 'dark-grid'
      ? 'stage-dark-grid border-[#E5E7EB]/14'
      : stageBg === 'light'
        ? 'bg-[#FFFFFF] border-[#E5E7EB]'
        : stageBg === 'checker'
          ? 'stage-checker border-[#E5E7EB]/20'
          : 'stage-transparent border-[#E5E7EB]/20';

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
            className={`mr-1 text-xs font-medium ${
              isDarkUi ? 'text-[#E5E7EB]/65' : 'text-[#020408]/65'
            }`}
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
              aria-pressed={stageBg === bg.id}
              onClick={() => handleBackgroundClick(bg.id)}
              className={`min-h-[44px] rounded-lg border px-2.5 py-1 text-xs font-medium transition lg:min-h-0 ${
                stageBg === bg.id
                  ? isDarkUi
                    ? 'border-[#06F4FC] bg-[#06F4FC]/15 text-[#06F4FC] font-semibold'
                    : 'border-[#8B3DDF] bg-[#8B3DDF]/10 text-[#8B3DDF] font-semibold'
                  : isDarkUi
                    ? 'border-[#E5E7EB]/18 bg-[#FFFFFF]/[0.035] text-[#F5F8FC]/80 hover:border-[#E5E7EB]/40'
                    : 'border-[#E5E7EB] bg-[#FFFFFF] text-[#020408]/80 hover:border-[#020408]/35'
              }`}
            >
              {bg.label}
            </button>
          ))}
        </div>

        {/* Size Presets */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span
            className={`mr-1 text-xs font-medium ${
              isDarkUi ? 'text-[#E5E7EB]/65' : 'text-[#020408]/65'
            }`}
          >
            Size:
          </span>
          {SIZE_PRESETS.map((sz) => (
            <button
              key={sz}
              type="button"
              aria-pressed={previewWidth === sz}
              onClick={() => setPreviewWidth(sz)}
              className={`min-h-[44px] rounded-lg border px-2 py-1 text-xs font-mono transition lg:min-h-0 ${
                previewWidth === sz
                  ? isDarkUi
                    ? 'border-[#06F4FC] bg-[#06F4FC]/15 text-[#06F4FC] font-bold'
                    : 'border-[#8B3DDF] bg-[#8B3DDF]/10 text-[#8B3DDF] font-bold'
                  : isDarkUi
                    ? 'border-[#E5E7EB]/18 bg-[#FFFFFF]/[0.035] text-[#F5F8FC]/80 hover:border-[#E5E7EB]/40'
                    : 'border-[#E5E7EB] bg-[#FFFFFF] text-[#020408]/80 hover:border-[#020408]/35'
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
                    ? 'border-[#FB674C]/40 bg-[#FF895D]/15 text-[#020408]'
                    : 'border-[#FF895D]/40 bg-[#FF895D]/15 text-[#FF895D]'
                }`}
              >
                Hover over logo to trigger
              </span>
            )}
            {config.animation.mode === 'build' && (
              <button
                type="button"
                onClick={onReplayBuild}
                className={`inline-flex min-h-[44px] items-center gap-1 rounded-full border px-3 py-1 text-[11px] font-semibold transition lg:min-h-0 ${
                  stageBg === 'light'
                    ? 'border-[#8B3DDF]/35 bg-[#8B3DDF]/10 text-[#8B3DDF] hover:bg-[#8B3DDF]/20'
                    : 'border-[#06F4FC]/40 bg-[#06F4FC]/15 text-[#06F4FC] hover:bg-[#06F4FC]/25'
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
          <span className="rounded-full border border-[#E5E7EB]/20 bg-[#020408]/90 px-2.5 py-1 font-mono text-[11px] text-[#06F4FC]">
            {config.style === 'voxel-3d'
              ? `3D Voxel • Depth ${config.voxelDepth}`
              : `${svgResult.width}×${svgResult.height} viewBox • ${svgResult.clearSpacePx}px clear space`}
          </span>
        </div>

        {config.style === 'voxel-3d' ? (
          <VoxelViewport config={config} replayToken={replayToken} scalePx={previewWidth} />
        ) : (
          <SafeSvg
            key={`${replayToken}-${config.animation.enabled}-${config.animation.mode}-${config.animation.speed}-${config.animation.loopBuild}`}
            svg={svgResult.svg}
            style={{ width: `${previewWidth}px`, maxWidth: '100%' }}
            className="flex items-center justify-center p-2 transition-all duration-150 [&>svg]:h-auto [&>svg]:w-full"
          />
        )}
      </div>

      {/* Bottom Scale Slider */}
      <div className="mt-3 flex items-center gap-3">
        <span
          className={`text-xs ${isDarkUi ? 'text-[#E5E7EB]/65' : 'text-[#020408]/65'}`}
        >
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
          className={`min-h-[44px] flex-1 lg:min-h-0 ${isDarkUi ? 'accent-[#06F4FC]' : 'accent-[#8B3DDF]'}`}
        />
        <span
          className={`w-14 text-right font-mono text-xs font-semibold ${
            isDarkUi ? 'text-[#06F4FC]' : 'text-[#8B3DDF]'
          }`}
        >
          {previewWidth}px
        </span>
      </div>
    </div>
  );
}
