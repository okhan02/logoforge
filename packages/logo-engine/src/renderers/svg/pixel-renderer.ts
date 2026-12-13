/**
 * 16-Bit Pixel Art SVG Renderer.
 *
 * Renders crisp `shape-rendering="crispEdges"` pixel-grid SVG sprites and
 * built-in 5x7 bitmap pixel typography, with optional 1px dark outline and
 * 16-bit top-left highlight / bottom-right shadow bevels.
 */

import { buildSvgAnimationMarkup } from '../../animations/svg-css.js';
import { ensureContrastColor, shiftHexLightness } from '../../colors/conversions.js';
import { getPixelIconById } from '../../icons/pixel-icons.js';
import { assertSafeSvgOutput, escapeXmlText } from '../../security/sanitizer.js';
import { textToPixelGrid } from '../../typography/pixel-font.js';
import type { LogoConfig, SvgRenderResult } from '../../types/logo.js';

interface PixelCell {
  x: number;
  y: number;
  color: string;
}

/**
 * Collects `(x, y, color)` cells from a 16x16 `PixelIconDef` grid.
 */
function collectIconPixels(config: LogoConfig): {
  width: number;
  height: number;
  cells: PixelCell[];
} {
  const icon = getPixelIconById(config.pixelIconId || config.iconId);
  const cells: PixelCell[] = [];
  const paletteMap: Record<string, string> = {
    '1': config.palette.primary,
    '2': config.palette.secondary,
    '3': config.palette.accent,
  };

  for (let y = 0; y < icon.grid.length; y += 1) {
    const row = icon.grid[y] ?? '';
    for (let x = 0; x < row.length; x += 1) {
      const ch = row[x] ?? '.';
      const color = paletteMap[ch];
      if (color) {
        cells.push({ x, y, color });
      }
    }
  }

  return { width: 16, height: 16, cells };
}

/**
 * Extracts 1-3 initials for Lettermark mode.
 */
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

/**
 * Renders a set of logical pixel cells into `<rect>` elements with optional
 * 1px outline and 16-bit bevel highlights/shadows.
 */
function renderPixelCellsToSvg(
  cells: PixelCell[],
  unitSize: number,
  offsetX: number,
  offsetY: number,
  outline: boolean,
  bevel: boolean,
  outlineColor: string,
): string {
  const occupied = new Set<string>(cells.map((c) => `${c.x},${c.y}`));
  const parts: string[] = [];

  // Optional 1px outline around exterior edges
  if (outline) {
    const outlineCoords = new Set<string>();
    const dirs: Array<[number, number]> = [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ];
    for (const cell of cells) {
      for (const [dx, dy] of dirs) {
        const key = `${cell.x + dx},${cell.y + dy}`;
        if (!occupied.has(key)) {
          outlineCoords.add(key);
        }
      }
    }
    for (const coord of outlineCoords) {
      const [xs, ys] = coord.split(',');
      const x = Number(xs);
      const y = Number(ys);
      parts.push(
        `<rect x="${offsetX + x * unitSize}" y="${offsetY + y * unitSize}" width="${unitSize}" height="${unitSize}" fill="${outlineColor}"/>`,
      );
    }
  }

  // Main pixel body + optional 16-bit bevel strips
  const bevelSize = Math.max(1, Math.floor(unitSize / 4));
  for (const cell of cells) {
    const px = offsetX + cell.x * unitSize;
    const py = offsetY + cell.y * unitSize;
    parts.push(`<rect x="${px}" y="${py}" width="${unitSize}" height="${unitSize}" fill="${cell.color}"/>`);

    if (bevel && unitSize >= 4) {
      const hi = shiftHexLightness(cell.color, 18);
      const sh = shiftHexLightness(cell.color, -18);
      parts.push(`<rect x="${px}" y="${py}" width="${unitSize}" height="${bevelSize}" fill="${hi}" opacity="0.65"/>`);
      parts.push(`<rect x="${px}" y="${py + unitSize - bevelSize}" width="${unitSize}" height="${bevelSize}" fill="${sh}" opacity="0.65"/>`);
    }
  }

  return parts.join('');
}

/**
 * Renders a complete 16-Bit Pixel Art SVG logo for any of the 6 logo types
 * and 3 responsive lockups (`horizontal`, `stacked`, `icon-only`).
 */
export function renderPixelLogoSvg(config: LogoConfig): SvgRenderResult {
  const unit = 4;
  const outlineColor = config.theme === 'dark' ? '#040814' : '#0F172A';
  const textColor =
    config.theme === 'dark'
      ? config.palette.textLight
      : ensureContrastColor(config.palette.textDark, config.palette.backgroundLight, 4.5);
  const accentColor =
    config.theme === 'dark'
      ? config.palette.accent
      : ensureContrastColor(config.palette.accent, config.palette.backgroundLight, 4.5);

  const iconData = collectIconPixels(config);
  const fullText = config.brandAccent
    ? `${config.brandName} ${config.brandAccent}`.trim()
    : config.brandName;

  const isWordmark = config.logoType === 'wordmark';
  const isLettermark = config.logoType === 'lettermark';
  const isEmblem = config.logoType === 'emblem';
  const isPictorialOrAbstract =
    config.logoType === 'pictorial' || config.logoType === 'abstract';
  const isCombinationIconOnly =
    config.logoType === 'combination' && config.lockup === 'icon-only';

  let contentWidth = 0;
  let contentHeight = 0;
  const bodyParts: string[] = [];

  if (isPictorialOrAbstract || isCombinationIconOnly) {
    const cells = [...iconData.cells];
    let pad = 0;
    if (config.logoType === 'abstract') {
      // Frame abstract marks with 4 geometric accent corner brackets
      pad = 2;
      const maxC = 16 + pad * 2 - 1;
      const shifted = cells.map((c) => ({ x: c.x + pad, y: c.y + pad, color: c.color }));
      cells.length = 0;
      cells.push(...shifted);
      const corners: Array<[number, number]> = [
        [0, 0], [1, 0], [0, 1],
        [maxC, 0], [maxC - 1, 0], [maxC, 1],
        [0, maxC], [1, maxC], [0, maxC - 1],
        [maxC, maxC], [maxC - 1, maxC], [maxC, maxC - 1],
      ];
      for (const [cx, cy] of corners) {
        cells.push({ x: cx, y: cy, color: accentColor });
      }
    }
    const gridDim = 16 + pad * 2;
    contentWidth = gridDim * unit;
    contentHeight = gridDim * unit;
    bodyParts.push(
      renderPixelCellsToSvg(
        cells,
        unit,
        0,
        0,
        config.pixelOutline,
        config.pixelBevel,
        outlineColor,
      ),
    );
  } else if (isLettermark) {
    const initials = getInitials(config.brandName);
    const textGrid = textToPixelGrid(initials, 1);
    const frameW = Math.max(16, textGrid.width + 6);
    const frameH = 15;
    const frameCells: PixelCell[] = [];

    // Pixel crest frame
    for (let x = 0; x < frameW; x += 1) {
      frameCells.push({ x, y: 0, color: config.palette.primary });
      frameCells.push({ x, y: frameH - 1, color: config.palette.secondary });
    }
    for (let y = 1; y < frameH - 1; y += 1) {
      frameCells.push({ x: 0, y, color: config.palette.primary });
      frameCells.push({ x: frameW - 1, y, color: config.palette.secondary });
    }

    const tx = Math.floor((frameW - textGrid.width) / 2);
    const ty = Math.floor((frameH - textGrid.height) / 2);
    for (const p of textGrid.pixels) {
      frameCells.push({ x: tx + p.x, y: ty + p.y, color: textColor });
    }

    contentWidth = frameW * unit;
    contentHeight = frameH * unit;
    bodyParts.push(
      renderPixelCellsToSvg(
        frameCells,
        unit,
        0,
        0,
        config.pixelOutline,
        config.pixelBevel,
        outlineColor,
      ),
    );
  } else if (isWordmark) {
    const primaryGrid = textToPixelGrid(config.brandName, 1);
    const accentGrid = config.brandAccent ? textToPixelGrid(config.brandAccent, 1) : null;
    const primaryCells: PixelCell[] = primaryGrid.pixels.map((p) => ({
      x: p.x,
      y: p.y,
      color: textColor,
    }));
    const gapCols = accentGrid ? 4 : 0;
    const accentCells: PixelCell[] = accentGrid
      ? accentGrid.pixels.map((p) => ({
          x: primaryGrid.width + gapCols + p.x,
          y: p.y,
          color: accentColor,
        }))
      : [];

    const totalCols = primaryGrid.width + (accentGrid ? gapCols + accentGrid.width : 0);
    contentWidth = Math.max(16, totalCols * unit);
    contentHeight = 7 * unit;
    bodyParts.push(
      renderPixelCellsToSvg(
        [...primaryCells, ...accentCells],
        unit,
        0,
        0,
        config.theme === 'dark' ? config.pixelOutline : false,
        config.pixelBevel,
        outlineColor,
      ),
    );
  } else if (isEmblem) {
    // Pixel badge enclosing icon (compact in icon-only, or icon + short wordmark)
    const compactEmblem = config.lockup === 'icon-only';
    const textGrid = compactEmblem ? null : textToPixelGrid(fullText.slice(0, 10), 1);
    const innerW = Math.max(iconData.width, textGrid ? textGrid.width : 0) + 6;
    const innerH = compactEmblem
      ? iconData.height + 6
      : iconData.height + (textGrid?.height ?? 0) + 7;
    const badgeCells: PixelCell[] = [];

    for (let x = 1; x < innerW - 1; x += 1) {
      badgeCells.push({ x, y: 0, color: config.palette.primary });
      badgeCells.push({ x, y: innerH - 1, color: config.palette.secondary });
    }
    for (let y = 1; y < innerH - 1; y += 1) {
      badgeCells.push({ x: 0, y, color: config.palette.primary });
      badgeCells.push({ x: innerW - 1, y, color: config.palette.secondary });
    }

    const ix = Math.floor((innerW - iconData.width) / 2);
    const iy = compactEmblem ? 3 : 2;
    for (const c of iconData.cells) {
      badgeCells.push({ x: ix + c.x, y: iy + c.y, color: c.color });
    }
    if (textGrid) {
      const tx = Math.floor((innerW - textGrid.width) / 2);
      const ty = 3 + iconData.height + 1;
      for (const p of textGrid.pixels) {
        badgeCells.push({ x: tx + p.x, y: ty + p.y, color: textColor });
      }
    }

    contentWidth = innerW * unit;
    contentHeight = innerH * unit;
    bodyParts.push(
      renderPixelCellsToSvg(
        badgeCells,
        unit,
        0,
        0,
        config.pixelOutline,
        config.pixelBevel,
        outlineColor,
      ),
    );
  } else {
    // Combination Mark (Horizontal or Stacked)
    const primaryGrid = textToPixelGrid(config.brandName, 1);
    const accentGrid = config.brandAccent ? textToPixelGrid(config.brandAccent, 1) : null;
    const textCells: PixelCell[] = [
      ...primaryGrid.pixels.map((p) => ({ x: p.x, y: p.y, color: textColor })),
      ...(accentGrid
        ? accentGrid.pixels.map((p) => ({
            x: primaryGrid.width + 4 + p.x,
            y: p.y,
            color: accentColor,
          }))
        : []),
    ];
    const textCols = primaryGrid.width + (accentGrid ? 4 + accentGrid.width : 0);
    const textOutline = config.theme === 'dark' ? config.pixelOutline : false;

    if (config.lockup === 'stacked') {
      const totalCols = Math.max(iconData.width, textCols);
      const iconOffX = Math.floor(((totalCols - iconData.width) * unit) / 2);
      const textOffX = Math.floor(((totalCols - textCols) * unit) / 2);
      const textOffY = (iconData.height + 3) * unit;

      contentWidth = totalCols * unit;
      contentHeight = (iconData.height + 3 + 7) * unit;
      bodyParts.push(
        renderPixelCellsToSvg(
          iconData.cells,
          unit,
          iconOffX,
          0,
          config.pixelOutline,
          config.pixelBevel,
          outlineColor,
        ),
      );
      bodyParts.push(
        renderPixelCellsToSvg(
          textCells,
          unit,
          textOffX,
          textOffY,
          textOutline,
          config.pixelBevel,
          outlineColor,
        ),
      );
    } else {
      // Horizontal
      const gapPx = 3 * unit;
      const iconW = iconData.width * unit;
      const iconH = iconData.height * unit;
      const textH = 7 * unit;
      const textOffY = Math.floor((iconH - textH) / 2);

      contentWidth = iconW + gapPx + textCols * unit;
      contentHeight = iconH;
      bodyParts.push(
        renderPixelCellsToSvg(
          iconData.cells,
          unit,
          0,
          0,
          config.pixelOutline,
          config.pixelBevel,
          outlineColor,
        ),
      );
      bodyParts.push(
        renderPixelCellsToSvg(
          textCells,
          unit,
          iconW + gapPx,
          textOffY,
          textOutline,
          config.pixelBevel,
          outlineColor,
        ),
      );
    }
  }

  const clearSpacePx = Math.max(8, Math.round(Math.min(contentWidth, contentHeight) * config.clearSpaceRatio));
  const totalWidth = contentWidth + clearSpacePx * 2;
  const totalHeight = contentHeight + clearSpacePx * 2;
  const anim = buildSvgAnimationMarkup(config, totalWidth, totalHeight);
  const rootClassAttr = anim.rootClass ? ` class="${anim.rootClass}"` : '';
  const artGroupOpen = anim.artClass
    ? `<g class="${anim.artClass}"><g transform="translate(${clearSpacePx}, ${clearSpacePx})">`
    : `<g transform="translate(${clearSpacePx}, ${clearSpacePx})">`;
  const artGroupClose = anim.artClass ? '</g></g>' : '</g>';

  const svg = [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${totalWidth} ${totalHeight}" width="${totalWidth}" height="${totalHeight}"${rootClassAttr} shape-rendering="crispEdges" role="img" aria-label="${escapeXmlText(config.brandName)}">`,
    anim.styleBlock,
    anim.hitBoxMarkup,
    artGroupOpen,
    ...bodyParts,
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
    effectiveStyle: 'pixel-16bit',
  };
}
