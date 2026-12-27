/**
 * Client-side controller for the LogoForge Interactive Live Logo Demo.
 *
 * Runs 100% locally in the browser using `@logoforge/logo-engine` — zero
 * backend requests, zero external fonts, and strict DOM/XSS safety.
 */

import {
  DEFAULT_VOXEL_CAMERA,
  DEFAULT_VOXEL_HOVER_SMOOTH,
  buildLogoVoxelMesh,
  computeVoxelFrameState,
  isVoxelCameraOutOfComfort,
  renderVoxelMeshToCanvas,
  stepVoxelCameraRecenter,
  stepVoxelHoverState,
  type AnimationMode,
  type CodeExportFormat,
  type LogoConfig,
  type LogoStyle,
  type ThemeMode,
  type VoxelCamera,
  type VoxelHoverSmoothState,
  type VoxelHoverState,
  type VoxelMesh,
} from '@logoforge/logo-engine';
import {
  DEMO_PALETTES,
  buildDemoConfig,
  exportSafeDemoCode,
  renderSafeDemoSvg,
} from '../utils/demo-helpers';

interface DemoState {
  brandName: string;
  brandAccent: string;
  style: LogoStyle;
  paletteIndex: number;
  theme: ThemeMode;
  animEnabled: boolean;
  animMode: AnimationMode;
  animSpeed: number;
  codeFormat: CodeExportFormat;
}

function mountSafeSvg(container: HTMLElement, svgString: string): void {
  const parser = new DOMParser();
  const doc = parser.parseFromString(svgString, 'image/svg+xml');
  const svgEl = doc.documentElement;
  if (svgEl && svgEl.nodeName.toLowerCase() === 'svg') {
    const imported = document.importNode(svgEl, true);
    imported.classList.add('max-h-full', 'max-w-full', 'h-auto', 'w-auto');
    container.replaceChildren(imported);
  }
}

export function initLiveDemo(): void {
  const root = document.getElementById('live-demo-app');
  if (!root || root.dataset.initialized === 'true') return;
  root.dataset.initialized = 'true';

  const brandNameInput = document.getElementById('demo-brand-name') as HTMLInputElement | null;
  const brandAccentInput = document.getElementById('demo-brand-accent') as HTMLInputElement | null;
  const styleSelect = document.getElementById('demo-style-select') as HTMLSelectElement | null;
  const stylePills = root.querySelectorAll<HTMLButtonElement>('[data-style-pill]');
  const paletteButtons = root.querySelectorAll<HTMLButtonElement>('[data-palette-index]');
  const modeStaticBtn = document.getElementById('demo-mode-static') as HTMLButtonElement | null;
  const modeAnimBtn = document.getElementById('demo-mode-animated') as HTMLButtonElement | null;
  const animControls = document.getElementById('demo-anim-controls');
  const animModeButtons = root.querySelectorAll<HTMLButtonElement>('[data-anim-mode]');
  const animSpeedInput = document.getElementById('demo-anim-speed') as HTMLInputElement | null;
  const animSpeedValue = document.getElementById('demo-anim-speed-value');
  const replayBtn = document.getElementById('demo-replay-btn') as HTMLButtonElement | null;
  const variantDarkBtn = document.getElementById('demo-variant-dark') as HTMLButtonElement | null;
  const variantLightBtn = document.getElementById('demo-variant-light') as HTMLButtonElement | null;
  const stageEl = document.getElementById('demo-preview-stage');
  const svgMount = document.getElementById('demo-svg-mount');
  const voxelWrap = document.getElementById('demo-voxel-wrap');
  const voxelCanvas = document.getElementById('demo-voxel-canvas') as HTMLCanvasElement | null;
  const resetCamBtn = document.getElementById('demo-reset-camera') as HTMLButtonElement | null;
  const stageBadge = document.getElementById('demo-stage-badge');
  const codeTabs = root.querySelectorAll<HTMLButtonElement>('[data-code-format]');
  const codePre = document.getElementById('demo-code-output');
  const copyBtn = document.getElementById('demo-copy-code') as HTMLButtonElement | null;
  const copyStatus = document.getElementById('demo-copy-status');

  const getActiveSiteTheme = (): ThemeMode =>
    document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';

  const state: DemoState = {
    brandName: 'Logo',
    brandAccent: 'Forge',
    style: 'gradient',
    paletteIndex: 0,
    theme: getActiveSiteTheme(),
    animEnabled: false,
    animMode: 'idle',
    animSpeed: 1.0,
    codeFormat: 'svg',
  };

  let currentConfig: LogoConfig = buildDemoConfig();
  let voxelMesh: VoxelMesh | null = null;
  let camera: VoxelCamera = { ...DEFAULT_VOXEL_CAMERA };
  let hoverState: VoxelHoverState = { hovered: false, normX: 0, normY: 0 };
  let smoothHover: VoxelHoverSmoothState = { ...DEFAULT_VOXEL_HOVER_SMOOTH };
  let isDragging = false;
  let isRecentering = false;
  let lastPointer = { x: 0, y: 0 };
  let startMs = performance.now();
  let lastFrameMs = performance.now();
  let rafId = 0;

  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

  function buildCurrentConfig(): LogoConfig {
    const preset = DEMO_PALETTES[state.paletteIndex] ?? DEMO_PALETTES[0];
    return buildDemoConfig({
      brandName: state.brandName,
      brandAccent: state.brandAccent,
      style: state.style,
      theme: state.theme,
      palette: preset ? { ...preset.palette } : undefined,
      animation: {
        enabled: state.animEnabled,
        mode: state.animMode,
        speed: state.animSpeed,
        particles: true,
        loopBuild: false,
      },
    });
  }

  function syncControlsUI(): void {
    stylePills.forEach((btn) => {
      const active = btn.dataset.stylePill === state.style;
      btn.setAttribute('aria-pressed', String(active));
      btn.dataset.active = String(active);
    });

    if (styleSelect && styleSelect.value !== state.style) {
      styleSelect.value = state.style;
    }

    paletteButtons.forEach((btn) => {
      const idx = Number(btn.dataset.paletteIndex ?? '-1');
      const active = idx === state.paletteIndex;
      btn.setAttribute('aria-pressed', String(active));
      btn.dataset.active = String(active);
    });

    if (modeStaticBtn && modeAnimBtn) {
      modeStaticBtn.setAttribute('aria-pressed', String(!state.animEnabled));
      modeStaticBtn.dataset.active = String(!state.animEnabled);
      modeAnimBtn.setAttribute('aria-pressed', String(state.animEnabled));
      modeAnimBtn.dataset.active = String(state.animEnabled);
    }

    if (animControls) {
      animControls.hidden = !state.animEnabled;
    }

    animModeButtons.forEach((btn) => {
      const active = btn.dataset.animMode === state.animMode;
      btn.setAttribute('aria-pressed', String(active));
      btn.dataset.active = String(active);
    });

    if (animSpeedValue) {
      animSpeedValue.textContent = `${state.animSpeed.toFixed(2)}x`;
    }

    if (replayBtn) {
      replayBtn.hidden = !(state.animEnabled && state.animMode === 'build');
    }

    if (variantDarkBtn && variantLightBtn) {
      variantDarkBtn.setAttribute('aria-pressed', String(state.theme === 'dark'));
      variantDarkBtn.dataset.active = String(state.theme === 'dark');
      variantLightBtn.setAttribute('aria-pressed', String(state.theme === 'light'));
      variantLightBtn.dataset.active = String(state.theme === 'light');
    }

    if (stageEl) {
      stageEl.classList.toggle('demo-stage-dark', state.theme === 'dark');
      stageEl.classList.toggle('demo-stage-light', state.theme === 'light');
    }

    codeTabs.forEach((btn) => {
      const active = btn.dataset.codeFormat === state.codeFormat;
      btn.setAttribute('aria-selected', String(active));
      btn.dataset.active = String(active);
    });
  }

  function renderCodeOutput(): void {
    if (!codePre) return;
    const exported = exportSafeDemoCode(currentConfig, state.codeFormat);
    codePre.textContent = exported.code;
  }

  function drawVoxelFrame(nowMs: number): void {
    if (!voxelCanvas || !voxelMesh) return;
    const ctx = voxelCanvas.getContext('2d');
    if (!ctx) return;

    const dtSec = (nowMs - lastFrameMs) / 1000;
    lastFrameMs = nowMs;

    if (isRecentering && !isDragging) {
      const recenter = stepVoxelCameraRecenter(camera, DEFAULT_VOXEL_CAMERA, dtSec);
      camera = recenter.camera;
      if (recenter.settled) {
        isRecentering = false;
      }
    }

    smoothHover = stepVoxelHoverState(
      smoothHover,
      hoverState,
      dtSec,
      currentConfig.animation.speed,
      isDragging,
    );

    const elapsedSec = (nowMs - startMs) / 1000;
    const paletteColors = [
      currentConfig.palette.primary,
      currentConfig.palette.secondary,
      currentConfig.palette.accent,
    ];
    const frameState = computeVoxelFrameState(
      voxelMesh,
      camera,
      elapsedSec,
      currentConfig.animation,
      hoverState,
      reducedMotionQuery.matches,
      paletteColors,
      smoothHover,
    );

    renderVoxelMeshToCanvas(ctx, voxelCanvas.width, voxelCanvas.height, voxelMesh, frameState.camera, {
      showGridFloor: true,
      outlineFaces: true,
      frameState,
    });
  }

  function stopVoxelLoop(): void {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
  }

  function startVoxelLoop(): void {
    stopVoxelLoop();
    lastFrameMs = performance.now();
    const tick = (now: number) => {
      drawVoxelFrame(now);
      const needsLoop =
        state.style === 'voxel-3d' &&
        (currentConfig.animation.enabled || isDragging || isRecentering || smoothHover.amount > 0.005);
      if (needsLoop) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    };
    rafId = requestAnimationFrame(tick);
  }

  function renderPreview(): void {
    currentConfig = buildCurrentConfig();
    syncControlsUI();

    const isVoxel = state.style === 'voxel-3d';
    if (svgMount) svgMount.hidden = isVoxel;
    if (voxelWrap) voxelWrap.hidden = !isVoxel;

    if (stageBadge) {
      const modeLabel = state.animEnabled ? `Animated (${state.animMode})` : 'Static';
      stageBadge.textContent = `${state.style} • ${modeLabel} • ${state.theme === 'dark' ? 'Dark' : 'Light'}`;
    }

    if (isVoxel) {
      voxelMesh = buildLogoVoxelMesh(currentConfig);
      drawVoxelFrame(performance.now());
      startVoxelLoop();
    } else {
      stopVoxelLoop();
      voxelMesh = null;
      if (svgMount) {
        const result = renderSafeDemoSvg(currentConfig);
        mountSafeSvg(svgMount, result.svg);
      }
    }

    renderCodeOutput();
  }

  // Input listeners
  brandNameInput?.addEventListener('input', () => {
    state.brandName = brandNameInput.value;
    renderPreview();
  });

  brandAccentInput?.addEventListener('input', () => {
    state.brandAccent = brandAccentInput.value;
    renderPreview();
  });

  stylePills.forEach((btn) => {
    btn.addEventListener('click', () => {
      const nextStyle = btn.dataset.stylePill as LogoStyle | undefined;
      if (!nextStyle) return;
      state.style = nextStyle;
      startMs = performance.now();
      renderPreview();
    });
  });

  styleSelect?.addEventListener('change', () => {
    state.style = styleSelect.value as LogoStyle;
    startMs = performance.now();
    renderPreview();
  });

  paletteButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      state.paletteIndex = Number(btn.dataset.paletteIndex ?? '0');
      renderPreview();
    });
  });

  modeStaticBtn?.addEventListener('click', () => {
    state.animEnabled = false;
    renderPreview();
  });

  modeAnimBtn?.addEventListener('click', () => {
    state.animEnabled = true;
    startMs = performance.now();
    renderPreview();
  });

  animModeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const nextMode = btn.dataset.animMode as AnimationMode | undefined;
      if (!nextMode) return;
      state.animMode = nextMode;
      startMs = performance.now();
      renderPreview();
    });
  });

  animSpeedInput?.addEventListener('input', () => {
    state.animSpeed = Number(animSpeedInput.value);
    renderPreview();
  });

  replayBtn?.addEventListener('click', () => {
    startMs = performance.now();
    renderPreview();
  });

  variantDarkBtn?.addEventListener('click', () => {
    state.theme = 'dark';
    renderPreview();
  });

  variantLightBtn?.addEventListener('click', () => {
    state.theme = 'light';
    renderPreview();
  });

  codeTabs.forEach((btn) => {
    btn.addEventListener('click', () => {
      const fmt = btn.dataset.codeFormat as CodeExportFormat | undefined;
      if (!fmt) return;
      state.codeFormat = fmt;
      syncControlsUI();
      renderCodeOutput();
    });
  });

  copyBtn?.addEventListener('click', async () => {
    const code = codePre?.textContent ?? '';
    if (!code) return;
    try {
      await navigator.clipboard.writeText(code);
      if (copyStatus) {
        copyStatus.textContent = 'Copied offline code!';
        window.setTimeout(() => {
          if (copyStatus) copyStatus.textContent = '';
        }, 2500);
      }
    } catch {
      if (copyStatus) {
        copyStatus.textContent = 'Select and copy from the code box below.';
      }
    }
  });

  // 3D Voxel Canvas pointer orbit controls
  if (voxelCanvas) {
    voxelCanvas.addEventListener('pointerdown', (e) => {
      isDragging = true;
      isRecentering = false;
      lastPointer = { x: e.clientX, y: e.clientY };
      voxelCanvas.setPointerCapture?.(e.pointerId);
      startVoxelLoop();
    });

    voxelCanvas.addEventListener('pointermove', (e) => {
      const rect = voxelCanvas.getBoundingClientRect();
      hoverState = {
        hovered: true,
        normX: ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1,
        normY: ((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1,
      };

      if (isDragging) {
        const dx = e.clientX - lastPointer.x;
        const dy = e.clientY - lastPointer.y;
        lastPointer = { x: e.clientX, y: e.clientY };
        camera = {
          ...camera,
          yaw: camera.yaw + dx * 0.012,
          pitch: Math.max(-1.25, Math.min(1.25, camera.pitch + dy * 0.012)),
        };
      }
      if (!rafId && state.style === 'voxel-3d') {
        startVoxelLoop();
      }
    });

    const endDrag = () => {
      if (!isDragging) return;
      isDragging = false;
      if (isVoxelCameraOutOfComfort(camera, DEFAULT_VOXEL_CAMERA)) {
        isRecentering = true;
      }
      startVoxelLoop();
    };

    voxelCanvas.addEventListener('pointerup', endDrag);
    voxelCanvas.addEventListener('pointercancel', endDrag);
    voxelCanvas.addEventListener('pointerleave', () => {
      hoverState = { hovered: false, normX: 0, normY: 0 };
      endDrag();
    });
  }

  resetCamBtn?.addEventListener('click', () => {
    camera = { ...DEFAULT_VOXEL_CAMERA };
    isRecentering = false;
    drawVoxelFrame(performance.now());
  });

  // Keep the Live Demo logo, wordmark, and subtitle synced with site theme toggles
  const onSiteThemeChange = (event: Event) => {
    const detail = (event as CustomEvent<{ theme?: ThemeMode }>).detail;
    const nextTheme: ThemeMode =
      detail?.theme === 'light' || detail?.theme === 'dark' ? detail.theme : getActiveSiteTheme();
    if (state.theme === nextTheme) return;
    state.theme = nextTheme;
    renderPreview();
  };
  window.addEventListener('logoforge:theme-change', onSiteThemeChange);

  // Initial render
  renderPreview();

  document.addEventListener(
    'astro:before-swap',
    () => {
      stopVoxelLoop();
      window.removeEventListener('logoforge:theme-change', onSiteThemeChange);
    },
    { once: true },
  );
}

initLiveDemo();
document.addEventListener('astro:page-load', initLiveDemo);
