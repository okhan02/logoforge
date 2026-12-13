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

import { ensureContrastColor } from '../../colors/conversions.js';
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

function getVoxelInitials(brandName: string): string {
  const words = brandName.trim().split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return words
      .slice(0, 3)
      .map((w) => w.charAt(0).toUpperCase())
      .join('');
  }
  return brandName.slice(0, 2).toUpperCase() || 'LF';
}

/**
 * Builds a centered 3D `VoxelMesh` from a `LogoConfig`, performing 6-neighbor
 * hidden-face culling so interior faces are never drawn.
 */
export function buildLogoVoxelMesh(rawConfig?: Partial<LogoConfig>): VoxelMesh {
  const config = normalizeLogoConfig(rawConfig);
  const icon = getPixelIconById(config.pixelIconId || config.iconId);
  const depth = config.voxelDepth;
  const textColor =
    config.theme === 'dark'
      ? config.palette.textLight
      : ensureContrastColor(config.palette.textDark, config.palette.backgroundLight, 4.5);
  const accentColor =
    config.theme === 'dark'
      ? config.palette.accent
      : ensureContrastColor(config.palette.accent, config.palette.backgroundLight, 4.5);

  const paletteMap: Record<string, { color: string; role: VoxelCell['role'] }> = {
    '1': { color: config.palette.primary, role: 'icon' },
    '2': { color: config.palette.secondary, role: 'icon' },
    '3': { color: config.palette.accent, role: 'accent' },
  };

  const base2D: Array<{ x: number; y: number; color: string; role: VoxelCell['role'] }> = [];
  const iconCells: Array<{ x: number; y: number; color: string; role: VoxelCell['role'] }> = [];

  for (let y = 0; y < icon.grid.length; y += 1) {
    const row = icon.grid[y] ?? '';
    for (let x = 0; x < row.length; x += 1) {
      const entry = paletteMap[row[x] ?? '.'];
      if (entry) {
        iconCells.push({ x, y, color: entry.color, role: entry.role });
      }
    }
  }

  const primaryLabel = config.brandName.slice(0, 8).toUpperCase();
  const accentLabel = config.brandAccent ? config.brandAccent.slice(0, 8).toUpperCase() : '';
  const primaryGrid = textToPixelGrid(primaryLabel, 1);
  const accentGrid = accentLabel ? textToPixelGrid(accentLabel, 1) : null;
  const gapCols = accentGrid ? 4 : 0;
  const totalTextWidth = primaryGrid.width + (accentGrid ? gapCols + accentGrid.width : 0);

  const buildWordmarkCells = (): Array<{
    x: number;
    y: number;
    color: string;
    role: VoxelCell['role'];
  }> => [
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
          color: accentColor,
          role: 'accent' as const,
        }))
      : []),
  ];

  if (config.logoType === 'pictorial' || (config.logoType === 'combination' && config.lockup === 'icon-only')) {
    base2D.push(...iconCells);
  } else if (config.logoType === 'abstract') {
    for (const c of iconCells) {
      base2D.push({ x: c.x + 2, y: c.y + 2, color: c.color, role: c.role });
    }
    const maxC = 19;
    const corners: Array<[number, number]> = [
      [0, 0], [1, 0], [0, 1],
      [maxC, 0], [maxC - 1, 0], [maxC, 1],
      [0, maxC], [1, maxC], [0, maxC - 1],
      [maxC, maxC], [maxC - 1, maxC], [maxC, maxC - 1],
    ];
    for (const [cx, cy] of corners) {
      base2D.push({ x: cx, y: cy, color: accentColor, role: 'accent' });
    }
  } else if (config.logoType === 'lettermark') {
    const initials = getVoxelInitials(config.brandName);
    const letterGrid = textToPixelGrid(initials, 1);
    const frameW = Math.max(16, letterGrid.width + 6);
    const frameH = 15;
    for (let x = 0; x < frameW; x += 1) {
      base2D.push({ x, y: 0, color: config.palette.primary, role: 'icon' });
      base2D.push({ x, y: frameH - 1, color: config.palette.secondary, role: 'icon' });
    }
    for (let y = 1; y < frameH - 1; y += 1) {
      base2D.push({ x: 0, y, color: config.palette.primary, role: 'icon' });
      base2D.push({ x: frameW - 1, y, color: config.palette.secondary, role: 'icon' });
    }
    const tx = Math.floor((frameW - letterGrid.width) / 2);
    const ty = Math.floor((frameH - letterGrid.height) / 2);
    for (const p of letterGrid.pixels) {
      base2D.push({ x: tx + p.x, y: ty + p.y, color: textColor, role: 'text' });
    }
  } else if (config.logoType === 'emblem') {
    const compact = config.lockup === 'icon-only';
    const fullWord = [config.brandName, config.brandAccent].filter(Boolean).join(' ').slice(0, 10);
    const emblemTextGrid = compact ? null : textToPixelGrid(fullWord, 1);
    const innerW = Math.max(16, emblemTextGrid ? emblemTextGrid.width : 0) + 6;
    const innerH = compact ? 22 : 16 + (emblemTextGrid?.height ?? 0) + 7;

    for (let x = 1; x < innerW - 1; x += 1) {
      base2D.push({ x, y: 0, color: config.palette.primary, role: 'icon' });
      base2D.push({ x, y: innerH - 1, color: config.palette.secondary, role: 'icon' });
    }
    for (let y = 1; y < innerH - 1; y += 1) {
      base2D.push({ x: 0, y, color: config.palette.primary, role: 'icon' });
      base2D.push({ x: innerW - 1, y, color: config.palette.secondary, role: 'icon' });
    }
    const ix = Math.floor((innerW - 16) / 2);
    const iy = compact ? 3 : 2;
    for (const c of iconCells) {
      base2D.push({ x: ix + c.x, y: iy + c.y, color: c.color, role: c.role });
    }
    if (emblemTextGrid) {
      const tx = Math.floor((innerW - emblemTextGrid.width) / 2);
      const ty = 20;
      for (const p of emblemTextGrid.pixels) {
        base2D.push({ x: tx + p.x, y: ty + p.y, color: textColor, role: 'text' });
      }
    }
  } else if (config.logoType === 'wordmark') {
    base2D.push(...buildWordmarkCells());
  } else {
    // Combination Mark (Horizontal or Stacked)
    base2D.push(...iconCells);
    const textCells = buildWordmarkCells();
    if (config.lockup === 'stacked') {
      const offX = Math.floor((16 - totalTextWidth) / 2);
      const offY = 18;
      for (const p of textCells) {
        base2D.push({ x: offX + p.x, y: offY + p.y, color: p.color, role: p.role });
      }
    } else {
      const offX = 18;
      const offY = 4;
      for (const p of textCells) {
        base2D.push({ x: offX + p.x, y: offY + p.y, color: p.color, role: p.role });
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
