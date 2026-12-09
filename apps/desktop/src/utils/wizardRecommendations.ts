/**
 * Guided "No-Idea Wizard" Recommendation Engine.
 *
 * Maps a beginner's plain-English answers (brand name, project category,
 * visual vibe) into 3 distinct, ready-to-tweak `LogoConfig` designs powered
 * by `@logoforge/logo-engine`.
 */

import {
  DEFAULT_LOGO_CONFIG,
  getColorPresetById,
  normalizeLogoConfig,
  type LogoConfig,
} from '@logoforge/logo-engine';

export type WizardCategory =
  | 'tech-saas'
  | 'gaming-creative'
  | 'finance-trust'
  | 'minimal-luxury'
  | 'eco-wellness'
  | 'personal-creator';

export type WizardVibe =
  | 'clean-modern'
  | 'geometric-tech'
  | 'retro-pixel'
  | 'voxel-3d'
  | 'classic-editorial';

export interface WizardInput {
  brandName: string;
  brandAccent: string;
  tagline: string;
  category: WizardCategory;
  vibe: WizardVibe;
}

export interface WizardPick {
  id: string;
  title: string;
  badge: string;
  reason: string;
  config: LogoConfig;
}

const CATEGORY_MAP: Record<
  WizardCategory,
  { presetId: string; iconId: string; pixelIconId: string; altIconId: string }
> = {
  'tech-saas': {
    presetId: 'tech-trust',
    iconId: 'prism-hex',
    pixelIconId: 'pixel-lightning',
    altIconId: 'orbit-rings',
  },
  'gaming-creative': {
    presetId: 'neon-arcade',
    iconId: 'rocket-bolt',
    pixelIconId: 'pixel-crown',
    altIconId: 'spark-forge',
  },
  'finance-trust': {
    presetId: 'growth-finance',
    iconId: 'crest-shield',
    pixelIconId: 'pixel-shield',
    altIconId: 'cube-grid',
  },
  'minimal-luxury': {
    presetId: 'luxury-minimal',
    iconId: 'laurel-seal',
    pixelIconId: 'pixel-gem',
    altIconId: 'wave-knot',
  },
  'eco-wellness': {
    presetId: 'nature-calm',
    iconId: 'leaf-shield',
    pixelIconId: 'pixel-gem',
    altIconId: 'mountain-peak',
  },
  'personal-creator': {
    presetId: 'creative-bold',
    iconId: 'anvil-flame',
    pixelIconId: 'pixel-anvil',
    altIconId: 'nexus-shards',
  },
};

/**
 * Generates 3 distinct curated logo picks from the user's Wizard answers.
 */
export function generateWizardRecommendations(input: WizardInput): WizardPick[] {
  const cat = CATEGORY_MAP[input.category];
  const preset = getColorPresetById(cat.presetId);
  const altPreset = getColorPresetById(
    input.vibe === 'retro-pixel' ? 'diamond-emerald' : 'cyan-gold',
  );

  const brandName = input.brandName.trim() || 'LOGO';
  const brandAccent = input.brandAccent.trim();
  const tagline = input.tagline.trim();

  if (input.vibe === 'retro-pixel') {
    return [
      {
        id: 'pick-pixel-combo',
        title: '16-Bit Studio Emblem',
        badge: '16-Bit Pixel SVG',
        reason: 'Crisp retro pixel sprite paired with our built-in 5×7 bitmap font.',
        config: normalizeLogoConfig({
          ...DEFAULT_LOGO_CONFIG,
          idPrefix: 'wiz-1',
          brandName,
          brandAccent,
          tagline,
          logoType: 'combination',
          style: 'pixel-16bit',
          lockup: 'horizontal',
          pixelIconId: cat.pixelIconId,
          fontId: 'logoforge-pixel',
          palette: preset.palette,
        }),
      },
      {
        id: 'pick-pixel-emblem',
        title: 'Arcade Crest Badge',
        badge: 'Pixel Emblem',
        reason: 'Framed 16-bit badge ideal for game menus, profiles, and hero cards.',
        config: normalizeLogoConfig({
          ...DEFAULT_LOGO_CONFIG,
          idPrefix: 'wiz-2',
          brandName,
          brandAccent,
          tagline,
          logoType: 'emblem',
          style: 'pixel-16bit',
          lockup: 'stacked',
          pixelIconId: cat.pixelIconId,
          fontId: 'logoforge-pixel',
          palette: altPreset.palette,
        }),
      },
      {
        id: 'pick-pixel-voxel',
        title: '3D Voxel Edition',
        badge: 'Interactive 3D',
        reason: 'Extruded 3D voxel version you can orbit and embed on landing pages.',
        config: normalizeLogoConfig({
          ...DEFAULT_LOGO_CONFIG,
          idPrefix: 'wiz-3',
          brandName,
          brandAccent,
          tagline,
          logoType: 'combination',
          style: 'voxel-3d',
          lockup: 'horizontal',
          pixelIconId: cat.pixelIconId,
          fontId: 'logoforge-pixel',
          voxelDepth: 2,
          voxelTexture: 'circuit',
          palette: preset.palette,
        }),
      },
    ];
  }

  if (input.vibe === 'voxel-3d') {
    return [
      {
        id: 'pick-voxel-hero',
        title: '3D Voxel Showcase',
        badge: '3D Voxel Canvas',
        reason: 'Interactive 3D block logo with hidden-face culling and orbit controls.',
        config: normalizeLogoConfig({
          ...DEFAULT_LOGO_CONFIG,
          idPrefix: 'wiz-1',
          brandName,
          brandAccent,
          tagline,
          logoType: 'combination',
          style: 'voxel-3d',
          lockup: 'horizontal',
          pixelIconId: cat.pixelIconId,
          voxelDepth: 2,
          voxelTexture: 'solid',
          palette: preset.palette,
        }),
      },
      {
        id: 'pick-iso-vector',
        title: 'Isometric Vector Mark',
        badge: '3D Isometric SVG',
        reason: 'Print-ready scalable vector version with layered 3D facets.',
        config: normalizeLogoConfig({
          ...DEFAULT_LOGO_CONFIG,
          idPrefix: 'wiz-2',
          brandName,
          brandAccent,
          tagline,
          logoType: 'combination',
          style: 'isometric-3d',
          lockup: 'stacked',
          iconId: cat.iconId,
          fontId: 'space-grotesk',
          palette: altPreset.palette,
        }),
      },
      {
        id: 'pick-voxel-deep',
        title: 'Deep Brick Voxel Icon',
        badge: 'Depth 3 • Brick',
        reason: 'Bold 3-block deep submark for app splashes and hero headers.',
        config: normalizeLogoConfig({
          ...DEFAULT_LOGO_CONFIG,
          idPrefix: 'wiz-3',
          brandName,
          brandAccent,
          tagline,
          logoType: 'pictorial',
          style: 'voxel-3d',
          lockup: 'icon-only',
          pixelIconId: cat.pixelIconId,
          voxelDepth: 3,
          voxelTexture: 'brick',
          palette: preset.palette,
        }),
      },
    ];
  }

  const primaryStyle =
    input.vibe === 'classic-editorial'
      ? 'vintage'
      : input.vibe === 'geometric-tech'
        ? 'geometric'
        : 'gradient';
  const primaryFont =
    input.vibe === 'classic-editorial'
      ? 'playfair-serif'
      : input.vibe === 'geometric-tech'
        ? 'space-grotesk'
        : 'inter-sans';

  return [
    {
      id: 'pick-navbar-combo',
      title: 'Balanced Navbar Lockup',
      badge: 'Recommended',
      reason: 'Horizontal icon + wordmark built for website headers and app bars.',
      config: normalizeLogoConfig({
        ...DEFAULT_LOGO_CONFIG,
        idPrefix: 'wiz-1',
        brandName,
        brandAccent,
        tagline,
        logoType: 'combination',
        style: primaryStyle,
        lockup: 'horizontal',
        iconId: cat.iconId,
        fontId: primaryFont,
        palette: preset.palette,
      }),
    },
    {
      id: 'pick-monogram',
      title: 'Minimalist Monogram',
      badge: 'Favicon Friendly',
      reason: 'Compact framed initials that stay razor-sharp even at 16px.',
      config: normalizeLogoConfig({
        ...DEFAULT_LOGO_CONFIG,
        idPrefix: 'wiz-2',
        brandName,
        brandAccent,
        tagline,
        logoType: 'lettermark',
        style: 'minimalist',
        lockup: 'stacked',
        iconId: cat.altIconId,
        fontId: primaryFont,
        palette: altPreset.palette,
      }),
    },
    {
      id: 'pick-emblem',
      title: 'Signature Seal Emblem',
      badge: 'Brand Crest',
      reason: 'Self-contained circular badge great for social avatars and stickers.',
      config: normalizeLogoConfig({
        ...DEFAULT_LOGO_CONFIG,
        idPrefix: 'wiz-3',
        brandName,
        brandAccent,
        tagline,
        logoType: 'emblem',
        style: input.vibe === 'classic-editorial' ? 'vintage' : 'line-art',
        lockup: 'stacked',
        iconId: cat.altIconId,
        fontId: primaryFont,
        palette: preset.palette,
      }),
    },
  ];
}
