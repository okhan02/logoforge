import { describe, expect, it } from 'vitest';
import {
  FONT_CATALOG,
  getFontById,
  getFontsByCategory,
  getPixelGlyph,
  measurePixelText,
  textToPixelGrid,
} from '../src/index.js';

describe('Typography & Built-In Bitmap Pixel Font', () => {
  it('provides free open-source fonts across all 6 categories including 2026 additions', () => {
    expect(getFontsByCategory('sans-serif').length).toBeGreaterThan(0);
    expect(getFontsByCategory('serif').length).toBeGreaterThan(0);
    expect(getFontsByCategory('display').length).toBeGreaterThan(0);
    expect(getFontsByCategory('script').length).toBeGreaterThan(0);
    expect(getFontsByCategory('monospace').length).toBeGreaterThan(0);
    expect(getFontsByCategory('pixel-bitmap').length).toBeGreaterThan(0);
    expect(FONT_CATALOG.every((f) => f.license.includes('OFL') || f.license.includes('MIT'))).toBe(true);
    expect(getFontById('nonexistent').id).toBe('inter-sans');

    for (const id of ['editorial-serif', 'rounded-sans', 'utilitarian-mono', 'neo-deco-display']) {
      const font = getFontById(id);
      expect(font.id).toBe(id);
      expect(font.license).toBe('SIL OFL 1.1');
    }
  });

  it('supports A-Z, a-z, 0-9, and common symbols in 5x7 bitmap pixel font', () => {
    const sample = 'AZaz09-_.,!?: /+&@#()\'"';
    for (const ch of sample) {
      const glyph = getPixelGlyph(ch);
      expect(glyph).toHaveLength(7);
      for (const row of glyph) {
        expect(row).toHaveLength(5);
      }
    }

    const dims = measurePixelText('FORGE', 1);
    expect(dims).toEqual({ width: 5 * 5 + 4, height: 7 });

    const grid = textToPixelGrid('AB', 1);
    expect(grid.width).toBe(11);
    expect(grid.height).toBe(7);
    expect(grid.pixels.length).toBeGreaterThan(10);
  });
});
