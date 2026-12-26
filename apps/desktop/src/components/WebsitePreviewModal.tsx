import {
  DEFAULT_VOXEL_CAMERA,
  buildLogoVoxelMesh,
  computeVoxelFrameState,
  renderLogoSvg,
  renderVoxelMeshToCanvas,
  type LogoConfig,
} from '@logoforge/logo-engine';
import { Monitor, Moon, Smartphone, Sun, Tablet, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { buildWebsitePreviewHtml, type WebsitePreviewTheme } from '../utils/websitePreviewHtml';
import { BrandMonogram, BrandWordmark } from './BrandLockup';
import { SafeSvg } from './SafeSvg';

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
  maxWidthCss: string;
  icon: typeof Monitor;
}> = [
  { id: 'desktop', label: 'Desktop', widthLabel: '100% / 1280px', maxWidthCss: '1280px', icon: Monitor },
  { id: 'tablet', label: 'Tablet', widthLabel: '768px', maxWidthCss: '768px', icon: Tablet },
  { id: 'mobile', label: 'Mobile', widthLabel: '375px', maxWidthCss: '375px', icon: Smartphone },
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

  // Intercept #anchor link clicks inside srcDoc from the host so Chromium never navigates
  // about:srcdoc to the parent SPA URL; smoothly scroll to the matching section instead.
  useEffect(() => {
    if (!open) return undefined;
    const doc = iframeRef.current?.contentDocument;
    if (!doc) return undefined;

    const reducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const onDocClick = (e: MouseEvent) => {
      const anchor = (e.target as Element | null)?.closest?.('a[href^="#"]');
      if (!anchor) return;
      const href = anchor.getAttribute('href');
      if (!href || href.length < 2) return;
      const targetEl = doc.getElementById(href.slice(1));
      if (!targetEl) return;
      e.preventDefault();
      targetEl.scrollIntoView({
        behavior: reducedMotion ? 'auto' : 'smooth',
        block: 'start',
      });
    };

    doc.addEventListener('click', onDocClick);
    return () => doc.removeEventListener('click', onDocClick);
  }, [open, iframeLoadTick, previewHtml]);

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

  const mutedCls = isDarkUi ? 'text-[#E5E7EB]/65' : 'text-[#020408]/65';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Live Website Preview"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#020408]/80 p-3 backdrop-blur-sm sm:p-5"
    >
      <div
        className={`flex h-[90vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border shadow-2xl ${
          isDarkUi
            ? 'border-[#E5E7EB]/20 bg-[#020408] text-[#FFFFFF]'
            : 'border-[#E5E7EB] bg-[#FFFFFF] text-[#020408]'
        }`}
      >
        {/* Top Modal Controls */}
        <div
          className={`flex flex-wrap items-center justify-between gap-3 border-b px-4 py-3 ${
            isDarkUi ? 'border-[#E5E7EB]/14 bg-[#020408]' : 'border-[#E5E7EB] bg-[#F5F8FC]'
          }`}
        >
          <div className="flex items-center gap-3">
            <BrandMonogram uiTheme={uiTheme} sizeClass="h-8 w-8" />
            <div>
              <h2 className="flex flex-wrap items-baseline gap-1.5 text-sm font-bold">
                <BrandWordmark uiTheme={uiTheme} className="text-base" />
                <span>Live Website Preview</span>
              </h2>
              <p className={`text-[11px] ${mutedCls}`}>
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
              isDarkUi
                ? 'border-[#E5E7EB]/14 bg-[#FFFFFF]/[0.035]'
                : 'border-[#E5E7EB] bg-[#FFFFFF]'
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
                        ? 'bg-[#06F4FC]/15 text-[#06F4FC]'
                        : 'bg-[#8B3DDF]/10 text-[#8B3DDF]'
                      : isDarkUi
                        ? 'text-[#E5E7EB]/70 hover:text-[#FFFFFF]'
                        : 'text-[#020408]/70 hover:text-[#020408]'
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
                isDarkUi
                  ? 'border-[#E5E7EB]/14 bg-[#FFFFFF]/[0.035]'
                  : 'border-[#E5E7EB] bg-[#FFFFFF]'
              }`}
            >
              <button
                type="button"
                onClick={() => setSiteTheme('dark')}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                  siteTheme === 'dark'
                    ? isDarkUi
                      ? 'bg-[#AA5FFA]/20 text-[#AA5FFA]'
                      : 'bg-[#8B3DDF]/10 text-[#8B3DDF]'
                    : isDarkUi
                      ? 'text-[#E5E7EB]/70 hover:text-[#FFFFFF]'
                      : 'text-[#020408]/70 hover:text-[#020408]'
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
                      ? 'bg-[#FF895D]/20 text-[#FF895D]'
                      : 'bg-[#8B3DDF]/10 text-[#8B3DDF]'
                    : isDarkUi
                      ? 'text-[#E5E7EB]/70 hover:text-[#FFFFFF]'
                      : 'text-[#020408]/70 hover:text-[#020408]'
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
                  ? 'border-[#E5E7EB]/20 text-[#F5F8FC] hover:bg-[#FFFFFF]/10'
                  : 'border-[#E5E7EB] text-[#020408] hover:bg-[#E5E7EB]/60'
              }`}
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Simulated Browser Chrome + Responsive Sandboxed Iframe */}
        <div
          className={`flex flex-1 flex-col items-center overflow-auto p-3 sm:p-4 ${
            isDarkUi ? 'code-scroll-dark bg-[#020408]' : 'code-scroll-light bg-[#F5F8FC]'
          }`}
        >
          <div
            style={{
              width: '100%',
              maxWidth: activeViewport.maxWidthCss,
              transition:
                'width 320ms cubic-bezier(0.22, 1, 0.36, 1), max-width 320ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
            className={`flex h-full min-h-[420px] flex-col overflow-hidden rounded-xl border shadow-xl ${
              isDarkUi ? 'border-[#E5E7EB]/20 bg-[#020408]' : 'border-[#E5E7EB] bg-[#FFFFFF]'
            }`}
          >
            {/* Simulated Browser Tab & Address Bar */}
            <div
              className={`flex items-center justify-between gap-3 border-b px-3 py-2 ${
                isDarkUi ? 'border-[#E5E7EB]/14 bg-[#020408]' : 'border-[#E5E7EB] bg-[#F5F8FC]'
              }`}
            >
              <div className="flex min-w-0 items-center gap-2">
                <div className="flex gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#FB674C]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#FF895D]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#06F4FC]" />
                </div>
                <div
                  className={`flex items-center gap-1.5 truncate rounded-md border px-2 py-0.5 text-[11px] font-medium ${
                    isDarkUi
                      ? 'border-[#E5E7EB]/14 bg-[#FFFFFF]/[0.05] text-[#FFFFFF]'
                      : 'border-[#E5E7EB] bg-[#FFFFFF] text-[#020408]'
                  }`}
                >
                  <SafeSvg
                    as="span"
                    svg={faviconSvg}
                    className="inline-flex h-4 w-4 shrink-0 items-center justify-center [&>svg]:h-4 [&>svg]:w-4"
                  />
                  <span className="truncate">
                    {config.brandName}
                    {config.brandAccent ? ` ${config.brandAccent}` : ''}
                  </span>
                </div>
              </div>

              <div
                className={`hidden max-w-xs flex-1 items-center justify-center rounded-md border px-2.5 py-0.5 font-mono text-[10px] sm:flex ${
                  isDarkUi
                    ? 'border-[#E5E7EB]/14 bg-[#FFFFFF]/[0.035] text-[#E5E7EB]/65'
                    : 'border-[#E5E7EB] bg-[#FFFFFF] text-[#020408]/65'
                }`}
              >
                preview://{slug}.local
              </div>

              <span className={`font-mono text-[10px] ${mutedCls}`}>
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
