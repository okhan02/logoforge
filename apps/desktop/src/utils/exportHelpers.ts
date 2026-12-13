/**
 * Studio UI Animation & Offline Code Export Helpers.
 */

import type { AnimationMode, CodeExportFormat } from '@logoforge/logo-engine';

export interface AnimationModeCardMeta {
  id: AnimationMode;
  title: string;
  badge: string;
  description: string;
}

export interface StudioExportTabMeta {
  id: 'svg' | 'html' | 'react' | 'vue' | 'desktop';
  label: string;
  defaultFormat: CodeExportFormat;
}

/** Returns the 4 interactive Animation Mode cards shown in Animation Mode. */
export function getAnimationModeCards(): AnimationModeCardMeta[] {
  return [
    {
      id: 'idle',
      title: 'Classic Idle',
      badge: 'idle',
      description: 'Gentle floating motion + subtle shimmer sweep.',
    },
    {
      id: 'build',
      title: 'Reveal / Build',
      badge: 'build',
      description: 'Smooth entrance assembly with Replay & Auto-Loop.',
    },
    {
      id: 'showcase',
      title: 'Showcase Loop',
      badge: 'showcase',
      description: 'Energetic pulse / 360° 3D turntable spotlight.',
    },
    {
      id: 'hover',
      title: 'Interactive Hover',
      badge: 'hover',
      description: 'Calm at rest; springs to life when hovered.',
    },
  ];
}

/** Returns the 5 tabs for the Live Offline Code Exporter dock. */
export function getStudioExportTabs(): StudioExportTabMeta[] {
  return [
    { id: 'svg', label: 'Standalone SVG', defaultFormat: 'svg' },
    { id: 'html', label: 'Standalone HTML / JS', defaultFormat: 'html' },
    { id: 'react', label: 'React / JSX', defaultFormat: 'react' },
    { id: 'vue', label: 'Vue', defaultFormat: 'vue' },
    { id: 'desktop', label: 'Desktop Embeds', defaultFormat: 'desktop-tauri' },
  ];
}

/** Triggers a 100% offline client-side file download via Blob URL. */
export function downloadTextFile(filename: string, content: string, mimeType: string): void {
  const blob = new Blob([content], { type: `${mimeType};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

/** Triggers a 100% offline client-side binary file download (PDF, PNG, ICO, ZIP, etc.). */
export function downloadBinaryFile(filename: string, bytes: Uint8Array, mimeType: string): void {
  const copy = new Uint8Array(bytes);
  const blob = new Blob([copy], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

/** Formats a byte count into a human-readable KB / MB string. */
export function formatByteSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return '0 B';
  if (bytes < 1024) return `${Math.round(bytes)} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

/**
 * Copies text to the clipboard using `navigator.clipboard` with a safe
 * off-screen `<textarea>` + `execCommand('copy')` fallback for restricted contexts.
 */
export async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to legacy textarea copy fallback
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.left = '-9999px';
    textarea.style.top = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}
