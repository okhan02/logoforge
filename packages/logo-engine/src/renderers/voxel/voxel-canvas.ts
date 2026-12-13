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

/** Default 3/4 isometric hero camera angle for immediate 3D depth perception. */
export const DEFAULT_VOXEL_CAMERA: VoxelCamera = {
  yaw: -0.45,
  pitch: 0.28,
  zoom: 1,
};

/** Comfort envelope around the default hero angle before smooth auto-recentering triggers. */
export const VOXEL_CAMERA_COMFORT = {
  maxYawOffset: 0.95,
  minPitch: -0.55,
  maxPitch: 0.78,
  minZoom: 0.85,
  maxZoom: 1.25,
} as const;

/** Normalizes an angle delta in radians into `[-PI, PI]`. */
function wrapAngleDelta(delta: number): number {
  let d = (delta + Math.PI) % (Math.PI * 2);
  if (d < 0) d += Math.PI * 2;
  return d - Math.PI;
}

/**
 * Returns true if the camera has been orbited or zoomed outside the comfortable
 * hero viewing envelope and should smoothly recenter on pointer release.
 */
export function isVoxelCameraOutOfComfort(
  camera: VoxelCamera,
  anchor: VoxelCamera = DEFAULT_VOXEL_CAMERA,
): boolean {
  const yawDiff = Math.abs(wrapAngleDelta(camera.yaw - anchor.yaw));
  return (
    yawDiff > VOXEL_CAMERA_COMFORT.maxYawOffset ||
    camera.pitch < VOXEL_CAMERA_COMFORT.minPitch ||
    camera.pitch > VOXEL_CAMERA_COMFORT.maxPitch ||
    camera.zoom < VOXEL_CAMERA_COMFORT.minZoom ||
    camera.zoom > VOXEL_CAMERA_COMFORT.maxZoom
  );
}

/**
 * Smoothly interpolates `current` camera toward `target` using exponential damping.
 * Returns `settled: true` once all deltas are below `0.002`.
 */
export function stepVoxelCameraRecenter(
  current: VoxelCamera,
  target: VoxelCamera,
  dtSec: number,
): { camera: VoxelCamera; settled: boolean } {
  const safeDt = Math.min(0.1, Math.max(0.001, dtSec));
  const alpha = 1 - Math.exp(-safeDt * 6.5);

  const yawDelta = wrapAngleDelta(target.yaw - current.yaw);
  const pitchDelta = target.pitch - current.pitch;
  const zoomDelta = target.zoom - current.zoom;

  const nextYaw = current.yaw + yawDelta * alpha;
  const nextPitch = current.pitch + pitchDelta * alpha;
  const nextZoom = current.zoom + zoomDelta * alpha;

  if (
    Math.abs(yawDelta) < 0.002 &&
    Math.abs(pitchDelta) < 0.002 &&
    Math.abs(zoomDelta) < 0.002
  ) {
    return { camera: { ...target }, settled: true };
  }

  return {
    camera: {
      yaw: nextYaw,
      pitch: nextPitch,
      zoom: nextZoom,
    },
    settled: false,
  };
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
  const midX = (mesh.bounds.minX + mesh.bounds.maxX) / 2;
  const midY = (mesh.bounds.minY + mesh.bounds.maxY) / 2;
  const midZ = (mesh.bounds.minZ + mesh.bounds.maxZ) / 2;
  const fillFactor = activeCamera.yaw === 0 && activeCamera.pitch === 0 ? 0.9 : 0.72;
  const baseScale = Math.min((width * fillFactor) / spanX, (height * fillFactor) / spanY);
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

  // Project and depth-sort exposed faces centered around the mesh's geometric midpoint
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
        rotatePoint3D(
          [v[0] - midX, v[1] - midY, v[2] - midZ],
          activeCamera.yaw,
          activeCamera.pitch,
        ),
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
