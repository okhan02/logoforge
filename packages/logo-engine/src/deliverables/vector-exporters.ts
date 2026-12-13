/**
 * Vector Deliverables Exporter (Static SVG, Pure-TS Vector PDF, EPS).
 *
 * Generates print-ready vector files with zero external runtime dependencies:
 * 1. Clean Static SVG (`.svg`)
 * 2. Pure-TS `%PDF-1.4` Vector PDF (`.pdf`) with exact UTF-8 `xref` byte offsets
 * 3. `%!PS-Adobe-3.0 EPSF-3.0` Encapsulated PostScript (`.eps`)
 *
 * When `voxel-3d` is active, automatically resolves to the matching 16-Bit Pixel
 * SVG geometry so vector exports remain crisp and scalable.
 */

import { hexToRgb } from '../colors/conversions.js';
import { renderLogoSvg } from '../renderers/svg/svg-renderer.js';
import { sanitizeFilename } from '../security/sanitizer.js';
import { getFontById } from '../typography/fonts.js';
import { normalizeLogoConfig, type LogoConfig } from '../types/logo.js';

export interface VectorExportOptions {
  /** Draws a full-page solid backdrop rectangle behind the logo (for Dark Mode PDF/EPS). */
  includeBackdrop?: boolean;
  /** Custom backdrop hex color; defaults to the config's active backgroundDark/Light. */
  backdropColor?: string;
}

export interface VectorExportResult {
  format: 'svg' | 'pdf' | 'eps';
  filename: string;
  mimeType: string;
  content?: string;
  bytes: Uint8Array;
  width: number;
  height: number;
  note?: string;
}

interface Transform2D {
  tx: number;
  ty: number;
  sx: number;
  sy: number;
}

type PathSegment =
  | { cmd: 'M'; x: number; y: number }
  | { cmd: 'L'; x: number; y: number }
  | { cmd: 'C'; x1: number; y1: number; x2: number; y2: number; x: number; y: number }
  | { cmd: 'Z' };

type ParsedPrimitive =
  | {
      kind: 'path';
      segments: PathSegment[];
      fill: string | null;
      stroke: string | null;
      strokeWidth: number;
      dashArray: number[] | null;
    }
  | {
      kind: 'text';
      x: number;
      y: number;
      fontSize: number;
      letterSpacingEm: number;
      anchor: 'start' | 'middle' | 'end';
      runs: Array<{ text: string; fill: string }>;
    };

interface ParsedSvgDocument {
  width: number;
  height: number;
  primitives: ParsedPrimitive[];
}

const IDENTITY_TRANSFORM: Transform2D = { tx: 0, ty: 0, sx: 1, sy: 1 };
const UTF8_ENCODER = new TextEncoder();

/**
 * Normalizes a `LogoConfig` for static vector deliverables.
 * Forces `animation.enabled = false` and maps `voxel-3d` to `pixel-16bit`.
 */
export function resolveStaticVectorConfig(rawConfig?: Partial<LogoConfig>): LogoConfig {
  const normalized = normalizeLogoConfig(rawConfig);
  return {
    ...normalized,
    style: normalized.style === 'voxel-3d' ? 'pixel-16bit' : normalized.style,
    animation: {
      ...normalized.animation,
      enabled: false,
    },
  };
}

/** Builds a clean, sanitized base filename from `brandName` and `brandAccent`. */
export function buildDeliverableBaseName(config: LogoConfig, suffix?: string): string {
  const combined = [config.brandName, config.brandAccent]
    .map((part) => part.trim())
    .filter(Boolean)
    .join('-');
  const base = combined || 'logoforge-logo';
  return suffix ? `${base}-${suffix}` : base;
}

function decodeXmlEntities(text: string): string {
  return text
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

function parseAttributes(attrString: string): Record<string, string> {
  const attrs: Record<string, string> = {};
  const attrRegex = /([a-zA-Z_:][a-zA-Z0-9_.:-]*)\s*=\s*"([^"]*)"/g;
  let match: RegExpExecArray | null;
  while ((match = attrRegex.exec(attrString)) !== null) {
    const key = match[1];
    const value = match[2];
    if (key !== undefined && value !== undefined) {
      attrs[key] = decodeXmlEntities(value);
    }
  }
  return attrs;
}

function parseTransformAttr(raw: string | undefined): Transform2D {
  if (!raw) return IDENTITY_TRANSFORM;
  let tx = 0;
  let ty = 0;
  let sx = 1;
  let sy = 1;

  const translateMatch = /translate\(\s*([+-]?\d*\.?\d+)(?:[\s,]+([+-]?\d*\.?\d+))?\s*\)/.exec(raw);
  if (translateMatch) {
    tx += Number.parseFloat(translateMatch[1] ?? '0') || 0;
    ty += Number.parseFloat(translateMatch[2] ?? '0') || 0;
  }

  const scaleMatch = /scale\(\s*([+-]?\d*\.?\d+)(?:[\s,]+([+-]?\d*\.?\d+))?\s*\)/.exec(raw);
  if (scaleMatch) {
    const first = Number.parseFloat(scaleMatch[1] ?? '1');
    const second = scaleMatch[2] !== undefined ? Number.parseFloat(scaleMatch[2]) : first;
    if (Number.isFinite(first)) sx *= first;
    if (Number.isFinite(second)) sy *= second;
  }

  return { tx, ty, sx, sy };
}

function composeTransform(parent: Transform2D, child: Transform2D): Transform2D {
  return {
    tx: parent.tx + parent.sx * child.tx,
    ty: parent.ty + parent.sy * child.ty,
    sx: parent.sx * child.sx,
    sy: parent.sy * child.sy,
  };
}

function applyTransform(pt: [number, number], t: Transform2D): [number, number] {
  return [t.tx + pt[0] * t.sx, t.ty + pt[1] * t.sy];
}

function resolveColorRef(
  raw: string | undefined,
  gradients: Map<string, string>,
  fallback: string | null = null,
): string | null {
  if (!raw || raw === 'none' || raw === 'transparent') return null;
  const trimmed = raw.trim();
  const urlMatch = /^url\(#([^)]+)\)$/.exec(trimmed);
  if (urlMatch) {
    const id = urlMatch[1];
    if (id && gradients.has(id)) {
      return gradients.get(id) ?? fallback;
    }
    return fallback ?? '#38BDF8';
  }
  if (/^#[0-9a-fA-F]{3,8}$/.test(trimmed)) {
    return trimmed;
  }
  return fallback;
}

function parseDashArray(raw: string | undefined): number[] | null {
  if (!raw || raw === 'none') return null;
  const nums = raw
    .trim()
    .split(/[\s,]+/)
    .map((v) => Number.parseFloat(v))
    .filter((v) => Number.isFinite(v) && v > 0);
  return nums.length > 0 ? nums : null;
}

/** Converts an SVG `<rect>` (including optional `rx`) into path segments. */
function rectToSegments(x: number, y: number, w: number, h: number, rxRaw: number): PathSegment[] {
  const rx = Math.min(Math.max(0, rxRaw), w / 2, h / 2);
  if (rx <= 0.01) {
    return [
      { cmd: 'M', x, y },
      { cmd: 'L', x: x + w, y },
      { cmd: 'L', x: x + w, y: y + h },
      { cmd: 'L', x, y: y + h },
      { cmd: 'Z' },
    ];
  }

  const k = 0.552284749831 * rx;
  return [
    { cmd: 'M', x: x + rx, y },
    { cmd: 'L', x: x + w - rx, y },
    { cmd: 'C', x1: x + w - rx + k, y1: y, x2: x + w, y2: y + rx - k, x: x + w, y: y + rx },
    { cmd: 'L', x: x + w, y: y + h - rx },
    { cmd: 'C', x1: x + w, y1: y + h - rx + k, x2: x + w - rx + k, y2: y + h, x: x + w - rx, y: y + h },
    { cmd: 'L', x: x + rx, y: y + h },
    { cmd: 'C', x1: x + rx - k, y1: y + h, x2: x, y2: y + h - rx + k, x: x, y: y + h - rx },
    { cmd: 'L', x, y: y + rx },
    { cmd: 'C', x1: x, y1: y + rx - k, x2: x + rx - k, y2: y, x: x + rx, y: y },
    { cmd: 'Z' },
  ];
}

/** Converts an SVG `<circle>` into 4 cubic Bézier segments. */
function circleToSegments(cx: number, cy: number, r: number): PathSegment[] {
  const k = 0.552284749831 * r;
  return [
    { cmd: 'M', x: cx, y: cy - r },
    { cmd: 'C', x1: cx + k, y1: cy - r, x2: cx + r, y2: cy - k, x: cx + r, y: cy },
    { cmd: 'C', x1: cx + r, y1: cy + k, x2: cx + k, y2: cy + r, x: cx, y: cy + r },
    { cmd: 'C', x1: cx - k, y1: cy + r, x2: cx - r, y2: cy + k, x: cx - r, y: cy },
    { cmd: 'C', x1: cx - r, y1: cy - k, x2: cx - k, y2: cy - r, x: cx, y: cy - r },
    { cmd: 'Z' },
  ];
}

/** Parses SVG `<path d="...">` commands (`M/m, L/l, H/h, V/v, C/c, Z/z`). */
function parsePathD(d: string): PathSegment[] {
  const tokens = d.match(/[a-zA-Z]|[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?/g);
  if (!tokens) return [];

  const segments: PathSegment[] = [];
  let idx = 0;
  let cmd = '';
  let cx = 0;
  let cy = 0;
  let startX = 0;
  let startY = 0;

  const nextNum = (): number => {
    const val = Number.parseFloat(tokens[idx] ?? '0');
    idx += 1;
    return Number.isFinite(val) ? val : 0;
  };

  while (idx < tokens.length) {
    const tok = tokens[idx];
    if (tok && /^[a-zA-Z]$/.test(tok)) {
      cmd = tok;
      idx += 1;
      if (cmd === 'Z' || cmd === 'z') {
        segments.push({ cmd: 'Z' });
        cx = startX;
        cy = startY;
      }
      continue;
    }

    switch (cmd) {
      case 'M': {
        const x = nextNum();
        const y = nextNum();
        cx = x;
        cy = y;
        startX = x;
        startY = y;
        segments.push({ cmd: 'M', x, y });
        cmd = 'L';
        break;
      }
      case 'm': {
        const x = cx + nextNum();
        const y = cy + nextNum();
        cx = x;
        cy = y;
        startX = x;
        startY = y;
        segments.push({ cmd: 'M', x, y });
        cmd = 'l';
        break;
      }
      case 'L': {
        const x = nextNum();
        const y = nextNum();
        cx = x;
        cy = y;
        segments.push({ cmd: 'L', x, y });
        break;
      }
      case 'l': {
        const x = cx + nextNum();
        const y = cy + nextNum();
        cx = x;
        cy = y;
        segments.push({ cmd: 'L', x, y });
        break;
      }
      case 'H': {
        cx = nextNum();
        segments.push({ cmd: 'L', x: cx, y: cy });
        break;
      }
      case 'h': {
        cx += nextNum();
        segments.push({ cmd: 'L', x: cx, y: cy });
        break;
      }
      case 'V': {
        cy = nextNum();
        segments.push({ cmd: 'L', x: cx, y: cy });
        break;
      }
      case 'v': {
        cy += nextNum();
        segments.push({ cmd: 'L', x: cx, y: cy });
        break;
      }
      case 'C': {
        const x1 = nextNum();
        const y1 = nextNum();
        const x2 = nextNum();
        const y2 = nextNum();
        const x = nextNum();
        const y = nextNum();
        cx = x;
        cy = y;
        segments.push({ cmd: 'C', x1, y1, x2, y2, x, y });
        break;
      }
      case 'c': {
        const x1 = cx + nextNum();
        const y1 = cy + nextNum();
        const x2 = cx + nextNum();
        const y2 = cy + nextNum();
        const x = cx + nextNum();
        const y = cy + nextNum();
        cx = x;
        cy = y;
        segments.push({ cmd: 'C', x1, y1, x2, y2, x, y });
        break;
      }
      default: {
        idx += 1;
        break;
      }
    }
  }

  return segments;
}

function transformSegments(segments: PathSegment[], t: Transform2D): PathSegment[] {
  return segments.map((seg) => {
    if (seg.cmd === 'Z') return seg;
    if (seg.cmd === 'M' || seg.cmd === 'L') {
      const [x, y] = applyTransform([seg.x, seg.y], t);
      return { cmd: seg.cmd, x, y };
    }
    const [x1, y1] = applyTransform([seg.x1, seg.y1], t);
    const [x2, y2] = applyTransform([seg.x2, seg.y2], t);
    const [x, y] = applyTransform([seg.x, seg.y], t);
    return { cmd: 'C', x1, y1, x2, y2, x, y };
  });
}

function parseLetterSpacingEm(raw: string | undefined): number {
  if (!raw) return 0;
  const cleaned = raw.trim().replace(/em$/i, '');
  const val = Number.parseFloat(cleaned);
  return Number.isFinite(val) ? Math.max(0, Math.min(0.6, val)) : 0;
}

/**
 * Estimates horizontal advance width of a text run in PDF/PostScript Helvetica/Times/Courier
 * points so `LOGO` + ` FORGE` and `text-anchor="middle"` align with natural spacing.
 */
function estimatePdfTextWidth(
  text: string,
  fontSize: number,
  letterSpacingEm: number,
): number {
  let width = 0;
  const trackingPx = letterSpacingEm * fontSize;
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i] ?? ' ';
    let factor = 0.56;
    if (ch === ' ') factor = 0.30;
    else if (ch === 'I' || ch === 'l' || ch === '1' || ch === 'i' || ch === '!') factor = 0.32;
    else if (ch === 'M' || ch === 'W' || ch === 'm' || ch === 'w') factor = 0.88;
    else if (ch >= 'A' && ch <= 'Z') factor = 0.72;
    else if (ch >= '0' && ch <= '9') factor = 0.58;
    width += fontSize * factor + trackingPx;
  }
  return width;
}

/**
 * Parses LogoForge's generated SVG markup into flat, transformed vector
 * primitives ready for PDF and EPS emission.
 */
function parseSvgPrimitives(svg: string, fallbackW: number, fallbackH: number): ParsedSvgDocument {
  let width = fallbackW;
  let height = fallbackH;
  const vbMatch = /viewBox="0 0 (\d+(?:\.\d+)?) (\d+(?:\.\d+)?)"/.exec(svg);
  if (vbMatch) {
    width = Number.parseFloat(vbMatch[1] ?? String(fallbackW)) || fallbackW;
    height = Number.parseFloat(vbMatch[2] ?? String(fallbackH)) || fallbackH;
  }

  // Map `<linearGradient id="...">` to its first `<stop stop-color="...">`
  const gradients = new Map<string, string>();
  const gradRegex = /<linearGradient\b([^>]*)>([\s\S]*?)<\/linearGradient>/g;
  let gMatch: RegExpExecArray | null;
  while ((gMatch = gradRegex.exec(svg)) !== null) {
    const gAttrs = parseAttributes(gMatch[1] ?? '');
    const stopMatch = /stop-color="([^"]+)"/.exec(gMatch[2] ?? '');
    if (gAttrs.id && stopMatch?.[1]) {
      gradients.set(gAttrs.id, stopMatch[1]);
    }
  }

  const primitives: ParsedPrimitive[] = [];
  const transformStack: Transform2D[] = [IDENTITY_TRANSFORM];
  const currentTransform = (): Transform2D => transformStack[transformStack.length - 1] ?? IDENTITY_TRANSFORM;

  // Walk tags in document order (supporting `<g>`, `</g>`, `<rect>`, `<circle>`, `<polygon>`, `<path>`, `<line>`, `<text>...</text>`)
  const tokenRegex = /<text\b([^>]*)>([\s\S]*?)<\/text>|<(\/?)(g|rect|circle|polygon|path|line)\b([^>]*?)(\/?)>/g;
  let match: RegExpExecArray | null;

  while ((match = tokenRegex.exec(svg)) !== null) {
    if (match[1] !== undefined && match[2] !== undefined) {
      // `<text ...>...</text>`
      const attrs = parseAttributes(match[1]);
      const inner = match[2];
      const baseT = composeTransform(currentTransform(), parseTransformAttr(attrs.transform));
      const [x, y] = applyTransform(
        [Number.parseFloat(attrs.x ?? '0') || 0, Number.parseFloat(attrs.y ?? '0') || 0],
        baseT,
      );
      const fontSize = (Number.parseFloat(attrs['font-size'] ?? '24') || 24) * Math.abs(baseT.sy);
      const letterSpacingEm = parseLetterSpacingEm(attrs['letter-spacing']);
      const baseFill = resolveColorRef(attrs.fill, gradients, '#F8FAFC') ?? '#F8FAFC';
      const anchorRaw = attrs['text-anchor'];
      const anchor: 'start' | 'middle' | 'end' =
        anchorRaw === 'middle' || anchorRaw === 'end' ? anchorRaw : 'start';

      const runs: Array<{ text: string; fill: string }> = [];
      const tspanRegex = /<tspan\b([^>]*)>([\s\S]*?)<\/tspan>/g;
      let lastIdx = 0;
      let tMatch: RegExpExecArray | null;
      while ((tMatch = tspanRegex.exec(inner)) !== null) {
        if (tMatch.index > lastIdx) {
          const plain = decodeXmlEntities(inner.slice(lastIdx, tMatch.index));
          if (plain) runs.push({ text: plain, fill: baseFill });
        }
        const tAttrs = parseAttributes(tMatch[1] ?? '');
        const tFill = resolveColorRef(tAttrs.fill, gradients, baseFill) ?? baseFill;
        const tText = decodeXmlEntities(tMatch[2] ?? '');
        if (tText) runs.push({ text: tText, fill: tFill });
        lastIdx = tMatch.index + tMatch[0].length;
      }
      if (lastIdx < inner.length) {
        const trailing = decodeXmlEntities(inner.slice(lastIdx));
        if (trailing) runs.push({ text: trailing, fill: baseFill });
      }

      if (runs.length > 0) {
        primitives.push({ kind: 'text', x, y, fontSize, letterSpacingEm, anchor, runs });
      }
      continue;
    }

    const isClosing = match[3] === '/';
    const tag = match[4];
    const attrStr = match[5] ?? '';
    const isSelfClosing = match[6] === '/';

    if (tag === 'g') {
      if (isClosing) {
        if (transformStack.length > 1) transformStack.pop();
      } else if (!isSelfClosing) {
        const attrs = parseAttributes(attrStr);
        transformStack.push(composeTransform(currentTransform(), parseTransformAttr(attrs.transform)));
      }
      continue;
    }

    const attrs = parseAttributes(attrStr);
    const elemTransform = composeTransform(currentTransform(), parseTransformAttr(attrs.transform));
    const fill = resolveColorRef(attrs.fill, gradients, null);
    const stroke = resolveColorRef(attrs.stroke, gradients, null);
    const strokeWidth = (Number.parseFloat(attrs['stroke-width'] ?? '0') || 0) * Math.abs(elemTransform.sx);
    const dashArray = parseDashArray(attrs['stroke-dasharray']);

    if (!fill && (!stroke || strokeWidth <= 0)) continue;

    let segments: PathSegment[] = [];
    if (tag === 'rect') {
      const x = Number.parseFloat(attrs.x ?? '0') || 0;
      const y = Number.parseFloat(attrs.y ?? '0') || 0;
      const w = Number.parseFloat(attrs.width ?? '0') || 0;
      const h = Number.parseFloat(attrs.height ?? '0') || 0;
      const rx = Number.parseFloat(attrs.rx ?? '0') || 0;
      if (w > 0 && h > 0) {
        segments = rectToSegments(x, y, w, h, rx);
      }
    } else if (tag === 'circle') {
      const cx = Number.parseFloat(attrs.cx ?? '0') || 0;
      const cy = Number.parseFloat(attrs.cy ?? '0') || 0;
      const r = Number.parseFloat(attrs.r ?? '0') || 0;
      if (r > 0) {
        segments = circleToSegments(cx, cy, r);
      }
    } else if (tag === 'line') {
      const x1 = Number.parseFloat(attrs.x1 ?? '0') || 0;
      const y1 = Number.parseFloat(attrs.y1 ?? '0') || 0;
      const x2 = Number.parseFloat(attrs.x2 ?? '0') || 0;
      const y2 = Number.parseFloat(attrs.y2 ?? '0') || 0;
      segments = [
        { cmd: 'M', x: x1, y: y1 },
        { cmd: 'L', x: x2, y: y2 },
      ];
    } else if (tag === 'polygon') {
      const nums = (attrs.points ?? '')
        .trim()
        .split(/[\s,]+/)
        .map((n) => Number.parseFloat(n))
        .filter((n) => Number.isFinite(n));
      if (nums.length >= 4) {
        for (let i = 0; i + 1 < nums.length; i += 2) {
          const px = nums[i] ?? 0;
          const py = nums[i + 1] ?? 0;
          segments.push({ cmd: i === 0 ? 'M' : 'L', x: px, y: py });
        }
        segments.push({ cmd: 'Z' });
      }
    } else if (tag === 'path') {
      segments = parsePathD(attrs.d ?? '');
    }

    if (segments.length > 0) {
      primitives.push({
        kind: 'path',
        segments: transformSegments(segments, elemTransform),
        fill,
        stroke: stroke && strokeWidth > 0 ? stroke : null,
        strokeWidth,
        dashArray,
      });
    }
  }

  return { width, height, primitives };
}

function fmtNum(n: number): string {
  return Number(n.toFixed(3)).toString();
}

function hexToRgbUnit(hex: string): [string, string, string] {
  const { r, g, b } = hexToRgb(hex);
  return [
    (r / 255).toFixed(4),
    (g / 255).toFixed(4),
    (b / 255).toFixed(4),
  ];
}

function escapePdfOrPsString(text: string): string {
  return text
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)')
    .replace(/[^\x20-\x7E]/g, '?');
}

function resolvePdfFontResource(fontId: string): '/F1' | '/F2' | '/F3' | '/F4' {
  const font = getFontById(fontId);
  if (font.category === 'serif') return '/F2';
  if (font.category === 'pixel-bitmap' || font.category === 'monospace') return '/F3';
  if (font.category === 'script') return '/F4';
  return '/F1';
}

function resolvePsFontName(fontId: string): string {
  const font = getFontById(fontId);
  if (font.category === 'serif') return 'Times-Bold';
  if (font.category === 'pixel-bitmap' || font.category === 'monospace') return 'Courier-Bold';
  if (font.category === 'script') return 'Helvetica-BoldOblique';
  return 'Helvetica-Bold';
}

/** 1. Clean Static SVG Deliverable (`.svg`). */
export function exportStaticVectorSvg(rawConfig?: Partial<LogoConfig>): VectorExportResult {
  const original = normalizeLogoConfig(rawConfig);
  const resolved = resolveStaticVectorConfig(rawConfig);
  const rendered = renderLogoSvg(resolved);

  return {
    format: 'svg',
    filename: sanitizeFilename(buildDeliverableBaseName(resolved), 'svg'),
    mimeType: 'image/svg+xml',
    content: rendered.svg,
    bytes: UTF8_ENCODER.encode(rendered.svg),
    width: rendered.width,
    height: rendered.height,
    note:
      original.style === 'voxel-3d'
        ? '3D Voxel Canvas automatically exports its matching 16-Bit Pixel SVG geometry for crisp infinite scaling.'
        : undefined,
  };
}

/**
 * 2. Pure-TS `%PDF-1.4` Vector PDF Deliverable (`.pdf`).
 *
 * Safeguard #1: Flips SVG top-left Y coordinates to PDF bottom-left `(totalHeight - y)`.
 * Safeguard #2: Computes `xref` offsets using exact UTF-8 byte lengths via `TextEncoder`.
 */
export function exportVectorPdf(
  rawConfig?: Partial<LogoConfig>,
  options?: VectorExportOptions,
): VectorExportResult {
  const original = normalizeLogoConfig(rawConfig);
  const resolved = resolveStaticVectorConfig(rawConfig);
  const rendered = renderLogoSvg(resolved);
  const doc = parseSvgPrimitives(rendered.svg, rendered.width, rendered.height);
  const H = doc.height;
  const pdfFont = resolvePdfFontResource(resolved.fontId);

  const streamLines: string[] = [];
  if (options?.includeBackdrop) {
    const bgHex =
      options.backdropColor ??
      (resolved.theme === 'dark'
        ? resolved.palette.backgroundDark
        : resolved.palette.backgroundLight);
    const [r, g, b] = hexToRgbUnit(bgHex);
    streamLines.push('q', `${r} ${g} ${b} rg`, `0 0 ${fmtNum(doc.width)} ${fmtNum(doc.height)} re f`, 'Q');
  }
  for (const prim of doc.primitives) {
    if (prim.kind === 'path') {
      const pathOps: string[] = [];
      for (const seg of prim.segments) {
        if (seg.cmd === 'M') {
          pathOps.push(`${fmtNum(seg.x)} ${fmtNum(H - seg.y)} m`);
        } else if (seg.cmd === 'L') {
          pathOps.push(`${fmtNum(seg.x)} ${fmtNum(H - seg.y)} l`);
        } else if (seg.cmd === 'C') {
          pathOps.push(
            `${fmtNum(seg.x1)} ${fmtNum(H - seg.y1)} ${fmtNum(seg.x2)} ${fmtNum(H - seg.y2)} ${fmtNum(seg.x)} ${fmtNum(H - seg.y)} c`,
          );
        } else {
          pathOps.push('h');
        }
      }

      streamLines.push('q');
      if (prim.fill) {
        const [r, g, b] = hexToRgbUnit(prim.fill);
        streamLines.push(`${r} ${g} ${b} rg`);
      }
      if (prim.stroke) {
        const [r, g, b] = hexToRgbUnit(prim.stroke);
        streamLines.push(`${r} ${g} ${b} RG`);
        streamLines.push(`${fmtNum(prim.strokeWidth)} w 1 J 1 j`);
        if (prim.dashArray) {
          streamLines.push(`[${prim.dashArray.map(fmtNum).join(' ')}] 0 d`);
        }
      }
      streamLines.push(...pathOps);
      if (prim.fill && prim.stroke) {
        streamLines.push('B');
      } else if (prim.fill) {
        streamLines.push('f');
      } else {
        streamLines.push('S');
      }
      streamLines.push('Q');
    } else {
      const fullText = prim.runs.map((r) => r.text).join('');
      const estWidth = estimatePdfTextWidth(fullText, prim.fontSize, prim.letterSpacingEm);
      const trackingPx = prim.letterSpacingEm * prim.fontSize;
      let cursorX =
        prim.anchor === 'middle'
          ? prim.x - estWidth / 2
          : prim.anchor === 'end'
            ? prim.x - estWidth
            : prim.x;
      const baseY = H - prim.y;

      for (const run of prim.runs) {
        const [r, g, b] = hexToRgbUnit(run.fill);
        streamLines.push('BT');
        streamLines.push(`${pdfFont} ${fmtNum(prim.fontSize)} Tf`);
        if (trackingPx > 0) {
          streamLines.push(`${fmtNum(trackingPx)} Tc`);
        }
        streamLines.push(`${r} ${g} ${b} rg`);
        streamLines.push(`1 0 0 1 ${fmtNum(cursorX)} ${fmtNum(baseY)} Tm`);
        streamLines.push(`(${escapePdfOrPsString(run.text)}) Tj`);
        if (trackingPx > 0) {
          streamLines.push('0 Tc');
        }
        streamLines.push('ET');
        cursorX += estimatePdfTextWidth(run.text, prim.fontSize, prim.letterSpacingEm);
      }
    }
  }

  const streamContent = streamLines.join('\n') + '\n';
  const streamBytes = UTF8_ENCODER.encode(streamContent);

  const objects: string[] = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    `3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${fmtNum(doc.width)} ${fmtNum(doc.height)}] /Resources << /Font << /F1 4 0 R /F2 5 0 R /F3 6 0 R /F4 7 0 R >> >> /Contents 8 0 R >>\nendobj\n`,
    '4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n',
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Times-Bold >>\nendobj\n',
    '6 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Courier-Bold >>\nendobj\n',
    '7 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-BoldOblique >>\nendobj\n',
  ];

  const headerBytes = UTF8_ENCODER.encode('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
  const encodedParts: Uint8Array[] = [headerBytes];
  const offsets: number[] = [];
  let cursor = headerBytes.byteLength;

  for (const objStr of objects) {
    offsets.push(cursor);
    const bytes = UTF8_ENCODER.encode(objStr);
    encodedParts.push(bytes);
    cursor += bytes.byteLength;
  }

  // Object 8: content stream (assembled from exact byte chunks)
  offsets.push(cursor);
  const obj8Head = UTF8_ENCODER.encode(`8 0 obj\n<< /Length ${streamBytes.byteLength} >>\nstream\n`);
  const obj8Tail = UTF8_ENCODER.encode('endstream\nendobj\n');
  encodedParts.push(obj8Head, streamBytes, obj8Tail);
  cursor += obj8Head.byteLength + streamBytes.byteLength + obj8Tail.byteLength;

  const xrefOffset = cursor;
  const xrefLines = [
    'xref\n',
    `0 ${offsets.length + 1}\n`,
    '0000000000 65535 f \n',
    ...offsets.map((off) => `${String(off).padStart(10, '0')} 00000 n \n`),
    'trailer\n',
    `<< /Size ${offsets.length + 1} /Root 1 0 R >>\n`,
    'startxref\n',
    `${xrefOffset}\n`,
    '%%EOF\n',
  ];
  encodedParts.push(UTF8_ENCODER.encode(xrefLines.join('')));

  const totalBytes = encodedParts.reduce((sum, part) => sum + part.byteLength, 0);
  const pdfBytes = new Uint8Array(totalBytes);
  let writePos = 0;
  for (const part of encodedParts) {
    pdfBytes.set(part, writePos);
    writePos += part.byteLength;
  }

  return {
    format: 'pdf',
    filename: sanitizeFilename(buildDeliverableBaseName(resolved), 'pdf'),
    mimeType: 'application/pdf',
    bytes: pdfBytes,
    width: doc.width,
    height: doc.height,
    note:
      original.style === 'voxel-3d'
        ? 'Vector PDF uses the matching 16-Bit Pixel geometry for crisp, infinite print scaling.'
        : undefined,
  };
}

/**
 * 3. `%!PS-Adobe-3.0 EPSF-3.0` Vector EPS Deliverable (`.eps`).
 *
 * Safeguard #1: Flips SVG top-left Y coordinates to PostScript bottom-left `(totalHeight - y)`.
 */
export function exportVectorEps(
  rawConfig?: Partial<LogoConfig>,
  options?: VectorExportOptions,
): VectorExportResult {
  const original = normalizeLogoConfig(rawConfig);
  const resolved = resolveStaticVectorConfig(rawConfig);
  const rendered = renderLogoSvg(resolved);
  const doc = parseSvgPrimitives(rendered.svg, rendered.width, rendered.height);
  const H = doc.height;
  const psFont = resolvePsFontName(resolved.fontId);

  const lines: string[] = [
    '%!PS-Adobe-3.0 EPSF-3.0',
    `%%BoundingBox: 0 0 ${Math.ceil(doc.width)} ${Math.ceil(doc.height)}`,
    `%%HiResBoundingBox: 0.000 0.000 ${fmtNum(doc.width)} ${fmtNum(doc.height)}`,
    '%%Creator: LogoForge v0.5.0',
    `%%Title: ${escapePdfOrPsString(buildDeliverableBaseName(resolved))}`,
    '%%LanguageLevel: 2',
    '%%Pages: 1',
    '%%EndComments',
    '%%BeginProlog',
    '%%EndProlog',
    'gsave',
  ];

  if (options?.includeBackdrop) {
    const bgHex =
      options.backdropColor ??
      (resolved.theme === 'dark'
        ? resolved.palette.backgroundDark
        : resolved.palette.backgroundLight);
    const [r, g, b] = hexToRgbUnit(bgHex);
    lines.push(
      'gsave',
      'newpath',
      `0 0 moveto ${fmtNum(doc.width)} 0 lineto ${fmtNum(doc.width)} ${fmtNum(doc.height)} lineto 0 ${fmtNum(doc.height)} lineto closepath`,
      `${r} ${g} ${b} setrgbcolor fill`,
      'grestore',
    );
  }

  for (const prim of doc.primitives) {
    if (prim.kind === 'path') {
      const pathCmds: string[] = ['newpath'];
      for (const seg of prim.segments) {
        if (seg.cmd === 'M') {
          pathCmds.push(`${fmtNum(seg.x)} ${fmtNum(H - seg.y)} moveto`);
        } else if (seg.cmd === 'L') {
          pathCmds.push(`${fmtNum(seg.x)} ${fmtNum(H - seg.y)} lineto`);
        } else if (seg.cmd === 'C') {
          pathCmds.push(
            `${fmtNum(seg.x1)} ${fmtNum(H - seg.y1)} ${fmtNum(seg.x2)} ${fmtNum(H - seg.y2)} ${fmtNum(seg.x)} ${fmtNum(H - seg.y)} curveto`,
          );
        } else {
          pathCmds.push('closepath');
        }
      }

      if (prim.fill) {
        const [r, g, b] = hexToRgbUnit(prim.fill);
        lines.push('gsave');
        lines.push(...pathCmds);
        lines.push(`${r} ${g} ${b} setrgbcolor fill`);
        lines.push('grestore');
      }
      if (prim.stroke) {
        const [r, g, b] = hexToRgbUnit(prim.stroke);
        lines.push('gsave');
        lines.push(...pathCmds);
        lines.push(`${r} ${g} ${b} setrgbcolor`);
        lines.push(`${fmtNum(prim.strokeWidth)} setlinewidth 1 setlinecap 1 setlinejoin`);
        if (prim.dashArray) {
          lines.push(`[${prim.dashArray.map(fmtNum).join(' ')}] 0 setdash`);
        }
        lines.push('stroke');
        lines.push('grestore');
      }
    } else {
      const fullText = prim.runs.map((r) => r.text).join('');
      const estWidth = estimatePdfTextWidth(fullText, prim.fontSize, prim.letterSpacingEm);
      const trackingPx = prim.letterSpacingEm * prim.fontSize;
      let cursorX =
        prim.anchor === 'middle'
          ? prim.x - estWidth / 2
          : prim.anchor === 'end'
            ? prim.x - estWidth
            : prim.x;
      const baseY = H - prim.y;

      lines.push(`/${psFont} findfont ${fmtNum(prim.fontSize)} scalefont setfont`);
      for (const run of prim.runs) {
        const [r, g, b] = hexToRgbUnit(run.fill);
        lines.push(`${r} ${g} ${b} setrgbcolor`);
        lines.push(`${fmtNum(cursorX)} ${fmtNum(baseY)} moveto`);
        if (trackingPx > 0) {
          lines.push(`${fmtNum(trackingPx)} 0 (${escapePdfOrPsString(run.text)}) ashow`);
        } else {
          lines.push(`(${escapePdfOrPsString(run.text)}) show`);
        }
        cursorX += estimatePdfTextWidth(run.text, prim.fontSize, prim.letterSpacingEm);
      }
    }
  }

  lines.push('grestore', '%%Trailer', '%%EOF', '');
  const content = lines.join('\n');

  return {
    format: 'eps',
    filename: sanitizeFilename(buildDeliverableBaseName(resolved), 'eps'),
    mimeType: 'application/postscript',
    content,
    bytes: UTF8_ENCODER.encode(content),
    width: doc.width,
    height: doc.height,
    note:
      original.style === 'voxel-3d'
        ? 'EPS uses the matching 16-Bit Pixel geometry for print and Adobe Illustrator compatibility.'
        : undefined,
  };
}
