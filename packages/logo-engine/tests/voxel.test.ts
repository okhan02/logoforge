import { describe, expect, it } from 'vitest';
import {
  buildLogoVoxelMesh,
  rotatePoint3D,
  shadeHexColor,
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
});
