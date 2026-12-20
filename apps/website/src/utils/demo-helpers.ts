/**
 * Pure helper functions for the Interactive Live Logo Demo.
 *
 * Wraps `@logoforge/logo-engine` with safe defaults, curated presets,
 * and verified SVG/code export helpers so both the browser UI and
 * Vitest unit tests share the exact same logic.
 */

import {
  COLOR_PRESETS,
  assertSafeSvgOutput,
  exportLogoCode,
  normalizeLogoConfig,
  renderLogoSvg,
  type CodeExportFormat,
  type CodeExportResult,
  type LogoConfig,
  type LogoStyle,
  type SvgRenderResult,
} from '@logoforge/logo-engine';

export interface DemoStyleOption {
  id: LogoStyle;
  label: string;
  featured: boolean;
}

/** All 11 engine styles, with featured styles surfaced as quick-pick pills. */
export const DEMO_STYLES: readonly DemoStyleOption[] = [
  { id: 'minimalist', label: 'Minimalist', featured: true },
  { id: 'geometric', label: 'Geometric', featured: true },
  { id: 'gradient', label: 'Gradient', featured: true },
  { id: 'atmospheric', label: 'Atmospheric', featured: true },
  { id: 'neo-brutalist', label: 'Neo-Brutalist', featured: true },
  { id: 'pixel-16bit', label: '16-Bit Pixel', featured: true },
  { id: 'voxel-3d', label: '3D Voxel', featured: true },
  { id: 'line-art', label: 'Line Art', featured: false },
  { id: 'isometric-3d', label: 'Isometric 3D', featured: false },
  { id: 'vintage', label: 'Vintage', featured: false },
  { id: 'stamp-seal', label: 'Stamp Seal', featured: false },
];

/** Curated subset of WCAG-checked palettes from `@logoforge/logo-engine`. */
export const DEMO_PALETTES = COLOR_PRESETS.slice(0, 6);

export const DEMO_CODE_FORMATS: ReadonlyArray<{ id: CodeExportFormat; label: string }> = [
  { id: 'svg', label: 'SVG' },
  { id: 'html', label: 'HTML / JS' },
  { id: 'react', label: 'React' },
  { id: 'vue', label: 'Vue' },
];

/** Builds a normalized `LogoConfig` suitable for the website's Live Demo. */
export function buildDemoConfig(overrides: Partial<LogoConfig> = {}): LogoConfig {
  const defaultPreset = DEMO_PALETTES[0];
  return normalizeLogoConfig({
    idPrefix: 'lf-web-demo',
    brandName: 'Logo',
    brandAccent: 'Forge',
    tagline: 'CREATE. ANIMATE. EXPORT.',
    logoType: 'combination',
    style: 'gradient',
    lockup: 'horizontal',
    theme: 'dark',
    iconId: 'forge-anvil',
    pixelIconId: 'pixel-anvil',
    fontId: 'poppins-geometric',
    palette: defaultPreset ? { ...defaultPreset.palette } : undefined,
    voxelDepth: 2,
    voxelTexture: 'circuit',
    ...overrides,
    animation: {
      enabled: false,
      mode: 'idle',
      speed: 1.0,
      particles: true,
      loopBuild: false,
      ...(overrides.animation ?? {}),
    },
  });
}

/** Renders an SVG logo and enforces XSS sanitization via `assertSafeSvgOutput`. */
export function renderSafeDemoSvg(config: LogoConfig): SvgRenderResult {
  const result = renderLogoSvg(config);
  assertSafeSvgOutput(result.svg);
  return result;
}

/** Generates offline embed code in the requested format. */
export function exportSafeDemoCode(
  config: LogoConfig,
  format: CodeExportFormat,
): CodeExportResult {
  return exportLogoCode(config, format);
}
