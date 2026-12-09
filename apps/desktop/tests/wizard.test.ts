import {
  assertSafeSvgOutput,
  buildLogoVoxelMesh,
  renderLogoSvg,
} from '@logoforge/logo-engine';
import { describe, expect, it } from 'vitest';
import {
  generateWizardRecommendations,
  type WizardCategory,
  type WizardVibe,
} from '../src/utils/wizardRecommendations.js';

const CATEGORIES: WizardCategory[] = [
  'tech-saas',
  'gaming-creative',
  'finance-trust',
  'minimal-luxury',
  'eco-wellness',
  'personal-creator',
];

const VIBES: WizardVibe[] = [
  'clean-modern',
  'geometric-tech',
  'retro-pixel',
  'voxel-3d',
  'classic-editorial',
];

describe('No-Idea Wizard Recommendations', () => {
  it('generates 3 distinct, valid designs for every category and vibe', () => {
    for (const category of CATEGORIES) {
      for (const vibe of VIBES) {
        const picks = generateWizardRecommendations({
          brandName: 'NOVA',
          brandAccent: 'FORGE',
          tagline: 'OPEN STUDIO',
          category,
          vibe,
        });

        expect(picks).toHaveLength(3);
        const ids = new Set(picks.map((p) => p.id));
        expect(ids.size).toBe(3);

        for (const pick of picks) {
          const svgRes = renderLogoSvg(pick.config);
          expect(assertSafeSvgOutput(svgRes.svg).safe).toBe(true);

          if (pick.config.style === 'voxel-3d') {
            const mesh = buildLogoVoxelMesh(pick.config);
            expect(mesh.voxels.length).toBeGreaterThan(0);
            expect(mesh.faces.length).toBeGreaterThan(0);
          }
        }
      }
    }
  });

  it('sanitizes unsafe brand inputs passed through the wizard', () => {
    const picks = generateWizardRecommendations({
      brandName: '<script>alert(1)</script>SAFE',
      brandAccent: 'onload=hack()',
      tagline: 'javascript:evil()',
      category: 'tech-saas',
      vibe: 'clean-modern',
    });

    for (const pick of picks) {
      const svgRes = renderLogoSvg(pick.config);
      expect(assertSafeSvgOutput(svgRes.svg).safe).toBe(true);
      expect(svgRes.svg).not.toContain('<script');
    }
  });
});
