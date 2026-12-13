/**
 * Screen & UI Asset Presets Exporter (iOS, Android, Desktop, Social, Lockups).
 *
 * Generates safe-zone padded PNG assets ready for app stores, desktop launchers,
 * circular social avatars, and light/dark website headers.
 */

import { normalizeLogoConfig, type LockupLayout, type LogoConfig, type ThemeMode } from '../types/logo.js';
import { exportRasterImage } from './raster-exporters.js';

export type UiAssetPresetId =
  | 'ios-180'
  | 'ios-1024'
  | 'android-192'
  | 'android-512'
  | 'desktop-256'
  | 'desktop-512'
  | 'social-avatar-800'
  | 'lockup-dark-1024'
  | 'lockup-light-1024';

export type UiAssetCategory = 'app-icon' | 'social' | 'lockup';

export interface UiAssetPreset {
  id: UiAssetPresetId;
  label: string;
  platform: string;
  category: UiAssetCategory;
  width: number;
  height: number;
  paddingRatio: number;
  transparent: boolean;
  lockupOverride?: LockupLayout;
  themeOverride?: ThemeMode;
  filename: string;
}

export interface UiAssetExportResult {
  preset: UiAssetPreset;
  filename: string;
  mimeType: 'image/png';
  bytes: Uint8Array;
  dataUrl: string;
  width: number;
  height: number;
}

export const UI_ASSET_PRESETS: readonly UiAssetPreset[] = [
  {
    id: 'ios-180',
    label: 'iOS App Icon (180px)',
    platform: 'iOS Home Screen',
    category: 'app-icon',
    width: 180,
    height: 180,
    paddingRatio: 0.14,
    transparent: false,
    lockupOverride: 'icon-only',
    filename: 'ios-app-icon-180.png',
  },
  {
    id: 'ios-1024',
    label: 'iOS App Store (1024px)',
    platform: 'App Store Connect',
    category: 'app-icon',
    width: 1024,
    height: 1024,
    paddingRatio: 0.14,
    transparent: false,
    lockupOverride: 'icon-only',
    filename: 'ios-app-store-1024.png',
  },
  {
    id: 'android-192',
    label: 'Android Launcher (192px)',
    platform: 'Android Adaptive',
    category: 'app-icon',
    width: 192,
    height: 192,
    paddingRatio: 0.18,
    transparent: false,
    lockupOverride: 'icon-only',
    filename: 'android-icon-192.png',
  },
  {
    id: 'android-512',
    label: 'Google Play (512px)',
    platform: 'Play Store Listing',
    category: 'app-icon',
    width: 512,
    height: 512,
    paddingRatio: 0.18,
    transparent: false,
    lockupOverride: 'icon-only',
    filename: 'android-play-512.png',
  },
  {
    id: 'desktop-256',
    label: 'Desktop App (256px)',
    platform: 'Windows / macOS / Linux',
    category: 'app-icon',
    width: 256,
    height: 256,
    paddingRatio: 0.12,
    transparent: true,
    lockupOverride: 'icon-only',
    filename: 'desktop-icon-256.png',
  },
  {
    id: 'desktop-512',
    label: 'Desktop HiDPI (512px)',
    platform: 'Tauri / Electron Bundle',
    category: 'app-icon',
    width: 512,
    height: 512,
    paddingRatio: 0.12,
    transparent: true,
    lockupOverride: 'icon-only',
    filename: 'desktop-icon-512.png',
  },
  {
    id: 'social-avatar-800',
    label: 'Social Avatar (800px)',
    platform: 'X, GitHub, Discord, LinkedIn',
    category: 'social',
    width: 800,
    height: 800,
    paddingRatio: 0.2,
    transparent: false,
    lockupOverride: 'icon-only',
    filename: 'social-avatar-800.png',
  },
  {
    id: 'lockup-dark-1024',
    label: 'Dark Mode Lockup',
    platform: 'Dark Headers & Banners',
    category: 'lockup',
    width: 1024,
    height: 512,
    paddingRatio: 0.12,
    transparent: false,
    themeOverride: 'dark',
    filename: 'lockup-dark-1024x512.png',
  },
  {
    id: 'lockup-light-1024',
    label: 'Light Mode Lockup',
    platform: 'Light Headers & Docs',
    category: 'lockup',
    width: 1024,
    height: 512,
    paddingRatio: 0.12,
    transparent: false,
    themeOverride: 'light',
    filename: 'lockup-light-1024x512.png',
  },
];

/** Exports a single safe-zone padded UI/Social/App asset by preset ID. */
export async function exportUiAsset(
  rawConfig: Partial<LogoConfig>,
  presetId: UiAssetPresetId,
): Promise<UiAssetExportResult> {
  const preset = UI_ASSET_PRESETS.find((p) => p.id === presetId);
  if (!preset) {
    throw new Error(`Unknown UI asset preset: ${presetId}`);
  }

  const base = normalizeLogoConfig(rawConfig);
  const effectiveTheme = preset.themeOverride ?? base.theme;
  const effectiveLockup = preset.lockupOverride ?? base.lockup;
  const effectiveConfig: LogoConfig = {
    ...base,
    theme: effectiveTheme,
    lockup: effectiveLockup,
    clearSpaceRatio: effectiveLockup === 'icon-only' ? 0.1 : base.clearSpaceRatio,
    animation: { ...base.animation, enabled: false },
  };

  const backgroundColor = preset.transparent
    ? null
    : effectiveTheme === 'dark'
      ? effectiveConfig.palette.backgroundDark
      : effectiveConfig.palette.backgroundLight;

  const raster = await exportRasterImage(effectiveConfig, {
    format: 'png',
    width: preset.width,
    height: preset.height,
    paddingRatio: preset.paddingRatio,
    backgroundColor,
    filenameSuffix: preset.id,
  });

  return {
    preset,
    filename: preset.filename,
    mimeType: 'image/png',
    bytes: raster.bytes,
    dataUrl: raster.dataUrl,
    width: preset.width,
    height: preset.height,
  };
}

/** Exports all 9 Screen & UI Asset presets sequentially. */
export async function exportAllUiAssets(
  rawConfig: Partial<LogoConfig>,
  onProgress?: (completed: number, total: number, label: string) => void,
): Promise<UiAssetExportResult[]> {
  const results: UiAssetExportResult[] = [];
  for (let i = 0; i < UI_ASSET_PRESETS.length; i += 1) {
    const preset = UI_ASSET_PRESETS[i];
    if (!preset) continue;
    onProgress?.(i, UI_ASSET_PRESETS.length, preset.label);
    results.push(await exportUiAsset(rawConfig, preset.id));
  }
  onProgress?.(UI_ASSET_PRESETS.length, UI_ASSET_PRESETS.length, 'Complete');
  return results;
}
