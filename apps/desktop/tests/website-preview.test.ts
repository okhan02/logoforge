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

  it('switches between Dark Site and Light Site themes and preserves animation mode', () => {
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

    expect(darkHtml).toContain('--bg: #081024;');
    expect(lightHtml).toContain('--bg: #FFFFFF;');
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
