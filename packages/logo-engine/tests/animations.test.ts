import { describe, expect, it } from 'vitest';
import {
  DEFAULT_LOGO_CONFIG,
  DEFAULT_VOXEL_HOVER_SMOOTH,
  assertSafeSvgOutput,
  buildLogoVoxelMesh,
  computeVoxelFrameState,
  renderLogoSvg,
  stepVoxelHoverState,
  type AnimationMode,
  type LogoStyle,
} from '../src/index.js';

const MODES: AnimationMode[] = ['idle', 'build', 'showcase', 'hover'];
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

describe('Animation Engine (Pure-CSS SVG & 3D Voxel)', () => {
  it('embeds pure-CSS keyframes and prefers-reduced-motion across all 4 modes and 10 SVG styles', () => {
    for (const style of SVG_STYLES) {
      for (const mode of MODES) {
        const res = renderLogoSvg({
          ...DEFAULT_LOGO_CONFIG,
          style,
          animation: {
            enabled: true,
            mode,
            speed: 1.5,
            particles: true,
            loopBuild: true,
          },
        });

        expect(res.svg).toContain('<style>');
        expect(res.svg).toContain('class="logoforge-art"');
        expect(res.svg).toContain('@media (prefers-reduced-motion: reduce)');
        expect(assertSafeSvgOutput(res.svg).safe).toBe(true);
      }
    }
  });

  it('scales CSS animation duration when speed changes', () => {
    const slow = renderLogoSvg({
      animation: { enabled: true, mode: 'idle', speed: 0.5, particles: true, loopBuild: false },
    });
    const fast = renderLogoSvg({
      animation: { enabled: true, mode: 'idle', speed: 2.0, particles: true, loopBuild: false },
    });
    expect(slow.svg).toContain('7.2s');
    expect(fast.svg).toContain('1.8s');
  });

  it('embeds jitter-free hover hit-box and scales hover transition/gleam durations by speed', () => {
    const slowHover = renderLogoSvg({
      animation: { enabled: true, mode: 'hover', speed: 0.5, particles: true, loopBuild: false },
    });
    const fastHover = renderLogoSvg({
      animation: { enabled: true, mode: 'hover', speed: 2.0, particles: true, loopBuild: false },
    });

    expect(slowHover.svg).toContain('fill="transparent" pointer-events="all"');
    expect(slowHover.svg).toContain('overflow: visible');
    // 0.45 / 0.5 = 0.9s, 1.1 / 0.5 = 2.2s
    expect(slowHover.svg).toContain('0.9s');
    expect(slowHover.svg).toContain('2.2s');
    // 0.45 / 2.0 = 0.23s, 1.1 / 2.0 = 0.55s
    expect(fastHover.svg).toContain('0.23s');
    expect(fastHover.svg).toContain('0.55s');
  });

  it('smoothly interpolates 3D Voxel hover by speed and yields when dragging', () => {
    const target = { hovered: true, normX: 0.8, normY: -0.4 };
    const slowStep = stepVoxelHoverState(DEFAULT_VOXEL_HOVER_SMOOTH, target, 0.05, 0.5, false);
    const fastStep = stepVoxelHoverState(DEFAULT_VOXEL_HOVER_SMOOTH, target, 0.05, 2.0, false);

    expect(slowStep.amount).toBeGreaterThan(0);
    expect(fastStep.amount).toBeGreaterThan(slowStep.amount);

    const dragStep = stepVoxelHoverState(fastStep, target, 0.05, 2.0, true);
    expect(dragStep.amount).toBeLessThan(fastStep.amount);
  });

  it('evaluates 3D Voxel frames for idle, build, showcase, hover, and reducedMotion', () => {
    const mesh = buildLogoVoxelMesh({ style: 'voxel-3d', lockup: 'icon-only' });
    const baseCam = { yaw: -0.45, pitch: 0.35, zoom: 1 };

    const idle = computeVoxelFrameState(
      mesh,
      baseCam,
      1.2,
      { enabled: true, mode: 'idle', speed: 1, particles: true, loopBuild: false },
    );
    expect(idle.particles.length).toBeGreaterThan(0);

    const buildMid = computeVoxelFrameState(
      mesh,
      baseCam,
      0.5,
      { enabled: true, mode: 'build', speed: 1, particles: true, loopBuild: false },
    );
    expect(buildMid.buildProgress).toBeLessThan(1);

    const showcase = computeVoxelFrameState(
      mesh,
      baseCam,
      2.0,
      { enabled: true, mode: 'showcase', speed: 1, particles: false, loopBuild: false },
    );
    expect(showcase.camera.yaw).not.toBe(baseCam.yaw);
    expect(showcase.particles).toHaveLength(0);

    const hoverRest = computeVoxelFrameState(
      mesh,
      baseCam,
      1.0,
      { enabled: true, mode: 'hover', speed: 1, particles: true, loopBuild: false },
      { hovered: false, normX: 0, normY: 0 },
    );
    expect(hoverRest.scaleMult).toBe(1);

    const hoverActive = computeVoxelFrameState(
      mesh,
      baseCam,
      1.0,
      { enabled: true, mode: 'hover', speed: 1, particles: true, loopBuild: false },
      { hovered: true, normX: 0.5, normY: -0.5 },
    );
    expect(hoverActive.scaleMult).toBeGreaterThan(1);

    const reduced = computeVoxelFrameState(
      mesh,
      baseCam,
      1.2,
      { enabled: true, mode: 'showcase', speed: 2, particles: true, loopBuild: true },
      { hovered: true, normX: 1, normY: 1 },
      true,
    );
    expect(reduced.camera).toEqual(baseCam);
    expect(reduced.particles).toHaveLength(0);
  });

  it('uses smooth deceleration with zero overshoot/bounce in build mode (CSS & 3D Voxel)', () => {
    const buildSvg = renderLogoSvg({
      animation: { enabled: true, mode: 'build', speed: 1, particles: true, loopBuild: false },
    });
    expect(buildSvg.svg).toContain('cubic-bezier(0.22, 1, 0.36, 1)');
    expect(buildSvg.svg).not.toContain('scale(1.04)');
    expect(buildSvg.svg).not.toContain('translateY(-2px)');

    const mesh = buildLogoVoxelMesh({ style: 'voxel-3d', lockup: 'icon-only' });
    const baseCam = { yaw: -0.45, pitch: 0.28, zoom: 1 };
    const samples = [0.2, 0.9, 1.5, 1.75, 1.85];
    for (const sec of samples) {
      const frame = computeVoxelFrameState(
        mesh,
        baseCam,
        sec,
        { enabled: true, mode: 'build', speed: 1, particles: true, loopBuild: false },
      );
      expect(frame.scaleMult).toBe(1);
    }
    const settled = computeVoxelFrameState(
      mesh,
      baseCam,
      2.0,
      { enabled: true, mode: 'build', speed: 1, particles: true, loopBuild: false },
    );
    expect(settled.buildProgress).toBe(1);
    expect(settled.offsetY).toBe(0);
    expect(settled.camera.yaw).toBe(baseCam.yaw);
  });
});
