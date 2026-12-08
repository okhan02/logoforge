/**
 * Generates a 100% self-contained, file://-safe visual preview page at
 * `packages/logo-engine/preview/index.html` using compiled `@logoforge/logo-engine`.
 *
 * All CSS and JS are inlined as a classic <script> (no ES module imports, no fetch)
 * so the Owner can double-click index.html directly in Windows File Explorer.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  COLOR_PRESETS,
  DEFAULT_LOGO_CONFIG,
  analyzeLogoUsability,
  buildLogoVoxelMesh,
  getColorReadout,
  renderLogoSvg,
} from '../dist/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const outDir = path.resolve(__dirname, '../preview');
const outFile = path.join(outDir, 'index.html');

fs.mkdirSync(outDir, { recursive: true });

// 1. All 6 Logo Types
const logoTypes = [
  { type: 'combination', label: '1. Combination Mark' },
  { type: 'wordmark', label: '2. Wordmark' },
  { type: 'lettermark', label: '3. Lettermark' },
  { type: 'pictorial', label: '4. Pictorial Mark' },
  { type: 'abstract', label: '5. Abstract Mark' },
  { type: 'emblem', label: '6. Emblem' },
];

const typesHtml = logoTypes
  .map(({ type, label }) => {
    const rendered = renderLogoSvg({
      ...DEFAULT_LOGO_CONFIG,
      idPrefix: `type-${type}`,
      logoType: type,
      style: 'gradient',
      theme: 'dark',
    });
    return `
      <div class="card">
        <div class="card-head"><span>${label}</span><span class="badge">${type}</span></div>
        <div class="stage dark-grid">${rendered.svg}</div>
      </div>`;
  })
  .join('\n');

// 2. All 7 SVG Styles (8th style is Interactive 3D Voxel Canvas)
const svgStyles = [
  { style: 'minimalist', label: '1. Minimalist / Flat' },
  { style: 'geometric', label: '2. Geometric' },
  { style: 'line-art', label: '3. Line Art (Monoline)' },
  { style: 'gradient', label: '4. Gradient / Modern Tech' },
  { style: 'isometric-3d', label: '5. 3D / Isometric SVG' },
  { style: 'vintage', label: '6. Vintage / Retro' },
  { style: 'pixel-16bit', label: '7. 16-Bit Pixel Art SVG' },
];

const stylesHtml = svgStyles
  .map(({ style, label }) => {
    const rendered = renderLogoSvg({
      ...DEFAULT_LOGO_CONFIG,
      idPrefix: `style-${style}`,
      logoType: 'combination',
      style,
      theme: 'dark',
    });
    return `
      <div class="card">
        <div class="card-head"><span>${label}</span><span class="badge">${style}</span></div>
        <div class="stage dark-grid">${rendered.svg}</div>
      </div>`;
  })
  .join('\n');

// Precompute 3D Voxel meshes for depths 1, 2, 3 and all 4 textures
const voxelMeshes = {};
for (const depth of [1, 2, 3]) {
  for (const texture of ['solid', 'brick', 'grain', 'circuit']) {
    const key = `${depth}-${texture}`;
    voxelMeshes[key] = buildLogoVoxelMesh({
      ...DEFAULT_LOGO_CONFIG,
      style: 'voxel-3d',
      lockup: 'horizontal',
      voxelDepth: depth,
      voxelTexture: texture,
      theme: 'dark',
    });
  }
}

// 3. Responsive Lockups (Dark & Light) + 16px/32px Favicon checks
const lockups = ['horizontal', 'stacked', 'icon-only'];
const lockupsHtml = lockups
  .map((lockup) => {
    const darkSvg = renderLogoSvg({
      ...DEFAULT_LOGO_CONFIG,
      idPrefix: `lockup-dark-${lockup}`,
      lockup,
      theme: 'dark',
    });
    const lightSvg = renderLogoSvg({
      ...DEFAULT_LOGO_CONFIG,
      idPrefix: `lockup-light-${lockup}`,
      lockup,
      theme: 'light',
    });
    return `
      <div class="card">
        <div class="card-head"><span>Lockup: ${lockup}</span><span class="badge">clear space: ${darkSvg.clearSpacePx}px</span></div>
        <div class="dual-stage">
          <div class="stage dark-grid">${darkSvg.svg}</div>
          <div class="stage light-bg">${lightSvg.svg}</div>
        </div>
      </div>`;
  })
  .join('\n');

const faviconSvg = renderLogoSvg({
  ...DEFAULT_LOGO_CONFIG,
  idPrefix: 'favicon-check',
  lockup: 'icon-only',
  style: 'minimalist',
  theme: 'dark',
});
const pixelFaviconSvg = renderLogoSvg({
  ...DEFAULT_LOGO_CONFIG,
  idPrefix: 'pixel-favicon',
  lockup: 'icon-only',
  style: 'pixel-16bit',
  theme: 'dark',
});

// 4. Color Engine + Usability Analyzer
const colorsHtml = COLOR_PRESETS.map((preset) => {
  const primary = getColorReadout(preset.palette.primary);
  const usability = analyzeLogoUsability({
    ...DEFAULT_LOGO_CONFIG,
    palette: preset.palette,
    theme: 'dark',
  });
  return `
    <div class="color-card">
      <div class="swatches">
        <span class="swatch" style="background:${preset.palette.primary}"></span>
        <span class="swatch" style="background:${preset.palette.secondary}"></span>
        <span class="swatch" style="background:${preset.palette.accent}"></span>
      </div>
      <div class="color-meta">
        <strong>${preset.name}</strong> <span class="badge">${preset.psychologyTag}</span>
        <p class="muted">${preset.description}</p>
        <code>HEX ${primary.hex} | RGB(${primary.rgb.r},${primary.rgb.g},${primary.rgb.b}) | ${primary.cmykString}</code>
        <div class="usability-line">Usability Score: <strong>${usability.score}/100</strong> (${usability.status.toUpperCase()}) • Contrast ${usability.contrastRatio}:1</div>
      </div>
    </div>`;
}).join('\n');

const serializedMeshes = JSON.stringify(voxelMeshes).replace(/<\/script/gi, '<\\/script');

const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>LogoForge v0.2.0 — Shared Logo Engine Visual Preview</title>
  <style>
    :root {
      --bg: #050a18;
      --surface: #0f172a;
      --border: #1e293b;
      --text: #f8fafc;
      --muted: #94a3b8;
      --accent: #38bdf8;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: 'Segoe UI', system-ui, -apple-system, sans-serif;
      background: var(--bg);
      color: var(--text);
      padding: 28px;
      line-height: 1.5;
    }
    header {
      max-width: 1240px;
      margin: 0 auto 28px;
      padding: 20px 24px;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 14px;
    }
    h1 { margin: 0 0 6px; font-size: 24px; }
    h2 {
      max-width: 1240px;
      margin: 32px auto 14px;
      font-size: 18px;
      color: var(--accent);
      border-bottom: 1px solid var(--border);
      padding-bottom: 6px;
    }
    .muted { color: var(--muted); margin: 4px 0; font-size: 13px; }
    .grid {
      max-width: 1240px;
      margin: 0 auto;
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
      gap: 16px;
    }
    .card, .color-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 14px;
    }
    .card-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 10px;
      font-weight: 600;
      font-size: 14px;
    }
    .badge {
      font-size: 11px;
      padding: 2px 8px;
      border-radius: 999px;
      background: #1e293b;
      color: var(--accent);
      font-weight: 600;
    }
    .stage {
      min-height: 150px;
      border-radius: 10px;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 12px;
      overflow: hidden;
    }
    .stage svg { max-width: 100%; height: auto; max-height: 140px; }
    .dark-grid {
      background-color: #081024;
      background-image: linear-gradient(rgba(56,189,248,0.06) 1px, transparent 1px),
                        linear-gradient(90deg, rgba(56,189,248,0.06) 1px, transparent 1px);
      background-size: 20px 20px;
    }
    .light-bg { background: #ffffff; border: 1px solid #e2e8f0; }
    .dual-stage { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
    .voxel-controls { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 10px; }
    button {
      background: #1e293b;
      color: var(--text);
      border: 1px solid #334155;
      border-radius: 8px;
      padding: 5px 10px;
      cursor: pointer;
      font-size: 12px;
    }
    button.active { background: var(--accent); color: #050a18; font-weight: 700; }
    canvas { cursor: grab; border-radius: 10px; display: block; width: 100%; max-width: 420px; height: 220px; }
    canvas:active { cursor: grabbing; }
    .favicon-row {
      max-width: 1240px;
      margin: 0 auto;
      display: flex;
      flex-wrap: wrap;
      gap: 16px;
    }
    .favicon-box {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 14px 18px;
      display: flex;
      align-items: center;
      gap: 14px;
    }
    .fav-16 svg { width: 16px; height: 16px; }
    .fav-32 svg { width: 32px; height: 32px; }
    .fav-64 svg { width: 64px; height: 64px; }
    .swatches { display: flex; gap: 6px; margin-bottom: 8px; }
    .swatch { width: 28px; height: 28px; border-radius: 6px; border: 1px solid rgba(255,255,255,0.2); }
    code { font-size: 11px; color: #cbd5e1; display: block; margin-top: 6px; }
    .usability-line { font-size: 12px; color: #34d399; margin-top: 6px; }
  </style>
</head>
<body>
  <header>
    <h1>LogoForge v0.2.0 — Shared Logo Engine Preview</h1>
    <p class="muted">100% offline, self-contained preview (safe to open via <code>file://</code>). Drag the 3D Voxel Canvas below to orbit!</p>
  </header>

  <h2>All 6 Logo Types</h2>
  <div class="grid">${typesHtml}</div>

  <h2>All 8 Logo Styles (7 SVG Styles + Interactive 3D Voxel Canvas)</h2>
  <div class="grid">
    ${stylesHtml}
    <div class="card">
      <div class="card-head"><span>8. 3D Voxel Canvas (Drag to Orbit)</span><span class="badge" id="voxel-hud">Depth 2 • solid</span></div>
      <div class="stage dark-grid">
        <canvas id="voxel-canvas" width="420" height="220"></canvas>
      </div>
      <div class="voxel-controls">
        <button data-depth="1">Depth 1</button>
        <button data-depth="2" class="active">Depth 2</button>
        <button data-depth="3">Depth 3</button>
        <button data-tex="solid" class="active">Solid</button>
        <button data-tex="brick">Brick</button>
        <button data-tex="grain">Grain</button>
        <button data-tex="circuit">Circuit</button>
        <button id="reset-cam">Reset View</button>
      </div>
    </div>
  </div>

  <h2>Responsive Lockups (Dark & Light Mode)</h2>
  <div class="grid">${lockupsHtml}</div>

  <h2>Favicon & Small-Size Scalability Check (16px / 32px / 64px)</h2>
  <div class="favicon-row">
    <div class="favicon-box"><span>Minimalist 16px:</span><div class="fav-16">${faviconSvg.svg}</div><span>32px:</span><div class="fav-32">${faviconSvg.svg}</div><span>64px:</span><div class="fav-64">${faviconSvg.svg}</div></div>
    <div class="favicon-box"><span>16-Bit Pixel 16px:</span><div class="fav-16">${pixelFaviconSvg.svg}</div><span>32px:</span><div class="fav-32">${pixelFaviconSvg.svg}</div><span>64px:</span><div class="fav-64">${pixelFaviconSvg.svg}</div></div>
  </div>

  <h2>Color Engine (Hex / RGB / CMYK) & Usability Analyzer</h2>
  <div class="grid">${colorsHtml}</div>

  <script>
    (function () {
      var MESHES = ${serializedMeshes};
      var canvas = document.getElementById('voxel-canvas');
      var hud = document.getElementById('voxel-hud');
      var ctx = canvas.getContext('2d');
      var state = { depth: 2, texture: 'solid', yaw: -0.45, pitch: 0.35, zoom: 1 };

      function hexToRgb(hex) {
        var clean = hex.replace('#', '');
        var num = parseInt(clean, 16);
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

      function draw() {
        var mesh = MESHES[state.depth + '-' + state.texture];
        if (!mesh) return;
        var w = canvas.width, h = canvas.height;
        ctx.clearRect(0, 0, w, h);

        var spanX = Math.max(1, mesh.bounds.maxX - mesh.bounds.minX);
        var spanY = Math.max(1, mesh.bounds.maxY - mesh.bounds.minY);
        var scale = ((Math.min(w, h) * 0.68) / Math.max(spanX, spanY)) * state.zoom;
        var cx = w / 2, cy = h / 2;

        var projected = mesh.faces.map(function (face) {
          var pts = face.vertices.map(function (v) { return rotate(v, state.yaw, state.pitch); });
          var avgZ = (pts[0].z + pts[1].z + pts[2].z + pts[3].z) / 4;
          return { face: face, pts: pts, avgZ: avgZ };
        });

        projected.sort(function (a, b) { return a.avgZ - b.avgZ; });

        for (var i = 0; i < projected.length; i++) {
          var item = projected[i];
          var pts = item.pts;
          var face = item.face;
          ctx.beginPath();
          ctx.moveTo(cx + pts[0].x * scale, cy + pts[0].y * scale);
          ctx.lineTo(cx + pts[1].x * scale, cy + pts[1].y * scale);
          ctx.lineTo(cx + pts[2].x * scale, cy + pts[2].y * scale);
          ctx.lineTo(cx + pts[3].x * scale, cy + pts[3].y * scale);
          ctx.closePath();
          ctx.fillStyle = shadeHex(face.color, face.shade);
          ctx.fill();
          ctx.strokeStyle = 'rgba(8,16,36,0.28)';
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }
        hud.textContent = 'Depth ' + state.depth + ' • ' + state.texture + ' • ' + mesh.faces.length + ' faces';
      }

      var dragging = false, lx = 0, ly = 0;
      canvas.addEventListener('pointerdown', function (e) {
        dragging = true; lx = e.clientX; ly = e.clientY;
      });
      window.addEventListener('pointermove', function (e) {
        if (!dragging) return;
        state.yaw += (e.clientX - lx) * 0.012;
        state.pitch = Math.max(-1.25, Math.min(1.25, state.pitch + (e.clientY - ly) * 0.012));
        lx = e.clientX; ly = e.clientY;
        draw();
      });
      window.addEventListener('pointerup', function () { dragging = false; });

      document.querySelectorAll('[data-depth]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          document.querySelectorAll('[data-depth]').forEach(function (b) { b.classList.remove('active'); });
          btn.classList.add('active');
          state.depth = Number(btn.getAttribute('data-depth'));
          draw();
        });
      });

      document.querySelectorAll('[data-tex]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          document.querySelectorAll('[data-tex]').forEach(function (b) { b.classList.remove('active'); });
          btn.classList.add('active');
          state.texture = btn.getAttribute('data-tex');
          draw();
        });
      });

      document.getElementById('reset-cam').addEventListener('click', function () {
        state.yaw = -0.45; state.pitch = 0.35; state.zoom = 1;
        draw();
      });

      draw();
    })();
  </script>
</body>
</html>
`;

fs.writeFileSync(outFile, html, 'utf8');
console.log('Generated self-contained preview at:', outFile);
