/**
 * Core LogoForge Engine Type Definitions & Config Normalizer.
 *
 * Defines the strict `LogoConfig` schema shared by the SVG renderer,
 * 16-Bit Pixel renderer, 3D Voxel Canvas engine, and Usability Analyzer.
 */

import { sanitizeBrandText, sanitizeHexColor, sanitizeSvgId } from '../security/sanitizer.js';

/** The 6 supported logo structural types. */
export type LogoType =
  | 'combination'
  | 'wordmark'
  | 'lettermark'
  | 'pictorial'
  | 'abstract'
  | 'emblem';

/** The 11 supported visual styles (10 SVG styles + 3D Voxel Canvas). */
export type LogoStyle =
  | 'minimalist'
  | 'geometric'
  | 'line-art'
  | 'gradient'
  | 'isometric-3d'
  | 'vintage'
  | 'atmospheric'
  | 'neo-brutalist'
  | 'stamp-seal'
  | 'pixel-16bit'
  | 'voxel-3d';

/** Responsive layout lockups for web navbars, hero cards, and favicons. */
export type LockupLayout = 'horizontal' | 'stacked' | 'icon-only';

/** Background theme polarity used for contrast and variant generation. */
export type ThemeMode = 'dark' | 'light';

/** Supported free & open-source typography categories. */
export type FontCategory =
  | 'sans-serif'
  | 'serif'
  | 'display'
  | 'script'
  | 'monospace'
  | 'pixel-bitmap';

/** Procedural surface texture options for 3D Voxel blocks. */
export type VoxelTexture = 'solid' | 'brick' | 'grain' | 'circuit';

/** Supported animation modes across Pure-CSS SVG and 3D Voxel Canvas. */
export type AnimationMode = 'idle' | 'build' | 'showcase' | 'hover';

/** Animation configuration embedded into `LogoConfig`. */
export interface AnimationConfig {
  /** When false, renders in crisp Static Mode with zero animation CSS/loops. */
  enabled: boolean;
  /** Active animation choreography. */
  mode: AnimationMode;
  /** Speed multiplier from 0.25x to 2.5x (default 1.0x). */
  speed: number;
  /** Enables rising pixel sparkles in 3D Voxel mode. */
  particles: boolean;
  /** Automatically loops the `build` entrance animation. */
  loopBuild: boolean;
}

/** Default animation settings (Static Mode at rest, ready for 1.0x Idle). */
export const DEFAULT_ANIMATION_CONFIG: AnimationConfig = {
  enabled: false,
  mode: 'idle',
  speed: 1.0,
  particles: true,
  loopBuild: false,
};

/** Color palette structure used across all renderers. */
export interface ColorPalette {
  primary: string;
  secondary: string;
  accent: string;
  textDark: string;
  textLight: string;
  backgroundDark: string;
  backgroundLight: string;
}

/** Complete configuration object for generating a logo. */
export interface LogoConfig {
  idPrefix: string;
  brandName: string;
  brandAccent: string;
  tagline: string;
  logoType: LogoType;
  style: LogoStyle;
  lockup: LockupLayout;
  theme: ThemeMode;
  iconId: string;
  pixelIconId: string;
  fontId: string;
  palette: ColorPalette;
  /** Clear space padding expressed as a fraction of the base artwork size (0.10 to 0.60). */
  clearSpaceRatio: number;
  /** Stroke thickness for line-art / geometric styles (1 to 8). */
  strokeWidth: number;
  /** Enables 1px dark outline around 16-bit pixel art sprites. */
  pixelOutline: boolean;
  /** Enables 16-bit top-left highlight / bottom-right shadow bevels. */
  pixelBevel: boolean;
  /** Extrusion depth for 3D Voxel meshes (1, 2, or 3 blocks). */
  voxelDepth: 1 | 2 | 3;
  /** Procedural texture applied to 3D Voxel faces. */
  voxelTexture: VoxelTexture;
  /** Animation mode, speed, and particle settings. */
  animation: AnimationConfig;
}

/** Result returned by the SVG renderer. */
export interface SvgRenderResult {
  svg: string;
  width: number;
  height: number;
  viewBox: string;
  clearSpacePx: number;
  effectiveStyle: Exclude<LogoStyle, 'voxel-3d'>;
}

/** A single occupied 3D grid cell in a voxel mesh. */
export interface VoxelCell {
  x: number;
  y: number;
  z: number;
  color: string;
  role: 'icon' | 'text' | 'accent';
}

/** Six possible orthogonal face directions on a unit cube. */
export type VoxelFaceDir = 'px' | 'nx' | 'py' | 'ny' | 'pz' | 'nz';

/** An exposed quad face after hidden-face culling. */
export interface VoxelFace {
  dir: VoxelFaceDir;
  /** 4 corner vertices in 3D mesh space. */
  vertices: [
    [number, number, number],
    [number, number, number],
    [number, number, number],
    [number, number, number],
  ];
  /** Precomputed directional shade factor (0.45 to 1.0). */
  shade: number;
  color: string;
  role: 'icon' | 'text' | 'accent';
  texture: VoxelTexture;
}

/** Complete 3D Voxel mesh ready for Canvas 2D projection. */
export interface VoxelMesh {
  voxels: VoxelCell[];
  faces: VoxelFace[];
  bounds: {
    minX: number;
    maxX: number;
    minY: number;
    maxY: number;
    minZ: number;
    maxZ: number;
  };
  /** Total possible faces before culling (`voxels.length * 6`). */
  totalPossibleFaces: number;
  culledFaceCount: number;
}

/** Camera state for 3D Voxel orbit rendering. */
export interface VoxelCamera {
  yaw: number;
  pitch: number;
  zoom: number;
}

/** Individual usability check finding. */
export interface UsabilityFinding {
  id: string;
  severity: 'info' | 'warn' | 'fail';
  title: string;
  message: string;
  recommendation: string;
}

/** Output of the Scalability & Legibility Analyzer. */
export interface UsabilityReport {
  score: number;
  status: 'pass' | 'warn' | 'fail';
  contrastRatio: number;
  wcagAA: boolean;
  wcagAAA: boolean;
  favicon16Ready: boolean;
  findings: UsabilityFinding[];
}

/** Default starter configuration (Dark-navy studio friendly). */
export const DEFAULT_LOGO_CONFIG: LogoConfig = {
  idPrefix: 'logoforge',
  brandName: 'LOGO',
  brandAccent: 'FORGE',
  tagline: 'OPEN STUDIO',
  logoType: 'combination',
  style: 'gradient',
  lockup: 'horizontal',
  theme: 'dark',
  iconId: 'prism-hex',
  pixelIconId: 'prism-hex',
  fontId: 'inter-sans',
  palette: {
    primary: '#38BDF8',
    secondary: '#6366F1',
    accent: '#F59E0B',
    textDark: '#0F172A',
    textLight: '#F8FAFC',
    backgroundDark: '#081024',
    backgroundLight: '#FFFFFF',
  },
  clearSpaceRatio: 0.25,
  strokeWidth: 3,
  pixelOutline: true,
  pixelBevel: true,
  voxelDepth: 2,
  voxelTexture: 'solid',
  animation: DEFAULT_ANIMATION_CONFIG,
};

/**
 * Clamps a numeric value to `[min, max]`, falling back if non-finite.
 */
function clampNumber(value: unknown, min: number, max: number, fallback: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return fallback;
  }
  return Math.min(max, Math.max(min, value));
}

/**
 * Merges a partial `LogoConfig` with `DEFAULT_LOGO_CONFIG`, sanitizing all
 * text/ID/color fields and clamping numeric bounds.
 */
export function normalizeLogoConfig(partial?: Partial<LogoConfig>): LogoConfig {
  const src = partial ?? {};
  const rawPalette: Partial<ColorPalette> = src.palette ?? {};

  const rawDepth = src.voxelDepth ?? DEFAULT_LOGO_CONFIG.voxelDepth;
  const clampedDepth = clampNumber(rawDepth, 1, 3, 2);
  const voxelDepth: 1 | 2 | 3 = clampedDepth <= 1 ? 1 : clampedDepth >= 3 ? 3 : 2;

  const resolvedIconId = sanitizeSvgId(src.iconId ?? DEFAULT_LOGO_CONFIG.iconId);
  const resolvedPixelIconId = sanitizeSvgId(
    src.pixelIconId ?? (src.iconId ? resolvedIconId : DEFAULT_LOGO_CONFIG.pixelIconId),
  );

  return {
    idPrefix: sanitizeSvgId(src.idPrefix ?? DEFAULT_LOGO_CONFIG.idPrefix),
    brandName: sanitizeBrandText(src.brandName ?? DEFAULT_LOGO_CONFIG.brandName, 32) || 'LOGO',
    brandAccent: sanitizeBrandText(src.brandAccent ?? DEFAULT_LOGO_CONFIG.brandAccent, 24),
    tagline: sanitizeBrandText(src.tagline ?? DEFAULT_LOGO_CONFIG.tagline, 48),
    logoType: src.logoType ?? DEFAULT_LOGO_CONFIG.logoType,
    style: src.style ?? DEFAULT_LOGO_CONFIG.style,
    lockup: src.lockup ?? DEFAULT_LOGO_CONFIG.lockup,
    theme: src.theme ?? DEFAULT_LOGO_CONFIG.theme,
    iconId: resolvedIconId,
    pixelIconId: resolvedPixelIconId,
    fontId: sanitizeSvgId(src.fontId ?? DEFAULT_LOGO_CONFIG.fontId),
    palette: {
      primary: sanitizeHexColor(
        rawPalette.primary ?? DEFAULT_LOGO_CONFIG.palette.primary,
        DEFAULT_LOGO_CONFIG.palette.primary,
      ),
      secondary: sanitizeHexColor(
        rawPalette.secondary ?? DEFAULT_LOGO_CONFIG.palette.secondary,
        DEFAULT_LOGO_CONFIG.palette.secondary,
      ),
      accent: sanitizeHexColor(
        rawPalette.accent ?? DEFAULT_LOGO_CONFIG.palette.accent,
        DEFAULT_LOGO_CONFIG.palette.accent,
      ),
      textDark: sanitizeHexColor(
        rawPalette.textDark ?? DEFAULT_LOGO_CONFIG.palette.textDark,
        DEFAULT_LOGO_CONFIG.palette.textDark,
      ),
      textLight: sanitizeHexColor(
        rawPalette.textLight ?? DEFAULT_LOGO_CONFIG.palette.textLight,
        DEFAULT_LOGO_CONFIG.palette.textLight,
      ),
      backgroundDark: sanitizeHexColor(
        rawPalette.backgroundDark ?? DEFAULT_LOGO_CONFIG.palette.backgroundDark,
        DEFAULT_LOGO_CONFIG.palette.backgroundDark,
      ),
      backgroundLight: sanitizeHexColor(
        rawPalette.backgroundLight ?? DEFAULT_LOGO_CONFIG.palette.backgroundLight,
        DEFAULT_LOGO_CONFIG.palette.backgroundLight,
      ),
    },
    clearSpaceRatio: clampNumber(
      src.clearSpaceRatio,
      0.1,
      0.6,
      DEFAULT_LOGO_CONFIG.clearSpaceRatio,
    ),
    strokeWidth: clampNumber(src.strokeWidth, 1, 8, DEFAULT_LOGO_CONFIG.strokeWidth),
    pixelOutline: src.pixelOutline ?? DEFAULT_LOGO_CONFIG.pixelOutline,
    pixelBevel: src.pixelBevel ?? DEFAULT_LOGO_CONFIG.pixelBevel,
    voxelDepth,
    voxelTexture: src.voxelTexture ?? DEFAULT_LOGO_CONFIG.voxelTexture,
    animation: {
      enabled: src.animation?.enabled ?? DEFAULT_ANIMATION_CONFIG.enabled,
      mode: src.animation?.mode ?? DEFAULT_ANIMATION_CONFIG.mode,
      speed: clampNumber(src.animation?.speed, 0.25, 2.5, DEFAULT_ANIMATION_CONFIG.speed),
      particles: src.animation?.particles ?? DEFAULT_ANIMATION_CONFIG.particles,
      loopBuild: src.animation?.loopBuild ?? DEFAULT_ANIMATION_CONFIG.loopBuild,
    },
  };
}
