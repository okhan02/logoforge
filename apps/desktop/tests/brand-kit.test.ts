import { UI_ASSET_PRESETS, buildBrandKitStaticEntries } from '@logoforge/logo-engine';
import { describe, expect, it } from 'vitest';
import { formatByteSize } from '../src/utils/exportHelpers';

describe('Brand Kit Studio Integration (v0.5.0)', () => {
  it('formats byte sizes cleanly for UI status messages', () => {
    expect(formatByteSize(512)).toBe('512 B');
    expect(formatByteSize(2048)).toBe('2.0 KB');
    expect(formatByteSize(2 * 1024 * 1024)).toBe('2.00 MB');
  });

  it('exposes all 9 Screen & UI Asset presets including iOS, Android, Desktop, Social, and Lockups', () => {
    const ids = UI_ASSET_PRESETS.map((p) => p.id);
    expect(ids).toContain('ios-180');
    expect(ids).toContain('ios-1024');
    expect(ids).toContain('android-192');
    expect(ids).toContain('android-512');
    expect(ids).toContain('desktop-256');
    expect(ids).toContain('desktop-512');
    expect(ids).toContain('social-avatar-800');
    expect(ids).toContain('lockup-dark-1024');
    expect(ids).toContain('lockup-light-1024');
  });

  it('generates static Brand Kit entries ready for ZIP bundling', () => {
    const entries = buildBrandKitStaticEntries({ brandName: 'STUDIO' });
    expect(entries.length).toBe(13);
  });
});
