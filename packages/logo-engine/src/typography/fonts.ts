/**
 * Free & Open-Source Typography Catalog (SIL OFL / MIT / Apache).
 *
 * Every font entry specifies an offline-safe system fallback stack so
 * exported SVGs and HTML snippets render cleanly with zero network requests.
 */

import type { FontCategory } from '../types/logo.js';

export interface FontSpec {
  id: string;
  name: string;
  category: FontCategory;
  license: 'SIL OFL 1.1' | 'Apache-2.0' | 'MIT (Built-in)';
  cssFamily: string;
  weight: number;
  letterSpacingEm: number;
  notes: string;
}

export const FONT_CATALOG: readonly FontSpec[] = [
  {
    id: 'inter-sans',
    name: 'Inter',
    category: 'sans-serif',
    license: 'SIL OFL 1.1',
    cssFamily: "'Inter', 'Segoe UI', system-ui, -apple-system, sans-serif",
    weight: 700,
    letterSpacingEm: 0.04,
    notes: 'Clean geometric neo-grotesque for modern apps and SaaS.',
  },
  {
    id: 'space-grotesk',
    name: 'Space Grotesk',
    category: 'sans-serif',
    license: 'SIL OFL 1.1',
    cssFamily: "'Space Grotesk', 'Segoe UI', system-ui, sans-serif",
    weight: 700,
    letterSpacingEm: 0.06,
    notes: 'Tech-forward proportional sans with distinctive terminals.',
  },
  {
    id: 'playfair-serif',
    name: 'Playfair Display',
    category: 'serif',
    license: 'SIL OFL 1.1',
    cssFamily: "'Playfair Display', Georgia, 'Times New Roman', serif",
    weight: 700,
    letterSpacingEm: 0.03,
    notes: 'High-contrast editorial serif for luxury and publishing.',
  },
  {
    id: 'merriweather-serif',
    name: 'Merriweather',
    category: 'serif',
    license: 'SIL OFL 1.1',
    cssFamily: "'Merriweather', Georgia, serif",
    weight: 700,
    letterSpacingEm: 0.02,
    notes: 'Sturdy, legible serif suitable for emblems and heritage brands.',
  },
  {
    id: 'syne-display',
    name: 'Syne',
    category: 'display',
    license: 'SIL OFL 1.1',
    cssFamily: "'Syne', 'Trebuchet MS', system-ui, sans-serif",
    weight: 800,
    letterSpacingEm: 0.08,
    notes: 'Wide, expressive display face for bold creative studios.',
  },
  {
    id: 'righteous-display',
    name: 'Righteous',
    category: 'display',
    license: 'SIL OFL 1.1',
    cssFamily: "'Righteous', 'Arial Rounded MT Bold', sans-serif",
    weight: 700,
    letterSpacingEm: 0.05,
    notes: 'Retro-futuristic rounded display lettering.',
  },
  {
    id: 'pacifico-script',
    name: 'Pacifico',
    category: 'script',
    license: 'SIL OFL 1.1',
    cssFamily: "'Pacifico', 'Brush Script MT', cursive",
    weight: 400,
    letterSpacingEm: 0.02,
    notes: 'Friendly brush script for lifestyle and artisan brands.',
  },
  {
    id: 'logoforge-pixel',
    name: 'LogoForge 5x7 Pixel',
    category: 'pixel-bitmap',
    license: 'MIT (Built-in)',
    cssFamily: "'Courier New', monospace",
    weight: 700,
    letterSpacingEm: 0.1,
    notes: 'Zero-dependency built-in 5x7 bitmap pixel font for 16-bit and 3D voxel logos.',
  },
  {
    id: 'editorial-serif',
    name: 'Editorial High-Contrast Serif',
    category: 'serif',
    license: 'SIL OFL 1.1',
    cssFamily: "'Bodoni Moda', 'Playfair Display', Didot, Georgia, serif",
    weight: 700,
    letterSpacingEm: 0.03,
    notes: 'Refined high-contrast editorial serif stack for fashion, publishing, and craft.',
  },
  {
    id: 'rounded-sans',
    name: 'Friendly Rounded Sans',
    category: 'sans-serif',
    license: 'SIL OFL 1.1',
    cssFamily: "'Nunito', 'Quicksand', 'Arial Rounded MT Bold', system-ui, sans-serif",
    weight: 800,
    letterSpacingEm: 0.03,
    notes: 'Approachable rounded sans-serif stack for consumer apps and wellness brands.',
  },
  {
    id: 'utilitarian-mono',
    name: 'Utilitarian Mono',
    category: 'monospace',
    license: 'SIL OFL 1.1',
    cssFamily: "'JetBrains Mono', 'IBM Plex Mono', 'Cascadia Code', Consolas, monospace",
    weight: 700,
    letterSpacingEm: 0.05,
    notes: 'Crisp technical monospace stack for developer tools, AI, and hardware.',
  },
  {
    id: 'neo-deco-display',
    name: 'Neo-Deco Display',
    category: 'display',
    license: 'SIL OFL 1.1',
    cssFamily: "'Poiret One', 'Cinzel', 'Futura', 'Century Gothic', sans-serif",
    weight: 700,
    letterSpacingEm: 0.12,
    notes: 'Geometric neo-deco display stack for architectural and luxury identities.',
  },
];

/** Looks up a font by ID, falling back to `inter-sans`. */
export function getFontById(id: string): FontSpec {
  return FONT_CATALOG.find((f) => f.id === id) ?? FONT_CATALOG[0]!;
}

/** Returns all fonts matching a specific `FontCategory`. */
export function getFontsByCategory(category: FontCategory): FontSpec[] {
  return FONT_CATALOG.filter((f) => f.category === category);
}
