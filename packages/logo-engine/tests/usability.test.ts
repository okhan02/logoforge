import { describe, expect, it } from 'vitest';
import { analyzeLogoUsability, DEFAULT_LOGO_CONFIG } from '../src/index.js';

describe('Scalability & Legibility Analyzer', () => {
  it('scores a high-contrast default config as pass', () => {
    const report = analyzeLogoUsability(DEFAULT_LOGO_CONFIG);
    expect(report.status).toBe('pass');
    expect(report.score).toBeGreaterThanOrEqual(90);
    expect(report.wcagAA).toBe(true);
  });

  it('flags low contrast, thin line-art strokes, and tight clear space', () => {
    const report = analyzeLogoUsability({
      style: 'line-art',
      strokeWidth: 1,
      clearSpaceRatio: 0.1,
      theme: 'dark',
      palette: {
        ...DEFAULT_LOGO_CONFIG.palette,
        primary: '#111827',
        backgroundDark: '#081024',
      },
    });

    expect(report.status).toBe('fail');
    expect(report.favicon16Ready).toBe(false);
    expect(report.findings.some((f) => f.id === 'low-primary-contrast')).toBe(true);
    expect(report.findings.some((f) => f.id === 'thin-line-art-stroke')).toBe(true);
    expect(report.findings.some((f) => f.id === 'tight-clear-space')).toBe(true);
  });
});
