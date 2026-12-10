/**
 * Zero-Dependency 3D Voxel Mesh Generator.
 *
 * Converts 16x16 pixel-grid icons and 5x7 bitmap pixel text into a centered 3D
 * `VoxelMesh` with:
 * - Adjustable block depth (`1`, `2`, or `3`)
 * - 6-neighbor hidden-face culling (only exterior visible faces are emitted)
 * - Directional face shading
 * - Procedural block texture metadata (`solid`, `brick`, `grain`, `circuit`)
 */

import { getPixelIconById } from '../../icons/pixel-icons.js';
import { textToPixelGrid } from '../../typography/pixel-font.js';
import {
  normalizeLogoConfig,
  type LogoConfig,
  type VoxelCell,
  type VoxelFace,
  type VoxelFaceDir,
  type VoxelMesh,
} from '../../types/logo.js';

interface FaceSpec {
  dir: VoxelFaceDir;
  neighbor: [number, number, number];
  shade: number;
  corners: [
    [number, number, number],
    [number, number, number],
    [number, number, number],
    [number, number, number],
  ];
}

/** Unit-cube face definitions with outward normals & directional lighting shades. */
const CUBE_FACES: readonly FaceSpec[] = [
  {
    dir: 'pz',
    neighbor: [0, 0, 1],
    shade: 1.0, // Front face
    corners: [
      [0, 0, 1],
      [1, 0, 1],
      [1, 1, 1],
      [0, 1, 1],
    ],
  },
  {
    dir: 'nz',
    neighbor: [0, 0, -1],
    shade: 0.56, // Back face
    corners: [
      [1, 0, 0],
      [0, 0, 0],
      [0, 1, 0],
      [1, 1, 0],
    ],
  },
  {
    dir: 'py',
    neighbor: [0, 1, 0],
    shade: 0.48, // Bottom face
    corners: [
      [0, 1, 1],
      [1, 1, 1],
      [1, 1, 0],
      [0, 1, 0],
    ],
  },
  {
    dir: 'ny',
    neighbor: [0, -1, 0],
    shade: 0.94, // Top face (lit from above)
    corners: [
      [0, 0, 0],
      [1, 0, 0],
      [1, 0, 1],
      [0, 0, 1],
    ],
  },
  {
    dir: 'px',
    neighbor: [1, 0, 0],
    shade: 0.82, // Right face
    corners: [
      [1, 0, 1],
      [1, 0, 0],
      [1, 1, 0],
      [1, 1, 1],
    ],
  },
  {
    dir: 'nx',
    neighbor: [-1, 0, 0],
    shade: 0.68, // Left face
    corners: [
      [0, 0, 0],
      [0, 0, 1],
      [0, 1, 1],
      [0, 1, 0],
    ],
  },
];

/**
 * Builds a centered 3D `VoxelMesh` from a `LogoConfig`, performing 6-neighbor
 * hidden-face culling so interior faces are never drawn.
 */
export function buildLogoVoxelMesh(rawConfig?: Partial<LogoConfig>): VoxelMesh {
  const config = normalizeLogoConfig(rawConfig);
  const icon = getPixelIconById(config.pixelIconId);
  const depth = config.voxelDepth;
  const textColor = config.theme === 'dark' ? config.palette.textLight : config.palette.textDark;

  const paletteMap: Record<string, { color: string; role: VoxelCell['role'] }> = {
    '1': { color: config.palette.primary, role: 'icon' },
    '2': { color: config.palette.secondary, role: 'icon' },
    '3': { color: config.palette.accent, role: 'accent' },
  };

  const base2D: Array<{ x: number; y: number; color: string; role: VoxelCell['role'] }> = [];

  const includeIcon = config.logoType !== 'wordmark' && config.logoType !== 'lettermark';
  const includeText =
    config.lockup !== 'icon-only' &&
    config.logoType !== 'pictorial' &&
    config.logoType !== 'abstract';

  if (includeIcon) {
    for (let y = 0; y < icon.grid.length; y += 1) {
      const row = icon.grid[y] ?? '';
      for (let x = 0; x < row.length; x += 1) {
        const entry = paletteMap[row[x] ?? '.'];
        if (entry) {
          base2D.push({ x, y, color: entry.color, role: entry.role });
        }
      }
    }
  }

  if (includeText) {
    const primaryLabel =
      config.logoType === 'lettermark'
        ? config.brandName.slice(0, 2).toUpperCase()
        : config.brandName.slice(0, 8).toUpperCase();
    const accentLabel =
      config.logoType !== 'lettermark' && config.brandAccent
        ? config.brandAccent.slice(0, 8).toUpperCase()
        : '';

    const primaryGrid = textToPixelGrid(primaryLabel, 1);
    const accentGrid = accentLabel ? textToPixelGrid(accentLabel, 1) : null;
    const gapCols = accentGrid ? 2 : 0;
    const totalTextWidth = primaryGrid.width + (accentGrid ? gapCols + accentGrid.width : 0);

    const textCells: Array<{ x: number; y: number; color: string; role: VoxelCell['role'] }> = [
      ...primaryGrid.pixels.map((p) => ({
        x: p.x,
        y: p.y,
        color: textColor,
        role: 'text' as const,
      })),
      ...(accentGrid
        ? accentGrid.pixels.map((p) => ({
            x: primaryGrid.width + gapCols + p.x,
            y: p.y,
            color: config.palette.accent,
            role: 'accent' as const,
          }))
        : []),
    ];

    if (includeIcon && config.lockup === 'stacked') {
      const offX = Math.floor((16 - totalTextWidth) / 2);
      const offY = 18;
      for (const p of textCells) {
        base2D.push({ x: offX + p.x, y: offY + p.y, color: p.color, role: p.role });
      }
    } else if (includeIcon) {
      const offX = 18;
      const offY = 4;
      for (const p of textCells) {
        base2D.push({ x: offX + p.x, y: offY + p.y, color: p.color, role: p.role });
      }
    } else {
      for (const p of textCells) {
        base2D.push({ x: p.x, y: p.y, color: p.color, role: p.role });
      }
    }
  }

  if (base2D.length === 0) {
    base2D.push({ x: 0, y: 0, color: config.palette.primary, role: 'icon' });
  }

  // Compute bounding box to center the mesh at (0, 0, 0)
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;

  for (const cell of base2D) {
    if (cell.x < minX) minX = cell.x;
    if (cell.x > maxX) maxX = cell.x;
    if (cell.y < minY) minY = cell.y;
    if (cell.y > maxY) maxY = cell.y;
  }

  const centerX = (minX + maxX + 1) / 2;
  const centerY = (minY + maxY + 1) / 2;
  const centerZ = depth / 2;

  const voxels: VoxelCell[] = [];
  const occupied = new Map<string, VoxelCell>();

  for (const cell of base2D) {
    for (let z = 0; z < depth; z += 1) {
      const voxel: VoxelCell = {
        x: cell.x,
        y: cell.y,
        z,
        color: cell.color,
        role: cell.role,
      };
      const key = `${voxel.x},${voxel.y},${voxel.z}`;
      if (!occupied.has(key)) {
        occupied.set(key, voxel);
        voxels.push(voxel);
      }
    }
  }

  // 6-neighbor hidden-face culling
  const faces: VoxelFace[] = [];
  for (const voxel of voxels) {
    for (const faceSpec of CUBE_FACES) {
      const nx = voxel.x + faceSpec.neighbor[0];
      const ny = voxel.y + faceSpec.neighbor[1];
      const nz = voxel.z + faceSpec.neighbor[2];
      if (occupied.has(`${nx},${ny},${nz}`)) {
        continue;
      }

      const vertices = faceSpec.corners.map(([cx, cy, cz]) => [
        voxel.x + cx - centerX,
        voxel.y + cy - centerY,
        voxel.z + cz - centerZ,
      ]) as VoxelFace['vertices'];

      faces.push({
        dir: faceSpec.dir,
        vertices,
        shade: faceSpec.shade,
        color: voxel.color,
        role: voxel.role,
        texture: config.voxelTexture,
      });
    }
  }

  const totalPossibleFaces = voxels.length * 6;
  return {
    voxels,
    faces,
    bounds: {
      minX: minX - centerX,
      maxX: maxX + 1 - centerX,
      minY: minY - centerY,
      maxY: maxY + 1 - centerY,
      minZ: -centerZ,
      maxZ: depth - centerZ,
    },
    totalPossibleFaces,
    culledFaceCount: totalPossibleFaces - faces.length,
  };
}
