/**
 * Procedural Scalable Vector Icon Library (`0 0 64 64` coordinate space).
 *
 * Each icon defines balanced primary, secondary, and accent SVG primitives so
 * Minimalist, Geometric, Line Art, Gradient, 3D Isometric, and Vintage
 * renderers style the same symbol consistently.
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
      { tag: 'polygon', attrs: { points: '32,5 55,18.5 55,45.5 32,59 9,45.5 9,18.5' }, role: 'primary' },
      { tag: 'polygon', attrs: { points: '32,5 55,18.5 32,32 9,18.5' }, role: 'secondary' },
      { tag: 'polygon', attrs: { points: '32,32 55,18.5 55,45.5 32,59' }, role: 'accent' },
    ],
  },
  {
    id: 'orbit-rings',
    name: 'Orbit Rings',
    category: 'geometric',
    shapes: [
      { tag: 'circle', attrs: { cx: 32, cy: 32, r: 23 }, role: 'primary' },
      { tag: 'circle', attrs: { cx: 32, cy: 32, r: 12 }, role: 'secondary' },
      { tag: 'circle', attrs: { cx: 47, cy: 17, r: 5 }, role: 'accent' },
    ],
  },
  {
    id: 'cube-grid',
    name: 'Cube Grid',
    category: 'geometric',
    shapes: [
      { tag: 'rect', attrs: { x: 8, y: 8, width: 21, height: 21, rx: 5 }, role: 'primary' },
      { tag: 'rect', attrs: { x: 35, y: 8, width: 21, height: 21, rx: 5 }, role: 'secondary' },
      { tag: 'rect', attrs: { x: 8, y: 35, width: 21, height: 21, rx: 5 }, role: 'secondary' },
      { tag: 'rect', attrs: { x: 35, y: 35, width: 21, height: 21, rx: 10 }, role: 'accent' },
    ],
  },

  // Abstract
  {
    id: 'spark-forge',
    name: 'Spark Forge',
    category: 'abstract',
    shapes: [
      { tag: 'path', attrs: { d: 'M32 5 L39 25 L59 32 L39 39 L32 59 L25 39 L5 32 L25 25 Z' }, role: 'primary' },
      { tag: 'polygon', attrs: { points: '32,16 40,32 32,48 24,32' }, role: 'secondary' },
      { tag: 'circle', attrs: { cx: 32, cy: 32, r: 5.5 }, role: 'accent' },
    ],
  },
  {
    id: 'wave-knot',
    name: 'Wave Knot',
    category: 'abstract',
    shapes: [
      { tag: 'path', attrs: { d: 'M10 38 C10 18, 28 16, 32 32 C36 48, 54 46, 54 26' }, role: 'primary' },
      { tag: 'path', attrs: { d: 'M10 26 C10 46, 28 48, 32 32 C36 16, 54 18, 54 38' }, role: 'secondary' },
      { tag: 'circle', attrs: { cx: 32, cy: 32, r: 5 }, role: 'accent' },
    ],
  },
  {
    id: 'nexus-shards',
    name: 'Nexus Shards',
    category: 'abstract',
    shapes: [
      { tag: 'polygon', attrs: { points: '9,48 27,10 35,29' }, role: 'primary' },
      { tag: 'polygon', attrs: { points: '29,34 39,12 55,48' }, role: 'secondary' },
      { tag: 'polygon', attrs: { points: '23,41 41,41 32,56' }, role: 'accent' },
    ],
  },

  // Pictorial
  {
    id: 'anvil-flame',
    name: 'Anvil Forge',
    category: 'pictorial',
    shapes: [
      { tag: 'path', attrs: { d: 'M8 29 H56 L47 39 H17 Z' }, role: 'primary' },
      { tag: 'path', attrs: { d: 'M21 39 H43 L49 54 H15 Z' }, role: 'secondary' },
      { tag: 'path', attrs: { d: 'M32 7 C39 15, 41 21, 32 26 C23 21, 25 15, 32 7 Z' }, role: 'accent' },
    ],
  },
  {
    id: 'rocket-bolt',
    name: 'Rocket Bolt',
    category: 'pictorial',
    shapes: [
      { tag: 'path', attrs: { d: 'M32 6 C42 16, 44 30, 40 45 H24 C20 30, 22 16, 32 6 Z' }, role: 'primary' },
      { tag: 'polygon', attrs: { points: '23,35 12,48 24,45' }, role: 'secondary' },
      { tag: 'polygon', attrs: { points: '41,35 52,48 40,45' }, role: 'secondary' },
      { tag: 'circle', attrs: { cx: 32, cy: 25, r: 5 }, role: 'accent' },
    ],
  },
  {
    id: 'lightning-bolt',
    name: 'Lightning Bolt',
    category: 'pictorial',
    shapes: [
      { tag: 'polygon', attrs: { points: '35,6 15,35 30,35 26,58 49,27 33,27' }, role: 'primary' },
      { tag: 'polygon', attrs: { points: '34,11 21,32 31,32 29,48 42,29 31,29' }, role: 'accent' },
    ],
  },
  {
    id: 'leaf-shield',
    name: 'Leaf Core',
    category: 'pictorial',
    shapes: [
      { tag: 'path', attrs: { d: 'M14 50 C12 25, 29 10, 52 12 C51 35, 37 51, 14 50 Z' }, role: 'primary' },
      { tag: 'path', attrs: { d: 'M22 44 C24 31, 33 22, 46 18 C43 32, 34 41, 22 44 Z' }, role: 'secondary' },
      { tag: 'path', attrs: { d: 'M12 52 L39 25' }, role: 'accent' },
    ],
  },
  {
    id: 'mountain-peak',
    name: 'Summit Peak',
    category: 'pictorial',
    shapes: [
      { tag: 'polygon', attrs: { points: '6,52 28,13 50,52' }, role: 'primary' },
      { tag: 'polygon', attrs: { points: '29,52 44,23 58,52' }, role: 'secondary' },
      { tag: 'circle', attrs: { cx: 48, cy: 14, r: 5.5 }, role: 'accent' },
    ],
  },

  // Emblem
  {
    id: 'crest-shield',
    name: 'Crest Shield',
    category: 'emblem',
    shapes: [
      { tag: 'path', attrs: { d: 'M12 10 H52 V31 C52 45, 32 56, 32 56 C32 56, 12 45, 12 31 Z' }, role: 'primary' },
      { tag: 'path', attrs: { d: 'M19 17 H45 V31 C45 40, 32 48, 32 48 C32 48, 19 40, 19 31 Z' }, role: 'secondary' },
      { tag: 'polygon', attrs: { points: '32,22 39,32 32,42 25,32' }, role: 'accent' },
    ],
  },
  {
    id: 'laurel-seal',
    name: 'Laurel Seal',
    category: 'emblem',
    shapes: [
      { tag: 'circle', attrs: { cx: 32, cy: 32, r: 25 }, role: 'primary' },
      { tag: 'circle', attrs: { cx: 32, cy: 32, r: 17 }, role: 'secondary' },
      { tag: 'polygon', attrs: { points: '32,14 36.8,26.5 50,26.5 39.5,34.5 43.5,47.5 32,39.5 20.5,47.5 24.5,34.5 14,26.5 27.2,26.5' }, role: 'accent' },
    ],
  },
  {
    id: 'royal-crown',
    name: 'Royal Crown',
    category: 'emblem',
    shapes: [
      { tag: 'polygon', attrs: { points: '10,44 10,20 22,31 32,14 42,31 54,20 54,44' }, role: 'primary' },
      { tag: 'rect', attrs: { x: 10, y: 46, width: 44, height: 7, rx: 2 }, role: 'secondary' },
      { tag: 'circle', attrs: { cx: 32, cy: 34, r: 4 }, role: 'accent' },
    ],
  },
  {
    id: 'compass-rose',
    name: 'Compass Rose',
    category: 'emblem',
    shapes: [
      { tag: 'circle', attrs: { cx: 32, cy: 32, r: 24 }, role: 'primary' },
      { tag: 'polygon', attrs: { points: '32,11 37,27 53,32 37,37 32,53 27,37 11,32 27,27' }, role: 'secondary' },
      { tag: 'circle', attrs: { cx: 32, cy: 32, r: 4.5 }, role: 'accent' },
    ],
  },
  {
    id: 'saturn-planet',
    name: 'Orbit Planet',
    category: 'pictorial',
    shapes: [
      { tag: 'circle', attrs: { cx: 32, cy: 32, r: 15 }, role: 'primary' },
      { tag: 'path', attrs: { d: 'M8 38 C12 24, 52 16, 56 26 C52 38, 12 46, 8 38 Z' }, role: 'secondary' },
      { tag: 'circle', attrs: { cx: 49, cy: 15, r: 4 }, role: 'accent' },
    ],
  },
  {
    id: 'pulse-wave',
    name: 'Pulse Wave',
    category: 'abstract',
    shapes: [
      { tag: 'rect', attrs: { x: 7, y: 12, width: 50, height: 40, rx: 12 }, role: 'primary' },
      { tag: 'path', attrs: { d: 'M12 34 H21 L26 20 L33 45 L39 24 L43 34 H52' }, role: 'secondary' },
      { tag: 'circle', attrs: { cx: 26, cy: 20, r: 3.5 }, role: 'accent' },
    ],
  },
  {
    id: 'alpine-ridge',
    name: 'Alpine Ridge',
    category: 'pictorial',
    shapes: [
      { tag: 'polygon', attrs: { points: '7,49 24,16 41,49' }, role: 'primary' },
      { tag: 'polygon', attrs: { points: '25,49 41,20 57,49' }, role: 'secondary' },
      { tag: 'polygon', attrs: { points: '24,16 19,27 24,25 29,27' }, role: 'accent' },
      { tag: 'rect', attrs: { x: 7, y: 51, width: 50, height: 4, rx: 2 }, role: 'accent' },
    ],
  },
];

/** Finds a vector icon by ID, falling back to `prism-hex`. */
export function getVectorIconById(id: string): VectorIconDef {
  return VECTOR_ICONS.find((icon) => icon.id === id) ?? VECTOR_ICONS[0]!;
}
