/**
 * Pure-TypeScript CRC-32 ZIP Archive Builder & 1-Click Brand Kit Bundler.
 *
 * Packages all vectors, rasters, favicons, app/social icons, offline code snippets,
 * and `brand-style-guide.html` into `<brand>-brand-kit.zip` with zero dependencies.
 *
 * Safeguard #3 (Windows-Compatible ZIP):
 * - Standard little-endian Local File Header (`0x04034b50`), Central Directory
 *   (`0x02014b50`), and End of Central Directory (`0x06054b50`)
 * - Valid MS-DOS date and time fields
 * - UTF-8 filename flag (`0x0800`) on every entry
 */

import { exportLogoCode, type CodeExportFormat } from '../exporters/code-exporters.js';
import { sanitizeFilename } from '../security/sanitizer.js';
import { normalizeLogoConfig, type LogoConfig } from '../types/logo.js';
import { generateBrandStyleGuideHtml } from './brand-guide.js';
import { exportFaviconSet, exportRasterImage } from './raster-exporters.js';
import { exportAllUiAssets } from './ui-assets.js';
import {
  buildDeliverableBaseName,
  exportStaticVectorSvg,
  exportVectorEps,
  exportVectorPdf,
} from './vector-exporters.js';

export interface ZipEntry {
  path: string;
  data: Uint8Array | string;
  modifiedAt?: Date;
}

export interface BrandKitZipResult {
  filename: string;
  mimeType: 'application/zip';
  bytes: Uint8Array;
  fileCount: number;
}

const UTF8_ENCODER = new TextEncoder();

/** Precomputed IEEE 802.3 CRC-32 lookup table (`0xEDB88320`). */
const CRC32_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i += 1) {
    let c = i;
    for (let k = 0; k < 8; k += 1) {
      c = (c & 1) !== 0 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

/** Computes standard IEEE 802.3 CRC-32 checksum for a byte buffer. */
export function computeCrc32(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i += 1) {
    const byte = bytes[i] ?? 0;
    const tableVal = CRC32_TABLE[(crc ^ byte) & 0xff] ?? 0;
    crc = tableVal ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function normalizeZipPath(rawPath: string): string {
  const segments = rawPath
    .replace(/\\/g, '/')
    .split('/')
    .map((s) => s.trim())
    .filter((s) => s.length > 0 && s !== '.' && s !== '..');
  return segments.join('/') || 'file.bin';
}

function toDosDateTime(date: Date): { dosTime: number; dosDate: number } {
  const year = Math.max(1980, Math.min(2107, date.getFullYear()));
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const hours = date.getHours();
  const minutes = date.getMinutes();
  const seconds = Math.floor(date.getSeconds() / 2);

  const dosTime = ((hours & 0x1f) << 11) | ((minutes & 0x3f) << 5) | (seconds & 0x1f);
  const dosDate = (((year - 1980) & 0x7f) << 9) | ((month & 0x0f) << 5) | (day & 0x1f);
  return { dosTime, dosDate };
}

/**
 * Builds a standard uncompressed (STORE method `0`) ZIP archive in memory.
 * Fully compatible with Windows File Explorer, macOS Archive Utility, and `unzip`.
 */
export function buildZipArchive(entries: readonly ZipEntry[]): Uint8Array {
  const localRecords: Array<{
    nameBytes: Uint8Array;
    dataBytes: Uint8Array;
    crc: number;
    dosTime: number;
    dosDate: number;
    localHeaderOffset: number;
    localHeader: Uint8Array;
  }> = [];

  let offset = 0;
  const fallbackDate = new Date();

  for (const entry of entries) {
    const cleanPath = normalizeZipPath(entry.path);
    const nameBytes = UTF8_ENCODER.encode(cleanPath);
    const dataBytes =
      typeof entry.data === 'string' ? UTF8_ENCODER.encode(entry.data) : entry.data;
    const crc = computeCrc32(dataBytes);
    const { dosTime, dosDate } = toDosDateTime(entry.modifiedAt ?? fallbackDate);

    // Local File Header (30 bytes + filename)
    const localHeader = new Uint8Array(30 + nameBytes.byteLength);
    const lv = new DataView(localHeader.buffer);
    lv.setUint32(0, 0x04034b50, true); // Local file header signature
    lv.setUint16(4, 20, true); // Version needed to extract (2.0)
    lv.setUint16(6, 0x0800, true); // General purpose bit flag: UTF-8 filename
    lv.setUint16(8, 0, true); // Compression method: 0 (STORE)
    lv.setUint16(10, dosTime, true);
    lv.setUint16(12, dosDate, true);
    lv.setUint32(14, crc, true);
    lv.setUint32(18, dataBytes.byteLength, true);
    lv.setUint32(22, dataBytes.byteLength, true);
    lv.setUint16(26, nameBytes.byteLength, true);
    lv.setUint16(28, 0, true); // Extra field length
    localHeader.set(nameBytes, 30);

    localRecords.push({
      nameBytes,
      dataBytes,
      crc,
      dosTime,
      dosDate,
      localHeaderOffset: offset,
      localHeader,
    });

    offset += localHeader.byteLength + dataBytes.byteLength;
  }

  const centralDirOffset = offset;
  const centralHeaders: Uint8Array[] = [];
  let centralDirSize = 0;

  for (const rec of localRecords) {
    const cd = new Uint8Array(46 + rec.nameBytes.byteLength);
    const cv = new DataView(cd.buffer);
    cv.setUint32(0, 0x02014b50, true); // Central directory signature
    cv.setUint16(4, 20, true); // Version made by
    cv.setUint16(6, 20, true); // Version needed to extract
    cv.setUint16(8, 0x0800, true); // UTF-8 filename flag
    cv.setUint16(10, 0, true); // Compression method: STORE
    cv.setUint16(12, rec.dosTime, true);
    cv.setUint16(14, rec.dosDate, true);
    cv.setUint32(16, rec.crc, true);
    cv.setUint32(20, rec.dataBytes.byteLength, true);
    cv.setUint32(24, rec.dataBytes.byteLength, true);
    cv.setUint16(28, rec.nameBytes.byteLength, true);
    cv.setUint16(30, 0, true); // Extra field length
    cv.setUint16(32, 0, true); // File comment length
    cv.setUint16(34, 0, true); // Disk number start
    cv.setUint16(36, 0, true); // Internal file attributes
    cv.setUint32(38, 0, true); // External file attributes
    cv.setUint32(42, rec.localHeaderOffset, true);
    cd.set(rec.nameBytes, 46);

    centralHeaders.push(cd);
    centralDirSize += cd.byteLength;
  }

  // End of Central Directory Record (22 bytes)
  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(4, 0, true);
  ev.setUint16(6, 0, true);
  ev.setUint16(8, localRecords.length, true);
  ev.setUint16(10, localRecords.length, true);
  ev.setUint32(12, centralDirSize, true);
  ev.setUint32(16, centralDirOffset, true);
  ev.setUint16(20, 0, true);

  const totalSize = centralDirOffset + centralDirSize + eocd.byteLength;
  const archive = new Uint8Array(totalSize);
  let pos = 0;

  for (const rec of localRecords) {
    archive.set(rec.localHeader, pos);
    pos += rec.localHeader.byteLength;
    archive.set(rec.dataBytes, pos);
    pos += rec.dataBytes.byteLength;
  }

  for (const cd of centralHeaders) {
    archive.set(cd, pos);
    pos += cd.byteLength;
  }

  archive.set(eocd, pos);
  return archive;
}

/**
 * Builds all synchronous (DOM-free) Brand Kit entries:
 * `01-vectors/`, `05-code-snippets/`, and `brand-style-guide.html`.
 */
export function buildBrandKitStaticEntries(rawConfig?: Partial<LogoConfig>): ZipEntry[] {
  const config = normalizeLogoConfig(rawConfig);
  const svg = exportStaticVectorSvg(config);
  const pdf = exportVectorPdf(config, { includeBackdrop: config.theme === 'dark' });
  const eps = exportVectorEps(config, { includeBackdrop: config.theme === 'dark' });
  const darkSvg = exportStaticVectorSvg({ ...config, theme: 'dark' });
  const lightSvg = exportStaticVectorSvg({ ...config, theme: 'light' });

  const entries: ZipEntry[] = [
    { path: `01-vectors/${svg.filename}`, data: svg.bytes },
    { path: `01-vectors/${pdf.filename}`, data: pdf.bytes },
    { path: `01-vectors/${eps.filename}`, data: eps.bytes },
    { path: '01-vectors/variant-dark.svg', data: darkSvg.bytes },
    { path: '01-vectors/variant-light.svg', data: lightSvg.bytes },
  ];

  const codeFormats: CodeExportFormat[] = [
    'svg',
    'html',
    'react',
    'vue',
    'desktop-tauri',
    'desktop-electron',
    'desktop-qt',
  ];

  for (const format of codeFormats) {
    const res = exportLogoCode(config, format);
    entries.push({
      path: `05-code-snippets/${res.filename}`,
      data: res.code,
    });
  }

  const guide = generateBrandStyleGuideHtml(config);
  entries.push({
    path: guide.filename,
    data: guide.bytes,
  });

  return entries;
}

/**
 * Builds the complete 1-Click `<brand>-brand-kit.zip` archive in the browser,
 * including vectors, high-DPI rasters, multi-size favicons, app/social icons,
 * offline code snippets, and `brand-style-guide.html`.
 */
export async function buildBrandKitZip(
  rawConfig?: Partial<LogoConfig>,
  onProgress?: (step: string, current: number, total: number) => void,
): Promise<BrandKitZipResult> {
  const config = normalizeLogoConfig(rawConfig);
  const totalSteps = 5;

  onProgress?.('Generating vectors, code snippets & Brand Style Guide...', 1, totalSteps);
  const entries = buildBrandKitStaticEntries(config);

  onProgress?.('Rendering high-DPI PNG, WebP & JPG rasters...', 2, totalSteps);
  for (const size of [512, 1024, 2048] as const) {
    const png = await exportRasterImage(config, {
      format: 'png',
      width: size,
      filenameSuffix: `${size}px`,
    });
    entries.push({ path: `02-rasters/${png.filename}`, data: png.bytes });
  }
  const webp = await exportRasterImage(config, {
    format: 'webp',
    width: 1024,
    filenameSuffix: '1024px',
  });
  entries.push({ path: `02-rasters/${webp.filename}`, data: webp.bytes });

  const jpg = await exportRasterImage(config, {
    format: 'jpg',
    width: 1024,
    filenameSuffix: '1024px',
  });
  entries.push({ path: `02-rasters/${jpg.filename}`, data: jpg.bytes });

  onProgress?.('Building multi-size favicon.ico & PNG favicons...', 3, totalSteps);
  const favicons = await exportFaviconSet(config);
  entries.push({ path: `03-web-and-favicons/${favicons.ico.filename}`, data: favicons.ico.bytes });
  for (const png of favicons.pngs) {
    entries.push({ path: `03-web-and-favicons/${png.filename}`, data: png.bytes });
  }

  onProgress?.('Rendering iOS, Android, Desktop, Social & Lockup assets...', 4, totalSteps);
  const uiAssets = await exportAllUiAssets(config);
  for (const asset of uiAssets) {
    entries.push({ path: `04-app-and-social/${asset.filename}`, data: asset.bytes });
  }

  onProgress?.('Packaging ZIP archive...', 5, totalSteps);
  const bytes = buildZipArchive(entries);

  return {
    filename: sanitizeFilename(buildDeliverableBaseName(config, 'brand-kit'), 'zip'),
    mimeType: 'application/zip',
    bytes,
    fileCount: entries.length,
  };
}
