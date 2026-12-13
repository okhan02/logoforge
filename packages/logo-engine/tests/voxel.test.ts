import { describe, expect, it } from 'vitest';
import {
  DEFAULT_VOXEL_CAMERA,
  VECTOR_ICONS,
  buildLogoVoxelMesh,
  getPixelIconById,
  isVoxelCameraOutOfComfort,
  renderLogoSvg,
  rotatePoint3D,
  shadeHexColor,
  stepVoxelCameraRecenter,
  type LogoType,
} from '../src/index.js';

describe('3D Voxel Engine Core', () => {
  it('generates voxel meshes for depths 1, 2, and 3 with hidden-face culling', () => {
    const mesh1 = buildLogoVoxelMesh({ voxelDepth: 1, lockup: 'icon-only' });
    const mesh2 = buildLogoVoxelMesh({ voxelDepth: 2, lockup: 'icon-only' });
    const mesh3 = buildLogoVoxelMesh({ voxelDepth: 3, lockup: 'icon-only' });

    expect(mesh2.voxels.length).toBe(mesh1.voxels.length * 2);
    expect(mesh3.voxels.length).toBe(mesh1.voxels.length * 3);

    // Hidden-face culling must remove interior faces between adjacent blocks
    expect(mesh2.culledFaceCount).toBeGreaterThan(0);
    expect(mesh2.faces.length).toBeLessThan(mesh2.totalPossibleFaces);
    expect(mesh3.culledFaceCount).toBeGreaterThan(mesh2.culledFaceCount);
  });

  it('supports procedural texture metadata and 3D camera rotation/shading', () => {
    const mesh = buildLogoVoxelMesh({ voxelDepth: 2, voxelTexture: 'circuit' });
    expect(mesh.faces.every((f) => f.texture === 'circuit')).toBe(true);

    const rotated = rotatePoint3D([1, 2, 3], 0.5, 0.25);
    expect(Number.isFinite(rotated.x)).toBe(true);
    expect(Number.isFinite(rotated.y)).toBe(true);
    expect(Number.isFinite(rotated.z)).toBe(true);

    expect(shadeHexColor('#38BDF8', 0.8)).toContain('rgb(');
  });

  it('renders both primary text and accent text in 3D Voxel meshes', () => {
    const withAccent = buildLogoVoxelMesh({
      brandName: 'LOGO',
      brandAccent: 'FORGE',
      logoType: 'wordmark',
      voxelDepth: 1,
    });
    const withoutAccent = buildLogoVoxelMesh({
      brandName: 'LOGO',
      brandAccent: '',
      logoType: 'wordmark',
      voxelDepth: 1,
    });

    expect(withAccent.voxels.length).toBeGreaterThan(withoutAccent.voxels.length);
    expect(withAccent.voxels.some((v) => v.role === 'accent')).toBe(true);
  });

  it('unifies all Vector Symbols with matching 16x16 Pixel/Voxel grids and 3/4 default camera', () => {
    for (const icon of VECTOR_ICONS) {
      const pixel = getPixelIconById(icon.id);
      expect(pixel.id).toBe(icon.id);
      expect(pixel.grid.length).toBe(16);
    }
    expect(getPixelIconById('pixel-anvil').id).toBe('anvil-flame');
    expect(getPixelIconById('pixel-crown').id).toBe('royal-crown');
    expect(getPixelIconById('pixel-shield').id).toBe('crest-shield');

    expect(DEFAULT_VOXEL_CAMERA.yaw).toBe(-0.45);
    expect(DEFAULT_VOXEL_CAMERA.pitch).toBe(0.28);
  });

  it('renders all 6 Logo Types distinctly in pixel-16bit and voxel-3d including with icon-only lockup', () => {
    const types: LogoType[] = [
      'combination',
      'wordmark',
      'lettermark',
      'pictorial',
      'abstract',
      'emblem',
    ];

    const pixelOutputs = new Set<string>();
    const voxelCounts = new Set<number>();

    for (const logoType of types) {
      const pixel = renderLogoSvg({
        brandName: 'NOVA',
        brandAccent: 'LABS',
        style: 'pixel-16bit',
        logoType,
        lockup: 'horizontal',
      });
      pixelOutputs.add(pixel.svg);

      const voxel = buildLogoVoxelMesh({
        brandName: 'NOVA',
        brandAccent: 'LABS',
        style: 'voxel-3d',
        logoType,
        lockup: 'horizontal',
        voxelDepth: 1,
      });
      expect(voxel.voxels.length).toBeGreaterThan(5);
      voxelCounts.add(voxel.voxels.length);

      // Verify icon-only lockup never falls back to a 1-voxel cube
      const voxelIconOnly = buildLogoVoxelMesh({
        brandName: 'NOVA',
        brandAccent: 'LABS',
        style: 'voxel-3d',
        logoType,
        lockup: 'icon-only',
        voxelDepth: 1,
      });
      expect(voxelIconOnly.voxels.length).toBeGreaterThan(5);
    }

    expect(pixelOutputs.size).toBe(6);
    expect(voxelCounts.size).toBeGreaterThanOrEqual(5);
  });

  it('includes 4 new unified symbols and smooth 3D Voxel auto-recentering', () => {
    for (const id of ['compass-rose', 'saturn-planet', 'pulse-wave', 'alpine-ridge']) {
      expect(VECTOR_ICONS.some((icon) => icon.id === id)).toBe(true);
      expect(getPixelIconById(id).id).toBe(id);
    }

    expect(isVoxelCameraOutOfComfort(DEFAULT_VOXEL_CAMERA)).toBe(false);
    expect(isVoxelCameraOutOfComfort({ yaw: 1.5, pitch: 0.28, zoom: 1 })).toBe(true);
    expect(isVoxelCameraOutOfComfort({ yaw: -0.45, pitch: 1.1, zoom: 1 })).toBe(true);

    let current = { yaw: 1.6, pitch: 1.0, zoom: 1 };
    let settled = false;
    for (let i = 0; i < 120 && !settled; i += 1) {
      const step = stepVoxelCameraRecenter(current, DEFAULT_VOXEL_CAMERA, 1 / 60);
      current = step.camera;
      settled = step.settled;
    }
    expect(settled).toBe(true);
    expect(current).toEqual(DEFAULT_VOXEL_CAMERA);
  });
});
