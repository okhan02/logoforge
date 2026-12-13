/**
 * Scalability & Legibility Analyzer.
 *
 * Evaluates a `LogoConfig` for real-world digital usability:
 * - WCAG 2.1 contrast ratio against the active Light or Dark background
 * - 16px / 32px favicon legibility (flags thin line-art strokes or dense lockups)
 * - Clear space padding ratio
 */

import { checkWcagContrast } from '../colors/conversions.js';
import { normalizeLogoConfig, type LogoConfig, type UsabilityFinding, type UsabilityReport } from '../types/logo.js';

/**
 * Analyzes a logo configuration and returns a `0-100` usability score,
 * WCAG contrast metrics, and plain-English recommendations.
 */
export function analyzeLogoUsability(rawConfig?: Partial<LogoConfig>): UsabilityReport {
  const config = normalizeLogoConfig(rawConfig);
  const findings: UsabilityFinding[] = [];
  let score = 100;

  const activeBg =
    config.theme === 'dark' ? config.palette.backgroundDark : config.palette.backgroundLight;
  const activeText =
    config.theme === 'dark' ? config.palette.textLight : config.palette.textDark;

  // 1. Check primary icon color contrast against background
  const primaryContrast = checkWcagContrast(config.palette.primary, activeBg);
  const textContrast = checkWcagContrast(activeText, activeBg);
  const contrastRatio = Math.min(primaryContrast.ratio, textContrast.ratio);

  if (!primaryContrast.aaLarge) {
    score -= 30;
    findings.push({
      id: 'low-primary-contrast',
      severity: 'fail',
      title: 'Low icon contrast',
      message: `Primary color (${config.palette.primary}) has a ${primaryContrast.ratio}:1 contrast ratio on ${config.theme} backgrounds (minimum 3.0:1 recommended).`,
      recommendation: 'Choose a brighter primary color on dark backgrounds or a darker color on light backgrounds.',
    });
  } else if (!primaryContrast.aaNormal) {
    score -= 10;
    findings.push({
      id: 'moderate-primary-contrast',
      severity: 'warn',
      title: 'Moderate icon contrast',
      message: `Primary color contrast is ${primaryContrast.ratio}:1 (passes large UI 3:1, below 4.5:1 normal text standard).`,
      recommendation: 'Boost contrast slightly if you plan to use the primary color for small text.',
    });
  }

  if (!textContrast.aaNormal) {
    score -= 25;
    findings.push({
      id: 'low-text-contrast',
      severity: 'fail',
      title: 'Low text readability',
      message: `Brand text color (${activeText}) has ${textContrast.ratio}:1 contrast against ${activeBg}.`,
      recommendation: 'Use high-contrast text (#F8FAFC on dark, #0F172A on light).',
    });
  }

  // 2. Check 16px favicon & 32px small-size legibility
  let favicon16Ready = true;

  if (config.style === 'line-art' && config.strokeWidth < 2.2) {
    favicon16Ready = false;
    score -= 15;
    findings.push({
      id: 'thin-line-art-stroke',
      severity: 'warn',
      title: 'Thin strokes at 16px favicon size',
      message: `Line Art stroke width (${config.strokeWidth}) may look faint or blurry when scaled down to 16x16px.`,
      recommendation: 'Increase stroke width to at least 2.5 or export the Minimalist/Flat variant for favicons.',
    });
  }

  if (
    (config.logoType === 'combination' || config.logoType === 'wordmark' || config.logoType === 'emblem') &&
    config.lockup !== 'icon-only' &&
    config.brandName.length > 12
  ) {
    favicon16Ready = false;
    score -= 10;
    findings.push({
      id: 'dense-small-lockup',
      severity: 'info',
      title: 'Use Icon-Only lockup for favicons',
      message: `A ${config.brandName.length}-character ${config.logoType} lockup is too wide to read at 16px or 32px.`,
      recommendation: 'Use the Submark / Icon-Only lockup for 16px-48px favicons and app icons.',
    });
  }

  if ((config.style === 'vintage' || config.style === 'stamp-seal') && config.lockup !== 'icon-only') {
    score -= 5;
    findings.push({
      id: 'vintage-detail-density',
      severity: 'info',
      title: `${config.style === 'stamp-seal' ? 'Stamp & Seal' : 'Vintage'} ring detail at tiny sizes`,
      message: 'Dashed seal borders simplify best at 64px and above.',
      recommendation: 'Use Minimalist or Geometric style for tiny 16px browser tabs.',
    });
  }

  // 3. Check Clear Space padding
  if (config.clearSpaceRatio < 0.2) {
    score -= 10;
    findings.push({
      id: 'tight-clear-space',
      severity: 'warn',
      title: 'Tight clear space padding',
      message: `Clear space ratio (${Math.round(config.clearSpaceRatio * 100)}%) is below the recommended 20% minimum breathing room.`,
      recommendation: 'Increase Clear Space to 20-25% so surrounding UI elements do not crowd the logo.',
    });
  }

  const clampedScore = Math.max(0, Math.min(100, score));
  const hasFail = findings.some((f) => f.severity === 'fail');
  const hasWarn = findings.some((f) => f.severity === 'warn');
  const status: UsabilityReport['status'] = hasFail ? 'fail' : hasWarn ? 'warn' : 'pass';

  return {
    score: clampedScore,
    status,
    contrastRatio,
    wcagAA: textContrast.aaNormal && primaryContrast.aaLarge,
    wcagAAA: textContrast.aaaNormal && primaryContrast.aaaNormal,
    favicon16Ready,
    findings,
  };
}
