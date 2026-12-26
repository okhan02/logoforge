/**
 * Zero-Dependency Offline Code Exporters for LogoForge.
 *
 * Generates ready-to-paste, 100% offline code from any `LogoConfig`:
 * 1. Standalone SVG (`.svg`) — with crisp 16-Bit Pixel SVG fallback for `voxel-3d`
 * 2. Standalone HTML / JS (`.html`) — classic inline script, `file://`-safe
 * 3. React / JSX (`.jsx`) — zero external packages
 * 4. Vue 3 SFC (`.vue`) — `<template>`, `<script setup>`, `<style scoped>`
 * 5. Desktop App Embeds — Tauri v2, Electron, and Qt WebView
 *
 * Every user-supplied string passes through strict XML/JS/JSON sanitization.
 */

import { renderLogoSvg } from '../renderers/svg/svg-renderer.js';
import { buildLogoVoxelMesh } from '../renderers/voxel/voxel-mesh.js';
import {
  assertSafeSvgOutput,
  escapeJsComment,
  escapeJsString,
  escapeXmlText,
  sanitizeFilename,
  serializeSafeJson,
} from '../security/sanitizer.js';
import { normalizeLogoConfig, type LogoConfig } from '../types/logo.js';

export type CodeExportFormat =
  | 'svg'
  | 'html'
  | 'react'
  | 'vue'
  | 'desktop-tauri'
  | 'desktop-electron'
  | 'desktop-qt';

export interface CodeExportResult {
  format: CodeExportFormat;
  label: string;
  filename: string;
  mimeType: string;
  language: 'svg' | 'html' | 'jsx' | 'vue' | 'markdown';
  banner: string;
  note?: string;
  code: string;
}

const OFFLINE_BANNER =
  '100% offline, zero external dependencies. Safe to paste directly into your project.';

/** Builds a clean, non-duplicated export base filename (e.g. `logo-forge` or `logo`). */
function buildExportBaseName(config: LogoConfig, suffix?: string): string {
  const combined = [config.brandName, config.brandAccent]
    .map((s) => s.trim())
    .filter(Boolean)
    .join('-');
  const base = combined || 'logoforge-logo';
  return suffix ? `${base}-${suffix}` : base;
}

/** Converts SVG presentation attributes to React-friendly camelCase JSX attributes. */
function svgToJsxMarkup(svg: string): string {
  return svg
    .replace(/\sclass="/g, ' className="')
    .replace(/\sclip-path="/g, ' clipPath="')
    .replace(/\sstroke-width="/g, ' strokeWidth="')
    .replace(/\sstroke-linecap="/g, ' strokeLinecap="')
    .replace(/\sstroke-linejoin="/g, ' strokeLinejoin="')
    .replace(/\sstroke-dasharray="/g, ' strokeDasharray="')
    .replace(/\stext-anchor="/g, ' textAnchor="')
    .replace(/\sfont-family="/g, ' fontFamily="')
    .replace(/\sfont-size="/g, ' fontSize="')
    .replace(/\sfont-weight="/g, ' fontWeight="')
    .replace(/\sletter-spacing="/g, ' letterSpacing="')
    .replace(/\sshape-rendering="/g, ' shapeRendering="')
    .replace(/\sstop-color="/g, ' stopColor="')
    .replace(/\sstop-opacity="/g, ' stopOpacity="')
    .replace(/\spointer-events="/g, ' pointerEvents="')
    .replace(/<style>([\s\S]*?)<\/style>/g, (_m, css: string) => {
      const escapedCss = css.replace(/`/g, '\\`').replace(/\$/g, '\\$');
      return `<style>{\`${escapedCss}\`}</style>`;
    });
}

/**
 * Shared classic-JS Canvas 3D Voxel runtime embedded into offline `.html` exports.
 * Written as pure ES5/ES6 classic JS (no module imports) so `file://` works everywhere.
 */
function buildInlineVoxelRuntimeScript(config: LogoConfig): string {
  const mesh = buildLogoVoxelMesh(config);
  const payload = serializeSafeJson({
    mesh,
    anim: config.animation,
    palette: [config.palette.primary, config.palette.secondary, config.palette.accent],
  });

  return `(function () {
  var DATA = ${payload};
  var canvas = document.getElementById('logoforge-voxel-canvas');
  if (!canvas) return;
  var ctx = canvas.getContext('2d');
  if (!ctx) return;

  var reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var baseCam = { yaw: -0.45, pitch: 0.28, zoom: 1 };
  var hover = { hovered: false, normX: 0, normY: 0 };
  var smoothHover = { amount: 0, tiltX: 0, tiltY: 0 };
  var dragging = false, lx = 0, ly = 0;
  var startMs = performance.now();
  var lastFrameMs = startMs;

  function hexToRgb(hex) {
    var clean = String(hex).replace('#', '').slice(0, 6);
    var num = parseInt(clean || '38BDF8', 16);
    return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
  }

  function shadeHex(hex, shade) {
    var c = hexToRgb(hex);
    var f = Math.min(1.15, Math.max(0.25, shade));
    return 'rgb(' + Math.min(255, Math.round(c.r * f)) + ',' + Math.min(255, Math.round(c.g * f)) + ',' + Math.min(255, Math.round(c.b * f)) + ')';
  }

  function rotate(pt, yaw, pitch) {
    var cy = Math.cos(yaw), sy = Math.sin(yaw);
    var x1 = pt[0] * cy - pt[2] * sy;
    var z1 = pt[0] * sy + pt[2] * cy;
    var cp = Math.cos(pitch), sp = Math.sin(pitch);
    var y2 = pt[1] * cp - z1 * sp;
    var z2 = pt[1] * sp + z1 * cp;
    return { x: x1, y: y2, z: z2 };
  }

  function frameState(elapsedSec, dtSec) {
    var anim = DATA.anim;
    if (!anim.enabled || reducedMotion) {
      return { yaw: baseCam.yaw, pitch: baseCam.pitch, zoom: baseCam.zoom, offsetY: 0, scaleMult: 1, buildProgress: 1, particles: [] };
    }
    var speed = Math.min(2.5, Math.max(0.25, anim.speed || 1));
    var t = elapsedSec * speed;
    var alpha = 1 - Math.exp(-Math.min(0.1, Math.max(0.001, dtSec || 0.016)) * 7.5 * speed);
    var hoverActive = hover.hovered && !dragging;
    smoothHover.amount += ((hoverActive ? 1 : 0) - smoothHover.amount) * alpha;
    smoothHover.tiltX += ((hoverActive ? hover.normX : 0) - smoothHover.tiltX) * alpha;
    smoothHover.tiltY += ((hoverActive ? hover.normY : 0) - smoothHover.tiltY) * alpha;
    var particles = [];
    if (anim.particles && (anim.mode === 'idle' || anim.mode === 'showcase' || (anim.mode === 'hover' && smoothHover.amount > 0.02))) {
      for (var i = 0; i < 10; i++) {
        var phase = ((t * 0.45 + i * 0.13) % 1 + 1) % 1;
        particles.push({
          x: Math.sin(i * 2.17 + phase * 2.4) * 0.36,
          y: 0.34 - phase * 0.72,
          size: 2.5 + (i % 3) * 1.4,
          alpha: Math.sin(phase * Math.PI) * 0.85 * (anim.mode === 'hover' ? smoothHover.amount : 1),
          color: DATA.palette[i % DATA.palette.length]
        });
      }
    }
    if (anim.mode === 'idle') {
      return { yaw: baseCam.yaw + Math.sin(t * 1.15) * 0.18, pitch: baseCam.pitch + Math.cos(t * 0.85) * 0.06, zoom: baseCam.zoom, offsetY: Math.sin(t * 2) * 6, scaleMult: 1, buildProgress: 1, particles: particles };
    }
    if (anim.mode === 'build') {
      var raw = anim.loopBuild ? (t % 2.6) : Math.min(t, 1.8);
      var prog = Math.max(0.05, Math.min(1, raw / 1.8));
      return { yaw: baseCam.yaw + (1 - prog) * 0.55, pitch: baseCam.pitch, zoom: baseCam.zoom, offsetY: (1 - prog) * -10, scaleMult: 1, buildProgress: prog, particles: particles };
    }
    if (anim.mode === 'showcase') {
      return { yaw: baseCam.yaw + t * 1.15, pitch: baseCam.pitch + Math.sin(t * 1.2) * 0.1, zoom: baseCam.zoom, offsetY: Math.sin(t * 1.8) * 3, scaleMult: 1, buildProgress: 1, particles: particles };
    }
    if (smoothHover.amount <= 0.005) {
      return { yaw: baseCam.yaw, pitch: baseCam.pitch, zoom: baseCam.zoom, offsetY: 0, scaleMult: 1, buildProgress: 1, particles: [] };
    }
    return { yaw: baseCam.yaw + smoothHover.tiltX * 0.42 + Math.sin(t * 2.2) * 0.04 * smoothHover.amount, pitch: Math.max(-1.25, Math.min(1.25, baseCam.pitch + smoothHover.tiltY * 0.3)), zoom: baseCam.zoom, offsetY: -5 * smoothHover.amount + Math.sin(t * 2.8) * 1.5 * smoothHover.amount, scaleMult: 1 + 0.07 * smoothHover.amount, buildProgress: 1, particles: particles };
  }

  function draw(now) {
    var dtSec = (now - lastFrameMs) / 1000;
    lastFrameMs = now;
    var elapsed = (now - startMs) / 1000;
    var st = frameState(elapsed, dtSec);
    var mesh = DATA.mesh;
    var w = canvas.width, h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    var spanX = Math.max(1, mesh.bounds.maxX - mesh.bounds.minX);
    var spanY = Math.max(1, mesh.bounds.maxY - mesh.bounds.minY);
    var scale = ((Math.min(w, h) * 0.68) / Math.max(spanX, spanY)) * st.zoom * st.scaleMult;
    var cx = w / 2, cy = h / 2 + st.offsetY;
    var yCut = st.buildProgress < 0.999 ? mesh.bounds.maxY - st.buildProgress * (mesh.bounds.maxY - mesh.bounds.minY) : -Infinity;

    var projected = [];
    for (var i = 0; i < mesh.faces.length; i++) {
      var face = mesh.faces[i];
      if (st.buildProgress < 0.999) {
        var avgY = (face.vertices[0][1] + face.vertices[1][1] + face.vertices[2][1] + face.vertices[3][1]) / 4;
        if (avgY < yCut) continue;
      }
      var pts = [
        rotate(face.vertices[0], st.yaw, st.pitch),
        rotate(face.vertices[1], st.yaw, st.pitch),
        rotate(face.vertices[2], st.yaw, st.pitch),
        rotate(face.vertices[3], st.yaw, st.pitch)
      ];
      projected.push({ face: face, pts: pts, avgZ: (pts[0].z + pts[1].z + pts[2].z + pts[3].z) / 4 });
    }
    projected.sort(function (a, b) { return a.avgZ - b.avgZ; });

    for (var j = 0; j < projected.length; j++) {
      var p = projected[j].pts;
      var f = projected[j].face;
      ctx.beginPath();
      ctx.moveTo(cx + p[0].x * scale, cy + p[0].y * scale);
      ctx.lineTo(cx + p[1].x * scale, cy + p[1].y * scale);
      ctx.lineTo(cx + p[2].x * scale, cy + p[2].y * scale);
      ctx.lineTo(cx + p[3].x * scale, cy + p[3].y * scale);
      ctx.closePath();
      ctx.fillStyle = shadeHex(f.color, f.shade);
      ctx.fill();
      if (f.texture && f.texture !== 'solid') {
        ctx.save();
        ctx.strokeStyle = 'rgba(255,255,255,0.16)';
        ctx.lineWidth = 1;
        if (f.texture === 'brick' || f.texture === 'grain') {
          ctx.beginPath();
          ctx.moveTo((p[0].x + p[1].x) * 0.5 * scale + cx, (p[0].y + p[1].y) * 0.5 * scale + cy);
          ctx.lineTo((p[2].x + p[3].x) * 0.5 * scale + cx, (p[2].y + p[3].y) * 0.5 * scale + cy);
          ctx.stroke();
        } else if (f.texture === 'circuit') {
          ctx.beginPath();
          ctx.arc((p[0].x + p[2].x) * 0.5 * scale + cx, (p[0].y + p[2].y) * 0.5 * scale + cy, Math.max(1.5, scale * 0.12), 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
      }
      ctx.strokeStyle = 'rgba(8,16,36,0.28)';
      ctx.lineWidth = 0.8;
      ctx.stroke();
    }

    for (var k = 0; k < st.particles.length; k++) {
      var pt = st.particles[k];
      ctx.globalAlpha = pt.alpha;
      ctx.fillStyle = pt.color;
      ctx.fillRect(cx + pt.x * w, cy + pt.y * h, pt.size, pt.size);
    }
    ctx.globalAlpha = 1;

    if (DATA.anim.enabled && !reducedMotion) {
      requestAnimationFrame(draw);
    }
  }

  canvas.addEventListener('pointerdown', function (e) { dragging = true; lx = e.clientX; ly = e.clientY; });
  canvas.addEventListener('pointerenter', function () { hover.hovered = true; if (DATA.anim.enabled && DATA.anim.mode === 'hover') requestAnimationFrame(draw); });
  canvas.addEventListener('pointerleave', function () { hover.hovered = false; });
  canvas.addEventListener('pointermove', function (e) {
    var rect = canvas.getBoundingClientRect();
    hover.normX = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
    hover.normY = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1;
    if (!dragging) return;
    baseCam.yaw += (e.clientX - lx) * 0.012;
    baseCam.pitch = Math.max(-1.25, Math.min(1.25, baseCam.pitch + (e.clientY - ly) * 0.012));
    lx = e.clientX; ly = e.clientY;
    if (!DATA.anim.enabled || reducedMotion) draw(performance.now());
  });
  window.addEventListener('pointerup', function () { dragging = false; });
  requestAnimationFrame(draw);
})();`;
}

/** 1. Standalone SVG Exporter (with crisp 16-Bit Pixel SVG fallback for `voxel-3d`). */
export function exportStandaloneSvg(rawConfig: Partial<LogoConfig>): CodeExportResult {
  const config = normalizeLogoConfig(rawConfig);
  const isVoxelFallback = config.style === 'voxel-3d';
  const rendered = renderLogoSvg(
    isVoxelFallback ? { ...config, style: 'pixel-16bit' } : config,
  );

  // Defense-in-depth validation before returning exported SVG markup
  const safety = assertSafeSvgOutput(rendered.svg);
  if (!safety.safe) {
    throw new Error(`Unsafe SVG output detected: ${safety.violations.join('; ')}`);
  }

  return {
    format: 'svg',
    label: 'Standalone SVG',
    filename: sanitizeFilename(buildExportBaseName(config), 'svg'),
    mimeType: 'image/svg+xml',
    language: 'svg',
    banner: OFFLINE_BANNER,
    note: isVoxelFallback
      ? '3D Voxel Canvas uses HTML5 Canvas, so Standalone SVG exports a crisp 16-Bit Pixel SVG fallback. Use Standalone HTML/JS, React, or Vue for the interactive 3D Voxel Canvas.'
      : undefined,
    code: rendered.svg,
  };
}

/** 2. Standalone HTML / JS Exporter (`file://`-safe classic script, zero external URLs). */
export function exportStandaloneHtml(rawConfig: Partial<LogoConfig>): CodeExportResult {
  const config = normalizeLogoConfig(rawConfig);
  const bg = config.theme === 'dark' ? config.palette.backgroundDark : config.palette.backgroundLight;
  const fg = config.theme === 'dark' ? config.palette.textLight : config.palette.textDark;
  const safeTitle = escapeXmlText(`${config.brandName} ${config.brandAccent}`.trim());

  const bodyMarkup =
    config.style === 'voxel-3d'
      ? `<canvas id="logoforge-voxel-canvas" width="520" height="320" aria-label="${safeTitle}" style="max-width:100%;cursor:grab;"></canvas>\n  <script>\n${buildInlineVoxelRuntimeScript(config)}\n  </script>`
      : renderLogoSvg(config).svg;

  const code = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${safeTitle} — LogoForge Offline Export</title>
  <style>
    html, body {
      margin: 0;
      min-height: 100vh;
      display: grid;
      place-items: center;
      background: ${bg};
      color: ${fg};
      font-family: system-ui, -apple-system, sans-serif;
    }
    .logoforge-stage {
      padding: 24px;
      display: flex;
      align-items: center;
      justify-content: center;
    }
  </style>
</head>
<body>
  <div class="logoforge-stage">
    ${bodyMarkup}
  </div>
</body>
</html>`;

  return {
    format: 'html',
    label: 'Standalone HTML / JS',
    filename: sanitizeFilename(buildExportBaseName(config), 'html'),
    mimeType: 'text/html',
    language: 'html',
    banner: `${OFFLINE_BANNER} Double-click the downloaded .html file to run it directly via file://.`,
    code,
  };
}

/** 3. Zero-Dependency React / JSX Component Exporter. */
export function exportReactComponent(rawConfig: Partial<LogoConfig>): CodeExportResult {
  const config = normalizeLogoConfig(rawConfig);
  const rawLabel = `${config.brandName} ${config.brandAccent}`.trim();
  const safeLabel = escapeJsString(rawLabel);
  const safeCommentLabel = escapeJsComment(rawLabel);

  if (config.style === 'voxel-3d') {
    const runtime = buildInlineVoxelRuntimeScript(config);
    const code = `import { useEffect, useRef } from 'react';

/**
 * ${safeCommentLabel} — Zero-Dependency Offline 3D Voxel Logo Component
 * Generated by LogoForge. No external packages required.
 */
export function LogoForgeBrand({ width = 520, height = 320, className = '' }) {
  const hostRef = useRef(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const canvas = document.createElement('canvas');
    canvas.id = 'logoforge-voxel-canvas';
    canvas.width = width;
    canvas.height = height;
    canvas.style.maxWidth = '100%';
    canvas.style.cursor = 'grab';
    canvas.setAttribute('aria-label', '${safeLabel}');
    host.replaceChildren();
    host.appendChild(canvas);

    ${runtime.replace(/\n/g, '\n    ')}
  }, [width, height]);

  return <div ref={hostRef} className={className} />;
}
`;
    return {
      format: 'react',
      label: 'React / JSX',
      filename: sanitizeFilename(buildExportBaseName(config), 'jsx'),
      mimeType: 'text/javascript',
      language: 'jsx',
      banner: OFFLINE_BANNER,
      code,
    };
  }

  const jsxSvg = svgToJsxMarkup(renderLogoSvg(config).svg);
  const code = `/**
 * ${safeCommentLabel} — Zero-Dependency Offline Logo Component
 * Generated by LogoForge. Works in React 18+, React 19, Next.js, and Vite.
 */
export function LogoForgeBrand({ className = '' }) {
  return (
    <div className={className} role="img" aria-label={'${safeLabel}'}>
      ${jsxSvg}
    </div>
  );
}
`;

  return {
    format: 'react',
    label: 'React / JSX',
    filename: sanitizeFilename(buildExportBaseName(config), 'jsx'),
    mimeType: 'text/javascript',
    language: 'jsx',
    banner: OFFLINE_BANNER,
    code,
  };
}

/** 4. Zero-Dependency Vue 3 Single File Component Exporter. */
export function exportVueComponent(rawConfig: Partial<LogoConfig>): CodeExportResult {
  const config = normalizeLogoConfig(rawConfig);
  const safeLabel = escapeXmlText(`${config.brandName} ${config.brandAccent}`.trim());

  if (config.style === 'voxel-3d') {
    const runtime = buildInlineVoxelRuntimeScript(config);
    const code = `<template>
  <div class="logoforge-vue-wrap">
    <canvas
      id="logoforge-voxel-canvas"
      width="520"
      height="320"
      aria-label="${safeLabel}"
    />
  </div>
</template>

<script setup>
import { onMounted } from 'vue';

onMounted(() => {
  ${runtime.replace(/\n/g, '\n  ')}
});
</script>

<style scoped>
.logoforge-vue-wrap {
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
canvas {
  max-width: 100%;
  cursor: grab;
}
</style>
`;
    return {
      format: 'vue',
      label: 'Vue',
      filename: sanitizeFilename(buildExportBaseName(config), 'vue'),
      mimeType: 'text/plain',
      language: 'vue',
      banner: OFFLINE_BANNER,
      code,
    };
  }

  const svg = renderLogoSvg(config).svg;
  const code = `<template>
  <div class="logoforge-vue-wrap" role="img" aria-label="${safeLabel}">
    ${svg}
  </div>
</template>

<script setup>
// Zero-dependency offline LogoForge component
</script>

<style scoped>
.logoforge-vue-wrap {
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
</style>
`;

  return {
    format: 'vue',
    label: 'Vue',
    filename: sanitizeFilename(buildExportBaseName(config), 'vue'),
    mimeType: 'text/plain',
    language: 'vue',
    banner: OFFLINE_BANNER,
    code,
  };
}

/** 5. Desktop App Embeds (Tauri v2, Electron, Qt WebView). */
export function exportDesktopEmbed(
  rawConfig: Partial<LogoConfig>,
  target: 'tauri' | 'electron' | 'qt',
): CodeExportResult {
  const config = normalizeLogoConfig(rawConfig);
  const htmlExport = exportStandaloneHtml(config);
  const svgFallback = exportStandaloneSvg(config);

  if (target === 'tauri') {
    const code = `<!-- Tauri v2 Offline Embed (src/index.html or React/Vue frontend) -->
<!-- Step 1: Save the SVG/HTML asset locally inside your Tauri frontend (no external URLs needed). -->
<!-- Step 2: Keep strict CSP in tauri.conf.json: "default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; connect-src 'none'" -->

<div class="app-brand">
  ${svgFallback.code}
</div>`;
    return {
      format: 'desktop-tauri',
      label: 'Tauri v2 Embed',
      filename: sanitizeFilename(buildExportBaseName(config, 'tauri'), 'html'),
      mimeType: 'text/html',
      language: 'html',
      banner: 'Offline Tauri v2 embed snippet with least-privilege CSP guidance.',
      note: config.style === 'voxel-3d' ? svgFallback.note : undefined,
      code,
    };
  }

  if (target === 'electron') {
    const code = `<!-- Electron Offline Embed (renderer/index.html) -->
<!-- Step 1: Load local HTML with contextIsolation: true and nodeIntegration: false. -->
<!-- Step 2: Drop this self-contained markup into your Electron renderer window: -->

${htmlExport.code}`;
    return {
      format: 'desktop-electron',
      label: 'Electron Embed',
      filename: sanitizeFilename(buildExportBaseName(config, 'electron'), 'html'),
      mimeType: 'text/html',
      language: 'html',
      banner: 'Offline Electron renderer HTML with contextIsolation best practices.',
      code,
    };
  }

  // Qt WebView (C++ / PySide6 QWebEngineView)
  const qtEscaped = escapeJsString(htmlExport.code);
  const pyEscaped = htmlExport.code.replace(/\\/g, '\\\\').replace(/"""/g, '\\"\\"\\"');
  const code = `// Qt WebView (QWebEngineView) — 100% Offline Embed
// Paste into your C++ or PySide6/PyQt6 setup to render LogoForge locally with zero network calls:
//
// C++ (Qt 6):
//   QWebEngineView *view = new QWebEngineView(this);
//   view->setHtml(QStringLiteral("${qtEscaped}"));
//
// Python (PySide6):
//   view = QWebEngineView()
//   view.setHtml("""${pyEscaped}""")`;

  return {
    format: 'desktop-qt',
    label: 'Qt WebView Embed',
    filename: sanitizeFilename(buildExportBaseName(config, 'qt-embed'), 'txt'),
    mimeType: 'text/plain',
    language: 'markdown',
    banner: 'Offline Qt WebView (C++ & PySide6) embed snippet using setHtml().',
    code,
  };
}

/** Unified exporter entry point for Studio tabs & download buttons. */
export function exportLogoCode(
  rawConfig: Partial<LogoConfig>,
  format: CodeExportFormat,
): CodeExportResult {
  switch (format) {
    case 'svg':
      return exportStandaloneSvg(rawConfig);
    case 'html':
      return exportStandaloneHtml(rawConfig);
    case 'react':
      return exportReactComponent(rawConfig);
    case 'vue':
      return exportVueComponent(rawConfig);
    case 'desktop-tauri':
      return exportDesktopEmbed(rawConfig, 'tauri');
    case 'desktop-electron':
      return exportDesktopEmbed(rawConfig, 'electron');
    case 'desktop-qt':
      return exportDesktopEmbed(rawConfig, 'qt');
  }
}
