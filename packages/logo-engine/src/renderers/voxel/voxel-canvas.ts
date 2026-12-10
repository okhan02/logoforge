/**
 * Pure HTML5 Canvas 2D 3D Voxel Renderer & Orbit Controller.
 *
 * Projects culled 3D `VoxelMesh` faces with yaw/pitch camera rotation,
 * painter's depth sorting, directional shading, and procedural textures
 * (`solid`, `brick`, `grain`, `circuit`) — with zero WebGL or 3D libraries.
 */

import type { VoxelFrameState } from '../../animations/voxel-animator.js';
import { hexToRgb } from '../../colors/conversions.js';
import type { VoxelCamera, VoxelMesh } from '../../types/logo.js';

export interface ProjectedPoint {
  x: number;
  y: number;
  z: number;
}

export interface VoxelCanvasOptions {
  backgroundColor?: string;
  showGridFloor?: boolean;
  outlineFaces?: boolean;
  frameState?: VoxelFrameState;
}

/** Rotates a 3D point by camera `yaw` (Y-axis) and `pitch` (X-axis). */
export function rotatePoint3D(
  point: readonly [number, number, number],
  yaw: number,
  pitch: number,
): ProjectedPoint {
  const [px, py, pz] = point;
  const cosY = Math.cos(yaw);
  const sinY = Math.sin(yaw);
  const x1 = px * cosY - pz * sinY;
  const z1 = px * sinY + pz * cosY;

  const cosP = Math.cos(pitch);
  const sinP = Math.sin(pitch);
  const y2 = py * cosP - z1 * sinP;
  const z2 = py * sinP + z1 * cosP;

  return { x: x1, y: y2, z: z2 };
}

/** Applies directional shade to a hex color and returns an `rgb(...)` string. */
export function shadeHexColor(hex: string, shade: number): string {
  const { r, g, b } = hexToRgb(hex);
  const f = Math.min(1.15, Math.max(0.25, shade));
  return `rgb(${Math.min(255, Math.round(r * f))}, ${Math.min(255, Math.round(g * f))}, ${Math.min(255, Math.round(b * f))})`;
}

/**
 * Renders a `VoxelMesh` onto an HTML5 Canvas 2D context using painter's
 * back-to-front depth sorting.
 */
export function renderVoxelMeshToCanvas(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  mesh: VoxelMesh,
  camera: VoxelCamera,
  options: VoxelCanvasOptions = {},
): void {
  ctx.clearRect(0, 0, width, height);

  if (options.backgroundColor) {
    ctx.fillStyle = options.backgroundColor;
    ctx.fillRect(0, 0, width, height);
  }

  const frame = options.frameState;
  const activeCamera = frame ? frame.camera : camera;
  const buildProgress = frame ? frame.buildProgress : 1;
  const spanX = Math.max(1, mesh.bounds.maxX - mesh.bounds.minX);
  const spanY = Math.max(1, mesh.bounds.maxY - mesh.bounds.minY);
  const baseScale = (Math.min(width, height) * 0.68) / Math.max(spanX, spanY);
  const scale =
    baseScale *
    Math.max(0.4, Math.min(2.5, activeCamera.zoom)) *
    (frame ? frame.scaleMult : 1);
  const cx = width / 2;
  const cy = height / 2 + (frame ? frame.offsetY : 0);

  // Determine vertical layer threshold for block-by-block build animation
  const yCutoff =
    buildProgress < 0.999
      ? mesh.bounds.maxY - buildProgress * (mesh.bounds.maxY - mesh.bounds.minY)
      : -Infinity;

  // Project and depth-sort exposed faces
  const projectedFaces = mesh.faces
    .filter((face) => {
      if (buildProgress >= 0.999) return true;
      const avgMeshY =
        (face.vertices[0][1] +
          face.vertices[1][1] +
          face.vertices[2][1] +
          face.vertices[3][1]) /
        4;
      return avgMeshY >= yCutoff;
    })
    .map((face) => {
      const pts = face.vertices.map((v) =>
        rotatePoint3D(v, activeCamera.yaw, activeCamera.pitch),
      );
      const avgZ = (pts[0]!.z + pts[1]!.z + pts[2]!.z + pts[3]!.z) / 4;
      return { face, pts, avgZ };
    });

  // Back-to-front painter's sort (smaller Z is further away in this camera convention)
  projectedFaces.sort((a, b) => a.avgZ - b.avgZ);

  for (const item of projectedFaces) {
    const { face, pts } = item;
    ctx.beginPath();
    ctx.moveTo(cx + pts[0]!.x * scale, cy + pts[0]!.y * scale);
    ctx.lineTo(cx + pts[1]!.x * scale, cy + pts[1]!.y * scale);
    ctx.lineTo(cx + pts[2]!.x * scale, cy + pts[2]!.y * scale);
    ctx.lineTo(cx + pts[3]!.x * scale, cy + pts[3]!.y * scale);
    ctx.closePath();

    ctx.fillStyle = shadeHexColor(face.color, face.shade);
    ctx.fill();

    // Procedural texture detail lines
    if (face.texture !== 'solid') {
      const mid01x = cx + ((pts[0]!.x + pts[1]!.x) / 2) * scale;
      const mid01y = cy + ((pts[0]!.y + pts[1]!.y) / 2) * scale;
      const mid23x = cx + ((pts[2]!.x + pts[3]!.x) / 2) * scale;
      const mid23y = cy + ((pts[2]!.y + pts[3]!.y) / 2) * scale;
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
      ctx.lineWidth = 1;
      if (face.texture === 'brick' || face.texture === 'grain') {
        ctx.beginPath();
        ctx.moveTo(mid01x, mid01y);
        ctx.lineTo(mid23x, mid23y);
        ctx.stroke();
      } else if (face.texture === 'circuit') {
        const centerFx = cx + ((pts[0]!.x + pts[2]!.x) / 2) * scale;
        const centerFy = cy + ((pts[0]!.y + pts[2]!.y) / 2) * scale;
        ctx.beginPath();
        ctx.arc(centerFx, centerFy, Math.max(1.5, scale * 0.12), 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }

    if (options.outlineFaces !== false) {
      ctx.strokeStyle = 'rgba(8, 16, 36, 0.28)';
      ctx.lineWidth = 0.8;
      ctx.stroke();
    }
  }

  // Optional rising pixel sparkles for 3D Voxel animations
  if (frame && frame.particles.length > 0) {
    ctx.save();
    for (const p of frame.particles) {
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.color;
      ctx.fillRect(cx + p.x * width, cy + p.y * height, p.size, p.size);
    }
    ctx.restore();
  }
}

/**
 * Attaches click-and-drag 3D orbit controls to an HTML5 Canvas element.
 * Returns a cleanup function to remove event listeners.
 */
export function createOrbitController(
  canvas: HTMLCanvasElement,
  initialCamera: VoxelCamera,
  onChange: (camera: VoxelCamera) => void,
): () => void {
  let dragging = false;
  let lastX = 0;
  let lastY = 0;
  let camera: VoxelCamera = { ...initialCamera };

  const onPointerDown = (e: PointerEvent) => {
    dragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
    canvas.setPointerCapture?.(e.pointerId);
  };

  const onPointerMove = (e: PointerEvent) => {
    if (!dragging) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;
    camera = {
      ...camera,
      yaw: camera.yaw + dx * 0.012,
      pitch: Math.max(-1.25, Math.min(1.25, camera.pitch + dy * 0.012)),
    };
    onChange(camera);
  };

  const onPointerUp = () => {
    dragging = false;
  };

  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointermove', onPointerMove);
  window.addEventListener('pointerup', onPointerUp);

  return () => {
    canvas.removeEventListener('pointerdown', onPointerDown);
    canvas.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('pointerup', onPointerUp);
  };
}
