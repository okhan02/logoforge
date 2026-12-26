import { describe, expect, it } from 'vitest';
import {
  assertSafeSvgOutput,
  escapeJsComment,
  escapeXmlText,
  renderLogoSvg,
  sanitizeBrandText,
  sanitizeFilename,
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

  it('prefixes reserved Windows device names and strips traversal in sanitizeFilename', () => {
    expect(sanitizeFilename('CON', 'svg')).toBe('lf-con.svg');
    expect(sanitizeFilename('prn', 'pdf')).toBe('lf-prn.pdf');
    expect(sanitizeFilename('AUX', 'png')).toBe('lf-aux.png');
    expect(sanitizeFilename('nul', 'html')).toBe('lf-nul.html');
    expect(sanitizeFilename('COM1', 'eps')).toBe('lf-com1.eps');
    expect(sanitizeFilename('LPT9', 'jsx')).toBe('lf-lpt9.jsx');
    expect(sanitizeFilename('../../etc/passwd', 'svg')).toBe('etc-passwd.svg');
  });

  it('iteratively strips nested tags and unsafe URI schemes in sanitizeBrandText', () => {
    expect(sanitizeBrandText('<<script>alert(1)</script>Logo')).not.toContain('<');
    expect(sanitizeBrandText('vbscript:msgbox(1) Brand')).not.toMatch(/vbscript:/i);
    expect(sanitizeBrandText('data:text/html,<svg>Brand')).not.toMatch(/data\s*:\s*text\/html/i);
  });

  it('rejects iframe, embed, object, vbscript, and data:text/html in assertSafeSvgOutput', () => {
    const payloads = [
      '<svg><iframe src="x"></iframe></svg>',
      '<svg><embed src="x"/></svg>',
      '<svg><object data="x"></object></svg>',
      '<svg><a href="vbscript:msgbox(1)">x</a></svg>',
      '<svg><a href="data:text/html,<script>alert(1)</script>">x</a></svg>',
    ];
    for (const payload of payloads) {
      expect(assertSafeSvgOutput(payload).safe).toBe(false);
    }
  });

  it('escapes block comment breakout sequences and newlines in escapeJsComment', () => {
    const escaped = escapeJsComment('Acme */ alert(1); /*\nLine2');
    expect(escaped).not.toContain('*/');
    expect(escaped).not.toContain('\n');
    expect(escaped).toBe('Acme *\\/ alert(1); /* Line2');
  });
});
