import {
  COLOR_PRESETS,
  FONT_CATALOG,
  VECTOR_ICONS,
  generateAnalogousPalette,
  generateComplementaryPalette,
  generateGradientStops,
  generateMonochromePalette,
  getColorReadout,
  type LockupLayout,
  type LogoConfig,
  type LogoStyle,
  type LogoType,
  type VoxelTexture,
} from '@logoforge/logo-engine';
import { AnimationPanel } from './AnimationPanel';
import { Tooltip } from './Tooltip';

interface ControlPanelProps {
  config: LogoConfig;
  uiTheme: 'dark' | 'light';
  onChange: (next: LogoConfig) => void;
  onReplayBuild: () => void;
}

const LOGO_TYPES: Array<{ id: LogoType; label: string }> = [
  { id: 'combination', label: 'Combination' },
  { id: 'wordmark', label: 'Wordmark' },
  { id: 'lettermark', label: 'Lettermark' },
  { id: 'pictorial', label: 'Pictorial' },
  { id: 'abstract', label: 'Abstract' },
  { id: 'emblem', label: 'Emblem' },
];

const LOGO_STYLES: Array<{ id: LogoStyle; label: string }> = [
  { id: 'minimalist', label: 'Minimalist' },
  { id: 'geometric', label: 'Geometric' },
  { id: 'line-art', label: 'Line Art' },
  { id: 'gradient', label: 'Gradient' },
  { id: 'isometric-3d', label: '3D Isometric' },
  { id: 'vintage', label: 'Vintage' },
  { id: 'atmospheric', label: 'Atmospheric' },
  { id: 'neo-brutalist', label: 'Neo-Brutalist' },
  { id: 'stamp-seal', label: 'Stamp & Seal' },
  { id: 'pixel-16bit', label: '16-Bit Pixel' },
  { id: 'voxel-3d', label: '3D Voxel' },
];

const LOCKUPS: Array<{ id: LockupLayout; label: string }> = [
  { id: 'horizontal', label: 'Horizontal' },
  { id: 'stacked', label: 'Stacked' },
  { id: 'icon-only', label: 'Icon-Only' },
];

const VOXEL_TEXTURES: Array<{ id: VoxelTexture; label: string }> = [
  { id: 'solid', label: 'Solid' },
  { id: 'brick', label: 'Brick' },
  { id: 'grain', label: 'Grain' },
  { id: 'circuit', label: 'Circuit' },
];

/**
 * Left Studio Control Panel for Static Mode customization.
 * Updates `LogoConfig` in real time so the Live Preview Stage reflects every change instantly.
 */
export function ControlPanel({ config, uiTheme, onChange, onReplayBuild }: ControlPanelProps) {
  const isDark = uiTheme === 'dark';
  const cardCls = isDark
    ? 'rounded-xl border border-[#E5E7EB]/14 bg-[#FFFFFF]/[0.035] p-3.5'
    : 'rounded-xl border border-[#E5E7EB] bg-[#FFFFFF] p-3.5';
  const inputCls = isDark
    ? 'min-h-[44px] w-full rounded-lg border border-[#E5E7EB]/20 bg-[#020408] px-2.5 py-1.5 text-xs text-[#FFFFFF] focus:border-[#06F4FC] focus:outline-none lg:min-h-0'
    : 'min-h-[44px] w-full rounded-lg border border-[#E5E7EB] bg-[#F5F8FC] px-2.5 py-1.5 text-xs text-[#020408] focus:border-[#8B3DDF] focus:outline-none lg:min-h-0';
  const pillBase = 'min-h-[44px] rounded-lg border px-2.5 py-1.5 text-xs font-medium transition lg:min-h-0';
  const pillInactive = isDark
    ? 'border-[#E5E7EB]/18 bg-[#020408] text-[#F5F8FC]/80 hover:border-[#E5E7EB]/40'
    : 'border-[#E5E7EB] bg-[#F5F8FC] text-[#020408]/80 hover:border-[#020408]/35';
  const pillActive = 'border-[#06F4FC] bg-[#06F4FC]/15 text-[#06F4FC] font-semibold';
  const pillActiveLight = 'border-[#8B3DDF] bg-[#8B3DDF]/10 text-[#8B3DDF] font-semibold';
  const labelCls = isDark ? 'text-[#E5E7EB]/65' : 'text-[#020408]/65';
  const headingCls = isDark ? 'text-[#06F4FC]' : 'text-[#8B3DDF]';
  const pixelHeadingCls = isDark ? 'text-[#FF895D]' : 'text-[#8B3DDF]';
  const sliderCls = isDark ? 'accent-[#06F4FC]' : 'accent-[#8B3DDF]';
  const checkboxCls = isDark ? 'studio-checkbox-dark' : 'studio-checkbox-light';

  const update = (patch: Partial<LogoConfig>) => onChange({ ...config, ...patch });
  const updatePalette = (patch: Partial<LogoConfig['palette']>) =>
    onChange({ ...config, palette: { ...config.palette, ...patch } });

  const primaryReadout = getColorReadout(config.palette.primary);
  const isPixelOrVoxel = config.style === 'pixel-16bit' || config.style === 'voxel-3d';

  return (
    <aside
      aria-label="Logo customization controls"
      className={`w-full shrink-0 space-y-3.5 overflow-y-auto border-r p-4 lg:w-[360px] ${
        isDark
          ? 'code-scroll-dark border-[#E5E7EB]/14 bg-[#020408]'
          : 'code-scroll-light border-[#E5E7EB] bg-[#F5F8FC]'
      }`}
    >
      {config.animation.enabled && (
        <AnimationPanel
          animation={config.animation}
          style={config.style}
          uiTheme={uiTheme}
          onChange={(animation) => update({ animation })}
          onReplayBuild={onReplayBuild}
        />
      )}

      {/* 1. Brand Text */}
      <div className={cardCls}>
        <h2 className={`mb-2.5 text-xs font-bold uppercase tracking-wider ${headingCls}`}>
          1. Brand Text
        </h2>
        <div className="grid grid-cols-2 gap-2">
          <label className="block text-[11px]">
            <span className={`mb-1 block ${labelCls}`}>Primary Name</span>
            <input
              type="text"
              value={config.brandName}
              maxLength={32}
              onChange={(e) => update({ brandName: e.target.value })}
              className={inputCls}
            />
          </label>
          <label className="block text-[11px]">
            <span className={`mb-1 block ${labelCls}`}>Accent Word</span>
            <input
              type="text"
              value={config.brandAccent}
              maxLength={24}
              onChange={(e) => update({ brandAccent: e.target.value })}
              className={inputCls}
            />
          </label>
        </div>
        <label className="mt-2 block text-[11px]">
          <span className={`mb-1 block ${labelCls}`}>Tagline (Optional)</span>
          <input
            type="text"
            value={config.tagline}
            maxLength={48}
            onChange={(e) => update({ tagline: e.target.value })}
            className={inputCls}
          />
        </label>
      </div>

      {/* 2. Logo Type & Style */}
      <div className={cardCls}>
        <div className={`mb-2 flex items-center text-xs font-bold uppercase tracking-wider ${headingCls}`}>
          <span>2. Logo Type &amp; Style</span>
          <Tooltip
            label="Logo Type vs. Style"
            explanation="Type controls the structure (Wordmark = text only, Combination = icon + text). Style controls the visual look (Flat, 16-Bit Pixel, or 3D Voxel)."
          />
        </div>

        <p className={`mb-1.5 text-[11px] ${labelCls}`}>Logo Type (6)</p>
        <div className="grid grid-cols-3 gap-1.5">
          {LOGO_TYPES.map((t) => (
            <button
              key={t.id}
              type="button"
              aria-pressed={config.logoType === t.id}
              onClick={() => {
                if (t.id === 'wordmark' && config.lockup === 'icon-only') {
                  update({ logoType: t.id, lockup: 'horizontal' });
                } else {
                  update({ logoType: t.id });
                }
              }}
              className={`${pillBase} ${
                config.logoType === t.id ? (isDark ? pillActive : pillActiveLight) : pillInactive
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
        {config.logoType === 'wordmark' && (
          <p className={`mt-1.5 text-[11px] ${labelCls}`}>
            Wordmark renders text only (no symbol). Pick Combination or Emblem for Icon-Only lockups.
          </p>
        )}

        <p className={`mb-1.5 mt-3 text-[11px] ${labelCls}`}>Visual Style (11)</p>
        <div className="grid grid-cols-2 gap-1.5">
          {LOGO_STYLES.map((s) => (
            <button
              key={s.id}
              type="button"
              aria-pressed={config.style === s.id}
              onClick={() => update({ style: s.id })}
              className={`${pillBase} ${
                config.style === s.id ? (isDark ? pillActive : pillActiveLight) : pillInactive
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {/* 3. Conditional 16-Bit Pixel & 3D Voxel Controls */}
      {isPixelOrVoxel && (
        <div className={cardCls}>
          <div className={`mb-2 flex items-center text-xs font-bold uppercase tracking-wider ${pixelHeadingCls}`}>
            <span>{config.style === 'voxel-3d' ? '3D Voxel Controls' : '16-Bit Pixel Controls'}</span>
            <Tooltip
              label="Voxel Depth & 16-Bit Crisp Edges"
              explanation="Depth controls how thick the 3D blocks are (1–3). Pixel Outline and Bevel add classic retro arcade highlights."
            />
          </div>

          {config.style === 'pixel-16bit' && (
            <div className="flex gap-4 text-xs">
              <label className="flex min-h-[44px] cursor-pointer items-center gap-2 lg:min-h-0">
                <input
                  type="checkbox"
                  checked={config.pixelOutline}
                  onChange={(e) => update({ pixelOutline: e.target.checked })}
                  className={`h-4 w-4 cursor-pointer rounded ${checkboxCls}`}
                />
                1px Outline
              </label>
              <label className="flex min-h-[44px] cursor-pointer items-center gap-2 lg:min-h-0">
                <input
                  type="checkbox"
                  checked={config.pixelBevel}
                  onChange={(e) => update({ pixelBevel: e.target.checked })}
                  className={`h-4 w-4 cursor-pointer rounded ${checkboxCls}`}
                />
                16-Bit Bevel
              </label>
            </div>
          )}

          {config.style === 'voxel-3d' && (
            <div className="space-y-2.5">
              <label className="block text-[11px]">
                <span className={`mb-1 flex justify-between ${labelCls}`}>
                  <span>Block Depth</span>
                  <strong className={headingCls}>{config.voxelDepth}</strong>
                </span>
                <input
                  type="range"
                  min={1}
                  max={3}
                  step={1}
                  value={config.voxelDepth}
                  onChange={(e) =>
                    update({ voxelDepth: Number(e.target.value) as 1 | 2 | 3 })
                  }
                  className={`min-h-[44px] w-full lg:min-h-0 ${sliderCls}`}
                />
              </label>

              <div>
                <p className={`mb-1 text-[11px] ${labelCls}`}>Procedural Block Texture</p>
                <div className="grid grid-cols-4 gap-1.5">
                  {VOXEL_TEXTURES.map((tex) => (
                    <button
                      key={tex.id}
                      type="button"
                      aria-pressed={config.voxelTexture === tex.id}
                      onClick={() => update({ voxelTexture: tex.id })}
                      className={`${pillBase} ${
                        config.voxelTexture === tex.id
                          ? isDark
                            ? pillActive
                            : pillActiveLight
                          : pillInactive
                      }`}
                    >
                      {tex.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 4. Icon, Font & Responsive Lockup */}
      <div className={cardCls}>
        <div className={`mb-2 flex items-center text-xs font-bold uppercase tracking-wider ${headingCls}`}>
          <span>3. Icon, Font &amp; Lockup</span>
          <Tooltip
            label="Responsive Lockup & Clear Space"
            explanation="Lockup arranges your icon and text (Horizontal for headers, Stacked for cards, Icon-Only for favicons). Clear Space keeps breathing room around the logo."
          />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <label className="block text-[11px]">
            <span className={`mb-1 block ${labelCls}`}>Brand Symbol</span>
            <select
              value={config.iconId}
              onChange={(e) =>
                update({ iconId: e.target.value, pixelIconId: e.target.value })
              }
              className={inputCls}
            >
              {VECTOR_ICONS.map((icon) => (
                <option key={icon.id} value={icon.id}>
                  {icon.name}
                </option>
              ))}
            </select>
          </label>

          <label className="block text-[11px]">
            <span className={`mb-1 block ${labelCls}`}>Free Font</span>
            <select
              value={config.fontId}
              onChange={(e) => update({ fontId: e.target.value })}
              className={inputCls}
            >
              {FONT_CATALOG.map((font) => (
                <option key={font.id} value={font.id}>
                  {font.name} ({font.category})
                </option>
              ))}
            </select>
          </label>
        </div>

        <p className={`mb-1.5 mt-2.5 text-[11px] ${labelCls}`}>Lockup Layout</p>
        <div className="grid grid-cols-3 gap-1.5">
          {LOCKUPS.map((l) => (
            <button
              key={l.id}
              type="button"
              aria-pressed={config.lockup === l.id}
              onClick={() => {
                if (l.id === 'icon-only' && config.logoType === 'wordmark') {
                  update({ lockup: l.id, logoType: 'combination' });
                } else {
                  update({ lockup: l.id });
                }
              }}
              className={`${pillBase} ${
                config.lockup === l.id ? (isDark ? pillActive : pillActiveLight) : pillInactive
              }`}
            >
              {l.label}
            </button>
          ))}
        </div>

        <p className={`mb-1.5 mt-2.5 text-[11px] ${labelCls}`}>Logo Theme Variant</p>
        <div className="grid grid-cols-2 gap-1.5">
          {(['dark', 'light'] as const).map((t) => (
            <button
              key={t}
              type="button"
              aria-pressed={config.theme === t}
              onClick={() => update({ theme: t })}
              className={`${pillBase} ${
                config.theme === t ? (isDark ? pillActive : pillActiveLight) : pillInactive
              }`}
            >
              {t === 'dark' ? 'Dark Background' : 'Light Background'}
            </button>
          ))}
        </div>

        <div className="mt-3 grid grid-cols-2 gap-3">
          <label className="block text-[11px]">
            <span className={`mb-1 flex justify-between ${labelCls}`}>
              <span>Clear Space</span>
              <strong>{Math.round(config.clearSpaceRatio * 100)}%</strong>
            </span>
            <input
              type="range"
              min={0.1}
              max={0.5}
              step={0.05}
              value={config.clearSpaceRatio}
              onChange={(e) => update({ clearSpaceRatio: Number(e.target.value) })}
              className={`min-h-[44px] w-full lg:min-h-0 ${sliderCls}`}
            />
          </label>

          <label className={`block text-[11px] ${isPixelOrVoxel ? 'opacity-50' : ''}`}>
            <span className={`mb-1 flex justify-between ${labelCls}`}>
              <span>Stroke Width</span>
              <strong>{isPixelOrVoxel ? 'Vector only' : `${config.strokeWidth}px`}</strong>
            </span>
            <input
              type="range"
              min={1}
              max={6}
              step={0.5}
              disabled={isPixelOrVoxel}
              value={config.strokeWidth}
              onChange={(e) => update({ strokeWidth: Number(e.target.value) })}
              className={`min-h-[44px] w-full lg:min-h-0 ${sliderCls} disabled:cursor-not-allowed`}
            />
          </label>
        </div>
      </div>

      {/* 5. Color Engine */}
      <div className={cardCls}>
        <h2 className={`mb-2 text-xs font-bold uppercase tracking-wider ${headingCls}`}>
          4. Color Engine
        </h2>

        <div className="grid grid-cols-3 gap-2 text-[11px]">
          <label
            className={`flex flex-col items-center gap-1 rounded-lg border p-1.5 ${
              isDark ? 'border-[#E5E7EB]/14' : 'border-[#E5E7EB]'
            }`}
          >
            <span className={labelCls}>Primary</span>
            <input
              type="color"
              aria-label="Primary color"
              value={config.palette.primary}
              onChange={(e) => updatePalette({ primary: e.target.value.toUpperCase() })}
              className="h-11 w-full cursor-pointer rounded border-0 bg-transparent lg:h-7"
            />
          </label>
          <label
            className={`flex flex-col items-center gap-1 rounded-lg border p-1.5 ${
              isDark ? 'border-[#E5E7EB]/14' : 'border-[#E5E7EB]'
            }`}
          >
            <span className={labelCls}>Secondary</span>
            <input
              type="color"
              aria-label="Secondary color"
              value={config.palette.secondary}
              onChange={(e) => updatePalette({ secondary: e.target.value.toUpperCase() })}
              className="h-11 w-full cursor-pointer rounded border-0 bg-transparent lg:h-7"
            />
          </label>
          <label
            className={`flex flex-col items-center gap-1 rounded-lg border p-1.5 ${
              isDark ? 'border-[#E5E7EB]/14' : 'border-[#E5E7EB]'
            }`}
          >
            <span className={labelCls}>Accent</span>
            <input
              type="color"
              aria-label="Accent color"
              value={config.palette.accent}
              onChange={(e) => updatePalette({ accent: e.target.value.toUpperCase() })}
              className="h-11 w-full cursor-pointer rounded border-0 bg-transparent lg:h-7"
            />
          </label>
        </div>

        <p className={`mb-1.5 mt-2.5 text-[11px] ${labelCls}`}>Auto-Harmony</p>
        <div className="grid grid-cols-4 gap-1.5">
          <button
            type="button"
            onClick={() => update({ palette: generateMonochromePalette(config.palette.primary) })}
            className={`${pillBase} ${pillInactive}`}
          >
            Mono
          </button>
          <button
            type="button"
            onClick={() => update({ palette: generateAnalogousPalette(config.palette.primary) })}
            className={`${pillBase} ${pillInactive}`}
          >
            Analog
          </button>
          <button
            type="button"
            onClick={() => update({ palette: generateComplementaryPalette(config.palette.primary) })}
            className={`${pillBase} ${pillInactive}`}
          >
            Comp
          </button>
          <button
            type="button"
            onClick={() => {
              const stops = generateGradientStops(
                config.palette.primary,
                config.palette.accent,
                3,
              );
              updatePalette({
                primary: stops[0] ?? config.palette.primary,
                secondary: stops[1] ?? config.palette.secondary,
                accent: stops[2] ?? config.palette.accent,
              });
            }}
            className={`${pillBase} ${pillInactive}`}
          >
            Gradient
          </button>
        </div>

        <label className="mt-2.5 block text-[11px]">
          <span className={`mb-1 block ${labelCls}`}>Color Psychology &amp; Studio Presets</span>
          <select
            value=""
            onChange={(e) => {
              const found = COLOR_PRESETS.find((p) => p.id === e.target.value);
              if (found) update({ palette: found.palette });
            }}
            className={inputCls}
          >
            <option value="" disabled>
              Choose a curated preset...
            </option>
            {COLOR_PRESETS.map((preset) => (
              <option key={preset.id} value={preset.id}>
                {preset.name} — {preset.psychologyTag}
              </option>
            ))}
          </select>
        </label>

        <div
          className={`mt-2.5 rounded-lg border p-2 font-mono text-[10px] ${
            isDark
              ? 'border-[#E5E7EB]/14 bg-[#020408] text-[#F5F8FC]/85'
              : 'border-[#E5E7EB] bg-[#F5F8FC] text-[#020408]'
          }`}
        >
          <div>HEX: {primaryReadout.hex}</div>
          <div>
            RGB: ({primaryReadout.rgb.r}, {primaryReadout.rgb.g}, {primaryReadout.rgb.b})
          </div>
          <div>CMYK: {primaryReadout.cmykString}</div>
        </div>
      </div>
    </aside>
  );
}
