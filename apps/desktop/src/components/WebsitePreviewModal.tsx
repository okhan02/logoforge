import {
  DEFAULT_VOXEL_CAMERA,
  buildLogoVoxelMesh,
  computeVoxelFrameState,
  renderLogoSvg,
  renderVoxelMeshToCanvas,
  type LogoConfig,
} from '@logoforge/logo-engine';
import { Globe, Monitor, Moon, Smartphone, Sun, Tablet, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { buildWebsitePreviewHtml, type WebsitePreviewTheme } from '../utils/websitePreviewHtml';

interface WebsitePreviewModalProps {
  open: boolean;
  config: LogoConfig;
  uiTheme: 'dark' | 'light';
  onClose: () => void;
}

type ViewportPreset = 'desktop' | 'tablet' | 'mobile';

const VIEWPORTS: Array<{
  id: ViewportPreset;
  label: string;
  widthLabel: string;
  widthCss: string;
  icon: typeof Monitor;
}> = [
  { id: 'desktop', label: 'Desktop', widthLabel: '100% / 1280px', widthCss: '100%', icon: Monitor },
  { id: 'tablet', label: 'Tablet', widthLabel: '768px', widthCss: '768px', icon: Tablet },
  { id: 'mobile', label: 'Mobile', widthLabel: '375px', widthCss: '375px', icon: Smartphone },
];

/**
 * Embedded, 100% offline Live Demo Website Preview Modal.
 * Renders the user's live logo (Static or Animated, including 3D Voxel Canvas)
 * inside a sandboxed `<iframe srcDoc>` with Desktop/Tablet/Mobile switcher
 * and Dark/Light site theme toggle.
 */
export function WebsitePreviewModal({
  open,
  config,
  uiTheme,
  onClose,
}: WebsitePreviewModalProps) {
  const isDarkUi = uiTheme === 'dark';
  const [viewport, setViewport] = useState<ViewportPreset>('desktop');
  const [siteTheme, setSiteTheme] = useState<WebsitePreviewTheme>(config.theme);
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const [iframeLoadTick, setIframeLoadTick] = useState(0);

  // Sync default site theme when modal opens
  useEffect(() => {
    if (open) {
      setSiteTheme(config.theme);
    }
  }, [open, config.theme]);

  // Close on Escape
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const previewHtml = useMemo(
    () => buildWebsitePreviewHtml(config, siteTheme),
    [config, siteTheme],
  );

  // Live 16px favicon SVG for simulated browser tab
  const faviconSvg = useMemo(
    () =>
      renderLogoSvg({
        ...config,
        idPrefix: `${config.idPrefix}-tabfav`,
        style: config.style === 'voxel-3d' ? 'pixel-16bit' : config.style,
        theme: siteTheme,
        logoType: config.logoType === 'wordmark' ? 'lettermark' : config.logoType,
        lockup: 'icon-only',
        animation: { ...config.animation, enabled: false },
      }).svg,
    [config, siteTheme],
  );

  // Host-driven 3D Voxel offscreen canvas -> <img> renderer/animator for sandboxed iframe slots (zero inline scripts)
  useEffect(() => {
    if (!open || config.style !== 'voxel-3d') return undefined;
    const iframe = iframeRef.current;
    const doc = iframe?.contentDocument;
    if (!doc) return undefined;

    const navbarImg = doc.querySelector<HTMLImageElement>(
      'img[data-logoforge-voxel-slot="navbar"]',
    );
    const heroImg = doc.querySelector<HTMLImageElement>(
      'img[data-logoforge-voxel-slot="hero"]',
    );
    const footerImg = doc.querySelector<HTMLImageElement>(
      'img[data-logoforge-voxel-slot="footer"]',
    );

    const themed: LogoConfig = { ...config, theme: siteTheme };
    const navMesh = buildLogoVoxelMesh({
      ...themed,
      logoType: themed.logoType === 'wordmark' ? 'wordmark' : 'combination',
      lockup: 'horizontal',
    });
    const heroMesh = buildLogoVoxelMesh({
      ...themed,
      lockup: themed.logoType === 'wordmark' ? 'horizontal' : 'stacked',
    });
    const footerMesh = buildLogoVoxelMesh({
      ...themed,
      logoType: themed.logoType === 'wordmark' ? 'lettermark' : themed.logoType,
      lockup: 'icon-only',
    });

    const createOffscreenSlot = (
      img: HTMLImageElement | null,
      mesh: ReturnType<typeof buildLogoVoxelMesh>,
      fallbackW: number,
      fallbackH: number,
    ) => {
      if (!img) return null;
      const canvas = document.createElement('canvas');
      canvas.width = Number(img.getAttribute('width')) || fallbackW;
      canvas.height = Number(img.getAttribute('height')) || fallbackH;
      const ctx = canvas.getContext('2d');
      if (!ctx) return null;
      return { img, canvas, ctx, mesh };
    };

    const slots = [
      createOffscreenSlot(navbarImg, navMesh, 180, 44),
      createOffscreenSlot(heroImg, heroMesh, 380, 220),
      createOffscreenSlot(footerImg, footerMesh, 52, 52),
    ].filter((s): s is NonNullable<typeof s> => Boolean(s));

    if (slots.length === 0) return undefined;

    const reducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const paletteColors = [
      config.palette.primary,
      config.palette.secondary,
      config.palette.accent,
    ];

    if (!config.animation.enabled || reducedMotion) {
      for (const slot of slots) {
        renderVoxelMeshToCanvas(
          slot.ctx,
          slot.canvas.width,
          slot.canvas.height,
          slot.mesh,
          DEFAULT_VOXEL_CAMERA,
          { outlineFaces: true },
        );
        slot.img.src = slot.canvas.toDataURL('image/png');
      }
      return undefined;
    }

    let rafId = 0;
    const startMs = performance.now();
    let lastFrameMs = -Infinity;
    // Throttle PNG data-URI updates to ~28fps for smooth, low-CPU iframe animation
    const frameIntervalMs = 1000 / 28;

    const tick = (now: number) => {
      if (now - lastFrameMs >= frameIntervalMs) {
        lastFrameMs = now;
        const elapsedSec = (now - startMs) / 1000;
        for (const slot of slots) {
          const frameState = computeVoxelFrameState(
            slot.mesh,
            DEFAULT_VOXEL_CAMERA,
            elapsedSec,
            config.animation,
            { hovered: false, normX: 0, normY: 0 },
            reducedMotion,
            paletteColors,
          );
          renderVoxelMeshToCanvas(
            slot.ctx,
            slot.canvas.width,
            slot.canvas.height,
            slot.mesh,
            DEFAULT_VOXEL_CAMERA,
            { outlineFaces: true, frameState },
          );
          slot.img.src = slot.canvas.toDataURL('image/png');
        }
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [open, config, siteTheme, iframeLoadTick, previewHtml]);

  if (!open) return null;

  const activeViewport = VIEWPORTS.find((v) => v.id === viewport) ?? VIEWPORTS[0]!;
  const slug =
    (config.brandName || 'logoforge')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'logoforge';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Live Website Preview"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-3 backdrop-blur-sm sm:p-5"
    >
      <div
        className={`flex h-[90vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border shadow-2xl ${
          isDarkUi
            ? 'border-slate-800 bg-[#0B132B] text-slate-100'
            : 'border-slate-200 bg-white text-slate-900'
        }`}
      >
        {/* Top Modal Controls */}
        <div
          className={`flex flex-wrap items-center justify-between gap-3 border-b px-4 py-3 ${
            isDarkUi ? 'border-slate-800 bg-slate-950/60' : 'border-slate-200 bg-slate-50'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <div
              className={`flex h-8 w-8 items-center justify-center rounded-lg ${
                isDarkUi ? 'bg-sky-500/20 text-sky-400' : 'bg-sky-100 text-sky-700'
              }`}
            >
              <Globe className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold">Live Website Preview</h2>
              <p className={`text-[11px] ${isDarkUi ? 'text-slate-400' : 'text-slate-600'}`}>
                100% offline sandboxed preview &bull;{' '}
                {config.animation.enabled ? `Animated (${config.animation.mode})` : 'Static Mode'}
              </p>
            </div>
          </div>

          {/* Responsive Viewport Switcher */}
          <div
            role="group"
            aria-label="Responsive Viewport Switcher"
            className={`inline-flex rounded-xl border p-1 ${
              isDarkUi ? 'border-slate-800 bg-slate-950' : 'border-slate-200 bg-slate-100'
            }`}
          >
            {VIEWPORTS.map((vp) => {
              const Icon = vp.icon;
              const active = viewport === vp.id;
              return (
                <button
                  key={vp.id}
                  type="button"
                  onClick={() => setViewport(vp.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                    active
                      ? isDarkUi
                        ? 'bg-sky-500/20 text-sky-300'
                        : 'bg-sky-100 text-sky-700'
                      : isDarkUi
                        ? 'text-slate-400 hover:text-slate-200'
                        : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{vp.label}</span>
                  <span className="hidden text-[10px] opacity-70 sm:inline">
                    ({vp.widthLabel})
                  </span>
                </button>
              );
            })}
          </div>

          {/* Dark / Light Site Theme Toggle + Close */}
          <div className="flex items-center gap-2">
            <div
              role="group"
              aria-label="Website Theme Toggle"
              className={`inline-flex rounded-xl border p-1 ${
                isDarkUi ? 'border-slate-800 bg-slate-950' : 'border-slate-200 bg-slate-100'
              }`}
            >
              <button
                type="button"
                onClick={() => setSiteTheme('dark')}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                  siteTheme === 'dark'
                    ? isDarkUi
                      ? 'bg-indigo-500/25 text-indigo-300'
                      : 'bg-indigo-100 text-indigo-700'
                    : isDarkUi
                      ? 'text-slate-400 hover:text-slate-200'
                      : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Moon className="h-3 w-3" />
                Dark Site
              </button>
              <button
                type="button"
                onClick={() => setSiteTheme('light')}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                  siteTheme === 'light'
                    ? isDarkUi
                      ? 'bg-amber-500/20 text-amber-300'
                      : 'bg-amber-100 text-amber-700'
                    : isDarkUi
                      ? 'text-slate-400 hover:text-slate-200'
                      : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Sun className="h-3 w-3" />
                Light Site
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close Live Website Preview"
              className={`rounded-lg border p-1.5 transition ${
                isDarkUi
                  ? 'border-slate-700 text-slate-300 hover:bg-slate-800'
                  : 'border-slate-300 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Simulated Browser Chrome + Responsive Sandboxed Iframe */}
        <div
          className={`flex flex-1 flex-col items-center overflow-auto p-3 sm:p-4 ${
            isDarkUi ? 'code-scroll-dark bg-[#081024]' : 'code-scroll-light bg-slate-200/70'
          }`}
        >
          <div
            style={{ width: activeViewport.widthCss, maxWidth: '100%' }}
            className={`flex h-full min-h-[420px] flex-col overflow-hidden rounded-xl border shadow-xl transition-all duration-200 ${
              isDarkUi ? 'border-slate-700 bg-slate-900' : 'border-slate-300 bg-white'
            }`}
          >
            {/* Simulated Browser Tab & Address Bar */}
            <div
              className={`flex items-center justify-between gap-3 border-b px-3 py-2 ${
                isDarkUi ? 'border-slate-800 bg-slate-950' : 'border-slate-200 bg-slate-100'
              }`}
            >
              <div className="flex items-center gap-2 min-w-0">
                <div className="flex gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-500/80" />
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-500/80" />
                </div>
                <div
                  className={`flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11px] font-medium truncate ${
                    isDarkUi
                      ? 'border-slate-800 bg-slate-900 text-slate-200'
                      : 'border-slate-300 bg-white text-slate-800'
                  }`}
                >
                  <span
                    className="inline-flex h-4 w-4 shrink-0 items-center justify-center [&>svg]:h-4 [&>svg]:w-4"
                    dangerouslySetInnerHTML={{ __html: faviconSvg }}
                  />
                  <span className="truncate">
                    {config.brandName}
                    {config.brandAccent ? ` ${config.brandAccent}` : ''}
                  </span>
                </div>
              </div>

              <div
                className={`hidden flex-1 max-w-xs items-center justify-center rounded-md border px-2.5 py-0.5 font-mono text-[10px] sm:flex ${
                  isDarkUi
                    ? 'border-slate-800 bg-slate-900/70 text-slate-400'
                    : 'border-slate-200 bg-white text-slate-500'
                }`}
              >
                preview://{slug}.local
              </div>

              <span className={`font-mono text-[10px] ${isDarkUi ? 'text-slate-400' : 'text-slate-600'}`}>
                {activeViewport.label}
              </span>
            </div>

            <iframe
              ref={iframeRef}
              title="LogoForge Live Website Preview"
              srcDoc={previewHtml}
              sandbox="allow-same-origin"
              onLoad={() => setIframeLoadTick((n) => n + 1)}
              className="h-full w-full flex-1 border-0 bg-transparent"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
