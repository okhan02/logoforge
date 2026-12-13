import {
  UI_ASSET_PRESETS,
  buildBrandKitZip,
  exportFaviconSet,
  exportRasterImage,
  exportStaticVectorSvg,
  exportUiAsset,
  exportVectorEps,
  exportVectorPdf,
  generateBrandStyleGuideHtml,
  renderLogoSvg,
  type FaviconSetResult,
  type LogoConfig,
  type UiAssetPresetId,
} from '@logoforge/logo-engine';
import {
  Archive,
  BookOpen,
  CheckCircle2,
  Download,
  ExternalLink,
  FileCode2,
  FolderOpen,
  Image as ImageIcon,
  Loader2,
  Package,
  Smartphone,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { downloadBinaryFile, downloadTextFile, formatByteSize } from '../utils/exportHelpers';

interface ExportBrandKitModalProps {
  open: boolean;
  config: LogoConfig;
  uiTheme: 'dark' | 'light';
  onClose: () => void;
}

type ModalTab = 'vector-raster' | 'app-social' | 'style-guide' | 'full-zip';
type ExportVariant = 'match' | 'light' | 'dark-backdrop';

const TABS: Array<{ id: ModalTab; label: string; icon: typeof FileCode2 }> = [
  { id: 'vector-raster', label: 'Vector & Raster', icon: ImageIcon },
  { id: 'app-social', label: 'App & Social Kit', icon: Smartphone },
  { id: 'style-guide', label: 'Brand Style Guide', icon: BookOpen },
  { id: 'full-zip', label: 'Full Brand Kit (.zip)', icon: Archive },
];

/**
 * Deliverables & Brand Kit Exporter Modal (`v0.5.0`).
 * Provides 100% offline downloads for Vector (SVG/PDF/EPS), Raster (PNG/WebP/JPG/ICO),
 * App & Social Icons, Brand Style Guide HTML, and the 1-Click Complete Brand Kit ZIP.
 */
export function ExportBrandKitModal({
  open,
  config,
  uiTheme,
  onClose,
}: ExportBrandKitModalProps) {
  const isDark = uiTheme === 'dark';
  const [activeTab, setActiveTab] = useState<ModalTab>('vector-raster');
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [zipProgress, setZipProgress] = useState<{ step: string; current: number; total: number } | null>(null);
  const [exportVariant, setExportVariant] = useState<ExportVariant>(
    config.theme === 'dark' ? 'light' : 'match',
  );
  const [faviconBadge, setFaviconBadge] = useState(false);
  const [faviconPreview, setFaviconPreview] = useState<FaviconSetResult | null>(null);

  const variantConfig = useMemo<LogoConfig>(() => {
    if (exportVariant === 'light') return { ...config, theme: 'light' };
    if (exportVariant === 'dark-backdrop') return { ...config, theme: 'dark' };
    return config;
  }, [config, exportVariant]);

  const useDarkVectorBackdrop =
    exportVariant === 'dark-backdrop' ||
    (exportVariant === 'match' && variantConfig.theme === 'dark');

  const staticSvg = useMemo(() => exportStaticVectorSvg(variantConfig), [variantConfig]);
  const brandGuide = useMemo(() => generateBrandStyleGuideHtml(config), [config]);
  const iconOnlySvg = useMemo(
    () =>
      renderLogoSvg({
        ...config,
        style: config.style === 'voxel-3d' ? 'pixel-16bit' : config.style,
        lockup: 'icon-only',
        animation: { ...config.animation, enabled: false },
      }).svg,
    [config],
  );
  const darkLockupSvg = useMemo(
    () =>
      renderLogoSvg({
        ...config,
        style: config.style === 'voxel-3d' ? 'pixel-16bit' : config.style,
        theme: 'dark',
        animation: { ...config.animation, enabled: false },
      }).svg,
    [config],
  );
  const lightLockupSvg = useMemo(
    () =>
      renderLogoSvg({
        ...config,
        style: config.style === 'voxel-3d' ? 'pixel-16bit' : config.style,
        theme: 'light',
        animation: { ...config.animation, enabled: false },
      }).svg,
    [config],
  );

  // Close on Escape
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  // Generate live 16/32/48px favicon previews when modal opens or badge toggle changes
  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    exportFaviconSet(config, { badgeBackground: faviconBadge })
      .then((res) => {
        if (!cancelled) setFaviconPreview(res);
      })
      .catch(() => {
        if (!cancelled) setFaviconPreview(null);
      });
    return () => {
      cancelled = true;
    };
  }, [open, config, faviconBadge]);

  if (!open) return null;

  const runTask = async (key: string, fn: () => Promise<void>) => {
    setBusyKey(key);
    setStatusMessage(null);
    try {
      await fn();
    } catch (err) {
      setStatusMessage(err instanceof Error ? err.message : 'Export failed.');
    } finally {
      setBusyKey(null);
    }
  };

  const handleDownloadSvg = () => {
    downloadTextFile(staticSvg.filename, staticSvg.content ?? '', staticSvg.mimeType);
    setStatusMessage(`Downloaded ${staticSvg.filename} (${formatByteSize(staticSvg.bytes.byteLength)})`);
  };

  const handleDownloadPdf = () => {
    const pdf = exportVectorPdf(variantConfig, { includeBackdrop: useDarkVectorBackdrop });
    downloadBinaryFile(pdf.filename, pdf.bytes, pdf.mimeType);
    setStatusMessage(`Downloaded ${pdf.filename} (${formatByteSize(pdf.bytes.byteLength)})`);
  };

  const handleDownloadEps = () => {
    const eps = exportVectorEps(variantConfig, { includeBackdrop: useDarkVectorBackdrop });
    downloadBinaryFile(eps.filename, eps.bytes, eps.mimeType);
    setStatusMessage(`Downloaded ${eps.filename} (${formatByteSize(eps.bytes.byteLength)})`);
  };

  const handleDownloadRaster = (format: 'png' | 'webp' | 'jpg', size: number) =>
    runTask(`${format}-${size}`, async () => {
      const res = await exportRasterImage(variantConfig, {
        format,
        width: size,
        backgroundColor:
          exportVariant === 'dark-backdrop' ? variantConfig.palette.backgroundDark : undefined,
        filenameSuffix: `${size}px`,
      });
      downloadBinaryFile(res.filename, res.bytes, res.mimeType);
      setStatusMessage(`Downloaded ${res.filename} (${formatByteSize(res.bytes.byteLength)})`);
    });

  const handleDownloadFaviconIco = () =>
    runTask('favicon-ico', async () => {
      const fav = faviconPreview ?? (await exportFaviconSet(config, { badgeBackground: faviconBadge }));
      downloadBinaryFile(fav.ico.filename, fav.ico.bytes, fav.ico.mimeType);
      setStatusMessage(
        `Downloaded favicon.ico with 16px, 32px & 48px frames (${formatByteSize(fav.ico.bytes.byteLength)})`,
      );
    });

  const handleDownloadUiPreset = (presetId: UiAssetPresetId) =>
    runTask(`ui-${presetId}`, async () => {
      const asset = await exportUiAsset(config, presetId);
      downloadBinaryFile(asset.filename, asset.bytes, asset.mimeType);
      setStatusMessage(`Downloaded ${asset.filename} (${formatByteSize(asset.bytes.byteLength)})`);
    });

  const handleOpenPrintableGuide = () => {
    const blob = new Blob([brandGuide.html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    window.open(url, '_blank', 'noopener,noreferrer');
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
  };

  const handleDownloadFullZip = () =>
    runTask('full-zip', async () => {
      setZipProgress({ step: 'Starting Brand Kit bundle...', current: 0, total: 5 });
      const zip = await buildBrandKitZip(config, (step, current, total) => {
        setZipProgress({ step, current, total });
      });
      downloadBinaryFile(zip.filename, zip.bytes, zip.mimeType);
      setZipProgress(null);
      setStatusMessage(
        `Downloaded ${zip.filename} — ${zip.fileCount} files (${formatByteSize(zip.bytes.byteLength)})`,
      );
    });

  const cardClass = isDark
    ? 'rounded-xl border border-slate-800 bg-[#081024] p-4'
    : 'rounded-xl border border-slate-200 bg-slate-50 p-4';

  const btnSecondaryClass = isDark
    ? 'inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-100 transition hover:border-sky-400 disabled:opacity-50'
    : 'inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 transition hover:border-sky-500 disabled:opacity-50';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Export Deliverables and Brand Kit"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-3 backdrop-blur-sm sm:p-5"
    >
      <div
        className={`flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border shadow-2xl ${
          isDark
            ? 'border-slate-700 bg-[#0F172A] text-slate-100'
            : 'border-slate-200 bg-white text-slate-900'
        }`}
      >
        {/* Modal Header */}
        <div
          className={`flex items-center justify-between gap-3 border-b px-5 py-4 ${
            isDark ? 'border-slate-800 bg-[#0B132B]' : 'border-slate-200 bg-slate-50'
          }`}
        >
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
              <Package className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h2 className="truncate text-base font-bold">
                Export Deliverables &amp; Brand Kit
              </h2>
              <p className={`truncate text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                100% offline vectors, high-DPI rasters, favicons, app icons &amp; Brand Style Guide
              </p>
            </div>
          </div>

          <button
            type="button"
            aria-label="Close Brand Kit Exporter"
            onClick={onClose}
            className={`rounded-lg p-1.5 transition ${
              isDark
                ? 'text-slate-400 hover:bg-slate-800 hover:text-white'
                : 'text-slate-500 hover:bg-slate-200 hover:text-slate-900'
            }`}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Tabs */}
        <div
          role="tablist"
          aria-label="Brand Kit Export Categories"
          className={`flex flex-wrap gap-1.5 border-b px-5 py-2.5 ${
            isDark ? 'border-slate-800 bg-[#0B132B]/70' : 'border-slate-200 bg-slate-50'
          }`}
        >
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  active
                    ? 'bg-sky-500/20 text-sky-400 ring-1 ring-sky-500/40'
                    : isDark
                      ? 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                      : 'text-slate-600 hover:bg-slate-200 hover:text-slate-900'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Scrollable Body */}
        <div
          className={`min-w-0 flex-1 overflow-y-auto overflow-x-hidden p-5 ${
            isDark ? 'code-scroll-dark' : 'code-scroll-light'
          }`}
        >
          {config.style === 'voxel-3d' && (
            <div className="mb-4 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-300">
              <strong>3D Voxel Mode Active:</strong> Raster &amp; App Icon exports render your true 3D Voxel Canvas directly, while Vector exports (SVG, PDF, EPS) automatically use the matching crisp 16-Bit Pixel SVG geometry.
            </div>
          )}

          {/* TAB 1: Vector & Raster */}
          {activeTab === 'vector-raster' && (
            <div className="space-y-4">
              {/* Export Variant Selector */}
              <div className={cardClass}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold">Export Variant</h3>
                    <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                      Prevents invisible white text on white PDF/EPS pages.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {(
                      [
                        { id: 'light', label: 'Light Mode (For White Pages)' },
                        { id: 'dark-backdrop', label: 'Dark Mode (With Dark Backdrop)' },
                        { id: 'match', label: 'Match Studio' },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setExportVariant(opt.id)}
                        className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                          exportVariant === opt.id
                            ? 'bg-sky-500/20 text-sky-400 ring-1 ring-sky-500/40'
                            : isDark
                              ? 'bg-slate-900 text-slate-400 hover:text-slate-200'
                              : 'bg-white text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Vectors */}
              <div className={cardClass}>
                <h3 className="mb-1 text-sm font-bold">Print-Ready Vector Exports</h3>
                <p className={`mb-3 text-xs ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                  Infinitely scalable paths for websites, print shops, and Adobe Illustrator.
                </p>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                  <button type="button" onClick={handleDownloadSvg} className={btnSecondaryClass}>
                    <Download className="h-3.5 w-3.5 text-sky-400" />
                    Static SVG (.svg)
                  </button>
                  <button type="button" onClick={handleDownloadPdf} className={btnSecondaryClass}>
                    <Download className="h-3.5 w-3.5 text-emerald-400" />
                    Vector PDF (.pdf)
                  </button>
                  <button type="button" onClick={handleDownloadEps} className={btnSecondaryClass}>
                    <Download className="h-3.5 w-3.5 text-indigo-400" />
                    EPS Vector (.eps)
                  </button>
                </div>
              </div>

              {/* Rasters */}
              <div className={cardClass}>
                <h3 className="mb-1 text-sm font-bold">High-DPI Raster Exports</h3>
                <p className={`mb-3 text-xs ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                  Transparent PNGs for overlays, compact WebP for web performance, and solid-backdrop JPGs.
                </p>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
                  {([512, 1024, 2048] as const).map((sz) => (
                    <button
                      key={`png-${sz}`}
                      type="button"
                      disabled={busyKey !== null}
                      onClick={() => handleDownloadRaster('png', sz)}
                      className={btnSecondaryClass}
                    >
                      {busyKey === `png-${sz}` ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Download className="h-3.5 w-3.5 text-sky-400" />
                      )}
                      PNG {sz}px
                    </button>
                  ))}
                  <button
                    type="button"
                    disabled={busyKey !== null}
                    onClick={() => handleDownloadRaster('webp', 1024)}
                    className={btnSecondaryClass}
                  >
                    {busyKey === 'webp-1024' ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Download className="h-3.5 w-3.5 text-teal-400" />
                    )}
                    WebP 1024px
                  </button>
                  <button
                    type="button"
                    disabled={busyKey !== null}
                    onClick={() => handleDownloadRaster('jpg', 1024)}
                    className={btnSecondaryClass}
                  >
                    {busyKey === 'jpg-1024' ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Download className="h-3.5 w-3.5 text-amber-400" />
                    )}
                    JPG 1024px
                  </button>
                </div>
              </div>

              {/* Favicons */}
              <div className={cardClass}>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="mb-1 text-sm font-bold">Multi-Size Favicon Bundle</h3>
                    <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                      Tightly fits your Icon-Only submark at 16×16, 32×32, and 48×48 inside a single binary <code>favicon.ico</code>.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium">
                      <input
                        type="checkbox"
                        checked={faviconBadge}
                        onChange={(e) => setFaviconBadge(e.target.checked)}
                        className={`h-4 w-4 rounded accent-sky-400 ${isDark ? 'studio-checkbox-dark' : ''}`}
                      />
                      Solid Rounded Badge
                    </label>
                    <button
                      type="button"
                      disabled={busyKey !== null}
                      onClick={handleDownloadFaviconIco}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-sky-500 px-3.5 py-2 text-xs font-bold text-slate-950 transition hover:bg-sky-400 disabled:opacity-50"
                    >
                      {busyKey === 'favicon-ico' ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Download className="h-3.5 w-3.5" />
                      )}
                      Download favicon.ico
                    </button>
                  </div>
                </div>

                {faviconPreview && (
                  <div className="mt-4 flex flex-wrap items-center gap-4">
                    {faviconPreview.pngs.map((item) => (
                      <div
                        key={item.size}
                        className={`flex items-center gap-3 rounded-xl border px-3 py-2 ${
                          isDark ? 'border-slate-800 bg-slate-900/70' : 'border-slate-200 bg-white'
                        }`}
                      >
                        <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-slate-950/60">
                          <img
                            src={item.dataUrl}
                            alt={`${item.size}x${item.size} favicon`}
                            width={item.size}
                            height={item.size}
                            style={{ imageRendering: config.style === 'pixel-16bit' ? 'pixelated' : 'auto' }}
                          />
                        </div>
                        <div>
                          <div className="text-xs font-semibold">{item.size}×{item.size} PNG</div>
                          <button
                            type="button"
                            onClick={() => downloadBinaryFile(item.filename, item.bytes, item.mimeType)}
                            className="mt-0.5 text-[11px] font-semibold text-sky-400 hover:underline"
                          >
                            Download .png
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: App & Social Kit */}
          {activeTab === 'app-social' && (
            <div className="space-y-4">
              {/* Live Circular/Square Avatar & Rounded App Icon Previews */}
              <div className={cardClass}>
                <h3 className="mb-1 text-sm font-bold">Live Safe-Zone Previews</h3>
                <p className={`mb-3 text-xs ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                  Preview how your icon sits inside circular social crops, rounded app icons, and light/dark headers.
                </p>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <div className="flex flex-col items-center gap-2 rounded-xl border border-slate-800 bg-slate-950/60 p-3">
                    <div
                      className="flex h-20 w-20 items-center justify-center rounded-full border border-slate-700 p-3.5"
                      style={{ backgroundColor: config.palette.backgroundDark }}
                      dangerouslySetInnerHTML={{ __html: iconOnlySvg }}
                    />
                    <span className="text-[11px] font-medium text-slate-400">Circular Avatar</span>
                  </div>

                  <div className="flex flex-col items-center gap-2 rounded-xl border border-slate-800 bg-slate-950/60 p-3">
                    <div
                      className="flex h-20 w-20 items-center justify-center rounded-lg border border-slate-700 p-3.5"
                      style={{ backgroundColor: config.palette.backgroundDark }}
                      dangerouslySetInnerHTML={{ __html: iconOnlySvg }}
                    />
                    <span className="text-[11px] font-medium text-slate-400">Square Avatar</span>
                  </div>

                  <div className="flex flex-col items-center gap-2 rounded-xl border border-slate-800 bg-slate-950/60 p-3">
                    <div
                      className="flex h-20 w-20 items-center justify-center rounded-[22%] border border-slate-700 p-3 shadow-inner"
                      style={{ backgroundColor: config.palette.backgroundDark }}
                      dangerouslySetInnerHTML={{ __html: iconOnlySvg }}
                    />
                    <span className="text-[11px] font-medium text-slate-400">Rounded App Icon</span>
                  </div>

                  <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-slate-800 bg-slate-950/60 p-3">
                    <div
                      className="flex h-9 w-full items-center justify-center rounded-md px-2 [&>svg]:max-h-6 [&>svg]:w-auto"
                      style={{ backgroundColor: config.palette.backgroundDark }}
                      dangerouslySetInnerHTML={{ __html: darkLockupSvg }}
                    />
                    <div
                      className="flex h-9 w-full items-center justify-center rounded-md border border-slate-300 px-2 [&>svg]:max-h-6 [&>svg]:w-auto"
                      style={{ backgroundColor: config.palette.backgroundLight }}
                      dangerouslySetInnerHTML={{ __html: lightLockupSvg }}
                    />
                    <span className="text-[11px] font-medium text-slate-400">Light / Dark Lockups</span>
                  </div>
                </div>
              </div>

              {/* Preset Downloads */}
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                {UI_ASSET_PRESETS.map((preset) => (
                  <div
                    key={preset.id}
                    className={`flex items-center justify-between gap-2 rounded-xl border p-3 ${
                      isDark ? 'border-slate-800 bg-[#081024]' : 'border-slate-200 bg-slate-50'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="truncate text-xs font-bold">{preset.label}</div>
                      <div className={`truncate text-[11px] ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                        {preset.platform} &middot; {preset.width}×{preset.height}
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={busyKey !== null}
                      onClick={() => handleDownloadUiPreset(preset.id)}
                      className={btnSecondaryClass}
                    >
                      {busyKey === `ui-${preset.id}` ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Download className="h-3.5 w-3.5 text-emerald-400" />
                      )}
                      PNG
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: Brand Style Guide */}
          {activeTab === 'style-guide' && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                  Self-contained offline HTML with lockups, clear space rules, Hex/RGB/RGBA/CMYK swatches, WCAG badges, typography, and print-to-PDF support.
                </p>
                <div className="flex flex-wrap gap-2">
                  <button type="button" onClick={handleOpenPrintableGuide} className={btnSecondaryClass}>
                    <ExternalLink className="h-3.5 w-3.5 text-indigo-400" />
                    Open Printable View
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      downloadTextFile(brandGuide.filename, brandGuide.html, brandGuide.mimeType);
                      setStatusMessage(`Downloaded ${brandGuide.filename} (${formatByteSize(brandGuide.bytes.byteLength)})`);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-sky-500 px-3.5 py-2 text-xs font-bold text-slate-950 transition hover:bg-sky-400"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Download brand-style-guide.html
                  </button>
                </div>
              </div>

              <div className="overflow-hidden rounded-xl border border-slate-700 bg-[#081024]">
                <iframe
                  title="Brand Style Guide Live Preview"
                  srcDoc={brandGuide.html}
                  sandbox=""
                  className="h-[420px] w-full border-0"
                />
              </div>
            </div>
          )}

          {/* TAB 4: Full Brand Kit (.zip) */}
          {activeTab === 'full-zip' && (
            <div className="space-y-4">
              <div className={cardClass}>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-bold">1-Click Complete Brand Kit (.zip)</h3>
                    <p className={`mt-0.5 text-xs ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                      Bundles 29 production-ready files into a Windows- and macOS-compatible ZIP archive.
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={busyKey !== null}
                    onClick={handleDownloadFullZip}
                    className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-bold text-slate-950 shadow-md transition hover:bg-emerald-400 disabled:opacity-50"
                  >
                    {busyKey === 'full-zip' ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Archive className="h-4 w-4" />
                    )}
                    Download Complete Brand Kit (.zip)
                  </button>
                </div>

                {zipProgress && (
                  <div className="mt-4 rounded-xl border border-sky-500/30 bg-sky-500/10 p-3 text-xs text-sky-300">
                    <div className="mb-1.5 flex items-center justify-between font-semibold">
                      <span>{zipProgress.step}</span>
                      <span>{zipProgress.current}/{zipProgress.total}</span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                      <div
                        className="h-full bg-sky-400 transition-all"
                        style={{ width: `${Math.round((zipProgress.current / zipProgress.total) * 100)}%` }}
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {[
                  {
                    folder: '01-vectors/',
                    items: 'Static SVG, Vector PDF, EPS, Dark & Light SVGs',
                  },
                  {
                    folder: '02-rasters/',
                    items: 'Transparent PNG (512, 1024, 2048px), WebP & JPG (1024px)',
                  },
                  {
                    folder: '03-web-and-favicons/',
                    items: 'Multi-size favicon.ico + 16, 32, 48px PNGs',
                  },
                  {
                    folder: '04-app-and-social/',
                    items: 'iOS, Android, Desktop icons, Social Avatar, Light/Dark Lockups',
                  },
                  {
                    folder: '05-code-snippets/',
                    items: 'SVG, HTML/JS, React/JSX, Vue, Tauri, Electron, Qt embeds',
                  },
                  {
                    folder: 'brand-style-guide.html',
                    items: 'Self-contained offline Brand Style Guide & print-to-PDF doc',
                  },
                ].map((entry) => (
                  <div key={entry.folder} className={cardClass}>
                    <div className="mb-1 flex items-center gap-1.5 text-xs font-bold text-sky-400">
                      <FolderOpen className="h-3.5 w-3.5" />
                      <code>{entry.folder}</code>
                    </div>
                    <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                      {entry.items}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer Status */}
        <div
          className={`flex flex-wrap items-center justify-between gap-2 border-t px-5 py-3 text-xs ${
            isDark ? 'border-slate-800 bg-[#0B132B]' : 'border-slate-200 bg-slate-50'
          }`}
        >
          <div className="flex items-center gap-2 text-emerald-400">
            {statusMessage ? (
              <>
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>{statusMessage}</span>
              </>
            ) : (
              <span className={isDark ? 'text-slate-400' : 'text-slate-500'}>
                All exports run 100% locally in your browser/app — zero uploads.
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className={`rounded-lg px-3 py-1.5 font-semibold transition ${
              isDark
                ? 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                : 'bg-slate-200 text-slate-800 hover:bg-slate-300'
            }`}
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
