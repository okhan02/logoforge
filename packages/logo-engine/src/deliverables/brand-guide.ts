/**
 * Self-Contained Offline Brand Style Guide HTML Generator.
 *
 * Generates `brand-style-guide.html` with zero external URLs, zero `<script>` tags,
 * strict XSS escaping, `file://` compatibility, and `@media print` styling so users
 * can also save it cleanly as a multi-section PDF from any browser.
 */

import { checkWcagContrast, getColorReadout } from '../colors/conversions.js';
import { renderLogoSvg } from '../renderers/svg/svg-renderer.js';
import { escapeXmlText } from '../security/sanitizer.js';
import { getFontById } from '../typography/fonts.js';
import type { LogoConfig } from '../types/logo.js';
import { analyzeLogoUsability } from '../usability/analyzer.js';
import { resolveStaticVectorConfig } from './vector-exporters.js';

export interface BrandStyleGuideResult {
  filename: 'brand-style-guide.html';
  mimeType: 'text/html';
  html: string;
  bytes: Uint8Array;
}

const UTF8_ENCODER = new TextEncoder();

/** Sanitizes a CSS `font-family` list while preserving valid single quotes. */
function sanitizeCssFontFamily(cssFamily: string): string {
  return cssFamily.replace(/[<>;{}"\\]/g, '').trim() || 'system-ui, sans-serif';
}

function renderSwatchCard(
  name: string,
  hex: string,
  contrastBgHex: string,
  contrastLabel: string,
): string {
  const readout = getColorReadout(hex);
  const wcag = checkWcagContrast(readout.hex, contrastBgHex);
  const wcagBadge = wcag.aaaNormal
    ? `AAA (${wcag.ratio}:1)`
    : wcag.aaNormal
      ? `AA (${wcag.ratio}:1)`
      : wcag.aaLarge
        ? `AA Large (${wcag.ratio}:1)`
        : `Low (${wcag.ratio}:1)`;

  const badgeClass = wcag.aaNormal ? 'badge-pass' : wcag.aaLarge ? 'badge-warn' : 'badge-fail';

  return `<div class="swatch-card">
    <div class="swatch-chip">
      <svg xmlns="http://www.w3.org/2000/svg" width="100%" height="56" viewBox="0 0 280 56" preserveAspectRatio="none" role="img" aria-label="${escapeXmlText(name)} swatch ${readout.hex}"><rect width="280" height="56" fill="${readout.hex}"/></svg>
    </div>
    <div class="swatch-body">
      <div class="swatch-head">
        <strong>${escapeXmlText(name)}</strong>
        <span class="badge ${badgeClass}">${escapeXmlText(wcagBadge)} vs ${escapeXmlText(contrastLabel)}</span>
      </div>
      <dl class="spec-list">
        <div><dt>HEX</dt><dd><code>${readout.hex}</code></dd></div>
        <div><dt>RGB</dt><dd><code>rgb(${readout.rgb.r}, ${readout.rgb.g}, ${readout.rgb.b})</code></dd></div>
        <div><dt>RGBA</dt><dd><code>${readout.rgbaString}</code></dd></div>
        <div><dt>CMYK</dt><dd><code>${readout.cmykString}</code></dd></div>
      </dl>
    </div>
  </div>`;
}

/**
 * Generates a complete, self-contained, 100% offline Brand Style Guide HTML file.
 */
export function generateBrandStyleGuideHtml(
  rawConfig?: Partial<LogoConfig>,
): BrandStyleGuideResult {
  const config = resolveStaticVectorConfig(rawConfig);
  const font = getFontById(config.fontId);
  const usability = analyzeLogoUsability(config);

  const safePrimary = escapeXmlText(config.brandName);
  const safeAccent = escapeXmlText(config.brandAccent);
  const safeTagline = escapeXmlText(config.tagline);
  const fullBrand = safeAccent ? `${safePrimary} ${safeAccent}` : safePrimary;

  // Render lockups & light/dark variants
  const horizontalSvg = renderLogoSvg({ ...config, lockup: 'horizontal' }).svg;
  const stackedSvg = renderLogoSvg({ ...config, lockup: 'stacked' }).svg;
  const iconOnlySvg = renderLogoSvg({ ...config, lockup: 'icon-only' }).svg;
  const darkVariantSvg = renderLogoSvg({ ...config, theme: 'dark' }).svg;
  const lightVariantSvg = renderLogoSvg({ ...config, theme: 'light' }).svg;

  const clearSpacePct = Math.round(config.clearSpaceRatio * 100);
  const swatchesHtml = [
    renderSwatchCard('Primary', config.palette.primary, config.palette.backgroundDark, 'Dark Bg'),
    renderSwatchCard('Secondary', config.palette.secondary, config.palette.backgroundDark, 'Dark Bg'),
    renderSwatchCard('Accent', config.palette.accent, config.palette.backgroundDark, 'Dark Bg'),
    renderSwatchCard('Dark Background', config.palette.backgroundDark, config.palette.textLight, 'Light Text'),
    renderSwatchCard('Light Background', config.palette.backgroundLight, config.palette.textDark, 'Dark Text'),
    renderSwatchCard('Text (Light)', config.palette.textLight, config.palette.backgroundDark, 'Dark Bg'),
    renderSwatchCard('Text (Dark)', config.palette.textDark, config.palette.backgroundLight, 'Light Bg'),
  ].join('\n');

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${fullBrand} — Brand Style Guide</title>
  <style>
    :root {
      --bg: #081024;
      --surface: #0f172a;
      --surface-alt: #16223d;
      --border: #1e293b;
      --text: #f8fafc;
      --muted: #94a3b8;
      --primary: ${config.palette.primary};
      --accent: ${config.palette.accent};
    }
    * {
      box-sizing: border-box;
      print-color-adjust: exact;
      -webkit-print-color-adjust: exact;
    }
    html, body {
      margin: 0;
      padding: 0;
      background: var(--bg);
      color: var(--text);
      font-family: 'Inter', 'Segoe UI', system-ui, -apple-system, sans-serif;
      line-height: 1.5;
    }
    .page {
      max-width: 1020px;
      margin: 0 auto;
      padding: 36px 24px 64px;
    }
    .cover {
      background: linear-gradient(135deg, #0b132b 0%, #111c3a 100%);
      border: 1px solid var(--border);
      border-radius: 18px;
      padding: 32px;
      margin-bottom: 28px;
    }
    .eyebrow {
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.16em;
      text-transform: uppercase;
      color: var(--primary);
      margin-bottom: 8px;
    }
    h1 {
      margin: 0 0 8px;
      font-size: 32px;
      letter-spacing: -0.02em;
    }
    .subtitle {
      margin: 0 0 18px;
      color: var(--muted);
      font-size: 14px;
    }
    .meta-row {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
    }
    .pill {
      display: inline-block;
      padding: 5px 12px;
      border-radius: 999px;
      font-size: 12px;
      font-weight: 600;
      background: rgba(56, 189, 248, 0.12);
      border: 1px solid rgba(56, 189, 248, 0.3);
      color: #e2e8f0;
    }
    .print-tip {
      margin-top: 16px;
      font-size: 12px;
      color: var(--muted);
    }
    section {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 16px;
      padding: 24px;
      margin-bottom: 22px;
      break-inside: avoid;
    }
    section h2 {
      margin: 0 0 6px;
      font-size: 18px;
    }
    section p.lead {
      margin: 0 0 18px;
      color: var(--muted);
      font-size: 13px;
    }
    .grid-3 {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
      gap: 16px;
    }
    .grid-2 {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 16px;
    }
    .card {
      border: 1px solid var(--border);
      border-radius: 12px;
      overflow: hidden;
      background: var(--surface-alt);
    }
    .stage {
      min-height: 150px;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 20px;
    }
    .stage svg {
      max-width: 100%;
      max-height: 120px;
      height: auto;
    }
    .stage-dark {
      background: ${config.palette.backgroundDark};
      print-color-adjust: exact;
      -webkit-print-color-adjust: exact;
    }
    .stage-light {
      background: ${config.palette.backgroundLight};
      print-color-adjust: exact;
      -webkit-print-color-adjust: exact;
    }
    .card-caption {
      padding: 10px 14px;
      font-size: 12px;
      font-weight: 600;
      border-top: 1px solid var(--border);
      color: #cbd5e1;
      display: flex;
      justify-content: space-between;
    }
    .clearspace-box {
      border: 1px dashed rgba(56, 189, 248, 0.6);
      padding: 24px;
      border-radius: 10px;
      background: rgba(56, 189, 248, 0.06);
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }
    .swatch-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
      gap: 14px;
    }
    .swatch-card {
      border: 1px solid var(--border);
      border-radius: 12px;
      overflow: hidden;
      background: var(--surface-alt);
    }
    .swatch-chip {
      height: 56px;
      line-height: 0;
      border-bottom: 1px solid var(--border);
      print-color-adjust: exact;
      -webkit-print-color-adjust: exact;
    }
    .swatch-chip svg {
      display: block;
      width: 100%;
      height: 56px;
    }
    .swatch-body { padding: 12px 14px; }
    .swatch-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      margin-bottom: 10px;
      font-size: 13px;
    }
    .badge {
      font-size: 10px;
      font-weight: 700;
      padding: 2px 7px;
      border-radius: 999px;
    }
    .badge-pass { background: rgba(16, 185, 129, 0.16); color: #6ee7b7; }
    .badge-warn { background: rgba(245, 158, 11, 0.16); color: #fcd34d; }
    .badge-fail { background: rgba(239, 68, 68, 0.16); color: #fca5a5; }
    .spec-list {
      margin: 0;
      display: grid;
      gap: 4px;
      font-size: 11px;
    }
    .spec-list div {
      display: flex;
      justify-content: space-between;
      gap: 8px;
    }
    .spec-list dt { color: var(--muted); }
    .spec-list dd { margin: 0; font-family: ui-monospace, Consolas, monospace; color: #e2e8f0; }
    .specimen {
      padding: 18px;
      border-radius: 12px;
      border: 1px solid var(--border);
      background: #0b132b;
      margin-bottom: 12px;
    }
    .specimen-sample {
      font-size: 28px;
      font-family: ${sanitizeCssFontFamily(font.cssFamily)};
      font-weight: ${font.weight};
      letter-spacing: ${font.letterSpacingEm}em;
      margin-bottom: 8px;
    }
    .rules-list {
      margin: 0;
      padding-left: 18px;
      font-size: 13px;
      color: #cbd5e1;
    }
    .rules-list li { margin-bottom: 6px; }
    .do-title { color: #6ee7b7; font-size: 14px; margin: 0 0 8px; }
    .dont-title { color: #fca5a5; font-size: 14px; margin: 0 0 8px; }
    @media print {
      body { background: #ffffff; color: #0f172a; }
      .page { max-width: none; padding: 0; }
      .cover, section, .card, .swatch-card, .specimen {
        background: #ffffff;
        color: #0f172a;
        border-color: #cbd5e1;
      }
      .stage-dark {
        background: ${config.palette.backgroundDark} !important;
        print-color-adjust: exact;
        -webkit-print-color-adjust: exact;
      }
      .stage-light {
        background: ${config.palette.backgroundLight} !important;
        print-color-adjust: exact;
        -webkit-print-color-adjust: exact;
      }
      .badge {
        print-color-adjust: exact;
        -webkit-print-color-adjust: exact;
      }
      .subtitle, section p.lead, .spec-list dt, .print-tip { color: #475569; }
      .card-caption, .rules-list, .spec-list dd { color: #0f172a; }
      .pill { background: #f1f5f9; color: #0f172a; border-color: #cbd5e1; }
      .print-tip { display: none; }
    }
  </style>
</head>
<body>
  <main class="page">
    <header class="cover">
      <div class="eyebrow">LogoForge Offline Brand Style Guide</div>
      <h1>${fullBrand}</h1>
      <p class="subtitle">${safeTagline || 'Official visual identity, color specifications, typography, and usage standards.'}</p>
      <div class="meta-row">
        <span class="pill">Type: ${escapeXmlText(config.logoType)}</span>
        <span class="pill">Style: ${escapeXmlText(config.style)}</span>
        <span class="pill">Usability Score: ${usability.score}/100</span>
        <span class="pill">Clear Space: ${clearSpacePct}%</span>
        <span class="pill">100% Offline Asset</span>
      </div>
      <p class="print-tip">Tip: Press Ctrl+P (or Cmd+P on macOS) and choose "Save as PDF" to share this Brand Style Guide as a formatted PDF.</p>
    </header>

    <section>
      <h2>1. Primary &amp; Responsive Lockups</h2>
      <p class="lead">Use the horizontal lockup for headers, stacked for hero sections, and icon-only for favicons and app icons.</p>
      <div class="grid-3">
        <div class="card">
          <div class="stage ${config.theme === 'dark' ? 'stage-dark' : 'stage-light'}">${horizontalSvg}</div>
          <div class="card-caption"><span>Horizontal Lockup</span><span>Navbars</span></div>
        </div>
        <div class="card">
          <div class="stage ${config.theme === 'dark' ? 'stage-dark' : 'stage-light'}">${stackedSvg}</div>
          <div class="card-caption"><span>Stacked Lockup</span><span>Hero / Cards</span></div>
        </div>
        <div class="card">
          <div class="stage ${config.theme === 'dark' ? 'stage-dark' : 'stage-light'}">${iconOnlySvg}</div>
          <div class="card-caption"><span>Submark / Icon-Only</span><span>Favicons &amp; Avatars</span></div>
        </div>
      </div>
    </section>

    <section>
      <h2>2. Light &amp; Dark Mode Variants</h2>
      <p class="lead">Always match the logo polarity to the surface background to preserve WCAG legibility.</p>
      <div class="grid-2">
        <div class="card">
          <div class="stage stage-dark">${darkVariantSvg}</div>
          <div class="card-caption"><span>Dark Mode Variant</span><span>${config.palette.backgroundDark}</span></div>
        </div>
        <div class="card">
          <div class="stage stage-light">${lightVariantSvg}</div>
          <div class="card-caption"><span>Light Mode Variant</span><span>${config.palette.backgroundLight}</span></div>
        </div>
      </div>
    </section>

    <section>
      <h2>3. Clear Space &amp; Minimum Sizing</h2>
      <p class="lead">Maintain at least <strong>${clearSpacePct}%</strong> breathing room around the artwork on all sides. Minimum recommended width: 120px for full lockups, 16px for Icon-Only favicons.</p>
      <div class="stage stage-dark" style="border-radius:12px;">
        <div class="clearspace-box">${iconOnlySvg}</div>
      </div>
    </section>

    <section>
      <h2>4. Color Specifications (Hex, RGB, RGBA, CMYK)</h2>
      <p class="lead">Verified digital and print color values with automated WCAG 2.1 contrast badges.</p>
      <div class="swatch-grid">
        ${swatchesHtml}
      </div>
    </section>

    <section>
      <h2>5. Typography Specimen</h2>
      <p class="lead">Primary typeface: <strong>${escapeXmlText(font.name)}</strong> (${escapeXmlText(font.category)} &middot; License: ${escapeXmlText(font.license)}).</p>
      <div class="specimen">
        <div class="specimen-sample">${fullBrand} &mdash; Aa Bb Cc 0123456789</div>
        <div class="spec-list">
          <div><dt>CSS Font Stack</dt><dd>${escapeXmlText(font.cssFamily)}</dd></div>
          <div><dt>Font Weight</dt><dd>${font.weight}</dd></div>
          <div><dt>Letter Spacing</dt><dd>${font.letterSpacingEm}em</dd></div>
        </div>
      </div>
    </section>

    <section>
      <h2>6. Usage Do's &amp; Don'ts</h2>
      <p class="lead">Keep the brand mark crisp, legible, and consistent across web, desktop, and print.</p>
      <div class="grid-2">
        <div class="card" style="padding:16px;">
          <h3 class="do-title">Do</h3>
          <ul class="rules-list">
            <li>Use the Dark Mode variant on dark surfaces and Light Mode variant on light surfaces.</li>
            <li>Preserve at least ${clearSpacePct}% clear space around the logo.</li>
            <li>Use the Icon-Only submark for 16px&ndash;48px favicons and circular social avatars.</li>
            <li>Export Vector SVG, PDF, or EPS for print and large-format banners.</li>
          </ul>
        </div>
        <div class="card" style="padding:16px;">
          <h3 class="dont-title">Don't</h3>
          <ul class="rules-list">
            <li>Do not stretch, skew, or distort the logo's aspect ratio.</li>
            <li>Do not place low-contrast colors over busy photography without a solid backdrop.</li>
            <li>Do not crowd the mark with borders, text, or UI buttons inside the clear-space zone.</li>
            <li>Do not use full wordmark lockups at 16px favicon sizes.</li>
          </ul>
        </div>
      </div>
    </section>
  </main>
</body>
</html>`;

  return {
    filename: 'brand-style-guide.html',
    mimeType: 'text/html',
    html,
    bytes: UTF8_ENCODER.encode(html),
  };
}
