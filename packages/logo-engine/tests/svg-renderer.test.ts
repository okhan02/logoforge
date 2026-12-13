import { describe, expect, it } from 'vitest';
import {
  assertSafeSvgOutput,
  renderLogoSvg,
  type LockupLayout,
  type LogoStyle,
  type LogoType,
  type ThemeMode,
} from '../src/index.js';

const LOGO_TYPES: LogoType[] = [
  'combination',
  'wordmark',
  'lettermark',
  'pictorial',
  'abstract',
  'emblem',
];

const SVG_STYLES: Exclude<LogoStyle, 'voxel-3d'>[] = [
  'minimalist',
  'geometric',
  'line-art',
  'gradient',
  'isometric-3d',
  'vintage',
  'atmospheric',
  'neo-brutalist',
  'stamp-seal',
  'pixel-16bit',
];

const LOCKUPS: LockupLayout[] = ['horizontal', 'stacked', 'icon-only'];
const THEMES: ThemeMode[] = ['dark', 'light'];

describe('SVG & 16-Bit Pixel Renderer', () => {
  it('renders all 6 Logo Types safely', () => {
    for (const logoType of LOGO_TYPES) {
      const res = renderLogoSvg({ logoType });
      expect(res.svg).toContain('<svg');
      expect(res.width).toBeGreaterThan(0);
      expect(res.height).toBeGreaterThan(0);
      expect(assertSafeSvgOutput(res.svg).safe).toBe(true);
    }
  });

  it('renders all 10 SVG Styles safely, including 16-bit crispEdges', () => {
    for (const style of SVG_STYLES) {
      const res = renderLogoSvg({ style });
      expect(res.effectiveStyle).toBe(style);
      expect(assertSafeSvgOutput(res.svg).safe).toBe(true);
      if (style === 'pixel-16bit') {
        expect(res.svg).toContain('shape-rendering="crispEdges"');
      }
    }
  });

  it('visibly applies strokeWidth (1px vs 6px) across all 9 vector styles and wordmarks', () => {
    const vectorStyles = SVG_STYLES.filter((s) => s !== 'pixel-16bit');
    for (const style of vectorStyles) {
      const thin = renderLogoSvg({ style, strokeWidth: 1, theme: 'dark' });
      const thick = renderLogoSvg({ style, strokeWidth: 6, theme: 'dark' });
      expect(thick.svg).not.toBe(thin.svg);

      const thinLight = renderLogoSvg({ style, strokeWidth: 1, theme: 'light' });
      const thickLight = renderLogoSvg({ style, strokeWidth: 6, theme: 'light' });
      expect(thickLight.svg).not.toBe(thinLight.svg);
    }

    const thinWordmark = renderLogoSvg({ logoType: 'wordmark', strokeWidth: 1 });
    const thickWordmark = renderLogoSvg({ logoType: 'wordmark', strokeWidth: 6 });
    expect(thickWordmark.svg).not.toBe(thinWordmark.svg);
  });

  it('renders Horizontal, Stacked, and Icon-Only lockups in Dark & Light modes', () => {
    for (const lockup of LOCKUPS) {
      for (const theme of THEMES) {
        const res = renderLogoSvg({ lockup, theme, clearSpaceRatio: 0.3 });
        expect(res.clearSpacePx).toBeGreaterThanOrEqual(10);
        expect(res.viewBox).toBe(`0 0 ${res.width} ${res.height}`);
        expect(assertSafeSvgOutput(res.svg).safe).toBe(true);
      }
    }
  });
});
