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

  it('renders all 7 SVG Styles safely, including 16-bit crispEdges', () => {
    for (const style of SVG_STYLES) {
      const res = renderLogoSvg({ style });
      expect(res.effectiveStyle).toBe(style);
      expect(assertSafeSvgOutput(res.svg).safe).toBe(true);
      if (style === 'pixel-16bit') {
        expect(res.svg).toContain('shape-rendering="crispEdges"');
      }
    }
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
