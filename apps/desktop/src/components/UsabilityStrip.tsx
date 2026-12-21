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
      ? isDark
        ? 'border-[#06F4FC]/35 bg-[#06F4FC]/10 text-[#06F4FC]'
        : 'border-[#8B3DDF]/35 bg-[#8B3DDF]/10 text-[#8B3DDF]'
      : report.status === 'warn'
        ? isDark
          ? 'border-[#FF895D]/40 bg-[#FF895D]/10 text-[#FF895D]'
          : 'border-[#FB674C]/40 bg-[#FF895D]/15 text-[#020408]'
        : isDark
          ? 'border-[#FB674C]/45 bg-[#FB674C]/15 text-[#FB674C]'
          : 'border-[#FB674C]/50 bg-[#FB674C]/15 text-[#020408]';

  const cardCls = isDark
    ? 'rounded-xl border border-[#E5E7EB]/14 bg-[#FFFFFF]/[0.035] p-3.5'
    : 'rounded-xl border border-[#E5E7EB] bg-[#FFFFFF] p-3.5';

  return (
    <section
      className={`grid w-full min-w-0 max-w-full grid-cols-1 gap-4 border-t p-4 lg:grid-cols-3 ${
        isDark ? 'border-[#E5E7EB]/14 bg-[#020408]' : 'border-[#E5E7EB] bg-[#F5F8FC]'
      }`}
    >
      {/* 1. Usability Score & Tips */}
      <div className={cardCls}>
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

        <p className={`text-[11px] ${isDark ? 'text-[#E5E7EB]/65' : 'text-[#020408]/65'}`}>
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
                  isDark ? 'text-[#F5F8FC]/80' : 'text-[#020408]/80'
                }`}
              >
                • <strong>{f.title}:</strong> {f.recommendation}
              </li>
            ))}
          </ul>
        ) : (
          <p className={`mt-2 text-[11px] font-medium ${isDark ? 'text-[#06F4FC]' : 'text-[#8B3DDF]'}`}>
            • Looks sharp across desktop, mobile, and tiny browser tabs!
          </p>
        )}
      </div>

      {/* 2. Light vs Dark Mode Variants */}
      <div className={cardCls}>
        <div className="mb-2 flex items-center justify-between text-xs font-semibold">
          <span>Light vs. Dark Mode</span>
          <span className={`text-[11px] font-normal ${isDark ? 'text-[#E5E7EB]/65' : 'text-[#020408]/65'}`}>
            Auto-contrast check
          </span>
        </div>
        <div className="grid grid-cols-2 gap-2.5">
          <div className="flex h-20 items-center justify-center overflow-hidden rounded-lg border border-[#E5E7EB]/18 bg-[#020408] p-2">
            <div
              className="flex max-h-full max-w-full items-center justify-center [&>svg]:max-h-14 [&>svg]:w-auto"
              dangerouslySetInnerHTML={{ __html: darkVariant.svg }}
            />
          </div>
          <div className="flex h-20 items-center justify-center overflow-hidden rounded-lg border border-[#E5E7EB] bg-[#FFFFFF] p-2">
            <div
              className="flex max-h-full max-w-full items-center justify-center [&>svg]:max-h-14 [&>svg]:w-auto"
              dangerouslySetInnerHTML={{ __html: lightVariant.svg }}
            />
          </div>
        </div>
      </div>

      {/* 3. Simulated 16px Browser Tab Favicon */}
      <div className={cardCls}>
        <div className="mb-2 flex items-center text-xs font-semibold">
          <span>16px Browser Tab Preview</span>
          <Tooltip
            label="Favicon"
            explanation="The tiny 16×16px icon shown next to your website title in browser tabs and bookmarks."
          />
        </div>
        <div className="rounded-lg border border-[#E5E7EB]/20 bg-[#020408] p-2">
          <div className="flex items-center gap-2 rounded-t-md bg-[#FFFFFF]/[0.08] px-3 py-1.5 text-xs text-[#FFFFFF]">
            <span
              className="inline-flex h-4 w-4 shrink-0 items-center justify-center overflow-hidden [&>svg]:h-4 [&>svg]:w-4"
              dangerouslySetInnerHTML={{ __html: faviconVariant.svg }}
            />
            <span className="truncate font-medium">
              {config.brandName} {config.brandAccent} — Official Site
            </span>
          </div>
          <div className="rounded-b-md bg-[#FFFFFF]/[0.03] px-3 py-1.5 text-[11px] text-[#E5E7EB]/65">
            https://{(config.brandName || 'logoforge').toLowerCase().replace(/\s+/g, '')}.app
          </div>
        </div>
      </div>
    </section>
  );
}
