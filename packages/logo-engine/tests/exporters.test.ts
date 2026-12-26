import { describe, expect, it } from 'vitest';
import {
  assertSafeSvgOutput,
  exportLogoCode,
  type CodeExportFormat,
} from '../src/index.js';

const ALL_FORMATS: CodeExportFormat[] = [
  'svg',
  'html',
  'react',
  'vue',
  'desktop-tauri',
  'desktop-electron',
  'desktop-qt',
];

describe('Live Offline Code Exporters', () => {
  it('exports all 7 formats cleanly for animated SVG logos with zero external URLs', () => {
    for (const format of ALL_FORMATS) {
      const res = exportLogoCode(
        {
          brandName: 'NOVA',
          brandAccent: 'FORGE',
          style: 'gradient',
          animation: { enabled: true, mode: 'idle', speed: 1, particles: true, loopBuild: false },
        },
        format,
      );

      expect(res.code.length).toBeGreaterThan(50);
      const withoutSvgNs = res.code.replace(/http:\/\/www\.w3\.org\/2000\/svg/g, '');
      expect(withoutSvgNs).not.toMatch(/https?:\/\//i);
      if (format === 'svg') {
        expect(assertSafeSvgOutput(res.code).safe).toBe(true);
      }
      if (format === 'html') {
        expect(res.code).not.toContain('type="module"');
      }
    }
  });

  it('provides a crisp 16-Bit Pixel SVG fallback with note when exporting voxel-3d as svg', () => {
    const res = exportLogoCode(
      {
        brandName: 'VOXEL',
        style: 'voxel-3d',
        voxelDepth: 2,
        animation: { enabled: true, mode: 'showcase', speed: 1.5, particles: true, loopBuild: false },
      },
      'svg',
    );

    expect(res.code).toContain('shape-rendering="crispEdges"');
    expect(res.note).toBeTruthy();
    expect(assertSafeSvgOutput(res.code).safe).toBe(true);
  });

  it('exports self-contained file://-safe HTML with classic script for voxel-3d', () => {
    const res = exportLogoCode(
      {
        brandName: 'VOXEL',
        style: 'voxel-3d',
        animation: { enabled: true, mode: 'build', speed: 1, particles: true, loopBuild: true },
      },
      'html',
    );

    expect(res.code).toContain('<canvas id="logoforge-voxel-canvas"');
    expect(res.code).toContain('prefers-reduced-motion');
    expect(res.code).not.toContain('type="module"');
    const withoutSvgNs = res.code.replace(/http:\/\/www\.w3\.org\/2000\/svg/g, '');
    expect(withoutSvgNs).not.toMatch(/https?:\/\//i);
  });

  it('neutralizes XSS payloads across all exporters', () => {
    const xssConfig = {
      brandName: '</script><script>alert(1)</script>',
      brandAccent: 'onload=alert(2)',
      tagline: 'javascript:alert(3)',
      style: 'minimalist' as const,
    };

    for (const format of ALL_FORMATS) {
      const res = exportLogoCode(xssConfig, format);
      expect(res.code).not.toContain('<script>alert(1)</script>');
      expect(res.code).not.toContain('onload=alert(2)');
      expect(res.code).not.toContain('javascript:alert(3)');
    }
  });

  it('produces valid, safe JSX aria-label when brand text contains double quotes or XSS payloads', () => {
    const cases = [
      { brandName: 'Acme "Pro"', brandAccent: "O'Reilly", style: 'minimalist' as const },
      { brandName: '"><img src=x onerror=alert(1)>', brandAccent: '', style: 'minimalist' as const },
      { brandName: '"><img src=x onerror=alert(1)>', brandAccent: 'Acme "Pro"', style: 'voxel-3d' as const },
    ];

    for (const cfg of cases) {
      const res = exportLogoCode(cfg, 'react');
      // JSX double-quoted attributes do not interpret \" escapes; must never emit aria-label="...\"..."
      expect(res.code).not.toMatch(/aria-label="[^"]*\\"/);
      expect(res.code).not.toContain('onerror=alert(1)');
      expect(res.code).not.toContain('<img');
      if (cfg.style === 'voxel-3d') {
        expect(res.code).toMatch(/canvas\.setAttribute\('aria-label', '(?:\\.|[^'\\\n])*'\);/);
      } else {
        expect(res.code).toMatch(/aria-label=\{'(?:\\.|[^'\\\n])*'\}/);
      }
    }
  });

  it('produces clean non-duplicated filenames for LOGO + FORGE and LOGO alone', () => {
    const both = exportLogoCode({ brandName: 'LOGO', brandAccent: 'FORGE' }, 'svg');
    const single = exportLogoCode({ brandName: 'LOGO', brandAccent: '' }, 'svg');
    expect(both.filename).toBe('logo-forge.svg');
    expect(single.filename).toBe('logo.svg');
  });

  it('neutralizes JSDoc comment breakout and avoids innerHTML in React exports', () => {
    for (const style of ['minimalist', 'voxel-3d'] as const) {
      const res = exportLogoCode(
        { brandName: 'Acme */ alert(1); /*', brandAccent: '', style },
        'react',
      );
      expect(res.code).not.toContain('innerHTML');
      const jsdocHeader = res.code.match(/\/\*\*[\s\S]*?\*\//)?.[0] ?? '';
      expect(jsdocHeader).not.toContain('Acme */');
      if (style === 'voxel-3d') {
        expect(res.code).toContain('host.replaceChildren();');
      }
    }
  });

  it('escapes Python triple quotes and backslashes cleanly in Qt WebView embeds', () => {
    const res = exportLogoCode(
      { brandName: 'Acme', brandAccent: 'C:\\path"""end', style: 'minimalist' },
      'desktop-qt',
    );
    expect(res.code).toContain('view.setHtml("""');
    expect(res.code).not.toContain('C:\\path"""end');
  });

  it('prefixes reserved Windows filenames and blocks nested scripts across all exporters', () => {
    for (const format of ['svg', 'html', 'react', 'vue'] as const) {
      const res = exportLogoCode(
        { brandName: 'CON', brandAccent: '', style: 'minimalist' },
        format,
      );
      expect(res.filename.startsWith('lf-con')).toBe(true);
    }

    const nestedXss = {
      brandName: '<<script>alert(1)</script>',
      brandAccent: 'vbscript:msgbox(1)',
      tagline: 'data:text/html,<svg>',
      style: 'minimalist' as const,
    };
    for (const format of ALL_FORMATS) {
      const res = exportLogoCode(nestedXss, format);
      expect(res.code).not.toContain('<script>alert(1)</script>');
      expect(res.code).not.toMatch(/vbscript:/i);
      expect(res.code).not.toMatch(/data\s*:\s*text\/html/i);
    }
  });
});
