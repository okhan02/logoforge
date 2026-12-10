import { DEFAULT_LOGO_CONFIG, exportLogoCode } from '@logoforge/logo-engine';
import { describe, expect, it } from 'vitest';
import {
  getAnimationModeCards,
  getStudioExportTabs,
} from '../src/utils/exportHelpers.js';

describe('Desktop Studio Animation & Exporter Helpers', () => {
  it('provides all 4 animation mode cards and 5 exporter tabs', () => {
    const cards = getAnimationModeCards();
    expect(cards.map((c) => c.id)).toEqual(['idle', 'build', 'showcase', 'hover']);

    const tabs = getStudioExportTabs();
    expect(tabs.map((t) => t.id)).toEqual(['svg', 'html', 'react', 'vue', 'desktop']);
    for (const tab of tabs) {
      const exported = exportLogoCode(DEFAULT_LOGO_CONFIG, tab.defaultFormat);
      expect(exported.code.length).toBeGreaterThan(20);
    }
  });
});
