/**
 * Vector & Stylized SVG Logo Renderer.
 *
 * Supports all 6 Logo Types (`combination`, `wordmark`, `lettermark`, `pictorial`,
 * `abstract`, `emblem`), all 7 SVG styles (`minimalist`, `geometric`, `line-art`,
 * `gradient`, `isometric-3d`, `vintage`, `pixel-16bit`), 3 responsive lockups
 * (`horizontal`, `stacked`, `icon-only`), Light/Dark variants, and Clear Space.
 */

import { buildSvgAnimationMarkup } from '../../animations/svg-css.js';
import { ensureContrastColor, shiftHexLightness } from '../../colors/conversions.js';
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
    const gridSw = Number(Math.max(0.8, sw * 0.55).toFixed(2));
    const ringSw = Number(Math.max(0.7, sw * 0.45).toFixed(2));
    parts.push(`<rect x="2" y="2" width="60" height="60" rx="12" fill="none" stroke="${gridColor}" stroke-width="${gridSw}" stroke-dasharray="3 3"/>`);
    parts.push(`<circle cx="32" cy="32" r="26" fill="none" stroke="${gridColor}" stroke-width="${ringSw}"/>`);
  }

  if (style === 'vintage') {
    const ring = config.theme === 'dark' ? config.palette.textLight : config.palette.textDark;
    const innerSw = Number(Math.max(0.8, sw * 0.45).toFixed(2));
    parts.push(`<circle cx="32" cy="32" r="30" fill="none" stroke="${primary}" stroke-width="${sw}"/>`);
    parts.push(`<circle cx="32" cy="32" r="26" fill="none" stroke="${ring}" stroke-width="${innerSw}" stroke-dasharray="2 2"/>`);
  }

  if (style === 'atmospheric') {
    const haloStroke = shiftHexLightness(primary, 18);
    const haloSw = Number(Math.max(0.6, sw * 0.4).toFixed(2));
    parts.push(`<circle cx="32" cy="32" r="29" fill="url(#${gradId}-atmo)" fill-opacity="0.16" stroke="${haloStroke}" stroke-width="${haloSw}"/>`);
  }

  if (style === 'stamp-seal') {
    const ring = config.theme === 'dark' ? config.palette.textLight : config.palette.textDark;
    const innerSw = Number(Math.max(0.8, sw * 0.45).toFixed(2));
    const tickSw = Number(Math.max(1, sw * 0.5).toFixed(2));
    parts.push(`<circle cx="32" cy="32" r="30.5" fill="none" stroke="${primary}" stroke-width="${sw}"/>`);
    parts.push(`<circle cx="32" cy="32" r="26.2" fill="none" stroke="${ring}" stroke-width="${innerSw}" stroke-dasharray="2.5 2"/>`);
    // 4 cardinal postmark ticks
    parts.push(`<line x1="32" y1="2" x2="32" y2="6.5" stroke="${accent}" stroke-width="${tickSw}" stroke-linecap="round"/>`);
    parts.push(`<line x1="32" y1="57.5" x2="32" y2="62" stroke="${accent}" stroke-width="${tickSw}" stroke-linecap="round"/>`);
    parts.push(`<line x1="2" y1="32" x2="6.5" y2="32" stroke="${accent}" stroke-width="${tickSw}" stroke-linecap="round"/>`);
    parts.push(`<line x1="57.5" y1="32" x2="62" y2="32" stroke="${accent}" stroke-width="${tickSw}" stroke-linecap="round"/>`);
  }

  if (style === 'neo-brutalist') {
    const shadowFill = config.theme === 'dark' ? accent : '#0F172A';
    for (const shape of icon.shapes) {
      parts.push(renderVectorShape(shape, shadowFill, 'none', 0, 'translate(3.5, 3.5)'));
    }
  }

  if (style === 'isometric-3d') {
    // Multi-layer stacked 3D extrusion from deep back shadow to mid-side
    const layers: Array<{ dx: number; dy: number; shift: number }> = [
      { dx: 4.5, dy: 5.4, shift: -32 },
      { dx: 3.4, dy: 4.1, shift: -26 },
      { dx: 2.3, dy: 2.7, shift: -21 },
      { dx: 1.1, dy: 1.4, shift: -16 },
    ];
    for (const layer of layers) {
      for (const shape of icon.shapes) {
        const baseColor =
          shape.role === 'primary'
            ? primary
            : shape.role === 'secondary'
              ? secondary
              : accent;
        parts.push(
          renderVectorShape(
            shape,
            shiftHexLightness(baseColor, layer.shift),
            'none',
            0,
            `translate(${layer.dx}, ${layer.dy})`,
          ),
        );
      }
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
      const fill =
        shape.role === 'accent'
          ? accent
          : shape.role === 'secondary'
            ? `url(#${gradId}-alt)`
            : `url(#${gradId})`;
      const edgeStroke =
        config.theme === 'dark'
          ? shiftHexLightness(baseColor, 32)
          : shiftHexLightness(baseColor, -30);
      const edgeSw = Number((sw * 0.55).toFixed(2));
      parts.push(renderVectorShape(shape, fill, edgeStroke, edgeSw));
    } else if (style === 'atmospheric') {
      const fill =
        shape.role === 'accent'
          ? accent
          : shape.role === 'secondary'
            ? `url(#${gradId}-atmo-alt)`
            : `url(#${gradId}-atmo)`;
      const lumStroke = shiftHexLightness(baseColor, config.theme === 'dark' ? 28 : -24);
      const lumSw = Number((sw * 0.5).toFixed(2));
      parts.push(renderVectorShape(shape, fill, lumStroke, lumSw));
    } else if (style === 'neo-brutalist') {
      const ink = config.theme === 'dark' ? '#F8FAFC' : '#0F172A';
      const brutalSw = Number(Math.max(1.5, sw * 1.05).toFixed(2));
      parts.push(renderVectorShape(shape, baseColor, ink, brutalSw));
    } else if (style === 'stamp-seal') {
      const sealStroke = Number(Math.max(0.8, sw * 0.55).toFixed(2));
      parts.push(
        renderVectorShape(
          shape,
          baseColor,
          shiftHexLightness(baseColor, -22),
          sealStroke,
          'translate(10.5, 10.5) scale(0.67)',
        ),
      );
    } else if (style === 'isometric-3d') {
      const facetColor = shiftHexLightness(baseColor, 12);
      const bevelStroke = shiftHexLightness(baseColor, 26);
      const isoSw = Number((0.45 + sw * 0.45).toFixed(2));
      parts.push(renderVectorShape(shape, facetColor, bevelStroke, isoSw));
    } else if (style === 'vintage') {
      const vintageStroke = Number(Math.max(0.8, sw * 0.55).toFixed(2));
      parts.push(renderVectorShape(shape, baseColor, shiftHexLightness(baseColor, -18), vintageStroke, 'translate(9.6, 9.6) scale(0.7)'));
    } else if (style === 'geometric') {
      const geoStroke = shiftHexLightness(baseColor, config.theme === 'dark' ? 30 : -30);
      const geoSw = Number((sw * 0.55).toFixed(2));
      parts.push(renderVectorShape(shape, baseColor, geoStroke, geoSw));
    } else {
      // minimalist
      const minStroke = sw > 1 ? shiftHexLightness(baseColor, config.theme === 'dark' ? -24 : -28) : 'none';
      const minSw = sw > 1 ? Number((sw * 0.65).toFixed(2)) : 0;
      parts.push(renderVectorShape(shape, baseColor, minStroke, minSw));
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
  const isLight = config.theme === 'light';
  const textColor = isLight
    ? ensureContrastColor(config.palette.textDark, config.palette.backgroundLight, 4.5)
    : config.palette.textLight;
  const mutedColor = isLight ? '#475569' : '#94A3B8';
  const accentColor = isLight
    ? ensureContrastColor(config.palette.accent, config.palette.backgroundLight, 4.5)
    : config.palette.accent;
  const gradTextStart = isLight
    ? ensureContrastColor(config.palette.primary, config.palette.backgroundLight, 4.5)
    : config.palette.primary;
  const gradTextEnd = isLight
    ? ensureContrastColor(config.palette.secondary, config.palette.backgroundLight, 4.5)
    : config.palette.secondary;
  const accentTextFill =
    effectiveStyle === 'gradient' || effectiveStyle === 'atmospheric'
      ? `url(#${gradId}-text)`
      : accentColor;

  const safePrimary = escapeXmlText(config.brandName);
  const safeAccent = escapeXmlText(config.brandAccent);
  const safeTagline = escapeXmlText(config.tagline);
  const fullWord = config.brandAccent ? `${safePrimary} ${safeAccent}` : safePrimary;

  const defs = [
    '<defs>',
    `<linearGradient id="${gradId}" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="${config.palette.primary}"/><stop offset="100%" stop-color="${config.palette.secondary}"/></linearGradient>`,
    `<linearGradient id="${gradId}-alt" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="${config.palette.secondary}"/><stop offset="100%" stop-color="${shiftHexLightness(config.palette.primary, 12)}"/></linearGradient>`,
    `<linearGradient id="${gradId}-atmo" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="${shiftHexLightness(config.palette.primary, 14)}"/><stop offset="100%" stop-color="${shiftHexLightness(config.palette.secondary, 10)}"/></linearGradient>`,
    `<linearGradient id="${gradId}-atmo-alt" x1="0%" y1="100%" x2="100%" y2="0%"><stop offset="0%" stop-color="${shiftHexLightness(config.palette.secondary, 14)}"/><stop offset="100%" stop-color="${shiftHexLightness(config.palette.accent, 8)}"/></linearGradient>`,
    `<linearGradient id="${gradId}-text" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="${gradTextStart}"/><stop offset="100%" stop-color="${gradTextEnd}"/></linearGradient>`,
    '</defs>',
  ].join('');

  const isIconOnly =
    config.logoType === 'pictorial' ||
    config.logoType === 'abstract' ||
    (config.logoType === 'combination' && config.lockup === 'icon-only');

  let contentWidth = 0;
  let contentHeight = 0;
  const body: string[] = [];

  if (isIconOnly) {
    contentWidth = 64;
    contentHeight = 64;
    if (config.logoType === 'abstract') {
      const bracketSw = Number(Math.max(1.2, config.strokeWidth * 0.75).toFixed(2));
      body.push(`<path d="M2 12 V2 H12 M52 2 H62 V12 M2 52 V62 H12 M52 62 H62 V52" fill="none" stroke="${accentColor}" stroke-width="${bracketSw}" stroke-linecap="round"/>`);
    }
    body.push(renderStyledIcon(icon, effectiveStyle, config, gradId));
  } else if (config.logoType === 'lettermark') {
    const initials = escapeXmlText(getInitials(config.brandName));
    contentWidth = 80;
    contentHeight = 80;
    const frameStroke =
      effectiveStyle === 'gradient'
        ? `url(#${gradId})`
        : effectiveStyle === 'atmospheric'
          ? `url(#${gradId}-atmo)`
          : effectiveStyle === 'neo-brutalist'
            ? config.theme === 'dark'
              ? '#F8FAFC'
              : '#0F172A'
            : config.palette.primary;
    const frameFill =
      effectiveStyle === 'line-art' || effectiveStyle === 'geometric'
        ? 'none'
        : config.theme === 'dark'
          ? '#0F172A'
          : '#F1F5F9';

    if (effectiveStyle === 'neo-brutalist') {
      const shadowFill = config.theme === 'dark' ? config.palette.accent : '#0F172A';
      body.push(`<rect x="8" y="8" width="72" height="72" rx="18" fill="${shadowFill}"/>`);
    }
    body.push(
      `<rect x="4" y="4" width="72" height="72" rx="18" fill="${frameFill}" stroke="${frameStroke}" stroke-width="${config.strokeWidth}"/>`,
    );
    if (effectiveStyle === 'vintage' || effectiveStyle === 'stamp-seal') {
      body.push(`<rect x="9" y="9" width="62" height="62" rx="14" fill="none" stroke="${accentColor}" stroke-width="1.2" stroke-dasharray="3 2"/>`);
    }
    body.push(
      `<text x="40" y="50" text-anchor="middle" font-family="${escapeXmlText(font.cssFamily)}" font-size="30" font-weight="${font.weight}" letter-spacing="${font.letterSpacingEm}em" fill="${textColor}">${initials}</text>`,
    );
  } else if (config.logoType === 'wordmark') {
    const fontSize = 34;
    const textW = estimateTextWidth(fullWord, fontSize, font.letterSpacingEm);
    contentWidth = Math.max(120, textW + 16);
    contentHeight = config.tagline ? 68 : 50;
    const ruleY = 41;
    const ruleHalf = Math.min(contentWidth * 0.42, Math.max(24, textW * 0.36));
    const ruleSw = Number(Math.max(1, config.strokeWidth * 0.8).toFixed(2));

    body.push(
      `<text x="${contentWidth / 2}" y="33" text-anchor="middle" font-family="${escapeXmlText(font.cssFamily)}" font-size="${fontSize}" font-weight="${font.weight}" letter-spacing="${font.letterSpacingEm}em" fill="${textColor}">${safePrimary}${safeAccent ? `<tspan fill="${accentTextFill}"> ${safeAccent}</tspan>` : ''}</text>`,
    );
    body.push(
      `<line x1="${(contentWidth / 2 - ruleHalf).toFixed(1)}" y1="${ruleY}" x2="${(contentWidth / 2 + ruleHalf).toFixed(1)}" y2="${ruleY}" stroke="${accentColor}" stroke-width="${ruleSw}" stroke-linecap="round"/>`,
    );
    if (config.tagline) {
      body.push(
        `<text x="${contentWidth / 2}" y="58" text-anchor="middle" font-family="${escapeXmlText(font.cssFamily)}" font-size="11" font-weight="600" letter-spacing="0.22em" fill="${mutedColor}">${safeTagline}</text>`,
      );
    }
  } else if (config.logoType === 'emblem') {
    contentWidth = 140;
    contentHeight = 140;
    const ringColor =
      effectiveStyle === 'gradient'
        ? `url(#${gradId})`
        : effectiveStyle === 'atmospheric'
          ? `url(#${gradId}-atmo)`
          : effectiveStyle === 'neo-brutalist'
            ? config.theme === 'dark'
              ? '#F8FAFC'
              : '#0F172A'
            : config.palette.primary;
    const innerBg = config.theme === 'dark' ? '#0F172A' : '#F8FAFC';

    if (effectiveStyle === 'neo-brutalist') {
      const shadowFill = config.theme === 'dark' ? config.palette.accent : '#0F172A';
      body.push(`<circle cx="74" cy="74" r="64" fill="${shadowFill}"/>`);
    }
    const emblemInnerSw = Number(Math.max(1, config.strokeWidth * 0.45).toFixed(2));
    body.push(`<circle cx="70" cy="70" r="65" fill="${innerBg}" stroke="${ringColor}" stroke-width="${config.strokeWidth}"/>`);
    body.push(`<circle cx="70" cy="70" r="57" fill="none" stroke="${accentColor}" stroke-width="${emblemInnerSw}" stroke-dasharray="${effectiveStyle === 'vintage' || effectiveStyle === 'stamp-seal' ? '3 2' : 'none'}"/>`);
    if (config.lockup === 'icon-only') {
      body.push(`<g transform="translate(38, 38)">${renderStyledIcon(icon, effectiveStyle, config, gradId)}</g>`);
    } else {
      body.push(`<g transform="translate(46, 22) scale(0.75)">${renderStyledIcon(icon, effectiveStyle, config, gradId)}</g>`);
      body.push(
        `<text x="70" y="96" text-anchor="middle" font-family="${escapeXmlText(font.cssFamily)}" font-size="15" font-weight="${font.weight}" letter-spacing="0.1em" fill="${textColor}">${escapeXmlText(config.brandName.slice(0, 12))}</text>`,
      );
      if (config.tagline) {
        body.push(
          `<text x="70" y="113" text-anchor="middle" font-family="${escapeXmlText(font.cssFamily)}" font-size="8.5" font-weight="600" letter-spacing="0.16em" fill="${mutedColor}">${escapeXmlText(config.tagline.slice(0, 18))}</text>`,
        );
      }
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
        `<text x="${contentWidth / 2}" y="100" text-anchor="middle" font-family="${escapeXmlText(font.cssFamily)}" font-size="${fontSize}" font-weight="${font.weight}" letter-spacing="${font.letterSpacingEm}em" fill="${textColor}">${safePrimary}${safeAccent ? `<tspan fill="${accentTextFill}"> ${safeAccent}</tspan>` : ''}</text>`,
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
        `<text x="${iconSize + gap}" y="${textY}" text-anchor="start" font-family="${escapeXmlText(font.cssFamily)}" font-size="${fontSize}" font-weight="${font.weight}" letter-spacing="${font.letterSpacingEm}em" fill="${textColor}">${safePrimary}${safeAccent ? `<tspan fill="${accentTextFill}"> ${safeAccent}</tspan>` : ''}</text>`,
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
    anim.hitBoxMarkup,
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
