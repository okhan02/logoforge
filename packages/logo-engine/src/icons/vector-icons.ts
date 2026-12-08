/**
 * Procedural Scalable Vector Icon Library (`0 0 64 64` coordinate space).
 *
 * Each icon defines primary, secondary, and accent SVG primitives so
 * Minimalist, Geometric, Line Art, Gradient, 3D Isometric, and Vintage
 * renderers can style the same symbol consistently.
 */

export type VectorIconCategory = 'geometric' | 'abstract' | 'pictorial' | 'emblem';

export interface VectorShape {
  tag: 'path' | 'circle' | 'rect' | 'polygon';
  attrs: Record<string, string | number>;
  role: 'primary' | 'secondary' | 'accent';
}

export interface VectorIconDef {
  id: string;
  name: string;
  category: VectorIconCategory;
  shapes: readonly VectorShape[];
}

export const VECTOR_ICONS: readonly VectorIconDef[] = [
  // Geometric
  {
    id: 'prism-hex',
    name: 'Prism Hex',
    category: 'geometric',
    shapes: [
      { tag: 'polygon', attrs: { points: '32,4 56,18 56,46 32,60 8,46 8,18' }, role: 'primary' },
      { tag: 'polygon', attrs: { points: '32,4 56,18 32,32 8,18' }, role: 'secondary' },
      { tag: 'polygon', attrs: { points: '32,32 56,18 56,46 32,60' }, role: 'accent' },
    ],
  },
  {
    id: 'orbit-rings',
    name: 'Orbit Rings',
    category: 'geometric',
    shapes: [
      { tag: 'circle', attrs: { cx: 32, cy: 32, r: 24 }, role: 'primary' },
      { tag: 'circle', attrs: { cx: 32, cy: 32, r: 14 }, role: 'secondary' },
      { tag: 'circle', attrs: { cx: 46, cy: 18, r: 5 }, role: 'accent' },
    ],
  },
  {
    id: 'cube-grid',
    name: 'Cube Grid',
    category: 'geometric',
    shapes: [
      { tag: 'rect', attrs: { x: 8, y: 8, width: 21, height: 21, rx: 4 }, role: 'primary' },
      { tag: 'rect', attrs: { x: 35, y: 8, width: 21, height: 21, rx: 4 }, role: 'secondary' },
      { tag: 'rect', attrs: { x: 8, y: 35, width: 21, height: 21, rx: 4 }, role: 'secondary' },
      { tag: 'rect', attrs: { x: 35, y: 35, width: 21, height: 21, rx: 10 }, role: 'accent' },
    ],
  },

  // Abstract
  {
    id: 'spark-forge',
    name: 'Spark Forge',
    category: 'abstract',
    shapes: [
      { tag: 'path', attrs: { d: 'M32 4 L40 24 L60 32 L40 40 L32 60 L24 40 L4 32 L24 24 Z' }, role: 'primary' },
      { tag: 'circle', attrs: { cx: 32, cy: 32, r: 7 }, role: 'accent' },
    ],
  },
  {
    id: 'wave-knot',
    name: 'Wave Knot',
    category: 'abstract',
    shapes: [
      { tag: 'path', attrs: { d: 'M10 38 C10 18, 30 14, 32 32 C34 50, 54 46, 54 26' }, role: 'primary' },
      { tag: 'path', attrs: { d: 'M10 26 C10 46, 30 50, 32 32 C34 14, 54 18, 54 38' }, role: 'secondary' },
      { tag: 'circle', attrs: { cx: 32, cy: 32, r: 5 }, role: 'accent' },
    ],
  },
  {
    id: 'nexus-shards',
    name: 'Nexus Shards',
    category: 'abstract',
    shapes: [
      { tag: 'polygon', attrs: { points: '10,48 26,12 36,28' }, role: 'primary' },
      { tag: 'polygon', attrs: { points: '28,36 38,14 54,50' }, role: 'secondary' },
      { tag: 'polygon', attrs: { points: '24,42 40,42 32,56' }, role: 'accent' },
    ],
  },

  // Pictorial
  {
    id: 'anvil-flame',
    name: 'Anvil Forge',
    category: 'pictorial',
    shapes: [
      { tag: 'path', attrs: { d: 'M10 28 H54 L46 38 H18 Z' }, role: 'primary' },
      { tag: 'path', attrs: { d: 'M22 38 H42 L48 52 H16 Z' }, role: 'secondary' },
      { tag: 'path', attrs: { d: 'M32 8 C38 16, 40 21, 32 25 C24 21, 26 16, 32 8 Z' }, role: 'accent' },
    ],
  },
  {
    id: 'rocket-bolt',
    name: 'Rocket Bolt',
    category: 'pictorial',
    shapes: [
      { tag: 'path', attrs: { d: 'M32 6 C42 16, 44 30, 40 44 H24 C20 30, 22 16, 32 6 Z' }, role: 'primary' },
      { tag: 'polygon', attrs: { points: '22,36 12,48 24,44' }, role: 'secondary' },
      { tag: 'polygon', attrs: { points: '42,36 52,48 40,44' }, role: 'secondary' },
      { tag: 'circle', attrs: { cx: 32, cy: 25, r: 5 }, role: 'accent' },
    ],
  },
  {
    id: 'leaf-shield',
    name: 'Leaf Core',
    category: 'pictorial',
    shapes: [
      { tag: 'path', attrs: { d: 'M14 50 C14 24, 30 10, 52 12 C50 36, 36 50, 14 50 Z' }, role: 'primary' },
      { tag: 'path', attrs: { d: 'M16 48 L42 22' }, role: 'accent' },
    ],
  },
  {
    id: 'mountain-peak',
    name: 'Summit Peak',
    category: 'pictorial',
    shapes: [
      { tag: 'polygon', attrs: { points: '6,52 28,14 50,52' }, role: 'primary' },
      { tag: 'polygon', attrs: { points: '28,52 44,24 58,52' }, role: 'secondary' },
      { tag: 'circle', attrs: { cx: 48, cy: 14, r: 6 }, role: 'accent' },
    ],
  },

  // Emblem
  {
    id: 'crest-shield',
    name: 'Crest Shield',
    category: 'emblem',
    shapes: [
      { tag: 'path', attrs: { d: 'M12 12 H52 V32 C52 45, 32 56, 32 56 C32 56, 12 45, 12 32 Z' }, role: 'primary' },
      { tag: 'path', attrs: { d: 'M20 20 H44 V32 C44 40, 32 47, 32 47 C32 47, 20 40, 20 32 Z' }, role: 'secondary' },
      { tag: 'polygon', attrs: { points: '32,24 38,34 32,40 26,34' }, role: 'accent' },
    ],
  },
  {
    id: 'laurel-seal',
    name: 'Laurel Seal',
    category: 'emblem',
    shapes: [
      { tag: 'circle', attrs: { cx: 32, cy: 32, r: 26 }, role: 'primary' },
      { tag: 'polygon', attrs: { points: '32,12 37,26 52,26 40,35 45,49 32,40 19,49 24,35 12,26 27,26' }, role: 'accent' },
    ],
  },
];

/** Finds a vector icon by ID, falling back to `prism-hex`. */
export function getVectorIconById(id: string): VectorIconDef {
  return VECTOR_ICONS.find((icon) => icon.id === id) ?? VECTOR_ICONS[0]!;
}
