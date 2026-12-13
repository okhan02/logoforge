/**
 * Self-Contained Offline Live Demo Website Preview HTML Generator.
 *
 * Generates a sandboxed, zero-script, zero-external-URL HTML document (`srcDoc`)
 * that embeds the user's live logo (Static Mode or active Animation Mode,
 * including host-rendered 3D Voxel `<img>` slots) across a realistic responsive webpage:
 * Sticky Navbar, Hero Section, Feature Cards, and Footer.
 */

import {
  ensureContrastColor,
  escapeXmlText,
  getFontById,
  normalizeLogoConfig,
  renderLogoSvg,
  type LogoConfig,
} from '@logoforge/logo-engine';

export type WebsitePreviewTheme = 'dark' | 'light';

/** Sanitizes a CSS `font-family` list while preserving safe single quotes. */
function sanitizeCssFontFamily(cssFamily: string): string {
  return cssFamily.replace(/[<>;{}"\\]/g, '').trim() || 'system-ui, sans-serif';
}

/**
 * Builds a 100% offline, CSP-safe HTML document for `<iframe srcDoc={...}>`.
 * Automatically switches the embedded logo between Dark Mode and Light Mode
 * to match `siteTheme`, and preserves active Animation Mode settings.
 */
export function buildWebsitePreviewHtml(
  rawConfig: LogoConfig,
  siteTheme: WebsitePreviewTheme,
): string {
  const config = normalizeLogoConfig(rawConfig);
  const themedConfig: LogoConfig = {
    ...config,
    theme: siteTheme,
    // Keep wordmark/lettermark/emblem readable in navbar & footer while respecting icon-only
  };

  const isDark = siteTheme === 'dark';
  const font = getFontById(themedConfig.fontId);
  const safeBrand = escapeXmlText(themedConfig.brandName);
  const safeAccent = escapeXmlText(themedConfig.brandAccent);
  const fullBrand = safeAccent ? `${safeBrand} ${safeAccent}` : safeBrand;
  const safeTagline = escapeXmlText(
    themedConfig.tagline || 'Built with LogoForge Open Studio',
  );

  const pageBg = isDark ? themedConfig.palette.backgroundDark : themedConfig.palette.backgroundLight;
  const surfaceBg = isDark ? '#0F172A' : '#F8FAFC';
  const cardBg = isDark ? '#111C3A' : '#FFFFFF';
  const borderCol = isDark ? '#1E293B' : '#E2E8F0';
  const textCol = isDark ? themedConfig.palette.textLight : themedConfig.palette.textDark;
  const mutedCol = isDark ? '#94A3B8' : '#475569';
  const primary = themedConfig.palette.primary;
  const secondary = themedConfig.palette.secondary;
  const accent = themedConfig.palette.accent;
  const primaryBtnText = ensureContrastColor('#FFFFFF', primary, 4.5);

  const isVoxel = themedConfig.style === 'voxel-3d';
  const transparentPixel =
    'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';

  const navbarLogoMarkup = isVoxel
    ? `<img data-logoforge-voxel-slot="navbar" src="${transparentPixel}" width="180" height="44" alt="${safeBrand} navbar logo" />`
    : renderLogoSvg({
        ...themedConfig,
        idPrefix: `${themedConfig.idPrefix}-nav`,
        logoType: themedConfig.logoType === 'wordmark' ? 'wordmark' : 'combination',
        lockup: themedConfig.logoType === 'wordmark' ? 'horizontal' : 'horizontal',
      }).svg;

  const heroLogoMarkup = isVoxel
    ? `<img data-logoforge-voxel-slot="hero" src="${transparentPixel}" width="380" height="220" alt="${safeBrand} hero logo" />`
    : renderLogoSvg({
        ...themedConfig,
        idPrefix: `${themedConfig.idPrefix}-hero`,
        lockup: themedConfig.logoType === 'wordmark' ? 'horizontal' : 'stacked',
      }).svg;

  const footerLogoMarkup = isVoxel
    ? `<img data-logoforge-voxel-slot="footer" src="${transparentPixel}" width="52" height="52" alt="${safeBrand} footer submark" />`
    : renderLogoSvg({
        ...themedConfig,
        idPrefix: `${themedConfig.idPrefix}-foot`,
        logoType: themedConfig.logoType === 'wordmark' ? 'lettermark' : themedConfig.logoType,
        lockup: 'icon-only',
      }).svg;

  const scrollTrack = isDark ? '#020617' : '#F1F5F9';
  const scrollThumb = isDark ? '#334155' : '#94A3B8';

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${fullBrand} — Live Website Preview</title>
  <style>
    :root {
      --bg: ${pageBg};
      --surface: ${surfaceBg};
      --card: ${cardBg};
      --border: ${borderCol};
      --text: ${textCol};
      --muted: ${mutedCol};
      --primary: ${primary};
      --secondary: ${secondary};
      --accent: ${accent};
    }
    * { box-sizing: border-box; }
    html, body {
      margin: 0;
      padding: 0;
      width: 100%;
      max-width: 100%;
      overflow-x: clip;
      background: var(--bg);
      color: var(--text);
      font-family: 'Inter', 'Segoe UI', system-ui, -apple-system, sans-serif;
      line-height: 1.55;
      scrollbar-width: thin;
      scrollbar-color: ${scrollThumb} ${scrollTrack};
    }
    ::-webkit-scrollbar { width: 8px; height: 8px; }
    ::-webkit-scrollbar-track { background: ${scrollTrack}; }
    ::-webkit-scrollbar-thumb { background: ${scrollThumb}; border-radius: 9999px; }

    .container {
      width: 100%;
      max-width: 1080px;
      margin: 0 auto;
      padding: 0 20px;
    }

    /* Sticky Navbar */
    .navbar {
      position: sticky;
      top: 0;
      z-index: 20;
      border-bottom: 1px solid var(--border);
      background: ${isDark ? 'rgba(8, 16, 36, 0.92)' : 'rgba(255, 255, 255, 0.92)'};
      backdrop-filter: blur(10px);
    }
    .navbar-inner {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      min-height: 64px;
    }
    .nav-logo {
      display: inline-flex;
      align-items: center;
      max-width: 210px;
    }
    .nav-logo svg {
      height: 36px;
      width: auto;
      max-width: 100%;
      display: block;
    }
    .nav-logo img {
      height: 40px;
      width: auto;
      max-width: 100%;
      display: block;
      object-fit: contain;
    }
    .nav-links {
      display: flex;
      align-items: center;
      gap: 18px;
      font-size: 13px;
      font-weight: 600;
      color: var(--muted);
    }
    .nav-cta {
      padding: 8px 14px;
      border-radius: 999px;
      background: var(--primary);
      color: ${primaryBtnText};
      font-size: 12px;
      font-weight: 700;
      text-decoration: none;
      white-space: nowrap;
    }

    /* Hero Section */
    .hero {
      padding: 48px 0 40px;
      border-bottom: 1px solid var(--border);
      background: radial-gradient(circle at 50% 0%, ${primary}1F, transparent 60%);
    }
    .hero-grid {
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      gap: 20px;
    }
    .hero-stage {
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 24px;
      border-radius: 20px;
      border: 1px solid var(--border);
      background: var(--surface);
      width: 100%;
      max-width: 440px;
      min-height: 170px;
    }
    .hero-stage svg {
      max-width: 100%;
      max-height: 170px;
      height: auto;
      width: auto;
    }
    .hero-stage img {
      width: 100%;
      max-width: 380px;
      height: auto;
      display: block;
      object-fit: contain;
    }
    .hero-badge {
      display: inline-block;
      padding: 4px 12px;
      border-radius: 999px;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      border: 1px solid ${primary}55;
      background: ${primary}1A;
      color: ${isDark ? '#E2E8F0' : '#0F172A'};
    }
    .hero-title {
      margin: 0;
      font-family: ${sanitizeCssFontFamily(font.cssFamily)};
      font-size: clamp(26px, 4vw, 42px);
      line-height: 1.15;
      letter-spacing: -0.02em;
    }
    .hero-sub {
      margin: 0;
      max-width: 560px;
      color: var(--muted);
      font-size: 15px;
    }
    .hero-actions {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      gap: 12px;
      margin-top: 4px;
    }
    .btn-primary {
      display: inline-flex;
      align-items: center;
      padding: 11px 22px;
      border-radius: 12px;
      background: var(--primary);
      color: ${primaryBtnText};
      font-size: 13px;
      font-weight: 700;
      text-decoration: none;
    }
    .btn-secondary {
      display: inline-flex;
      align-items: center;
      padding: 11px 22px;
      border-radius: 12px;
      border: 1px solid var(--border);
      background: var(--card);
      color: var(--text);
      font-size: 13px;
      font-weight: 600;
      text-decoration: none;
    }

    /* Feature Cards */
    .features {
      padding: 40px 0;
    }
    .features-grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 16px;
    }
    .feature-card {
      padding: 20px;
      border-radius: 14px;
      border: 1px solid var(--border);
      background: var(--card);
    }
    .feature-dot {
      width: 10px;
      height: 10px;
      border-radius: 999px;
      margin-bottom: 10px;
    }
    .feature-card h3 {
      margin: 0 0 6px;
      font-size: 15px;
    }
    .feature-card p {
      margin: 0;
      font-size: 13px;
      color: var(--muted);
    }

    /* Footer */
    .footer {
      border-top: 1px solid var(--border);
      background: var(--surface);
      padding: 24px 0;
    }
    .footer-inner {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 14px;
    }
    .footer-brand {
      display: inline-flex;
      align-items: center;
      gap: 10px;
    }
    .footer-brand svg {
      width: 34px;
      height: 34px;
      display: block;
    }
    .footer-brand img {
      width: 40px;
      height: 40px;
      display: block;
      object-fit: contain;
    }
    .footer-note {
      font-size: 12px;
      color: var(--muted);
    }

    @media (max-width: 720px) {
      .nav-links { display: none; }
      .features-grid { grid-template-columns: 1fr; }
      .hero { padding: 32px 0 28px; }
    }
  </style>
</head>
<body>
  <header class="navbar">
    <div class="container navbar-inner">
      <div class="nav-logo">${navbarLogoMarkup}</div>
      <nav class="nav-links" aria-label="Demo Navigation">
        <span>Product</span>
        <span>Features</span>
        <span>Docs</span>
      </nav>
      <a href="#get-started" class="nav-cta">Get Started</a>
    </div>
  </header>

  <main>
    <section class="hero">
      <div class="container hero-grid">
        <span class="hero-badge">${themedConfig.animation.enabled ? `Live ${escapeXmlText(themedConfig.animation.mode)} Animation` : 'Static Vector Showcase'}</span>
        <div class="hero-stage">${heroLogoMarkup}</div>
        <h1 class="hero-title">${fullBrand}</h1>
        <p class="hero-sub">${safeTagline} &mdash; Responsive lockups, WCAG-checked brand colors, and crisp scaling from 16px favicons to hero banners.</p>
        <div class="hero-actions">
          <a href="#launch" class="btn-primary">Launch Workspace</a>
          <a href="#learn" class="btn-secondary">Explore Brand Kit</a>
        </div>
      </div>
    </section>

    <section class="features">
      <div class="container">
        <div class="features-grid">
          <article class="feature-card">
            <div class="feature-dot" style="background:${primary}"></div>
            <h3>Navbar Horizontal Lockup</h3>
            <p>Crisp horizontal alignment keeps your header compact and legible across desktop and mobile viewports.</p>
          </article>
          <article class="feature-card">
            <div class="feature-dot" style="background:${secondary}"></div>
            <h3>Hero Brand Showcase</h3>
            <p>Stacked &amp; animated lockup adapts seamlessly to both Light and Dark site themes with zero external scripts.</p>
          </article>
          <article class="feature-card">
            <div class="feature-dot" style="background:${accent}"></div>
            <h3>16px Favicon &amp; Submark</h3>
            <p>Icon-only mark stays sharp in browser tabs, footers, and social avatars down to 16×16 pixels.</p>
          </article>
        </div>
      </div>
    </section>
  </main>

  <footer class="footer">
    <div class="container footer-inner">
      <div class="footer-brand">
        ${footerLogoMarkup}
        <span style="font-weight:700;font-size:13px;">${fullBrand}</span>
      </div>
      <span class="footer-note">100% Offline Live Website Preview &bull; LogoForge Studio</span>
    </div>
  </footer>
</body>
</html>`;
}
