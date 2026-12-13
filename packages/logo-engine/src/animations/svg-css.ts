/**
 * Pure-CSS SVG Animation Generator (Zero JavaScript).
 *
 * Generates scoped `<style>` keyframes and an optional clipped shimmer overlay
 * embedded directly inside standalone `.svg` exports. Respects `speed` (`0.25x`–`2.5x`)
 * and `@media (prefers-reduced-motion: reduce)`.
 */

import type { LogoConfig } from '../types/logo.js';

export interface SvgAnimationMarkup {
  styleBlock: string;
  rootClass: string;
  artClass: string;
  hitBoxMarkup: string;
  overlayMarkup: string;
}

/** Formats a duration in seconds scaled inversely by animation speed. */
function scaledDuration(baseSeconds: number, speed: number): string {
  const safeSpeed = Math.min(2.5, Math.max(0.25, speed));
  const seconds = Math.round((baseSeconds / safeSpeed) * 100) / 100;
  return `${seconds}s`;
}

/**
 * Builds scoped Pure-CSS animation `<style>` and shimmer overlay markup
 * for a given `LogoConfig` and SVG `viewBox` dimensions.
 */
export function buildSvgAnimationMarkup(
  config: LogoConfig,
  totalWidth: number,
  totalHeight: number,
): SvgAnimationMarkup {
  if (!config.animation.enabled) {
    return {
      styleBlock: '',
      rootClass: '',
      artClass: '',
      hitBoxMarkup: '',
      overlayMarkup: '',
    };
  }

  const p = config.idPrefix;
  const rootClass = `${p}-root`;
  const artClass = `${p}-art`;
  const gleamClass = `${p}-gleam`;
  const clipId = `${p}-clip`;
  const gleamGradId = `${p}-gleam-grad`;

  const { mode, speed, loopBuild } = config.animation;
  const sweepDist = Math.round(totalWidth + totalHeight);

  let modeCss = '';
  let includeGleam = false;
  let hitBoxMarkup = '';

  if (mode === 'idle') {
    includeGleam = true;
    const floatDur = scaledDuration(3.6, speed);
    const gleamDur = scaledDuration(4.2, speed);
    modeCss = `
      .${artClass} {
        transform-box: fill-box;
        transform-origin: center center;
        animation: ${p}-float ${floatDur} ease-in-out infinite;
      }
      .${gleamClass} {
        animation: ${p}-gleam ${gleamDur} ease-in-out infinite;
      }
      @keyframes ${p}-float {
        0%, 100% { transform: translateY(0px); }
        50% { transform: translateY(-4px); }
      }
      @keyframes ${p}-gleam {
        0%, 58% { transform: translateX(-${sweepDist}px) skewX(-22deg); opacity: 0; }
        65% { opacity: 0.55; }
        100% { transform: translateX(${sweepDist}px) skewX(-22deg); opacity: 0; }
      }
    `;
  } else if (mode === 'build') {
    const buildDur = scaledDuration(1.4, speed);
    const iter = loopBuild ? 'infinite' : '1';
    const fillMode = loopBuild ? 'both' : 'forwards';
    modeCss = `
      .${artClass} {
        transform-box: fill-box;
        transform-origin: center center;
        animation: ${p}-build ${buildDur} cubic-bezier(0.22, 1, 0.36, 1) ${iter} ${fillMode};
      }
      @keyframes ${p}-build {
        0% { opacity: 0; transform: scale(0.84) translateY(10px); }
        100% { opacity: 1; transform: scale(1) translateY(0px); }
      }
    `;
  } else if (mode === 'showcase') {
    includeGleam = true;
    const pulseDur = scaledDuration(2.2, speed);
    const gleamDur = scaledDuration(2.2, speed);
    modeCss = `
      .${artClass} {
        transform-box: fill-box;
        transform-origin: center center;
        animation: ${p}-showcase ${pulseDur} ease-in-out infinite;
      }
      .${gleamClass} {
        animation: ${p}-gleam ${gleamDur} linear infinite;
      }
      @keyframes ${p}-showcase {
        0%, 100% { transform: scale(1); filter: brightness(1); }
        50% { transform: scale(1.045); filter: brightness(1.14); }
      }
      @keyframes ${p}-gleam {
        0% { transform: translateX(-${sweepDist}px) skewX(-22deg); opacity: 0; }
        25% { opacity: 0.7; }
        75% { opacity: 0.7; }
        100% { transform: translateX(${sweepDist}px) skewX(-22deg); opacity: 0; }
      }
    `;
  } else {
    // 'hover' mode: static at rest, springs to life smoothly on hover/focus without edge flicker
    includeGleam = true;
    const hoverDur = scaledDuration(0.45, speed);
    const gleamDur = scaledDuration(1.1, speed);
    hitBoxMarkup = `<rect x="0" y="0" width="${totalWidth}" height="${totalHeight}" fill="transparent" pointer-events="all"/>`;
    modeCss = `
      .${rootClass} {
        cursor: pointer;
        overflow: visible;
      }
      .${artClass} {
        pointer-events: none;
        transform-box: fill-box;
        transform-origin: center center;
        will-change: transform, filter;
        transition: transform ${hoverDur} cubic-bezier(0.22, 1, 0.36, 1), filter ${hoverDur} ease;
      }
      .${gleamClass} {
        opacity: 0;
        transform: translateX(-${sweepDist}px) skewX(-22deg);
      }
      .${rootClass}:hover .${artClass},
      .${rootClass}:focus-visible .${artClass} {
        transform: translateY(-4px) scale(1.05);
        filter: brightness(1.1);
      }
      .${rootClass}:hover .${gleamClass},
      .${rootClass}:focus-visible .${gleamClass} {
        animation: ${p}-hover-gleam ${gleamDur} ease-out 1 forwards;
      }
      @keyframes ${p}-hover-gleam {
        0% { transform: translateX(-${sweepDist}px) skewX(-22deg); opacity: 0; }
        30% { opacity: 0.65; }
        100% { transform: translateX(${sweepDist}px) skewX(-22deg); opacity: 0; }
      }
    `;
  }

  const styleBlock = [
    '<style>',
    modeCss.trim(),
    `@media (prefers-reduced-motion: reduce) { .${artClass}, .${gleamClass} { animation: none !important; transition: none !important; transform: none !important; opacity: 1 !important; } }`,
    '</style>',
  ].join('');

  const overlayMarkup = includeGleam
    ? `<defs><clipPath id="${clipId}"><rect x="0" y="0" width="${totalWidth}" height="${totalHeight}" rx="8"/></clipPath><linearGradient id="${gleamGradId}" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stop-color="#FFFFFF" stop-opacity="0"/><stop offset="50%" stop-color="#FFFFFF" stop-opacity="0.55"/><stop offset="100%" stop-color="#FFFFFF" stop-opacity="0"/></linearGradient></defs><g clip-path="url(#${clipId})" pointer-events="none"><rect class="${gleamClass}" x="0" y="-20" width="${Math.max(24, Math.round(totalWidth * 0.22))}" height="${totalHeight + 40}" fill="url(#${gleamGradId})"/></g>`
    : '';

  return {
    styleBlock,
    rootClass,
    artClass,
    hitBoxMarkup,
    overlayMarkup,
  };
}
