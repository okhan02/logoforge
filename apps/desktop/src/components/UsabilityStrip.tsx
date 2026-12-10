import {
  analyzeLogoUsability,
  renderLogoSvg,
  type LogoConfig,
} from '@logoforge/logo-engine';
import { AlertTriangle, CheckCircle2, XCircle } from 'lucide-react';
import { useMemo } from 'react';
import { Tooltip } from './Tooltip';

interface UsabilityStripProps {
  config: LogoConfig;
  uiTheme: 'dark' | 'light';
}

/**
 * Displays real-time Scalability & Legibility analysis, Light vs. Dark
 * mini comparison cards, and a simulated 16px Browser Tab Favicon preview.
 */
export function UsabilityStrip({ config, uiTheme }: UsabilityStripProps) {
  const isDark = uiTheme === 'dark';

  const report = useMemo(() => analyzeLogoUsability(config), [config]);

  const previewConfig = useMemo<LogoConfig>(
    () =>
      config.style === 'voxel-3d'
        ? {
            ...config,
            style: 'pixel-16bit',
            animation: { ...config.animation, enabled: false },
          }
        : {
            ...config,
            animation: { ...config.animation, enabled: false },
          },
    [config],
  );

  const darkVariant = useMemo(
    () => renderLogoSvg({ ...previewConfig, idPrefix: `${config.idPrefix}-cmp-dark`, theme: 'dark' }),
    [previewConfig, config.idPrefix],
  );
  const lightVariant = useMemo(
    () => renderLogoSvg({ ...previewConfig, idPrefix: `${config.idPrefix}-cmp-light`, theme: 'light' }),
    [previewConfig, config.idPrefix],
  );
  const faviconVariant = useMemo(
    () =>
      renderLogoSvg({
        ...previewConfig,
        idPrefix: `${config.idPrefix}-fav16`,
        lockup: 'icon-only',
        theme: 'dark',
      }),
    [previewConfig, config.idPrefix],
  );

  const badgeStyles =
    report.status === 'pass'
      ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400'
      : report.status === 'warn'
        ? 'border-amber-500/30 bg-amber-500/10 text-amber-400'
        : 'border-rose-500/30 bg-rose-500/10 text-rose-400';

  return (
    <section
      className={`grid w-full min-w-0 max-w-full grid-cols-1 gap-4 border-t p-4 lg:grid-cols-3 ${
        isDark ? 'border-slate-800 bg-[#0B132B]' : 'border-slate-200 bg-slate-50'
      }`}
    >
      {/* 1. Usability Score & Tips */}
      <div
        className={`rounded-xl border p-3.5 ${
          isDark ? 'border-slate-800 bg-slate-900/70' : 'border-slate-200 bg-white'
        }`}
      >
        <div className="mb-2 flex items-center justify-between">
          <div className="flex items-center text-xs font-semibold">
            <span>Scalability &amp; Legibility</span>
            <Tooltip
              label="WCAG Contrast & Legibility"
              explanation="Measures how readable your logo is for all users and whether thin lines or text stay clear at tiny 16px icon sizes."
            />
          </div>
          <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-bold ${badgeStyles}`}>
            {report.status === 'pass' && <CheckCircle2 className="h-3.5 w-3.5" />}
            {report.status === 'warn' && <AlertTriangle className="h-3.5 w-3.5" />}
            {report.status === 'fail' && <XCircle className="h-3.5 w-3.5" />}
            {report.score}/100
          </span>
        </div>

        <p className={`text-[11px] ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
          Contrast: <strong>{report.contrastRatio}:1</strong> •{' '}
          {report.wcagAA ? 'Passes WCAG AA' : 'Below WCAG AA'} •{' '}
          {report.favicon16Ready ? '16px Favicon Ready' : 'Use Icon-Only for 16px'}
        </p>

        {report.findings.length > 0 ? (
          <ul className="mt-2 space-y-1">
            {report.findings.slice(0, 2).map((f) => (
              <li
                key={f.id}
                className={`text-[11px] leading-snug ${
                  isDark ? 'text-slate-300' : 'text-slate-700'
                }`}
              >
                • <strong>{f.title}:</strong> {f.recommendation}
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-[11px] text-emerald-400">
            • Looks sharp across desktop, mobile, and tiny browser tabs!
          </p>
        )}
      </div>

      {/* 2. Light vs Dark Mode Variants */}
      <div
        className={`rounded-xl border p-3.5 ${
          isDark ? 'border-slate-800 bg-slate-900/70' : 'border-slate-200 bg-white'
        }`}
      >
        <div className="mb-2 flex items-center justify-between text-xs font-semibold">
          <span>Light vs. Dark Mode</span>
          <span className={`text-[11px] font-normal ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
            Auto-contrast check
          </span>
        </div>
        <div className="grid grid-cols-2 gap-2.5">
          <div className="flex h-20 items-center justify-center overflow-hidden rounded-lg border border-slate-800 bg-[#081024] p-2">
            <div
              className="flex max-h-full max-w-full items-center justify-center [&>svg]:max-h-14 [&>svg]:w-auto"
              dangerouslySetInnerHTML={{ __html: darkVariant.svg }}
            />
          </div>
          <div className="flex h-20 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-white p-2">
            <div
              className="flex max-h-full max-w-full items-center justify-center [&>svg]:max-h-14 [&>svg]:w-auto"
              dangerouslySetInnerHTML={{ __html: lightVariant.svg }}
            />
          </div>
        </div>
      </div>

      {/* 3. Simulated 16px Browser Tab Favicon */}
      <div
        className={`rounded-xl border p-3.5 ${
          isDark ? 'border-slate-800 bg-slate-900/70' : 'border-slate-200 bg-white'
        }`}
      >
        <div className="mb-2 flex items-center text-xs font-semibold">
          <span>16px Browser Tab Preview</span>
          <Tooltip
            label="Favicon"
            explanation="The tiny 16×16px icon shown next to your website title in browser tabs and bookmarks."
          />
        </div>
        <div className="rounded-lg border border-slate-700 bg-slate-950 p-2">
          <div className="flex items-center gap-2 rounded-t-md bg-slate-800 px-3 py-1.5 text-xs text-slate-200">
            <span
              className="inline-flex h-4 w-4 shrink-0 items-center justify-center overflow-hidden [&>svg]:h-4 [&>svg]:w-4"
              dangerouslySetInnerHTML={{ __html: faviconVariant.svg }}
            />
            <span className="truncate font-medium">
              {config.brandName} {config.brandAccent} — Official Site
            </span>
          </div>
          <div className="rounded-b-md bg-slate-900 px-3 py-1.5 text-[11px] text-slate-400">
            https://{(config.brandName || 'logoforge').toLowerCase().replace(/\s+/g, '')}.app
          </div>
        </div>
      </div>
    </section>
  );
}
