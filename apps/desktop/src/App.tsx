import {
  DEFAULT_LOGO_CONFIG,
  exportLogoCode,
  type LogoConfig,
} from '@logoforge/logo-engine';
import { useEffect, useState } from 'react';
import { CodeExporterDock } from './components/CodeExporterDock';
import { ControlPanel } from './components/ControlPanel';
import { ExportBrandKitModal } from './components/ExportBrandKitModal';
import { NoIdeaWizard } from './components/NoIdeaWizard';
import { PreviewStage } from './components/PreviewStage';
import { StudioHeader } from './components/StudioHeader';
import { UsabilityStrip } from './components/UsabilityStrip';
import { WebsitePreviewModal } from './components/WebsitePreviewModal';
import { downloadTextFile } from './utils/exportHelpers';

/**
 * Root LogoForge Studio Application.
 * Connects the left control panel (including Animation Mode), live preview stage,
 * real-time usability strip, collapsible Live Offline Code Exporter dock,
 * and the 4-step No-Idea Wizard.
 */
export function App() {
  const [config, setConfig] = useState<LogoConfig>(DEFAULT_LOGO_CONFIG);
  const [uiTheme, setUiTheme] = useState<'dark' | 'light'>('dark');
  const [wizardOpen, setWizardOpen] = useState(false);
  const [brandKitOpen, setBrandKitOpen] = useState(false);
  const [websitePreviewOpen, setWebsitePreviewOpen] = useState(false);
  const [replayToken, setReplayToken] = useState(0);

  // Sync root data-theme attribute so CSS custom properties, scrollbars, and native controls stay unified
  useEffect(() => {
    document.documentElement.dataset.theme = uiTheme;
  }, [uiTheme]);

  const handleQuickDownload = (format: 'svg' | 'html') => {
    const exported = exportLogoCode(config, format);
    downloadTextFile(exported.filename, exported.code, exported.mimeType);
  };

  return (
    <div
      className={`flex min-h-screen w-full max-w-full flex-col overflow-x-hidden ${
        uiTheme === 'dark' ? 'bg-[#020408] text-[#FFFFFF]' : 'bg-[#F5F8FC] text-[#020408]'
      }`}
    >
      <a
        href="#studio-main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:inline-flex focus:min-h-[44px] focus:items-center focus:rounded-lg focus:border-2 focus:border-[#06F4FC] focus:bg-[#020408] focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-[#FFFFFF]"
      >
        Skip to main content
      </a>

      <StudioHeader
        uiTheme={uiTheme}
        animationEnabled={config.animation.enabled}
        onToggleAnimationMode={(enabled) =>
          setConfig((prev) => ({
            ...prev,
            animation: { ...prev.animation, enabled },
          }))
        }
        onQuickDownloadSvg={() => handleQuickDownload('svg')}
        onQuickDownloadHtml={() => handleQuickDownload('html')}
        onOpenWebsitePreview={() => setWebsitePreviewOpen(true)}
        onOpenBrandKit={() => setBrandKitOpen(true)}
        onToggleUiTheme={() => {
          const nextTheme = uiTheme === 'dark' ? 'light' : 'dark';
          setUiTheme(nextTheme);
          setConfig((prev) => ({ ...prev, theme: nextTheme }));
        }}
        onOpenWizard={() => setWizardOpen(true)}
      />

      <main id="studio-main" className="flex w-full min-w-0 max-w-full flex-1 flex-col lg:flex-row">
        <ControlPanel
          config={config}
          uiTheme={uiTheme}
          onChange={setConfig}
          onReplayBuild={() => setReplayToken((n) => n + 1)}
        />

        <div className="flex min-w-0 max-w-full flex-1 flex-col overflow-x-hidden">
          <PreviewStage
            config={config}
            uiTheme={uiTheme}
            replayToken={replayToken}
            onReplayBuild={() => setReplayToken((n) => n + 1)}
            onChangeLogoTheme={(theme) => setConfig((prev) => ({ ...prev, theme }))}
          />
          <UsabilityStrip config={config} uiTheme={uiTheme} />
          <CodeExporterDock config={config} uiTheme={uiTheme} />
        </div>
      </main>

      <NoIdeaWizard
        open={wizardOpen}
        uiTheme={uiTheme}
        initialBrandName={config.brandName}
        initialBrandAccent={config.brandAccent}
        initialTagline={config.tagline}
        onClose={() => setWizardOpen(false)}
        onSelectConfig={(nextConfig) => setConfig(nextConfig)}
      />

      <ExportBrandKitModal
        open={brandKitOpen}
        config={config}
        uiTheme={uiTheme}
        onClose={() => setBrandKitOpen(false)}
      />

      <WebsitePreviewModal
        open={websitePreviewOpen}
        config={config}
        uiTheme={uiTheme}
        onClose={() => setWebsitePreviewOpen(false)}
      />
    </div>
  );
}

export default App;
