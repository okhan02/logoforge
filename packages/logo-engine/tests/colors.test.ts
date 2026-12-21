import { describe, expect, it } from 'vitest';
import {
  COLOR_PRESETS,
  DEFAULT_LOGO_CONFIG,
  buildLogoVoxelMesh,
  checkWcagContrast,
  cmykToRgb,
  generateAnalogousPalette,
  generateComplementaryPalette,
  generateGradientStops,
  generateMonochromePalette,
  getColorReadout,
  getContrastRatio,
  hexToRgb,
  hexToRgba,
  hslToRgb,
  renderLogoSvg,
  resolveThemeAdaptedPalette,
  rgbToCmyk,
  rgbToHex,
  rgbToHsl,
} from '../src/index.js';

describe('Color Engine', () => {
  it('converts Hex <-> RGB <-> RGBA accurately', () => {
    expect(hexToRgb('#38BDF8')).toEqual({ r: 56, g: 189, b: 248 });
    expect(rgbToHex({ r: 56, g: 189, b: 248 })).toBe('#38BDF8');
    expect(hexToRgba('#38BDF8', 0.5).css).toBe('rgba(56, 189, 248, 0.5)');
  });

  it('converts RGB <-> CMYK and RGB <-> HSL cleanly', () => {
    const cmyk = rgbToCmyk({ r: 0, g: 0, b: 0 });
    expect(cmyk).toEqual({ c: 0, m: 0, y: 0, k: 100 });
    expect(cmykToRgb(cmyk)).toEqual({ r: 0, g: 0, b: 0 });

    const hsl = rgbToHsl({ r: 56, g: 189, b: 248 });
    const roundTrip = hslToRgb(hsl);
    expect(Math.abs(roundTrip.r - 56)).toBeLessThanOrEqual(4);
    expect(Math.abs(roundTrip.g - 189)).toBeLessThanOrEqual(4);
    expect(Math.abs(roundTrip.b - 248)).toBeLessThanOrEqual(4);
  });

  it('computes WCAG contrast ratios accurately', () => {
    const bw = checkWcagContrast('#FFFFFF', '#000000');
    expect(bw.ratio).toBe(21);
    expect(bw.aaNormal).toBe(true);
    expect(bw.aaaNormal).toBe(true);

    const low = checkWcagContrast('#1E293B', '#081024');
    expect(low.aaNormal).toBe(false);
  });

  it('generates Monochrome, Analogous, Complementary, and Gradient palettes', () => {
    const mono = generateMonochromePalette('#38BDF8');
    const anal = generateAnalogousPalette('#38BDF8');
    const comp = generateComplementaryPalette('#38BDF8');
    const stops = generateGradientStops('#38BDF8', '#6366F1', 4);

    expect(mono.primary).toMatch(/^#[0-9A-F]{6}$/);
    expect(anal.secondary).toMatch(/^#[0-9A-F]{6}$/);
    expect(comp.accent).toMatch(/^#[0-9A-F]{6}$/);
    expect(stops).toHaveLength(4);
    expect(COLOR_PRESETS.length).toBeGreaterThanOrEqual(10);

    const readout = getColorReadout('#38BDF8');
    expect(readout.cmykString).toContain('cmyk(');
  });

  it('includes 5 WCAG-checked 2026 trend presets', () => {
    const trendIds = [
      'transformative-teal',
      'cloud-dancer-minimal',
      'warm-earth-clay',
      'electric-botanical',
      'atmospheric-lilac',
    ];
    for (const id of trendIds) {
      const preset = COLOR_PRESETS.find((p) => p.id === id);
      expect(preset).toBeDefined();
      expect(preset?.category).toBe('trend-2026');
      const textDarkCheck = checkWcagContrast(preset!.palette.textDark, preset!.palette.backgroundLight);
      const textLightCheck = checkWcagContrast(preset!.palette.textLight, preset!.palette.backgroundDark);
      expect(textDarkCheck.aaNormal).toBe(true);
      expect(textLightCheck.aaNormal).toBe(true);
    }
  });

  it('adapts overly pale colors on Light mode and overly dark colors on Dark mode across Vector, Pixel, and Voxel', () => {
    const palePalette = {
      ...DEFAULT_LOGO_CONFIG.palette,
      primary: '#FFFFFF',
      secondary: '#06F4FC',
      accent: '#F5F8FC',
    };
    const adaptedLight = resolveThemeAdaptedPalette(palePalette, 'light');
    expect(getContrastRatio(adaptedLight.primary, '#FFFFFF')).toBeGreaterThanOrEqual(3.2);
    expect(getContrastRatio(adaptedLight.secondary, '#FFFFFF')).toBeGreaterThanOrEqual(3.2);
    expect(getContrastRatio(adaptedLight.accent, '#FFFFFF')).toBeGreaterThanOrEqual(4.5);

    const darkPalette = {
      ...DEFAULT_LOGO_CONFIG.palette,
      primary: '#020408',
      secondary: '#081024',
      accent: '#0F172A',
    };
    const adaptedDark = resolveThemeAdaptedPalette(darkPalette, 'dark');
    expect(getContrastRatio(adaptedDark.primary, '#020408')).toBeGreaterThanOrEqual(3.2);
    expect(getContrastRatio(adaptedDark.secondary, '#020408')).toBeGreaterThanOrEqual(3.2);
    expect(getContrastRatio(adaptedDark.accent, '#020408')).toBeGreaterThanOrEqual(4.5);

    const vectorLight = renderLogoSvg({
      style: 'minimalist',
      theme: 'light',
      palette: palePalette,
    });
    expect(vectorLight.svg).not.toContain('fill="#FFFFFF"');

    const pixelDark = renderLogoSvg({
      style: 'pixel-16bit',
      theme: 'dark',
      palette: darkPalette,
    });
    expect(pixelDark.svg).not.toContain('fill="#020408"');

    const voxelLight = buildLogoVoxelMesh({
      style: 'voxel-3d',
      theme: 'light',
      palette: palePalette,
      voxelDepth: 1,
    });
    expect(voxelLight.voxels.some((v) => v.color === '#FFFFFF')).toBe(false);
  });
});
