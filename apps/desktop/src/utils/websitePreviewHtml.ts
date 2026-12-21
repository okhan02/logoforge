/**
 * Self-Contained Offline Live Demo Website Preview HTML Generator.
 *
 * Generates a sandboxed, zero-script, zero-external-URL HTML document (`srcDoc`)
 * matching the finalized LogoForge 12-color Website aesthetic (`#020408` Dark Site,
 * `#F5F8FC` / `#FFFFFF` / `#E5E7EB` Light Site, and Cyan -> Violet -> Coral-Orange accents)
 * with smooth anchor navigation and responsive Desktop/Tablet/Mobile layout.
 */

import {
  escapeXmlText,
  getFontById,
  normalizeLogoConfig,
  renderLogoSvg,
  resolveThemeAdaptedPalette,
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
 * to match `siteTheme`, adapts brand colors for WCAG contrast, and preserves
 * active Animation Mode settings.
 */
export function buildWebsitePreviewHtml(
  rawConfig: LogoConfig,
  siteTheme: WebsitePreviewTheme,
): string {
  const config = normalizeLogoConfig(rawConfig);
  const themedConfig: LogoConfig = {
    ...config,
    theme: siteTheme,
  };

  const isDark = siteTheme === 'dark';
  const font = getFontById(themedConfig.fontId);
  const adapted = resolveThemeAdaptedPalette(themedConfig.palette, siteTheme);
  const safeBrand = escapeXmlText(themedConfig.brandName);
  const safeAccent = escapeXmlText(themedConfig.brandAccent);
  const fullBrand = safeAccent ? `${safeBrand} ${safeAccent}` : safeBrand;
  const safeTagline = escapeXmlText(
    themedConfig.tagline || 'Built with LogoForge Open Studio',
  );

  // Strict 12-color website UI palette
  const pageBg = isDark ? '#020408' : '#F5F8FC';
  const surfaceBg = isDark ? 'rgba(255, 255, 255, 0.035)' : '#FFFFFF';
  const cardBg = isDark ? 'rgba(255, 255, 255, 0.055)' : '#FFFFFF';
  const borderCol = isDark ? 'rgba(229, 231, 235, 0.14)' : '#E5E7EB';
  const textCol = isDark ? '#FFFFFF' : '#020408';
  const mutedCol = isDark ? 'rgba(245, 248, 252, 0.74)' : 'rgba(2, 4, 8, 0.68)';
  const accentUi = isDark ? '#06F4FC' : '#8B3DDF';
  const ctaBg = isDark ? '#06F4FC' : '#8B3DDF';
  const ctaText = isDark ? '#020408' : '#FFFFFF';
  const navBg = isDark ? 'rgba(2, 4, 8, 0.88)' : 'rgba(245, 248, 252, 0.92)';

  const primarySwatch = adapted.primary;
  const secondarySwatch = adapted.secondary;
  const accentSwatch = adapted.accent;

  const isVoxel = themedConfig.style === 'voxel-3d';
  const transparentPixel =
    'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';

  const navbarLogoMarkup = isVoxel
    ? `<img data-logoforge-voxel-slot="navbar" src="${transparentPixel}" width="180" height="44" alt="${safeBrand} navbar logo" />`
    : renderLogoSvg({
        ...themedConfig,
        idPrefix: `${themedConfig.idPrefix}-nav`,
        logoType: themedConfig.logoType === 'wordmark' ? 'wordmark' : 'combination',
        lockup: 'horizontal',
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

  // Brand Kit comparison lockups (use crisp 16-bit fallback for 3D Voxel cards)
  const lockupPreviewBase: LogoConfig = {
    ...themedConfig,
    style: isVoxel ? 'pixel-16bit' : themedConfig.style,
    animation: { ...themedConfig.animation, enabled: false },
  };
  const darkLockupSvg = renderLogoSvg({
    ...lockupPreviewBase,
    idPrefix: `${themedConfig.idPrefix}-kit-dark`,
    theme: 'dark',
  }).svg;
  const lightLockupSvg = renderLogoSvg({
    ...lockupPreviewBase,
    idPrefix: `${themedConfig.idPrefix}-kit-light`,
    theme: 'light',
  }).svg;

  const scrollTrack = isDark ? '#020408' : '#F5F8FC';
  const scrollThumb = isDark ? 'rgba(229, 231, 235, 0.24)' : 'rgba(2, 4, 8, 0.24)';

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
      --accent: ${accentUi};
      --cta-bg: ${ctaBg};
      --cta-text: ${ctaText};
      --primary: ${primarySwatch};
      --secondary: ${secondarySwatch};
      --brand-accent: ${accentSwatch};
    }
    * { box-sizing: border-box; }
    html {
      scroll-behavior: smooth;
    }
    html, body {
      margin: 0;
      padding: 0;
      width: 100%;
      max-width: 100%;
      overflow-x: clip;
      background: var(--bg);
      color: var(--text);
      font-family: 'Poppins', 'Inter', ui-sans-serif, system-ui, -apple-system, sans-serif;
      line-height: 1.55;
      scrollbar-width: thin;
      scrollbar-color: ${scrollThumb} ${scrollTrack};
    }
    ::-webkit-scrollbar { width: 8px; height: 8px; }
    ::-webkit-scrollbar-track { background: ${scrollTrack}; }
    ::-webkit-scrollbar-thumb { background: ${scrollThumb}; border-radius: 9999px; }

    section[id] {
      scroll-margin-top: 76px;
    }

    a:focus-visible,
    button:focus-visible {
      outline: 2px solid var(--accent);
      outline-offset: 2px;
    }

    .brand-grad {
      background: linear-gradient(
        90deg,
        #06F4FC 0%,
        #00D4E8 18%,
        #4DAEF8 36%,
        #AA5FFA 54%,
        #D64B9D 72%,
        #FB674C 88%,
        #FF895D 100%
      );
    }

    .brand-grad-text {
      background: linear-gradient(
        90deg,
        #06F4FC 0%,
        #00D4E8 18%,
        #4DAEF8 36%,
        #AA5FFA 54%,
        #D64B9D 72%,
        #FB674C 88%,
        #FF895D 100%
      );
      -webkit-background-clip: text;
      background-clip: text;
      color: transparent;
    }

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
      background: ${navBg};
      backdrop-filter: blur(12px);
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
      text-decoration: none;
      border-radius: 8px;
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
      gap: 20px;
      font-size: 13px;
      font-weight: 600;
    }
    .nav-links a {
      color: var(--muted);
      text-decoration: none;
      padding: 4px 2px;
      border-radius: 6px;
      transition: color 160ms ease;
    }
    .nav-links a:hover {
      color: var(--accent);
    }
    .nav-cta {
      padding: 8px 16px;
      border-radius: 999px;
      background: var(--cta-bg);
      color: var(--cta-text);
      font-size: 12px;
      font-weight: 700;
      text-decoration: none;
      white-space: nowrap;
      transition: opacity 160ms ease, transform 160ms ease;
    }
    .nav-cta:hover {
      opacity: 0.9;
      transform: translateY(-1px);
    }

    /* Ambient Hero */
    .hero {
      position: relative;
      padding: 52px 0 44px;
      border-bottom: 1px solid var(--border);
      background:
        radial-gradient(circle at 15% 15%, rgba(6, 244, 252, ${isDark ? '0.14' : '0.10'}), transparent 45%),
        radial-gradient(circle at 85% 20%, rgba(170, 95, 250, ${isDark ? '0.14' : '0.09'}), transparent 45%),
        radial-gradient(circle at 50% 95%, rgba(251, 103, 76, ${isDark ? '0.10' : '0.06'}), transparent 50%);
    }
    .hero-grid {
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      gap: 18px;
    }
    .hero-stage {
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 24px;
      border-radius: 20px;
      border: 1px solid var(--border);
      background: ${isDark ? '#020408' : '#FFFFFF'};
      background-image:
        linear-gradient(to right, ${isDark ? 'rgba(229, 231, 235, 0.05)' : 'rgba(2, 4, 8, 0.04)'} 1px, transparent 1px),
        linear-gradient(to bottom, ${isDark ? 'rgba(229, 231, 235, 0.05)' : 'rgba(2, 4, 8, 0.04)'} 1px, transparent 1px);
      background-size: 24px 24px;
      width: 100%;
      max-width: 460px;
      min-height: 176px;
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
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 4px 12px;
      border-radius: 999px;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      border: 1px solid ${isDark ? 'rgba(6, 244, 252, 0.35)' : 'rgba(139, 61, 223, 0.3)'};
      background: ${isDark ? 'rgba(6, 244, 252, 0.10)' : 'rgba(139, 61, 223, 0.08)'};
      color: var(--accent);
    }
    .hero-title {
      margin: 0;
      font-family: ${sanitizeCssFontFamily(font.cssFamily)};
      font-size: clamp(26px, 4vw, 42px);
      font-weight: 800;
      line-height: 1.15;
      letter-spacing: -0.02em;
    }
    .hero-sub {
      margin: 0;
      max-width: 560px;
      color: var(--muted);
      font-size: 14px;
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
      justify-content: center;
      padding: 11px 22px;
      border-radius: 12px;
      background: var(--cta-bg);
      color: var(--cta-text);
      font-size: 13px;
      font-weight: 700;
      text-decoration: none;
      transition: opacity 160ms ease, transform 160ms ease;
    }
    .btn-primary:hover {
      opacity: 0.92;
      transform: translateY(-1px);
    }
    .btn-secondary {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      padding: 11px 22px;
      border-radius: 12px;
      border: 1px solid var(--border);
      background: var(--card);
      color: var(--text);
      font-size: 13px;
      font-weight: 600;
      text-decoration: none;
      transition: border-color 160ms ease, transform 160ms ease;
    }
    .btn-secondary:hover {
      border-color: var(--accent);
      transform: translateY(-1px);
    }

    /* Sections */
    .section {
      padding: 40px 0;
      border-bottom: 1px solid var(--border);
    }
    .section-head {
      margin-bottom: 20px;
    }
    .section-kicker {
      display: inline-block;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: var(--accent);
      margin-bottom: 4px;
    }
    .section-title {
      margin: 0;
      font-size: 20px;
      font-weight: 800;
      letter-spacing: -0.01em;
    }

    /* Feature Cards */
    .features-grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 16px;
    }
    .feature-card {
      padding: 20px;
      border-radius: 16px;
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
      font-weight: 700;
    }
    .feature-card p {
      margin: 0;
      font-size: 13px;
      color: var(--muted);
    }

    /* 4-Step Workflow */
    .workflow-grid {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 14px;
    }
    .workflow-step {
      padding: 16px;
      border-radius: 14px;
      border: 1px solid var(--border);
      background: var(--surface);
    }
    .step-num {
      font-size: 11px;
      font-weight: 800;
      letter-spacing: 0.06em;
      color: var(--accent);
      margin-bottom: 6px;
    }
    .workflow-step h3 {
      margin: 0 0 4px;
      font-size: 14px;
      font-weight: 700;
    }
    .workflow-step p {
      margin: 0;
      font-size: 12px;
      color: var(--muted);
    }

    /* Brand Kit Preview */
    .brandkit-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px;
    }
    .swatch-row {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 10px;
    }
    .swatch-card {
      border-radius: 12px;
      border: 1px solid var(--border);
      background: var(--card);
      overflow: hidden;
    }
    .swatch-color {
      height: 52px;
      width: 100%;
    }
    .swatch-meta {
      padding: 8px 10px;
      font-size: 11px;
    }
    .swatch-label {
      display: block;
      font-weight: 700;
    }
    .swatch-hex {
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      color: var(--muted);
      font-size: 10px;
    }
    .lockup-pair {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
    }
    .lockup-box {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 8px;
      padding: 16px;
      border-radius: 12px;
      min-height: 96px;
    }
    .lockup-box svg {
      max-height: 44px;
      max-width: 100%;
      width: auto;
    }
    .lockup-box-dark {
      background: #020408;
      border: 1px solid rgba(229, 231, 235, 0.16);
      color: #F5F8FC;
    }
    .lockup-box-light {
      background: #FFFFFF;
      border: 1px solid #E5E7EB;
      color: #020408;
    }
    .lockup-tag {
      font-size: 10px;
      font-weight: 600;
      opacity: 0.75;
    }

    /* Get Started CTA */
    .cta-box {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      padding: 24px;
      border-radius: 18px;
      border: 1px solid var(--border);
      background: var(--card);
    }
    .cta-box h2 {
      margin: 0 0 4px;
      font-size: 18px;
      font-weight: 800;
    }
    .cta-box p {
      margin: 0;
      font-size: 13px;
      color: var(--muted);
    }

    /* Footer */
    .footer {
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

    /* Tablet (768px) */
    @media (max-width: 820px) {
      .features-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      .workflow-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      .brandkit-grid { grid-template-columns: 1fr; }
    }

    /* Mobile (375px) */
    @media (max-width: 520px) {
      .nav-links { display: none; }
      .features-grid { grid-template-columns: 1fr; }
      .workflow-grid { grid-template-columns: 1fr; }
      .lockup-pair { grid-template-columns: 1fr; }
      .hero { padding: 32px 0 28px; }
      .hero-actions { width: 100%; }
      .btn-primary, .btn-secondary { width: 100%; }
    }

    @media (prefers-reduced-motion: reduce) {
      html { scroll-behavior: auto; }
      *, *::before, *::after {
        transition-duration: 0.01ms !important;
      }
    }
  </style>
</head>
<body>
  <header class="navbar">
    <div class="container navbar-inner">
      <a href="#hero" class="nav-logo" aria-label="${fullBrand} Home">${navbarLogoMarkup}</a>
      <nav class="nav-links" aria-label="Demo Navigation">
        <a href="#hero">Product</a>
        <a href="#features">Features</a>
        <a href="#brand-kit">Brand Kit</a>
      </nav>
      <a href="#get-started" class="nav-cta">Get Started</a>
    </div>
  </header>

  <main>
    <section id="hero" class="hero">
      <div class="container hero-grid">
        <span class="hero-badge">${themedConfig.animation.enabled ? `Live ${escapeXmlText(themedConfig.animation.mode)} Animation` : 'Static Vector Showcase'}</span>
        <div class="hero-stage">${heroLogoMarkup}</div>
        <h1 class="hero-title">${fullBrand}</h1>
        <p class="hero-sub">${safeTagline} &mdash; Responsive lockups, WCAG-checked brand colors, and crisp scaling from 16px favicons to hero banners.</p>
        <div class="hero-actions">
          <a href="#workflow" class="btn-primary">Launch Workspace</a>
          <a href="#brand-kit" class="btn-secondary">Explore Brand Kit</a>
        </div>
      </div>
    </section>

    <section id="features" class="section">
      <div class="container">
        <div class="section-head">
          <span class="section-kicker">Features</span>
          <h2 class="section-title">Designed for Every Screen &amp; Surface</h2>
        </div>
        <div class="features-grid">
          <article class="feature-card">
            <div class="feature-dot" style="background:#06F4FC"></div>
            <h3>Navbar Horizontal Lockup</h3>
            <p>Crisp horizontal alignment keeps your header compact and legible across desktop and mobile viewports.</p>
          </article>
          <article class="feature-card">
            <div class="feature-dot" style="background:#AA5FFA"></div>
            <h3>Hero Brand Showcase</h3>
            <p>Stacked &amp; animated lockup adapts seamlessly to both Light and Dark site themes with zero external scripts.</p>
          </article>
          <article class="feature-card">
            <div class="feature-dot" style="background:#FB674C"></div>
            <h3>16px Favicon &amp; Submark</h3>
            <p>Icon-only mark stays sharp in browser tabs, footers, and social avatars down to 16×16 pixels.</p>
          </article>
        </div>
      </div>
    </section>

    <section id="workflow" class="section">
      <div class="container">
        <div class="section-head">
          <span class="section-kicker">Workflow</span>
          <h2 class="section-title">Create &rarr; Animate &rarr; Preview &rarr; Export</h2>
        </div>
        <div class="workflow-grid">
          <article class="workflow-step">
            <div class="step-num">01 / CREATE</div>
            <h3>Pick Type &amp; Style</h3>
            <p>Customize Vector, 16-Bit Pixel, or 3D Voxel marks in real time.</p>
          </article>
          <article class="workflow-step">
            <div class="step-num">02 / ANIMATE</div>
            <h3>Pure CSS &amp; Canvas</h3>
            <p>Add Idle, Build, Showcase, or Hover motion with reduced-motion safety.</p>
          </article>
          <article class="workflow-step">
            <div class="step-num">03 / PREVIEW</div>
            <h3>Day &amp; Night Check</h3>
            <p>Verify contrast across Desktop, Tablet, and Mobile viewports.</p>
          </article>
          <article class="workflow-step">
            <div class="step-num">04 / EXPORT</div>
            <h3>100% Offline Code</h3>
            <p>Download SVG, PDF, EPS, PNG, ICO, React, Vue, and Brand Kits.</p>
          </article>
        </div>
      </div>
    </section>

    <section id="brand-kit" class="section">
      <div class="container">
        <div class="section-head">
          <span class="section-kicker">Brand Kit</span>
          <h2 class="section-title">Live Swatches &amp; Day/Night Lockups</h2>
        </div>
        <div class="brandkit-grid">
          <div class="swatch-row">
            <div class="swatch-card">
              <div class="swatch-color" style="background:${primarySwatch}"></div>
              <div class="swatch-meta">
                <span class="swatch-label">Primary</span>
                <span class="swatch-hex">${primarySwatch}</span>
              </div>
            </div>
            <div class="swatch-card">
              <div class="swatch-color" style="background:${secondarySwatch}"></div>
              <div class="swatch-meta">
                <span class="swatch-label">Secondary</span>
                <span class="swatch-hex">${secondarySwatch}</span>
              </div>
            </div>
            <div class="swatch-card">
              <div class="swatch-color" style="background:${accentSwatch}"></div>
              <div class="swatch-meta">
                <span class="swatch-label">Accent</span>
                <span class="swatch-hex">${accentSwatch}</span>
              </div>
            </div>
          </div>

          <div class="lockup-pair">
            <div class="lockup-box lockup-box-dark">
              ${darkLockupSvg}
              <span class="lockup-tag">Dark Surface (#020408)</span>
            </div>
            <div class="lockup-box lockup-box-light">
              ${lightLockupSvg}
              <span class="lockup-tag">Light Surface (#FFFFFF)</span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section id="get-started" class="section">
      <div class="container">
        <div class="cta-box">
          <div>
            <span class="section-kicker">Ready to Ship</span>
            <h2>Export <span class="brand-grad-text">${fullBrand}</span> for Web &amp; Desktop</h2>
            <p>100% offline, zero tracking, and zero external dependencies.</p>
          </div>
          <div class="hero-actions" style="margin-top:0;">
            <a href="#hero" class="btn-primary">Back to Top</a>
            <a href="#brand-kit" class="btn-secondary">Inspect Brand Kit</a>
          </div>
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
