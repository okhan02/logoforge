import { describe, expect, it } from 'vitest';
import {
  DEFAULT_LOGO_CONFIG,
  assertSafeSvgOutput,
  buildLogoVoxelMesh,
  computeVoxelFrameState,
  renderLogoSvg,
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
  'pixel-16bit',
];

describe('Animation Engine (Pure-CSS SVG & 3D Voxel)', () => {
  it('embeds pure-CSS keyframes and prefers-reduced-motion across all 4 modes and 7 SVG styles', () => {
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
});
