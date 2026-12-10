/**
 * Vector & Stylized SVG Logo Renderer.
 *
 * Supports all 6 Logo Types (`combination`, `wordmark`, `lettermark`, `pictorial`,
 * `abstract`, `emblem`), all 7 SVG styles (`minimalist`, `geometric`, `line-art`,
 * `gradient`, `isometric-3d`, `vintage`, `pixel-16bit`), 3 responsive lockups
 * (`horizontal`, `stacked`, `icon-only`), Light/Dark variants, and Clear Space.
 */

import { buildSvgAnimationMarkup } from '../../animations/svg-css.js';
import { shiftHexLightness } from '../../colors/conversions.js';
import { getVectorIconById, type VectorIconDef, type VectorShape } from '../../icons/vector-icons.js';
import { assertSafeSvgOutput, escapeXmlText } from '../../security/sanitizer.js';
import { getFontById } from '../../typography/fonts.js';
import { normalizeLogoConfig, type LogoConfig, type LogoStyle, type SvgRenderResult } from '../../types/logo.js';
import { renderPixelLogoSvg } from './pixel-renderer.js';

type SvgStyle = Exclude<LogoStyle, 'voxel-3d'>;

/** Maps a `VectorShape` into an SVG element string with explicit presentation attributes. */
function renderVectorShape(
  shape: VectorShape,
  fill: string,
  stroke: string,
  strokeWidth: number,
  extraTransform = '',
): string {
  const attrs = Object.entries(shape.attrs)
    .map(([k, v]) => `${k}="${escapeXmlText(String(v))}"`)
    .join(' ');
  const transformAttr = extraTransform ? ` transform="${extraTransform}"` : '';
  return `<${shape.tag} ${attrs} fill="${fill}" stroke="${stroke}" stroke-width="${strokeWidth}" stroke-linecap="round" stroke-linejoin="round"${transformAttr}/>`;
}

/**
 * Renders a `VectorIconDef` (64x64 coordinate space) according to the active
 * SVG style (`minimalist`, `geometric`, `line-art`, `gradient`, `isometric-3d`, `vintage`).
 */
function renderStyledIcon(
  icon: VectorIconDef,
  style: Exclude<SvgStyle, 'pixel-16bit'>,
  config: LogoConfig,
  gradId: string,
): string {
  const { primary, secondary, accent } = config.palette;
  const sw = config.strokeWidth;
  const parts: string[] = [];

  if (style === 'geometric') {
    const gridColor = config.theme === 'dark' ? '#334155' : '#CBD5E1';
    parts.push(`<rect x="2" y="2" width="60" height="60" rx="12" fill="none" stroke="${gridColor}" stroke-width="1" stroke-dasharray="3 3"/>`);
    parts.push(`<circle cx="32" cy="32" r="26" fill="none" stroke="${gridColor}" stroke-width="0.9"/>`);
  }

  if (style === 'vintage') {
    const ring = config.theme === 'dark' ? config.palette.textLight : config.palette.textDark;
    parts.push(`<circle cx="32" cy="32" r="30" fill="none" stroke="${primary}" stroke-width="2.5"/>`);
    parts.push(`<circle cx="32" cy="32" r="26" fill="none" stroke="${ring}" stroke-width="1" stroke-dasharray="2 2"/>`);
  }

  if (style === 'isometric-3d') {
    // Back shadow extrusion layer
    const shadow = shiftHexLightness(secondary, -20);
    for (const shape of icon.shapes) {
      parts.push(renderVectorShape(shape, shadow, 'none', 0, 'translate(3, 4)'));
    }
  }

  for (const shape of icon.shapes) {
    const baseColor =
      shape.role === 'primary'
        ? primary
        : shape.role === 'secondary'
          ? secondary
          : accent;

    if (style === 'line-art') {
      parts.push(renderVectorShape(shape, 'none', baseColor, sw));
    } else if (style === 'gradient') {
      const fill = shape.role === 'accent' ? accent : `url(#${gradId})`;
      parts.push(renderVectorShape(shape, fill, 'none', 0));
    } else if (style === 'isometric-3d') {
      const facetColor =
        shape.role === 'primary'
          ? shiftHexLightness(primary, 10)
          : shape.role === 'secondary'
            ? secondary
            : accent;
      parts.push(renderVectorShape(shape, facetColor, shiftHexLightness(primary, -22), 0.9));
    } else if (style === 'vintage') {
      parts.push(renderVectorShape(shape, baseColor, shiftHexLightness(baseColor, -18), 1.2, 'translate(9.6, 9.6) scale(0.7)'));
    } else {
      // minimalist or geometric
      parts.push(renderVectorShape(shape, baseColor, 'none', 0));
    }
  }

  return parts.join('');
}

/** Extracts 1-3 uppercase initials for Lettermark mode. */
function getInitials(brandName: string): string {
  const words = brandName.trim().split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return words
      .slice(0, 3)
      .map((w) => w.charAt(0).toUpperCase())
      .join('');
  }
  return brandName.slice(0, 2).toUpperCase() || 'LF';
}

/** Approximates text width for clean SVG `viewBox` sizing without DOM layout. */
function estimateTextWidth(text: string, fontSize: number, letterSpacingEm: number): number {
  const avgCharFactor = 0.62 + letterSpacingEm;
  return Math.max(fontSize, Math.round(text.length * fontSize * avgCharFactor));
}

/**
 * Main SVG Renderer entry point.
 * Normalizes input config, delegates to `renderPixelLogoSvg` for `pixel-16bit`,
 * and validates the final SVG with `assertSafeSvgOutput`.
 */
export function renderLogoSvg(rawConfig?: Partial<LogoConfig>): SvgRenderResult {
  const config = normalizeLogoConfig(rawConfig);

  if (config.style === 'pixel-16bit') {
    return renderPixelLogoSvg(config);
  }

  // If voxel-3d is passed to the SVG renderer, use crisp isometric-3d SVG fallback
  const effectiveStyle: Exclude<SvgStyle, 'pixel-16bit'> =
    config.style === 'voxel-3d' ? 'isometric-3d' : config.style;

  const font = getFontById(config.fontId);
  const icon = getVectorIconById(config.iconId);
  const gradId = `${config.idPrefix}-grad`;
  const textColor = config.theme === 'dark' ? config.palette.textLight : config.palette.textDark;
  const mutedColor = config.theme === 'dark' ? '#94A3B8' : '#475569';
  const accentColor = config.palette.accent;

  const safePrimary = escapeXmlText(config.brandName);
  const safeAccent = escapeXmlText(config.brandAccent);
  const safeTagline = escapeXmlText(config.tagline);
  const fullWord = config.brandAccent ? `${safePrimary} ${safeAccent}` : safePrimary;

  const defs = `<defs><linearGradient id="${gradId}" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="${config.palette.primary}"/><stop offset="100%" stop-color="${config.palette.secondary}"/></linearGradient></defs>`;

  const isIconOnly =
    config.lockup === 'icon-only' ||
    config.logoType === 'pictorial' ||
    config.logoType === 'abstract';

  let contentWidth = 0;
  let contentHeight = 0;
  const body: string[] = [];

  if (isIconOnly) {
    contentWidth = 64;
    contentHeight = 64;
    body.push(renderStyledIcon(icon, effectiveStyle, config, gradId));
  } else if (config.logoType === 'lettermark') {
    const initials = escapeXmlText(getInitials(config.brandName));
    contentWidth = 80;
    contentHeight = 80;
    const frameStroke = effectiveStyle === 'gradient' ? `url(#${gradId})` : config.palette.primary;
    const frameFill =
      effectiveStyle === 'line-art' || effectiveStyle === 'geometric'
        ? 'none'
        : config.theme === 'dark'
          ? '#0F172A'
          : '#F1F5F9';

    body.push(
      `<rect x="4" y="4" width="72" height="72" rx="18" fill="${frameFill}" stroke="${frameStroke}" stroke-width="${effectiveStyle === 'line-art' ? config.strokeWidth : 3}"/>`,
    );
    if (effectiveStyle === 'vintage') {
      body.push(`<rect x="9" y="9" width="62" height="62" rx="14" fill="none" stroke="${accentColor}" stroke-width="1.2" stroke-dasharray="3 2"/>`);
    }
    body.push(
      `<text x="40" y="50" text-anchor="middle" font-family="${escapeXmlText(font.cssFamily)}" font-size="30" font-weight="${font.weight}" letter-spacing="${font.letterSpacingEm}em" fill="${textColor}">${initials}</text>`,
    );
  } else if (config.logoType === 'wordmark') {
    const fontSize = 34;
    const textW = estimateTextWidth(fullWord, fontSize, font.letterSpacingEm);
    contentWidth = Math.max(120, textW + 16);
    contentHeight = config.tagline ? 62 : 44;

    body.push(
      `<text x="${contentWidth / 2}" y="33" text-anchor="middle" font-family="${escapeXmlText(font.cssFamily)}" font-size="${fontSize}" font-weight="${font.weight}" letter-spacing="${font.letterSpacingEm}em" fill="${textColor}">${safePrimary}${safeAccent ? `<tspan fill="${effectiveStyle === 'gradient' ? `url(#${gradId})` : accentColor}"> ${safeAccent}</tspan>` : ''}</text>`,
    );
    if (config.tagline) {
      body.push(
        `<text x="${contentWidth / 2}" y="54" text-anchor="middle" font-family="${escapeXmlText(font.cssFamily)}" font-size="11" font-weight="600" letter-spacing="0.22em" fill="${mutedColor}">${safeTagline}</text>`,
      );
    }
  } else if (config.logoType === 'emblem') {
    contentWidth = 140;
    contentHeight = 140;
    const ringColor = effectiveStyle === 'gradient' ? `url(#${gradId})` : config.palette.primary;
    const innerBg = config.theme === 'dark' ? '#0F172A' : '#F8FAFC';

    body.push(`<circle cx="70" cy="70" r="65" fill="${innerBg}" stroke="${ringColor}" stroke-width="4"/>`);
    body.push(`<circle cx="70" cy="70" r="57" fill="none" stroke="${accentColor}" stroke-width="1.4" stroke-dasharray="${effectiveStyle === 'vintage' ? '3 2' : 'none'}"/>`);
    body.push(`<g transform="translate(46, 22) scale(0.75)">${renderStyledIcon(icon, effectiveStyle, config, gradId)}</g>`);
    body.push(
      `<text x="70" y="96" text-anchor="middle" font-family="${escapeXmlText(font.cssFamily)}" font-size="15" font-weight="${font.weight}" letter-spacing="0.1em" fill="${textColor}">${escapeXmlText(config.brandName.slice(0, 12))}</text>`,
    );
    if (config.tagline) {
      body.push(
        `<text x="70" y="113" text-anchor="middle" font-family="${escapeXmlText(font.cssFamily)}" font-size="8.5" font-weight="600" letter-spacing="0.16em" fill="${mutedColor}">${escapeXmlText(config.tagline.slice(0, 18))}</text>`,
      );
    }
  } else {
    // Combination Mark (Horizontal or Stacked)
    const fontSize = 28;
    const textW = estimateTextWidth(fullWord, fontSize, font.letterSpacingEm);

    if (config.lockup === 'stacked') {
      contentWidth = Math.max(120, textW + 16);
      contentHeight = config.tagline ? 132 : 114;
      const iconX = Math.round((contentWidth - 64) / 2);

      body.push(`<g transform="translate(${iconX}, 0)">${renderStyledIcon(icon, effectiveStyle, config, gradId)}</g>`);
      body.push(
        `<text x="${contentWidth / 2}" y="100" text-anchor="middle" font-family="${escapeXmlText(font.cssFamily)}" font-size="${fontSize}" font-weight="${font.weight}" letter-spacing="${font.letterSpacingEm}em" fill="${textColor}">${safePrimary}${safeAccent ? `<tspan fill="${effectiveStyle === 'gradient' ? `url(#${gradId})` : accentColor}"> ${safeAccent}</tspan>` : ''}</text>`,
      );
      if (config.tagline) {
        body.push(
          `<text x="${contentWidth / 2}" y="122" text-anchor="middle" font-family="${escapeXmlText(font.cssFamily)}" font-size="10.5" font-weight="600" letter-spacing="0.2em" fill="${mutedColor}">${safeTagline}</text>`,
        );
      }
    } else {
      // Horizontal lockup
      const iconSize = 64;
      const gap = 18;
      contentWidth = iconSize + gap + textW + 8;
      contentHeight = 64;
      const textY = config.tagline ? 34 : 42;

      body.push(`<g transform="translate(0, 0)">${renderStyledIcon(icon, effectiveStyle, config, gradId)}</g>`);
      body.push(
        `<text x="${iconSize + gap}" y="${textY}" text-anchor="start" font-family="${escapeXmlText(font.cssFamily)}" font-size="${fontSize}" font-weight="${font.weight}" letter-spacing="${font.letterSpacingEm}em" fill="${textColor}">${safePrimary}${safeAccent ? `<tspan fill="${effectiveStyle === 'gradient' ? `url(#${gradId})` : accentColor}"> ${safeAccent}</tspan>` : ''}</text>`,
      );
      if (config.tagline) {
        body.push(
          `<text x="${iconSize + gap}" y="53" text-anchor="start" font-family="${escapeXmlText(font.cssFamily)}" font-size="10" font-weight="600" letter-spacing="0.2em" fill="${mutedColor}">${safeTagline}</text>`,
        );
      }
    }
  }

  const clearSpacePx = Math.max(10, Math.round(Math.min(contentWidth, contentHeight) * config.clearSpaceRatio));
  const totalWidth = contentWidth + clearSpacePx * 2;
  const totalHeight = contentHeight + clearSpacePx * 2;
  const anim = buildSvgAnimationMarkup(config, totalWidth, totalHeight);
  const rootClassAttr = anim.rootClass ? ` class="${anim.rootClass}"` : '';
  const artGroupOpen = anim.artClass
    ? `<g class="${anim.artClass}"><g transform="translate(${clearSpacePx}, ${clearSpacePx})">`
    : `<g transform="translate(${clearSpacePx}, ${clearSpacePx})">`;
  const artGroupClose = anim.artClass ? '</g></g>' : '</g>';

  const svg = [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${totalWidth} ${totalHeight}" width="${totalWidth}" height="${totalHeight}"${rootClassAttr} role="img" aria-label="${safePrimary}">`,
    anim.styleBlock,
    defs,
    artGroupOpen,
    ...body,
    artGroupClose,
    anim.overlayMarkup,
    '</svg>',
  ].join('');

  const safety = assertSafeSvgOutput(svg);
  if (!safety.safe) {
    throw new Error(`Unsafe SVG output detected: ${safety.violations.join('; ')}`);
  }

  return {
    svg,
    width: totalWidth,
    height: totalHeight,
    viewBox: `0 0 ${totalWidth} ${totalHeight}`,
    clearSpacePx,
    effectiveStyle,
  };
}
