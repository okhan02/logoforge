import { describe, expect, it } from 'vitest';
import {
  STRAIGHT_VOXEL_CAMERA,
  buildBrandKitStaticEntries,
  buildFaviconIco,
  buildLogoVoxelMesh,
  buildZipArchive,
  computeCrc32,
  ensureContrastColor,
  exportStaticVectorSvg,
  exportVectorEps,
  exportVectorPdf,
  generateBrandStyleGuideHtml,
  getContrastRatio,
  prepareSvgForCanvas,
  renderLogoSvg,
} from '../src/index.js';

function indexOfSubarray(haystack: Uint8Array, needle: Uint8Array, start = 0): number {
  outer: for (let i = start; i <= haystack.length - needle.length; i += 1) {
    for (let j = 0; j < needle.length; j += 1) {
      if (haystack[i + j] !== needle[j]) continue outer;
    }
    return i;
  }
  return -1;
}

describe('Deliverables Engine (v0.5.0)', () => {
  describe('Vector Exporters (SVG, PDF, EPS)', () => {
    it('exports valid %PDF-1.4 with exact UTF-8 byte xref offsets and right-side-up Y coordinates', () => {
      const pdf = exportVectorPdf({
        brandName: 'NOVA',
        brandAccent: 'FORGE',
        style: 'gradient',
      });

      const text = new TextDecoder().decode(pdf.bytes);
      expect(text.startsWith('%PDF-1.4\n')).toBe(true);
      expect(text.endsWith('%%EOF\n')).toBe(true);
      expect(text).toContain('/MediaBox [0 0 ');
      expect(text).toContain('(NOVA) Tj');

      // Verify every xref entry offset matches exact UTF-8 byte position of `<n> 0 obj`
      const xrefMatch = /xref\n0 (\d+)\n([\s\S]*?)trailer\n/.exec(text);
      expect(xrefMatch).not.toBeNull();
      const count = Number.parseInt(xrefMatch![1]!, 10);
      const lines = xrefMatch![2]!.trim().split('\n');
      expect(lines.length).toBe(count);

      const enc = new TextEncoder();
      for (let objNum = 1; objNum < count; objNum += 1) {
        const line = lines[objNum]!;
        const recordedOffset = Number.parseInt(line.slice(0, 10), 10);
        const actualOffset = indexOfSubarray(pdf.bytes, enc.encode(`${objNum} 0 obj\n`));
        expect(recordedOffset).toBe(actualOffset);
      }

      // Verify startxref points to the exact byte offset of `xref\n`
      const startXrefMatch = /startxref\n(\d+)\n%%EOF/.exec(text);
      expect(startXrefMatch).not.toBeNull();
      const recordedXref = Number.parseInt(startXrefMatch![1]!, 10);
      const actualXref = indexOfSubarray(pdf.bytes, enc.encode('xref\n'));
      expect(recordedXref).toBe(actualXref);
    });

    it('exports valid %!PS-Adobe-3.0 EPSF-3.0 with %%BoundingBox and %%EOF', () => {
      const eps = exportVectorEps({
        brandName: 'APEX',
        style: 'minimalist',
      });

      const content = eps.content ?? '';
      expect(content.startsWith('%!PS-Adobe-3.0 EPSF-3.0')).toBe(true);
      expect(content).toContain(`%%BoundingBox: 0 0 ${Math.ceil(eps.width)} ${Math.ceil(eps.height)}`);
      expect(content).toContain('%%EOF');
      expect(content).toContain('(APEX) ashow');
    });

    it('uses matching 16-bit pixel SVG geometry when voxel-3d is active', () => {
      const svg = exportStaticVectorSvg({
        brandName: 'VOX',
        style: 'voxel-3d',
      });
      const pdf = exportVectorPdf({
        brandName: 'VOX',
        style: 'voxel-3d',
      });
      const eps = exportVectorEps({
        brandName: 'VOX',
        style: 'voxel-3d',
      });

      expect(svg.content).toContain('shape-rendering="crispEdges"');
      expect(svg.note).toContain('16-Bit Pixel');
      expect(pdf.note).toContain('16-Bit Pixel');
      expect(eps.note).toContain('16-Bit Pixel');
    });

    it('produces distinct matching geometry, brand text, and RGB colors when icon and palette change', () => {
      const leafPdf = exportVectorPdf({
        brandName: 'VERDANT',
        brandAccent: 'CO',
        iconId: 'leaf-shield',
        style: 'minimalist',
        palette: {
          primary: '#10B981',
          secondary: '#047857',
          accent: '#F59E0B',
          textDark: '#0F172A',
          textLight: '#F8FAFC',
          backgroundDark: '#081024',
          backgroundLight: '#FFFFFF',
        },
      });
      const shieldPdf = exportVectorPdf({
        brandName: 'IRON',
        brandAccent: 'GATE',
        iconId: 'crest-shield',
        style: 'minimalist',
        palette: {
          primary: '#EF4444',
          secondary: '#991B1B',
          accent: '#F59E0B',
          textDark: '#0F172A',
          textLight: '#F8FAFC',
          backgroundDark: '#081024',
          backgroundLight: '#FFFFFF',
        },
      });

      const leafPdfText = new TextDecoder().decode(leafPdf.bytes);
      const shieldPdfText = new TextDecoder().decode(shieldPdf.bytes);
      expect(leafPdfText).toContain('(VERDANT) Tj');
      expect(leafPdfText).toContain('( CO) Tj');
      // #10B981 -> (16/255, 185/255, 129/255) = 0.0627 0.7255 0.5059
      expect(leafPdfText).toContain('0.0627 0.7255 0.5059 rg');
      expect(shieldPdfText).toContain('(IRON) Tj');
      // #EF4444 -> (239/255, 68/255, 68/255) = 0.9373 0.2667 0.2667
      expect(shieldPdfText).toContain('0.9373 0.2667 0.2667 rg');
      expect(leafPdfText).not.toBe(shieldPdfText);

      const leafEps = exportVectorEps({
        brandName: 'VERDANT',
        brandAccent: 'CO',
        iconId: 'leaf-shield',
        style: 'minimalist',
        palette: {
          primary: '#10B981',
          secondary: '#047857',
          accent: '#F59E0B',
          textDark: '#0F172A',
          textLight: '#F8FAFC',
          backgroundDark: '#081024',
          backgroundLight: '#FFFFFF',
        },
      });
      expect(leafEps.content).toContain('0.0627 0.7255 0.5059 setrgbcolor');
      expect(leafEps.content).toContain('(VERDANT)');
    });

    it('emits full-page dark backdrop rectangle in PDF and EPS when includeBackdrop is true', () => {
      const pdf = exportVectorPdf(
        { brandName: 'NIGHT', theme: 'dark' },
        { includeBackdrop: true },
      );
      const pdfText = new TextDecoder().decode(pdf.bytes);
      // #081024 -> (8/255, 16/255, 36/255) = 0.0314 0.0627 0.1412
      expect(pdfText).toContain('0.0314 0.0627 0.1412 rg');
      expect(pdfText).toContain(`0 0 ${pdf.width} ${pdf.height} re f`);

      const eps = exportVectorEps(
        { brandName: 'NIGHT', theme: 'dark' },
        { includeBackdrop: true },
      );
      expect(eps.content).toContain('0.0314 0.0627 0.1412 setrgbcolor fill');
      expect(eps.content).toContain(`0 0 moveto ${eps.width} 0 lineto`);
    });
  });

  describe('16-Bit Pixel Text Word Spacing & Light-Mode Outline', () => {
    it('separates primary and accent words by 4 pixel units and skips dark outline on Light Mode text', () => {
      const lightWordmark = renderLogoSvg({
        brandName: 'Pan',
        brandAccent: 'Jao',
        logoType: 'wordmark',
        style: 'pixel-16bit',
        theme: 'light',
        pixelOutline: true,
        pixelBevel: false,
      });

      // Light mode wordmark text should NOT emit #0F172A outline around #0F172A letters,
      // and should be wider due to the 4-unit word gap (unit=4 -> 16px gap).
      const rects = [...lightWordmark.svg.matchAll(/<rect x="(\d+)"[^>]*fill="([^"]+)"/g)];
      expect(rects.length).toBeGreaterThan(0);

      // Find max X of primary (#0F172A) and min X of accent (not #0F172A)
      const primaryXs = rects.filter((m) => m[2] === '#0F172A').map((m) => Number(m[1]));
      const accentXs = rects.filter((m) => m[2] !== '#0F172A').map((m) => Number(m[1]));
      const maxPrimaryX = Math.max(...primaryXs);
      const minAccentX = Math.min(...accentXs);
      // Primary glyph ends at maxPrimaryX + 4 (unit=4), so gap >= 4 * 4 = 16px
      expect(minAccentX - (maxPrimaryX + 4)).toBeGreaterThanOrEqual(16);
    });
  });

  describe('Raster & Binary favicon.ico Helpers', () => {
    it('builds a valid binary .ico with 16x16, 32x32, and 48x48 PNG frames', () => {
      const fakePng = (tag: number) =>
        new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, tag]);

      const ico = buildFaviconIco([
        { size: 16, pngBytes: fakePng(16) },
        { size: 32, pngBytes: fakePng(32) },
        { size: 48, pngBytes: fakePng(48) },
      ]);

      const view = new DataView(ico.buffer, ico.byteOffset, ico.byteLength);
      expect(view.getUint16(0, true)).toBe(0); // reserved
      expect(view.getUint16(2, true)).toBe(1); // ICO type
      expect(view.getUint16(4, true)).toBe(3); // 3 frames

      const sizes = [16, 32, 48];
      for (let i = 0; i < 3; i += 1) {
        const entry = 6 + i * 16;
        expect(ico[entry]).toBe(sizes[i]);
        expect(ico[entry + 1]).toBe(sizes[i]);
        const len = view.getUint32(entry + 8, true);
        const offset = view.getUint32(entry + 12, true);
        expect(len).toBe(9);
        // Verify PNG magic signature at the entry's offset
        expect(ico[offset]).toBe(0x89);
        expect(ico[offset + 1]).toBe(0x50);
        expect(ico[offset + 2]).toBe(0x4e);
        expect(ico[offset + 3]).toBe(0x47);
        expect(ico[offset + 8]).toBe(sizes[i]);
      }
    });

    it('ensures explicit width and height attributes in prepareSvgForCanvas', () => {
      const raw = '<svg viewBox="0 0 100 50"><rect width="10" height="10"/></svg>';
      const prepared = prepareSvgForCanvas(raw, 512, 256);
      expect(prepared).toContain('xmlns="http://www.w3.org/2000/svg"');
      expect(prepared).toContain('width="512"');
      expect(prepared).toContain('height="256"');
    });
  });

  describe('Brand Style Guide HTML', () => {
    it('generates offline print-ready HTML and strictly neutralizes XSS payloads', () => {
      const guide = generateBrandStyleGuideHtml({
        brandName: '<script>alert(1)</script>NOVA',
        brandAccent: 'LABS" onload="alert(2)',
        tagline: 'javascript:alert(3) BUILD',
      });

      expect(guide.filename).toBe('brand-style-guide.html');
      expect(guide.html).toContain('@media print');
      expect(guide.html).toContain('Primary &amp; Responsive Lockups');
      expect(guide.html).toContain('Light &amp; Dark Mode Variants');
      expect(guide.html).toContain('Color Specifications (Hex, RGB, RGBA, CMYK)');
      expect(guide.html).toContain('Typography Specimen');
      expect(guide.html).toContain("Usage Do's &amp; Don'ts");

      // Zero XSS or external network requests (excluding standard SVG xmlns URI)
      expect(guide.html).not.toMatch(/<script\b/i);
      expect(guide.html).not.toMatch(/\sonload\s*=/i);
      expect(guide.html).not.toMatch(/javascript\s*:/i);
      expect(guide.html.replace(/http:\/\/www\.w3\.org\/2000\/svg/g, '')).not.toMatch(
        /https?:\/\//i,
      );

      // Print fidelity: inline SVG swatches, print-color-adjust, valid CSS font quotes, preserved .stage-dark
      expect(guide.html).toContain('<rect width="280" height="56" fill="#38BDF8"/>');
      expect(guide.html).toContain('print-color-adjust: exact');
      expect(guide.html).toContain("font-family: 'Inter'");
      expect(guide.html).not.toMatch(/<style>[\s\S]*&#39;[\s\S]*<\/style>/);
      expect(guide.html).toContain('background: #081024 !important;');
    });
  });

  describe('Smart Light-Mode Contrast', () => {
    it('darkens bright yellow accents on white backgrounds to meet WCAG AA (>= 4.5:1)', () => {
      const adjusted = ensureContrastColor('#FDE047', '#FFFFFF', 4.5);
      expect(getContrastRatio(adjusted, '#FFFFFF')).toBeGreaterThanOrEqual(4.5);

      const rendered = renderLogoSvg({
        brandName: 'SOLAR',
        brandAccent: 'BEAM',
        theme: 'light',
        style: 'minimalist',
        palette: {
          primary: '#38BDF8',
          secondary: '#6366F1',
          accent: '#FDE047',
          textDark: '#0F172A',
          textLight: '#F8FAFC',
          backgroundDark: '#081024',
          backgroundLight: '#FFFFFF',
        },
      });
      const tspanMatch = /<tspan fill="(#[0-9A-F]{6})"> BEAM<\/tspan>/.exec(rendered.svg);
      expect(tspanMatch).not.toBeNull();
      expect(getContrastRatio(tspanMatch![1]!, '#FFFFFF')).toBeGreaterThanOrEqual(4.5);
    });
  });

  describe('ZIP Archive & CRC-32', () => {
    it('matches IEEE 802.3 CRC-32 standard test vector', () => {
      const bytes = new TextEncoder().encode('123456789');
      expect(computeCrc32(bytes)).toBe(0xcbf43926);
    });

    it('builds a Windows-compatible ZIP archive with UTF-8 flag and sanitized paths', () => {
      const payload = new TextEncoder().encode('Hello LogoForge!');
      const zip = buildZipArchive([
        { path: '../01-vectors/logo.txt', data: payload, modifiedAt: new Date(2026, 11, 10, 12, 0, 0) },
      ]);

      const view = new DataView(zip.buffer, zip.byteOffset, zip.byteLength);
      // Local File Header signature
      expect(view.getUint32(0, true)).toBe(0x04034b50);
      // UTF-8 flag (0x0800)
      expect(view.getUint16(6, true)).toBe(0x0800);
      // STORE method (0)
      expect(view.getUint16(8, true)).toBe(0);
      // Sanitized path (no `..`)
      const nameLen = view.getUint16(26, true);
      const nameStr = new TextDecoder().decode(zip.slice(30, 30 + nameLen));
      expect(nameStr).toBe('01-vectors/logo.txt');

      // Central Directory & End of Central Directory signatures
      const eocdOffset = zip.byteLength - 22;
      expect(view.getUint32(eocdOffset, true)).toBe(0x06054b50);
      expect(view.getUint16(eocdOffset + 8, true)).toBe(1);
    });

    it('creates static Brand Kit entries for vectors, code snippets, and style guide', () => {
      const entries = buildBrandKitStaticEntries({ brandName: 'FORGE' });
      const paths = entries.map((e) => e.path);
      expect(paths.some((p) => p.startsWith('01-vectors/') && p.endsWith('.pdf'))).toBe(true);
      expect(paths.some((p) => p.startsWith('01-vectors/') && p.endsWith('.eps'))).toBe(true);
      expect(paths.some((p) => p.startsWith('05-code-snippets/') && p.endsWith('.jsx'))).toBe(true);
      expect(paths).toContain('brand-style-guide.html');
    });
  });

  describe('Straight Static Exports, Stroke Width Wiring & Dark-Mode Contrast', () => {
    it('strips animation transforms from static exports and uses straight yaw:0 pitch:0 camera for voxel rasters', () => {
      expect(STRAIGHT_VOXEL_CAMERA).toEqual({ yaw: 0, pitch: 0, zoom: 1 });

      const staticSvg = exportStaticVectorSvg({
        brandName: 'STATIC',
        style: 'gradient',
        animation: { enabled: true, mode: 'hover', speed: 2, particles: true, loopBuild: false },
      });
      expect(staticSvg.content).not.toContain('<style>');
      expect(staticSvg.content).not.toContain('logoforge-art');

      const staticPdf = exportVectorPdf({
        brandName: 'STATIC',
        animation: { enabled: true, mode: 'idle', speed: 1.5, particles: true, loopBuild: false },
      });
      expect(staticPdf.bytes.byteLength).toBeGreaterThan(200);
    });

    it('wires strokeWidth visibly across line-art, geometric, vintage, minimalist, and emblem SVG outputs', () => {
      for (const style of ['line-art', 'geometric', 'vintage', 'minimalist'] as const) {
        const thin = renderLogoSvg({ brandName: 'STROKE', style, strokeWidth: 1 });
        const thick = renderLogoSvg({ brandName: 'STROKE', style, strokeWidth: 5 });
        expect(thin.svg).not.toBe(thick.svg);
      }

      const emblemThin = renderLogoSvg({ brandName: 'CREST', logoType: 'emblem', strokeWidth: 1 });
      const emblemThick = renderLogoSvg({ brandName: 'CREST', logoType: 'emblem', strokeWidth: 5 });
      expect(emblemThin.svg).toContain('stroke-width="1"');
      expect(emblemThick.svg).toContain('stroke-width="5"');
    });

    it('uses light text (#F8FAFC) on dark backgrounds (#081024) in Dark Mode SVG and Voxel meshes', () => {
      const darkSvg = renderLogoSvg({
        brandName: 'NIGHT',
        theme: 'dark',
        style: 'minimalist',
      });
      expect(darkSvg.svg).toContain('fill="#F8FAFC"');

      const darkVoxel = buildLogoVoxelMesh({
        brandName: 'NIGHT',
        theme: 'dark',
        style: 'voxel-3d',
      });
      expect(darkVoxel.voxels.some((v) => v.role === 'text' && v.color === '#F8FAFC')).toBe(true);
    });

    it('exports valid PDF, EPS, and Brand Style Guide for 2026 styles, fonts, and symbols', () => {
      const styles = ['atmospheric', 'neo-brutalist', 'stamp-seal'] as const;
      const icons = ['compass-rose', 'saturn-planet', 'pulse-wave', 'alpine-ridge'] as const;

      for (let i = 0; i < styles.length; i += 1) {
        const cfg = {
          brandName: 'TREND',
          brandAccent: '2026',
          style: styles[i]!,
          iconId: icons[i]!,
          pixelIconId: icons[i]!,
          fontId: 'utilitarian-mono',
        };
        const pdf = exportVectorPdf(cfg);
        const eps = exportVectorEps(cfg);
        const guide = generateBrandStyleGuideHtml(cfg);

        const pdfText = new TextDecoder().decode(pdf.bytes);
        expect(pdfText.startsWith('%PDF-1.4\n')).toBe(true);
        expect(pdfText.endsWith('%%EOF\n')).toBe(true);
        expect(eps.content?.startsWith('%!PS-Adobe-3.0 EPSF-3.0')).toBe(true);
        expect(eps.content).toContain('%%EOF');
        expect(guide.html).toContain('Utilitarian Mono');
      }

      const ridgePdf = exportVectorPdf({
        brandName: 'ALPINE',
        style: 'stamp-seal',
        iconId: 'alpine-ridge',
      });
      expect(ridgePdf.bytes.byteLength).toBeGreaterThan(200);
    });
  });
});
