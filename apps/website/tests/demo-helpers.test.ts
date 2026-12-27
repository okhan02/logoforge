import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  DEMO_CODE_FORMATS,
  DEMO_STYLES,
  buildDemoConfig,
  exportSafeDemoCode,
  renderSafeDemoSvg,
} from '../src/utils/demo-helpers.js';
import { withBase } from '../src/utils/paths.js';

describe('Website Path & Live Demo Helpers', () => {
  it('resolves base-path URLs cleanly for GitHub Pages', () => {
    expect(withBase('/download/', '/logoforge/')).toBe('/logoforge/download/');
    expect(withBase('favicon.png', '/logoforge')).toBe('/logoforge/favicon.png');
    expect(withBase('/announcements/v0-7-0/', '/logoforge')).toBe('/logoforge/announcements/v0-7-0/');
    expect(withBase('/announcements/', '/')).toBe('/announcements/');
    expect(withBase('#live-demo', '/logoforge/')).toBe('#live-demo');
    expect(withBase('https://github.com/okhan02/logoforge', '/logoforge/')).toBe(
      'https://github.com/okhan02/logoforge',
    );
  });

  it('keeps official logo assets present, eager-loaded, and theme-synced', () => {
    const cwd = process.cwd();
    expect(existsSync(join(cwd, 'src', 'assets', 'logo-dark.png'))).toBe(true);
    expect(existsSync(join(cwd, 'src', 'assets', 'logo-light.png'))).toBe(true);
    expect(existsSync(join(cwd, 'public', 'favicon.png'))).toBe(true);

    const brandLogo = readFileSync(join(cwd, 'src', 'components', 'BrandLogo.astro'), 'utf-8');
    const navbar = readFileSync(join(cwd, 'src', 'components', 'Navbar.astro'), 'utf-8');
    const footer = readFileSync(join(cwd, 'src', 'components', 'Footer.astro'), 'utf-8');
    const liveDemo = readFileSync(join(cwd, 'src', 'scripts', 'live-demo.ts'), 'utf-8');

    expect(brandLogo).not.toContain('loading="lazy"');
    expect(footer).not.toContain('loading="lazy"');
    expect(navbar).not.toContain('hover:opacity-90');
    expect(liveDemo).toContain('logoforge:theme-change');
    expect(liveDemo).toContain('document.documentElement.dataset.theme');
  });

  it('renders safe SVGs across all non-voxel styles including 16-Bit Pixel', () => {
    const svgStyles = DEMO_STYLES.filter((s) => s.id !== 'voxel-3d');
    for (const style of svgStyles) {
      const config = buildDemoConfig({
        style: style.id,
        theme: 'dark',
        animation: { enabled: true, mode: 'idle', speed: 1.25, particles: true, loopBuild: false },
      });
      const result = renderSafeDemoSvg(config);
      expect(result.svg).toContain('<svg');
      expect(result.svg.toLowerCase()).not.toContain('<script');
    }
  });

  it('neutralizes XSS payloads in brand text across SVG and all code exports', () => {
    const xssConfig = buildDemoConfig({
      brandName: '<script>alert(1)</script>',
      brandAccent: '" onload="alert(2)',
      style: 'minimalist',
    });

    const svgRes = renderSafeDemoSvg(xssConfig);
    expect(svgRes.svg.toLowerCase()).not.toContain('<script');
    expect(svgRes.svg).not.toMatch(/\bonload\s*=/i);

    for (const fmt of DEMO_CODE_FORMATS) {
      const exported = exportSafeDemoCode(xssConfig, fmt.id);
      expect(exported.code).not.toMatch(/<script>alert\(1\)<\/script>/i);
      expect(exported.code).not.toMatch(/onload="alert\(2\)/i);
    }
  });
});
