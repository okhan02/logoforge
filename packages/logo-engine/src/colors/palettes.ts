/**
 * Color Harmony Generators & Curated Color Psychology / Studio Presets.
 *
 * Enables instant Monochrome, Analogous, Complementary, and Gradient palettes
 * alongside curated presets tailored to brand psychology and 16-bit/voxel art.
 */

import type { ColorPalette } from '../types/logo.js';
import { hexToRgb, hslToRgb, rgbToHex, rgbToHsl } from './conversions.js';

export interface ColorPreset {
  id: string;
  name: string;
  category: 'psychology' | 'studio-16bit';
  psychologyTag: string;
  description: string;
  palette: ColorPalette;
}

/** Builds a full `ColorPalette` from primary, secondary, and accent hex colors. */
function buildPalette(primary: string, secondary: string, accent: string): ColorPalette {
  return {
    primary,
    secondary,
    accent,
    textDark: '#0F172A',
    textLight: '#F8FAFC',
    backgroundDark: '#081024',
    backgroundLight: '#FFFFFF',
  };
}

/** Generates a Monochrome palette by stepping lightness around a base hue. */
export function generateMonochromePalette(baseHex: string): ColorPalette {
  const hsl = rgbToHsl(hexToRgb(baseHex));
  const primary = rgbToHex(hslToRgb({ h: hsl.h, s: hsl.s, l: Math.min(72, Math.max(36, hsl.l)) }));
  const secondary = rgbToHex(hslToRgb({ h: hsl.h, s: Math.max(20, hsl.s - 10), l: 26 }));
  const accent = rgbToHex(hslToRgb({ h: hsl.h, s: Math.min(95, hsl.s + 10), l: 74 }));
  return buildPalette(primary, secondary, accent);
}

/** Generates an Analogous palette (+/- 30 deg on the color wheel). */
export function generateAnalogousPalette(baseHex: string): ColorPalette {
  const hsl = rgbToHsl(hexToRgb(baseHex));
  const primary = rgbToHex(hslToRgb(hsl));
  const secondary = rgbToHex(hslToRgb({ h: (hsl.h + 30) % 360, s: hsl.s, l: Math.max(32, hsl.l - 6) }));
  const accent = rgbToHex(hslToRgb({ h: (hsl.h + 330) % 360, s: Math.min(95, hsl.s + 8), l: Math.min(72, hsl.l + 8) }));
  return buildPalette(primary, secondary, accent);
}

/** Generates a Complementary palette (180 deg opposite accent). */
export function generateComplementaryPalette(baseHex: string): ColorPalette {
  const hsl = rgbToHsl(hexToRgb(baseHex));
  const primary = rgbToHex(hslToRgb(hsl));
  const secondary = rgbToHex(hslToRgb({ h: (hsl.h + 24) % 360, s: Math.max(25, hsl.s - 10), l: Math.max(28, hsl.l - 12) }));
  const accent = rgbToHex(hslToRgb({ h: (hsl.h + 180) % 360, s: Math.min(95, hsl.s + 5), l: 58 }));
  return buildPalette(primary, secondary, accent);
}

/** Generates smooth gradient stops between `startHex` and `endHex`. */
export function generateGradientStops(startHex: string, endHex: string, steps = 3): string[] {
  const count = Math.max(2, Math.min(8, Math.floor(steps)));
  const a = hexToRgb(startHex);
  const b = hexToRgb(endHex);
  const stops: string[] = [];

  for (let i = 0; i < count; i += 1) {
    const t = i / (count - 1);
    stops.push(
      rgbToHex({
        r: a.r + (b.r - a.r) * t,
        g: a.g + (b.g - a.g) * t,
        b: a.b + (b.b - a.b) * t,
      }),
    );
  }
  return stops;
}

/** Curated Color Psychology & Studio/16-Bit presets. */
export const COLOR_PRESETS: readonly ColorPreset[] = [
  {
    id: 'tech-trust',
    name: 'Tech & Trust',
    category: 'psychology',
    psychologyTag: 'Reliability • Clarity • Software',
    description: 'Crisp sky cyan paired with deep indigo for developer tools and SaaS.',
    palette: buildPalette('#38BDF8', '#6366F1', '#F59E0B'),
  },
  {
    id: 'growth-finance',
    name: 'Growth & Finance',
    category: 'psychology',
    psychologyTag: 'Prosperity • Stability • Fintech',
    description: 'Emerald green and teal tones signaling measurable growth and security.',
    palette: buildPalette('#10B981', '#0D9488', '#FBBF24'),
  },
  {
    id: 'luxury-minimal',
    name: 'Luxury & Minimal',
    category: 'psychology',
    psychologyTag: 'Prestige • Craft • Editorial',
    description: 'Warm champagne gold paired with slate-charcoal for refined brands.',
    palette: buildPalette('#D4AF37', '#475569', '#FDE68A'),
  },
  {
    id: 'creative-bold',
    name: 'Creative & Bold',
    category: 'psychology',
    psychologyTag: 'Imagination • Energy • Design',
    description: 'Vibrant violet and magenta-coral built for studios and creator tools.',
    palette: buildPalette('#A855F7', '#EC4899', '#22D3EE'),
  },
  {
    id: 'nature-calm',
    name: 'Nature & Calm',
    category: 'psychology',
    psychologyTag: 'Balance • Wellness • Eco',
    description: 'Organic sage and forest greens for health, sustainability, and calm apps.',
    palette: buildPalette('#22C55E', '#15803D', '#A3E635'),
  },
  {
    id: 'energy-action',
    name: 'Energy & Action',
    category: 'psychology',
    psychologyTag: 'Speed • Passion • Gaming',
    description: 'High-impact coral red and amber for sports, media, and action brands.',
    palette: buildPalette('#F43F5E', '#FB923C', '#FACC15'),
  },
  {
    id: 'white-gold',
    name: 'White + Gold',
    category: 'studio-16bit',
    psychologyTag: 'Studio Classic',
    description: 'Clean alabaster white with warm metallic gold accents.',
    palette: buildPalette('#F8FAFC', '#F59E0B', '#FDE047'),
  },
  {
    id: 'cyan-gold',
    name: 'Cyan + Gold',
    category: 'studio-16bit',
    psychologyTag: 'Studio Signature',
    description: 'Electric cyan paired with bright gold for high-contrast dark stages.',
    palette: buildPalette('#22D3EE', '#0284C7', '#FACC15'),
  },
  {
    id: 'diamond-emerald',
    name: 'Diamond + Emerald',
    category: 'studio-16bit',
    psychologyTag: '16-Bit Gem',
    description: 'Pixel-crisp ice diamond blue and emerald highlights.',
    palette: buildPalette('#67E8F9', '#10B981', '#A7F3D0'),
  },
  {
    id: 'neon-arcade',
    name: 'Neon Arcade',
    category: 'studio-16bit',
    psychologyTag: '16-Bit Retro',
    description: 'High-voltage arcade magenta, electric cyan, and laser yellow.',
    palette: buildPalette('#F472B6', '#38BDF8', '#FDE047'),
  },
];

/** Finds a color preset by ID, falling back to `tech-trust`. */
export function getColorPresetById(id: string): ColorPreset {
  return COLOR_PRESETS.find((p) => p.id === id) ?? COLOR_PRESETS[0]!;
}
