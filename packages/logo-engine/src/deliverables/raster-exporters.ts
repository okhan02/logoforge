/**
 * Raster & Multi-Size Favicon Deliverables Exporter.
 *
 * Provides:
 * 1. Pure-TS binary `favicon.ico` builder bundling 16x16, 32x32, and 48x48 PNG frames.
 * 2. Reliable SVG-to-Canvas rasterization (Safeguard #4: explicit width/height on `<svg>`).
 * 3. High-DPI transparent PNG (`512px`, `1024px`, `2048px`), WebP, and solid-backdrop JPG exports.
 */

import { getRelativeLuminance } from '../colors/conversions.js';
import { renderLogoSvg } from '../renderers/svg/svg-renderer.js';
import { renderVoxelMeshToCanvas } from '../renderers/voxel/voxel-canvas.js';
import { buildLogoVoxelMesh } from '../renderers/voxel/voxel-mesh.js';
import { sanitizeFilename, sanitizeHexColor } from '../security/sanitizer.js';
import { normalizeLogoConfig, type LogoConfig, type VoxelCamera } from '../types/logo.js';
import { buildDeliverableBaseName } from './vector-exporters.js';

/** Straight, level front-facing camera for static raster/favicon/app-icon exports. */
export const STRAIGHT_VOXEL_CAMERA: VoxelCamera = {
  yaw: 0,
  pitch: 0,
  zoom: 1,
};

export type RasterFormat = 'png' | 'webp' | 'jpg';

export interface RasterizeOptions {
  width: number;
  height?: number;
  /** Optional solid background hex color (e.g. `#081024`). Omit for transparency. */
  backgroundColor?: string | null;
  /** Safe-zone padding fraction on each side (0 to 0.4, default 0.08). */
  paddingRatio?: number;
  /** Draws a solid rounded-square badge behind the artwork (ideal for favicons). */
  roundedBadge?: boolean;
}

export interface RasterExportOptions extends RasterizeOptions {
  format: RasterFormat;
  /** Quality from 0.1 to 1.0 for WebP and JPG (default 0.94). */
  quality?: number;
  filenameSuffix?: string;
}

export interface RasterExportResult {
  format: RasterFormat;
  filename: string;
  mimeType: string;
  bytes: Uint8Array;
  dataUrl: string;
  width: number;
  height: number;
}

export interface IcoPngFrame {
  size: number;
  pngBytes: Uint8Array;
}

export interface FaviconPngItem {
  size: 16 | 32 | 48;
  filename: string;
  mimeType: 'image/png';
  bytes: Uint8Array;
  dataUrl: string;
}

export interface FaviconSetResult {
  ico: {
    filename: 'favicon.ico';
    mimeType: 'image/x-icon';
    bytes: Uint8Array;
  };
  pngs: FaviconPngItem[];
}

/**
 * Safeguard #4: Guarantees explicit `xmlns` and numeric `width`/`height` attributes
 * on the root `<svg>` element so `<canvas>` `drawImage()` never produces blank frames.
 */
export function prepareSvgForCanvas(
  svg: string,
  targetWidth: number,
  targetHeight: number,
): string {
  const safeW = Math.max(1, Math.round(targetWidth));
  const safeH = Math.max(1, Math.round(targetHeight));

  return svg.replace(/<svg\b([^>]*)>/i, (_full, attrs: string) => {
    let nextAttrs = attrs
      .replace(/\s+width\s*=\s*"[^"]*"/gi, '')
      .replace(/\s+height\s*=\s*"[^"]*"/gi, '');

    if (!/\sxmlns\s*=/i.test(nextAttrs)) {
      nextAttrs = ` xmlns="http://www.w3.org/2000/svg"${nextAttrs}`;
    }

    return `<svg${nextAttrs} width="${safeW}" height="${safeH}">`;
  });
}

/**
 * Pure-TS binary `.ico` (ICONDIR + ICONDIRENTRY + embedded PNG frames) builder.
 * Works in both Node.js and browser environments with zero external dependencies.
 */
export function buildFaviconIco(frames: readonly IcoPngFrame[]): Uint8Array {
  if (frames.length === 0) {
    throw new Error('buildFaviconIco requires at least one PNG frame.');
  }

  const count = frames.length;
  const headerSize = 6;
  const dirEntrySize = 16;
  const dataStart = headerSize + count * dirEntrySize;
  const totalPngBytes = frames.reduce((sum, f) => sum + f.pngBytes.byteLength, 0);

  const out = new Uint8Array(dataStart + totalPngBytes);
  const view = new DataView(out.buffer);

  // ICONDIR (6 bytes, little-endian)
  view.setUint16(0, 0, true); // Reserved = 0
  view.setUint16(2, 1, true); // Image type = 1 (ICO)
  view.setUint16(4, count, true); // Number of images

  let imageOffset = dataStart;
  for (let i = 0; i < count; i += 1) {
    const frame = frames[i];
    if (!frame) continue;

    const entryOffset = headerSize + i * dirEntrySize;
    const dimByte = frame.size >= 256 ? 0 : Math.max(1, Math.min(255, Math.round(frame.size)));

    out[entryOffset + 0] = dimByte; // bWidth
    out[entryOffset + 1] = dimByte; // bHeight
    out[entryOffset + 2] = 0; // bColorCount (0 = >=256 colors / PNG)
    out[entryOffset + 3] = 0; // bReserved
    view.setUint16(entryOffset + 4, 1, true); // wPlanes
    view.setUint16(entryOffset + 6, 32, true); // wBitCount (32-bit RGBA)
    view.setUint32(entryOffset + 8, frame.pngBytes.byteLength, true); // dwBytesInRes
    view.setUint32(entryOffset + 12, imageOffset, true); // dwImageOffset

    out.set(frame.pngBytes, imageOffset);
    imageOffset += frame.pngBytes.byteLength;
  }

  return out;
}

function loadSvgImage(preparedSvg: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Failed to decode SVG for canvas rasterization.'));
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(preparedSvg)}`;
  });
}

function canvasToBytes(
  canvas: HTMLCanvasElement,
  mimeType: string,
  quality?: number,
): Promise<{ bytes: Uint8Array; dataUrl: string }> {
  return new Promise((resolve, reject) => {
    const dataUrl = canvas.toDataURL(mimeType, quality);
    if (typeof canvas.toBlob === 'function') {
      canvas.toBlob(
        async (blob) => {
          if (!blob) {
            reject(new Error(`Canvas export failed for ${mimeType}.`));
            return;
          }
          const buffer = await blob.arrayBuffer();
          resolve({ bytes: new Uint8Array(buffer), dataUrl });
        },
        mimeType,
        quality,
      );
      return;
    }

    // Fallback decode from dataUrl if toBlob is unavailable
    const base64 = dataUrl.split(',')[1] ?? '';
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    resolve({ bytes, dataUrl });
  });
}

/**
 * Renders any `LogoConfig` onto a high-DPI HTML5 `<canvas>` element.
 * Supports both SVG-based styles and `voxel-3d` Canvas meshes.
 */
export async function rasterizeLogoToCanvas(
  rawConfig: Partial<LogoConfig>,
  options: RasterizeOptions,
): Promise<HTMLCanvasElement> {
  if (typeof document === 'undefined') {
    throw new Error('rasterizeLogoToCanvas requires a browser DOM environment.');
  }

  const normalized = normalizeLogoConfig(rawConfig);
  const config: LogoConfig = {
    ...normalized,
    animation: { ...normalized.animation, enabled: false },
  };

  const renderedSvg = config.style === 'voxel-3d' ? null : renderLogoSvg(config);
  const voxelMesh = config.style === 'voxel-3d' ? buildLogoVoxelMesh(config) : null;
  const voxelAspect = voxelMesh
    ? Math.max(
        0.5,
        (voxelMesh.bounds.maxX - voxelMesh.bounds.minX) /
          Math.max(1, voxelMesh.bounds.maxY - voxelMesh.bounds.minY),
      )
    : 1;
  const naturalAspect = renderedSvg
    ? renderedSvg.width / Math.max(1, renderedSvg.height)
    : voxelAspect;

  const width = Math.max(16, Math.round(options.width));
  const computedHeight =
    options.height !== undefined
      ? options.height
      : Math.max(width >= 256 ? 128 : 16, Math.round(width / naturalAspect));
  const height = Math.max(16, Math.round(computedHeight));
  const paddingRatio = Math.min(0.4, Math.max(0, options.paddingRatio ?? 0.08));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not acquire 2D canvas context.');
  }

  ctx.clearRect(0, 0, width, height);
  if (options.roundedBadge) {
    const badgeColor = sanitizeHexColor(
      options.backgroundColor ?? config.palette.backgroundDark,
      config.palette.backgroundDark,
    );
    const r = Math.max(2, Math.round(Math.min(width, height) * 0.22));
    ctx.fillStyle = badgeColor;
    ctx.beginPath();
    ctx.moveTo(r, 0);
    ctx.lineTo(width - r, 0);
    ctx.quadraticCurveTo(width, 0, width, r);
    ctx.lineTo(width, height - r);
    ctx.quadraticCurveTo(width, height, width - r, height);
    ctx.lineTo(r, height);
    ctx.quadraticCurveTo(0, height, 0, height - r);
    ctx.lineTo(0, r);
    ctx.quadraticCurveTo(0, 0, r, 0);
    ctx.closePath();
    ctx.fill();
  } else if (options.backgroundColor) {
    ctx.fillStyle = sanitizeHexColor(options.backgroundColor, config.palette.backgroundDark);
    ctx.fillRect(0, 0, width, height);
  }

  if (voxelMesh) {
    const padX = Math.round(width * paddingRatio);
    const padY = Math.round(height * paddingRatio);
    const innerW = Math.max(8, width - padX * 2);
    const innerH = Math.max(8, height - padY * 2);

    const scratch = document.createElement('canvas');
    scratch.width = innerW;
    scratch.height = innerH;
    const sCtx = scratch.getContext('2d');
    if (sCtx) {
      renderVoxelMeshToCanvas(sCtx, innerW, innerH, voxelMesh, STRAIGHT_VOXEL_CAMERA, {
        showGridFloor: false,
        outlineFaces: true,
      });
      ctx.drawImage(scratch, padX, padY, innerW, innerH);
    }
    return canvas;
  }

  const rendered = renderedSvg ?? renderLogoSvg(config);
  const availW = Math.max(8, width * (1 - paddingRatio * 2));
  const availH = Math.max(8, height * (1 - paddingRatio * 2));
  const aspect = rendered.width / Math.max(1, rendered.height);

  let drawW = availW;
  let drawH = drawW / aspect;
  if (drawH > availH) {
    drawH = availH;
    drawW = drawH * aspect;
  }

  const dx = Math.round((width - drawW) / 2);
  const dy = Math.round((height - drawH) / 2);

  const preparedSvg = prepareSvgForCanvas(rendered.svg, Math.ceil(drawW), Math.ceil(drawH));
  const img = await loadSvgImage(preparedSvg);

  ctx.imageSmoothingEnabled = config.style !== 'pixel-16bit';
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, dx, dy, Math.round(drawW), Math.round(drawH));

  return canvas;
}

/**
 * Exports a transparent PNG, WebP, or solid-backdrop JPG raster deliverable.
 */
export async function exportRasterImage(
  rawConfig: Partial<LogoConfig>,
  options: RasterExportOptions,
): Promise<RasterExportResult> {
  const config = normalizeLogoConfig(rawConfig);
  const defaultBg =
    config.theme === 'dark' ? config.palette.backgroundDark : config.palette.backgroundLight;

  // JPG does not support alpha transparency, so always provide a crisp solid backdrop
  const backgroundColor =
    options.format === 'jpg'
      ? options.backgroundColor ?? defaultBg
      : options.backgroundColor ?? null;

  const effectiveConfig: LogoConfig = backgroundColor
    ? {
        ...config,
        theme: getRelativeLuminance(backgroundColor) <= 0.5 ? 'dark' : 'light',
      }
    : config;

  const canvas = await rasterizeLogoToCanvas(effectiveConfig, {
    width: options.width,
    height: options.height,
    backgroundColor,
    paddingRatio: options.paddingRatio,
    roundedBadge: options.roundedBadge,
  });

  const mimeMap: Record<RasterFormat, string> = {
    png: 'image/png',
    webp: 'image/webp',
    jpg: 'image/jpeg',
  };
  const mimeType = mimeMap[options.format];
  const quality = options.format === 'png' ? undefined : (options.quality ?? 0.94);
  const { bytes, dataUrl } = await canvasToBytes(canvas, mimeType, quality);

  const suffix = options.filenameSuffix ?? `${canvas.width}x${canvas.height}`;
  const filename = sanitizeFilename(buildDeliverableBaseName(config, suffix), options.format);

  return {
    format: options.format,
    filename,
    mimeType,
    bytes,
    dataUrl,
    width: canvas.width,
    height: canvas.height,
  };
}

/**
 * Exports standalone `16x16`, `32x32`, and `48x48` PNGs plus a real binary
 * `favicon.ico` bundling all 3 PNG frames. Tightly fits the Icon-Only submark
 * (~80% fill) with an optional solid rounded-square badge for light icons.
 */
export async function exportFaviconSet(
  rawConfig: Partial<LogoConfig>,
  options?: { badgeBackground?: boolean },
): Promise<FaviconSetResult> {
  const base = normalizeLogoConfig(rawConfig);
  const iconConfig: LogoConfig = {
    ...base,
    lockup: 'icon-only',
    clearSpaceRatio: 0.1,
    strokeWidth: base.style === 'line-art' ? Math.max(base.strokeWidth, 2.5) : base.strokeWidth,
    animation: { ...base.animation, enabled: false },
  };

  const sizes: Array<16 | 32 | 48> = [16, 32, 48];
  const pngs: FaviconPngItem[] = [];
  const frames: IcoPngFrame[] = [];
  const badgeBackground = Boolean(options?.badgeBackground);

  for (const size of sizes) {
    const res = await exportRasterImage(iconConfig, {
      format: 'png',
      width: size,
      height: size,
      paddingRatio: badgeBackground ? 0.08 : 0.02,
      backgroundColor: badgeBackground ? base.palette.backgroundDark : null,
      roundedBadge: badgeBackground,
      filenameSuffix: `favicon-${size}x${size}`,
    });
    pngs.push({
      size,
      filename: `favicon-${size}x${size}.png`,
      mimeType: 'image/png',
      bytes: res.bytes,
      dataUrl: res.dataUrl,
    });
    frames.push({ size, pngBytes: res.bytes });
  }

  return {
    ico: {
      filename: 'favicon.ico',
      mimeType: 'image/x-icon',
      bytes: buildFaviconIco(frames),
    },
    pngs,
  };
}
