import {
  buildLogoVoxelMesh,
  createOrbitController,
  renderVoxelMeshToCanvas,
  type LogoConfig,
  type VoxelCamera,
} from '@logoforge/logo-engine';
import { RotateCcw } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';

interface VoxelViewportProps {
  config: LogoConfig;
  width?: number;
  height?: number;
}

const DEFAULT_CAMERA: VoxelCamera = {
  yaw: -0.45,
  pitch: 0.35,
  zoom: 1,
};

/**
 * Interactive 3D Voxel Canvas Viewport with click-and-drag orbit controls,
 * Reset Camera button, and live HUD badge showing voxel & face counts.
 */
export function VoxelViewport({ config, width = 520, height = 320 }: VoxelViewportProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [camera, setCamera] = useState<VoxelCamera>(DEFAULT_CAMERA);

  const mesh = useMemo(() => buildLogoVoxelMesh(config), [config]);

  // Attach pointer-drag orbit listeners once and update camera state
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    return createOrbitController(canvas, DEFAULT_CAMERA, (nextCam) => {
      setCamera(nextCam);
    });
  }, []);

  // Redraw whenever mesh or camera changes
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    renderVoxelMeshToCanvas(ctx, width, height, mesh, camera, {
      outlineFaces: true,
    });
  }, [mesh, camera, width, height]);

  return (
    <div className="relative flex flex-col items-center">
      <canvas
        ref={canvasRef}
        width={width}
        height={height}
        className="max-w-full cursor-grab rounded-xl active:cursor-grabbing"
      />
      <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
        <span className="rounded-full border border-slate-700 bg-slate-900/90 px-3 py-1 text-[11px] font-medium text-sky-300">
          {mesh.voxels.length} voxels • {mesh.faces.length} visible faces ({mesh.culledFaceCount} culled)
        </span>
        <button
          type="button"
          onClick={() => setCamera(DEFAULT_CAMERA)}
          className="inline-flex items-center gap-1 rounded-full border border-slate-700 bg-slate-900/90 px-3 py-1 text-[11px] font-medium text-slate-200 transition hover:border-sky-400 hover:text-sky-300"
        >
          <RotateCcw className="h-3 w-3" />
          Reset Camera
        </button>
      </div>
      <p className="mt-1.5 text-[11px] text-slate-400">
        Click and drag anywhere on the 3D model to rotate
      </p>
    </div>
  );
}
