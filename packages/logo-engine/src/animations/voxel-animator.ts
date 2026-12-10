/**
 * Zero-Dependency 3D Voxel Canvas Animation Evaluator.
 *
 * Computes deterministic per-frame camera motion, block-by-block build progress,
 * interactive cursor tilt, and rising pixel sparkles for `renderVoxelMeshToCanvas`.
 * Respects `speed` (`0.25x`–`2.5x`) and `prefers-reduced-motion`.
 */

import type { AnimationConfig, VoxelCamera, VoxelMesh } from '../types/logo.js';

export interface VoxelHoverState {
  hovered: boolean;
  /** Normalized cursor X relative to canvas center (`-1` to `+1`). */
  normX: number;
  /** Normalized cursor Y relative to canvas center (`-1` to `+1`). */
  normY: number;
}

export interface VoxelParticle {
  /** Normalized X offset (`-0.5` to `0.5` of canvas width). */
  x: number;
  /** Normalized Y offset (`-0.5` to `0.5` of canvas height). */
  y: number;
  size: number;
  alpha: number;
  color: string;
}

export interface VoxelFrameState {
  camera: VoxelCamera;
  /** Vertical levitation offset in canvas pixels. */
  offsetY: number;
  /** Uniform zoom/pop multiplier. */
  scaleMult: number;
  /** Layer-by-layer build completion (`0` to `1`, where `1` shows all blocks). */
  buildProgress: number;
  /** Rising pixel sparkle particles. */
  particles: VoxelParticle[];
}

const DEFAULT_HOVER: VoxelHoverState = { hovered: false, normX: 0, normY: 0 };

/** Generates deterministic rising pixel sparkles for Idle / Build finale. */
function buildSparkleParticles(
  elapsedSec: number,
  speed: number,
  paletteColors: readonly string[],
  intensity = 1,
): VoxelParticle[] {
  const count = 10;
  const particles: VoxelParticle[] = [];
  const t = elapsedSec * speed;

  for (let i = 0; i < count; i += 1) {
    const phase = ((t * 0.45 + i * 0.13) % 1 + 1) % 1;
    const x = Math.sin(i * 2.17 + phase * 2.4) * 0.36;
    const y = 0.34 - phase * 0.72;
    const alpha = Math.sin(phase * Math.PI) * 0.85 * intensity;
    const color = paletteColors[i % paletteColors.length] ?? '#38BDF8';
    particles.push({
      x,
      y,
      size: 2.5 + (i % 3) * 1.4,
      alpha: Math.max(0, Math.min(1, alpha)),
      color,
    });
  }

  return particles;
}

/**
 * Evaluates a single animation frame for the 3D Voxel Canvas renderer.
 * Returns a static frame immediately when animations are disabled or
 * `reducedMotion` is true.
 */
export function computeVoxelFrameState(
  _mesh: VoxelMesh,
  baseCamera: VoxelCamera,
  elapsedSec: number,
  anim: AnimationConfig,
  hoverState: VoxelHoverState = DEFAULT_HOVER,
  reducedMotion = false,
  paletteColors: readonly string[] = ['#38BDF8', '#6366F1', '#F59E0B'],
): VoxelFrameState {
  if (!anim.enabled || reducedMotion) {
    return {
      camera: { ...baseCamera },
      offsetY: 0,
      scaleMult: 1,
      buildProgress: 1,
      particles: [],
    };
  }

  const speed = Math.min(2.5, Math.max(0.25, anim.speed));
  const t = Math.max(0, elapsedSec) * speed;

  if (anim.mode === 'idle') {
    return {
      camera: {
        ...baseCamera,
        yaw: baseCamera.yaw + Math.sin(t * 1.15) * 0.18,
        pitch: Math.max(-1.25, Math.min(1.25, baseCamera.pitch + Math.cos(t * 0.85) * 0.06)),
      },
      offsetY: Math.sin(t * 2.0) * 6,
      scaleMult: 1,
      buildProgress: 1,
      particles: anim.particles ? buildSparkleParticles(elapsedSec, speed, paletteColors, 0.9) : [],
    };
  }

  if (anim.mode === 'build') {
    const buildDuration = 1.8;
    const cycleDuration = 2.6;
    const rawTime = anim.loopBuild ? t % cycleDuration : Math.min(t, buildDuration);
    const buildProgress = Math.max(0.05, Math.min(1, rawTime / buildDuration));
    const pop =
      buildProgress >= 0.92
        ? 1 + Math.sin(((buildProgress - 0.92) / 0.08) * Math.PI) * 0.08
        : 1;
    const burstParticles =
      anim.particles && buildProgress >= 0.85
        ? buildSparkleParticles(elapsedSec, speed, paletteColors, 1)
        : [];

    return {
      camera: {
        ...baseCamera,
        yaw: baseCamera.yaw + (1 - buildProgress) * 0.55,
      },
      offsetY: (1 - buildProgress) * -10,
      scaleMult: pop,
      buildProgress,
      particles: burstParticles,
    };
  }

  if (anim.mode === 'showcase') {
    return {
      camera: {
        ...baseCamera,
        yaw: baseCamera.yaw + t * 1.15,
        pitch: Math.max(-1.25, Math.min(1.25, baseCamera.pitch + Math.sin(t * 1.2) * 0.1)),
      },
      offsetY: Math.sin(t * 1.8) * 3,
      scaleMult: 1,
      buildProgress: 1,
      particles: anim.particles ? buildSparkleParticles(elapsedSec, speed, paletteColors, 0.7) : [],
    };
  }

  // 'hover' mode: calm at rest, tilts toward cursor and pops forward on hover
  if (!hoverState.hovered) {
    return {
      camera: { ...baseCamera },
      offsetY: 0,
      scaleMult: 1,
      buildProgress: 1,
      particles: [],
    };
  }

  return {
    camera: {
      ...baseCamera,
      yaw: baseCamera.yaw + hoverState.normX * 0.45,
      pitch: Math.max(-1.25, Math.min(1.25, baseCamera.pitch + hoverState.normY * 0.35)),
    },
    offsetY: -4,
    scaleMult: 1.08,
    buildProgress: 1,
    particles: anim.particles ? buildSparkleParticles(elapsedSec, speed, paletteColors, 0.85) : [],
  };
}
