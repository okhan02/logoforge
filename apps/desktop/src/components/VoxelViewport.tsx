import {
  DEFAULT_VOXEL_CAMERA,
  DEFAULT_VOXEL_HOVER_SMOOTH,
  buildLogoVoxelMesh,
  computeVoxelFrameState,
  isVoxelCameraOutOfComfort,
  renderVoxelMeshToCanvas,
  stepVoxelCameraRecenter,
  stepVoxelHoverState,
  type LogoConfig,
  type VoxelCamera,
  type VoxelHoverSmoothState,
  type VoxelHoverState,
} from '@logoforge/logo-engine';
import { RotateCcw } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';

interface VoxelViewportProps {
  config: LogoConfig;
  replayToken?: number;
  scalePx?: number;
  width?: number;
  height?: number;
}

const DEFAULT_CAMERA: VoxelCamera = DEFAULT_VOXEL_CAMERA;

/**
 * Interactive 3D Voxel Canvas Viewport with smooth click-and-drag orbit controls,
 * Reset Camera button, live HUD badge, and zero-dependency animation loop.
 */
export function VoxelViewport({
  config,
  replayToken = 0,
  scalePx,
  width = 520,
  height = 320,
}: VoxelViewportProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [camera, setCamera] = useState<VoxelCamera>(DEFAULT_CAMERA);
  const cameraRef = useRef<VoxelCamera>(DEFAULT_CAMERA);
  const hoverRef = useRef<VoxelHoverState>({ hovered: false, normX: 0, normY: 0 });
  const smoothHoverRef = useRef<VoxelHoverSmoothState>({ ...DEFAULT_VOXEL_HOVER_SMOOTH });
  const startMsRef = useRef<number>(performance.now());
  const lastFrameMsRef = useRef<number>(performance.now());
  const draggingRef = useRef(false);
  const recenteringRef = useRef(false);
  const [recenterTick, setRecenterTick] = useState(0);
  const lastPointerRef = useRef({ x: 0, y: 0 });

  const mesh = useMemo(() => buildLogoVoxelMesh(config), [config]);

  useEffect(() => {
    cameraRef.current = camera;
  }, [camera]);

  // Reset build timer whenever Replay Build or mode/enabled changes
  useEffect(() => {
    startMsRef.current = performance.now();
  }, [replayToken, config.animation.enabled, config.animation.mode]);

  // Attach direct pointer-drag orbit listeners + hover tilt tracking using cameraRef
  // so Reset Camera never snaps back to stale closure state and dragging stays silky smooth.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const onPointerDown = (e: PointerEvent) => {
      draggingRef.current = true;
      recenteringRef.current = false;
      lastPointerRef.current = { x: e.clientX, y: e.clientY };
      canvas.setPointerCapture?.(e.pointerId);
    };

    const onEnter = () => {
      hoverRef.current = { ...hoverRef.current, hovered: true };
    };

    const onLeave = () => {
      hoverRef.current = { hovered: false, normX: 0, normY: 0 };
    };

    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const normX = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
      const normY = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1;
      hoverRef.current = { hovered: true, normX, normY };

      if (!draggingRef.current) return;
      const dx = e.clientX - lastPointerRef.current.x;
      const dy = e.clientY - lastPointerRef.current.y;
      lastPointerRef.current = { x: e.clientX, y: e.clientY };

      const nextCam: VoxelCamera = {
        ...cameraRef.current,
        yaw: cameraRef.current.yaw + dx * 0.012,
        pitch: Math.max(-1.25, Math.min(1.25, cameraRef.current.pitch + dy * 0.012)),
      };
      cameraRef.current = nextCam;

      // Only trigger React state draw in static mode; animated mode reads cameraRef at 60fps
      if (!config.animation.enabled) {
        setCamera(nextCam);
      }
    };

    const onPointerUp = () => {
      if (!draggingRef.current) return;
      draggingRef.current = false;
      if (isVoxelCameraOutOfComfort(cameraRef.current, DEFAULT_CAMERA)) {
        recenteringRef.current = true;
        setRecenterTick((n) => n + 1);
      }
      setCamera({ ...cameraRef.current });
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointerenter', onEnter);
    canvas.addEventListener('pointerleave', onLeave);
    canvas.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onPointerUp);

    return () => {
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointerenter', onEnter);
      canvas.removeEventListener('pointerleave', onLeave);
      canvas.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onPointerUp);
    };
  }, [config.animation.enabled]);

  // Static draw or requestAnimationFrame animation loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const reducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const paletteColors = [
      config.palette.primary,
      config.palette.secondary,
      config.palette.accent,
    ];

    if (!config.animation.enabled || reducedMotion) {
      renderVoxelMeshToCanvas(ctx, width, height, mesh, cameraRef.current, {
        outlineFaces: true,
      });

      if (!recenteringRef.current || reducedMotion) {
        return undefined;
      }

      let staticRafId = 0;
      let prevMs = performance.now();
      const stepRecenter = (now: number) => {
        const dtSec = Math.max(0.001, (now - prevMs) / 1000);
        prevMs = now;
        const { camera: nextCam, settled } = stepVoxelCameraRecenter(
          cameraRef.current,
          DEFAULT_CAMERA,
          dtSec,
        );
        cameraRef.current = nextCam;
        renderVoxelMeshToCanvas(ctx, width, height, mesh, cameraRef.current, {
          outlineFaces: true,
        });
        if (settled) {
          recenteringRef.current = false;
          setCamera({ ...nextCam });
          return;
        }
        staticRafId = requestAnimationFrame(stepRecenter);
      };

      staticRafId = requestAnimationFrame(stepRecenter);
      return () => cancelAnimationFrame(staticRafId);
    }

    let rafId = 0;
    lastFrameMsRef.current = performance.now();
    const tick = (now: number) => {
      const dtSec = Math.max(0.001, (now - lastFrameMsRef.current) / 1000);
      lastFrameMsRef.current = now;

      if (recenteringRef.current && !draggingRef.current) {
        const { camera: nextCam, settled } = stepVoxelCameraRecenter(
          cameraRef.current,
          DEFAULT_CAMERA,
          dtSec,
        );
        cameraRef.current = nextCam;
        if (settled) {
          recenteringRef.current = false;
          setCamera({ ...nextCam });
        }
      }

      smoothHoverRef.current = stepVoxelHoverState(
        smoothHoverRef.current,
        hoverRef.current,
        dtSec,
        config.animation.speed,
        draggingRef.current,
      );

      const elapsedSec = (now - startMsRef.current) / 1000;
      const frameState = computeVoxelFrameState(
        mesh,
        cameraRef.current,
        elapsedSec,
        config.animation,
        hoverRef.current,
        reducedMotion,
        paletteColors,
        smoothHoverRef.current,
      );
      renderVoxelMeshToCanvas(ctx, width, height, mesh, cameraRef.current, {
        outlineFaces: true,
        frameState,
      });
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [mesh, camera, recenterTick, width, height, config.animation, config.palette]);

  const displayWidth = scalePx ? Math.max(120, Math.min(560, Math.round(scalePx * 1.4))) : width;

  return (
    <div className="relative flex w-full flex-col items-center">
      <canvas
        ref={canvasRef}
        width={width}
        height={height}
        style={{ width: `${displayWidth}px`, maxWidth: '100%', height: 'auto' }}
        className="cursor-grab rounded-xl active:cursor-grabbing"
      />
      <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
        <span className="rounded-full border border-[#E5E7EB]/20 bg-[#020408]/90 px-3 py-1 text-[11px] font-medium text-[#06F4FC]">
          {mesh.voxels.length} voxels • {mesh.faces.length} visible faces ({mesh.culledFaceCount} culled)
        </span>
        <button
          type="button"
          onClick={() => {
            recenteringRef.current = false;
            cameraRef.current = { ...DEFAULT_CAMERA };
            setCamera({ ...DEFAULT_CAMERA });
          }}
          className="inline-flex items-center gap-1 rounded-full border border-[#E5E7EB]/20 bg-[#020408]/90 px-3 py-1 text-[11px] font-medium text-[#FFFFFF] transition hover:border-[#06F4FC] hover:text-[#06F4FC]"
        >
          <RotateCcw className="h-3 w-3" />
          Reset Camera
        </button>
      </div>
      <p className="mt-1.5 rounded-full bg-[#020408]/75 px-2.5 py-0.5 text-[11px] text-[#F5F8FC]/85">
        Click and drag anywhere on the 3D model to rotate
      </p>
    </div>
  );
}
