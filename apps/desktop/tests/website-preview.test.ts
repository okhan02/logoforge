import { DEFAULT_LOGO_CONFIG } from '@logoforge/logo-engine';
import { describe, expect, it } from 'vitest';
import { buildWebsitePreviewHtml } from '../src/utils/websitePreviewHtml';

describe('Embedded Live Website Preview HTML Generator', () => {
  it('generates zero-script, zero-external-URL HTML with strict XSS escaping', () => {
    const html = buildWebsitePreviewHtml(
      {
        ...DEFAULT_LOGO_CONFIG,
        brandName: '<script>alert(1)</script>NOVA & CO',
        brandAccent: 'LABS',
        tagline: 'Safe "Offline" <Studio>',
      },
      'dark',
    );

    expect(html).not.toContain('<script');
    expect(html.replace(/http:\/\/www\.w3\.org\/2000\/svg/g, '')).not.toMatch(/https?:\/\//i);
    expect(html).not.toContain('<script>alert(1)</script>');
    expect(html).toContain('NOVA &amp; CO');
    expect(html).toContain('Safe &quot;Offline&quot;');
    expect(html).toContain('100% Offline Live Website Preview');
  });

  it('uses the finalized 12-color palette, real anchor targets, smooth scrolling, and 4-step workflow', () => {
    const animatedConfig = {
      ...DEFAULT_LOGO_CONFIG,
      animation: {
        enabled: true,
        mode: 'showcase' as const,
        speed: 1.5,
        particles: true,
        loopBuild: false,
      },
    };

    const darkHtml = buildWebsitePreviewHtml(animatedConfig, 'dark');
    const lightHtml = buildWebsitePreviewHtml(animatedConfig, 'light');

    expect(darkHtml).toContain('--bg: #020408;');
    expect(lightHtml).toContain('--bg: #F5F8FC;');
    expect(darkHtml).not.toContain('#081024');
    expect(lightHtml).not.toContain('#081024');

    expect(darkHtml).toContain('scroll-behavior: smooth;');
    expect(darkHtml).toContain('scroll-margin-top: 76px;');
    for (const anchor of ['hero', 'features', 'workflow', 'brand-kit', 'get-started']) {
      expect(darkHtml).toContain(`href="#${anchor}"`);
      expect(darkHtml).toContain(`id="${anchor}"`);
    }
    expect(darkHtml).toContain('Create &rarr; Animate &rarr; Preview &rarr; Export');
    expect(darkHtml).toContain('Live showcase Animation');
    expect(darkHtml).toContain('<style>');
  });

  it('renders 3D Voxel img slots (zero-script, zero-external-URL) and sticky-safe overflow-x clip', () => {
    const voxelHtml = buildWebsitePreviewHtml(
      {
        ...DEFAULT_LOGO_CONFIG,
        style: 'voxel-3d',
      },
      'light',
    );

    expect(voxelHtml).toContain('<img data-logoforge-voxel-slot="navbar"');
    expect(voxelHtml).toContain('<img data-logoforge-voxel-slot="hero"');
    expect(voxelHtml).toContain('<img data-logoforge-voxel-slot="footer"');
    expect(voxelHtml).not.toContain('<canvas');
    expect(voxelHtml).not.toContain('<script');
    expect(voxelHtml.replace(/http:\/\/www\.w3\.org\/2000\/svg/g, '')).not.toMatch(/https?:\/\//i);
    expect(voxelHtml).toContain('overflow-x: clip;');
    expect(voxelHtml).not.toContain('overflow-x: hidden;');
  });
});
