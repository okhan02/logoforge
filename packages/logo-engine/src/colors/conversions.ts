/**
 * Color Math Conversions & WCAG 2.1 Contrast Utilities.
 *
 * Provides pure-TypeScript conversions between Hex, RGB, RGBA, HSL, and CMYK
 * plus WCAG AA/AAA contrast ratio checks for digital and print specs.
 */

import { sanitizeHexColor } from '../security/sanitizer.js';
import type { ColorPalette, ThemeMode } from '../types/logo.js';

export interface RgbColor {
  r: number;
  g: number;
  b: number;
}

export interface RgbaColor extends RgbColor {
  a: number;
}

export interface HslColor {
  h: number;
  s: number;
  l: number;
}

export interface CmykColor {
  c: number;
  m: number;
  y: number;
  k: number;
}

export interface ColorReadout {
  hex: string;
  rgb: RgbColor;
  rgbaString: string;
  hsl: HslColor;
  cmyk: CmykColor;
  cmykString: string;
}

function clampByte(n: number): number {
  return Math.min(255, Math.max(0, Math.round(n)));
}

/** Converts a `#RGB` or `#RRGGBB` hex string to `{ r, g, b }` (0–255). */
export function hexToRgb(hex: string): RgbColor {
  const safe = sanitizeHexColor(hex, '#000000').slice(0, 7);
  const r = Number.parseInt(safe.slice(1, 3), 16);
  const g = Number.parseInt(safe.slice(3, 5), 16);
  const b = Number.parseInt(safe.slice(5, 7), 16);
  return { r, g, b };
}

/** Converts `{ r, g, b }` (0–255) to uppercase `#RRGGBB`. */
export function rgbToHex(rgb: RgbColor): string {
  const toHex = (v: number) => clampByte(v).toString(16).padStart(2, '0').toUpperCase();
  return `#${toHex(rgb.r)}${toHex(rgb.g)}${toHex(rgb.b)}`;
}

/** Converts a hex color and alpha (`0..1`) into an `rgba(...)` CSS string. */
export function hexToRgba(hex: string, alpha = 1): RgbaColor & { css: string } {
  const { r, g, b } = hexToRgb(hex);
  const a = Math.min(1, Math.max(0, Number.isFinite(alpha) ? alpha : 1));
  const roundedAlpha = Math.round(a * 100) / 100;
  return {
    r,
    g,
    b,
    a: roundedAlpha,
    css: `rgba(${r}, ${g}, ${b}, ${roundedAlpha})`,
  };
}

/** Converts RGB (0–255) to print-ready CMYK percentages (`0–100`). */
export function rgbToCmyk(rgb: RgbColor): CmykColor {
  const r = clampByte(rgb.r) / 255;
  const g = clampByte(rgb.g) / 255;
  const b = clampByte(rgb.b) / 255;

  const k = 1 - Math.max(r, g, b);
  if (k >= 0.9999) {
    return { c: 0, m: 0, y: 0, k: 100 };
  }

  const c = ((1 - r - k) / (1 - k)) * 100;
  const m = ((1 - g - k) / (1 - k)) * 100;
  const y = ((1 - b - k) / (1 - k)) * 100;

  return {
    c: Math.round(c),
    m: Math.round(m),
    y: Math.round(y),
    k: Math.round(k * 100),
  };
}

/** Converts CMYK percentages (`0–100`) back to RGB (`0–255`). */
export function cmykToRgb(cmyk: CmykColor): RgbColor {
  const c = Math.min(100, Math.max(0, cmyk.c)) / 100;
  const m = Math.min(100, Math.max(0, cmyk.m)) / 100;
  const y = Math.min(100, Math.max(0, cmyk.y)) / 100;
  const k = Math.min(100, Math.max(0, cmyk.k)) / 100;

  return {
    r: clampByte(255 * (1 - c) * (1 - k)),
    g: clampByte(255 * (1 - m) * (1 - k)),
    b: clampByte(255 * (1 - y) * (1 - k)),
  };
}

/** Converts RGB (`0–255`) to HSL (`h: 0–360, s: 0–100, l: 0–100`). */
export function rgbToHsl(rgb: RgbColor): HslColor {
  const r = clampByte(rgb.r) / 255;
  const g = clampByte(rgb.g) / 255;
  const b = clampByte(rgb.b) / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const delta = max - min;
  const l = (max + min) / 2;

  let h = 0;
  let s = 0;

  if (delta !== 0) {
    s = l > 0.5 ? delta / (2 - max - min) : delta / (max + min);
    if (max === r) {
      h = (g - b) / delta + (g < b ? 6 : 0);
    } else if (max === g) {
      h = (b - r) / delta + 2;
    } else {
      h = (r - g) / delta + 4;
    }
    h *= 60;
  }

  return {
    h: Math.round(h) % 360,
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
}

/** Converts HSL (`h: 0–360, s: 0–100, l: 0–100`) to RGB (`0–255`). */
export function hslToRgb(hsl: HslColor): RgbColor {
  const h = (((hsl.h % 360) + 360) % 360) / 360;
  const s = Math.min(100, Math.max(0, hsl.s)) / 100;
  const l = Math.min(100, Math.max(0, hsl.l)) / 100;

  if (s === 0) {
    const v = clampByte(l * 255);
    return { r: v, g: v, b: v };
  }

  const hue2rgb = (p: number, q: number, t: number): number => {
    let tt = t;
    if (tt < 0) tt += 1;
    if (tt > 1) tt -= 1;
    if (tt < 1 / 6) return p + (q - p) * 6 * tt;
    if (tt < 1 / 2) return q;
    if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
    return p;
  };

  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;

  return {
    r: clampByte(hue2rgb(p, q, h + 1 / 3) * 255),
    g: clampByte(hue2rgb(p, q, h) * 255),
    b: clampByte(hue2rgb(p, q, h - 1 / 3) * 255),
  };
}

/** Adjusts a hex color's lightness by `deltaPercent` (positive = lighter, negative = darker). */
export function shiftHexLightness(hex: string, deltaPercent: number): string {
  const hsl = rgbToHsl(hexToRgb(hex));
  const nextL = Math.min(96, Math.max(6, hsl.l + deltaPercent));
  return rgbToHex(hslToRgb({ h: hsl.h, s: hsl.s, l: nextL }));
}

/** Computes WCAG 2.1 relative luminance (`0..1`) for a hex color. */
export function getRelativeLuminance(hex: string): number {
  const { r, g, b } = hexToRgb(hex);
  const linearize = (channel: number): number => {
    const srgb = channel / 255;
    return srgb <= 0.03928 ? srgb / 12.92 : ((srgb + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * linearize(r) + 0.7152 * linearize(g) + 0.0722 * linearize(b);
}

/** Computes WCAG 2.1 contrast ratio (`1..21`) between two hex colors. */
export function getContrastRatio(foregroundHex: string, backgroundHex: string): number {
  const l1 = getRelativeLuminance(foregroundHex);
  const l2 = getRelativeLuminance(backgroundHex);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return Math.round(((lighter + 0.05) / (darker + 0.05)) * 100) / 100;
}

/** Evaluates WCAG AA (`4.5:1`), AA Large (`3:1`), and AAA (`7:1`) compliance. */
export function checkWcagContrast(foregroundHex: string, backgroundHex: string): {
  ratio: number;
  aaNormal: boolean;
  aaLarge: boolean;
  aaaNormal: boolean;
} {
  const ratio = getContrastRatio(foregroundHex, backgroundHex);
  return {
    ratio,
    aaNormal: ratio >= 4.5,
    aaLarge: ratio >= 3.0,
    aaaNormal: ratio >= 7.0,
  };
}

/**
 * Ensures `foregroundHex` meets at least `minRatio` WCAG contrast against
 * `backgroundHex` by adjusting HSL lightness (darkening on light backgrounds,
 * lightening on dark backgrounds) while preserving hue.
 */
export function ensureContrastColor(
  foregroundHex: string,
  backgroundHex: string,
  minRatio = 4.5,
): string {
  const safeFg = sanitizeHexColor(foregroundHex, '#38BDF8').slice(0, 7);
  const safeBg = sanitizeHexColor(backgroundHex, '#FFFFFF').slice(0, 7);

  if (getContrastRatio(safeFg, safeBg) >= minRatio) {
    return safeFg;
  }

  const isLightBg = getRelativeLuminance(safeBg) > 0.5;
  const hsl = rgbToHsl(hexToRgb(safeFg));
  const boostedSat = hsl.s > 10 ? Math.min(95, hsl.s + 12) : hsl.s;

  if (isLightBg) {
    for (let l = Math.min(90, hsl.l); l >= 4; l -= 2) {
      const candidate = rgbToHex(hslToRgb({ h: hsl.h, s: boostedSat, l }));
      if (getContrastRatio(candidate, safeBg) >= minRatio) {
        return candidate;
      }
    }
    return '#0F172A';
  }

  for (let l = Math.max(10, hsl.l); l <= 96; l += 2) {
    const candidate = rgbToHex(hslToRgb({ h: hsl.h, s: boostedSat, l }));
    if (getContrastRatio(candidate, safeBg) >= minRatio) {
      return candidate;
    }
  }
  return '#F8FAFC';
}

/** Contrast-resolved brand palette for either Dark (`#020408`) or Light (`#FFFFFF`) rendering. */
export interface ThemeAdaptedPalette {
  primary: string;
  secondary: string;
  accent: string;
  text: string;
  muted: string;
  backdrop: string;
}

/**
 * Resolves a user's `ColorPalette` for the active `theme` (`'dark'` or `'light'`),
 * automatically darkening overly pale/white colors on Light mode and lightening
 * overly dark/near-black colors on Dark mode while preserving hue.
 */
export function resolveThemeAdaptedPalette(
  palette: ColorPalette,
  theme: ThemeMode,
): ThemeAdaptedPalette {
  const isLight = theme === 'light';
  const backdrop = isLight ? '#FFFFFF' : '#020408';

  return {
    primary: ensureContrastColor(palette.primary, backdrop, 3.2),
    secondary: ensureContrastColor(palette.secondary, backdrop, 3.2),
    accent: ensureContrastColor(palette.accent, backdrop, 4.5),
    text: ensureContrastColor(isLight ? palette.textDark : palette.textLight, backdrop, 4.5),
    muted: isLight ? '#475569' : '#94A3B8',
    backdrop,
  };
}

/** Produces a complete Hex, RGB, RGBA, HSL, and CMYK readout for a brand color. */
export function getColorReadout(hex: string, alpha = 1): ColorReadout {
  const safeHex = sanitizeHexColor(hex, '#38BDF8').slice(0, 7);
  const rgb = hexToRgb(safeHex);
  const rgba = hexToRgba(safeHex, alpha);
  const hsl = rgbToHsl(rgb);
  const cmyk = rgbToCmyk(rgb);

  return {
    hex: safeHex,
    rgb,
    rgbaString: rgba.css,
    hsl,
    cmyk,
    cmykString: `cmyk(${cmyk.c}%, ${cmyk.m}%, ${cmyk.y}%, ${cmyk.k}%)`,
  };
}
