import { describe, expect, it } from 'vitest';
import {
  assertSafeSvgOutput,
  escapeXmlText,
  renderLogoSvg,
  sanitizeBrandText,
  sanitizeHexColor,
  sanitizeSvgId,
} from '../src/index.js';

describe('Security & XSS Sanitizer', () => {
  it('escapes XML special characters and strips control chars', () => {
    const out = escapeXmlText('A&B <"Test"> \'1\'\u0000');
    expect(out).toBe('A&amp;B &lt;&quot;Test&quot;&gt; &#39;1&#39;');
  });

  it('sanitizes SVG IDs safely', () => {
    expect(sanitizeSvgId('123bad id!@#')).toBe('lf-123bad-id');
    expect(sanitizeSvgId('   ')).toBe('lf-id');
    expect(sanitizeSvgId('my_logo-1')).toBe('my_logo-1');
  });

  it('rejects CSS/URL injection in hex colors', () => {
    expect(sanitizeHexColor('#abc', '#000000')).toBe('#AABBCC');
    expect(sanitizeHexColor('red; background:url(javascript:alert(1))', '#123456')).toBe('#123456');
  });

  it('strips HTML/script tags from brand text', () => {
    expect(sanitizeBrandText('<script>alert(1)</script>LogoForge')).toBe('alert(1)LogoForge');
    expect(sanitizeBrandText('  <b>Brand</b>   Name  ')).toBe('Brand Name');
  });

  it('neutralizes XSS payloads in renderLogoSvg and passes assertSafeSvgOutput', () => {
    const res = renderLogoSvg({
      brandName: '"><script>alert(1)</script>',
      brandAccent: 'onload=alert(2)',
      tagline: 'javascript:alert(3)',
      idPrefix: 'bad"id',
    });
    const safety = assertSafeSvgOutput(res.svg);
    expect(safety.safe).toBe(true);
    expect(safety.violations).toEqual([]);
    expect(res.svg).not.toContain('<script');
  });
});
