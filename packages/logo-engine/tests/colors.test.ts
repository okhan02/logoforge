import { describe, expect, it } from 'vitest';
import {
  COLOR_PRESETS,
  checkWcagContrast,
  cmykToRgb,
  generateAnalogousPalette,
  generateComplementaryPalette,
  generateGradientStops,
  generateMonochromePalette,
  getColorReadout,
  hexToRgb,
  hexToRgba,
  hslToRgb,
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
});
