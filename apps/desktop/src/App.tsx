import { DEFAULT_LOGO_CONFIG, type LogoConfig } from '@logoforge/logo-engine';
import { useState } from 'react';
import { ControlPanel } from './components/ControlPanel';
import { NoIdeaWizard } from './components/NoIdeaWizard';
import { PreviewStage } from './components/PreviewStage';
import { StudioHeader } from './components/StudioHeader';
import { UsabilityStrip } from './components/UsabilityStrip';

/**
 * Root LogoForge Studio Application.
 * Connects the left control panel, live preview stage, real-time usability
 * strip, and the 4-step No-Idea Wizard.
 */
export function App() {
  const [config, setConfig] = useState<LogoConfig>(DEFAULT_LOGO_CONFIG);
  const [uiTheme, setUiTheme] = useState<'dark' | 'light'>('dark');
  const [wizardOpen, setWizardOpen] = useState(false);

  return (
    <div
      className={`flex min-h-screen flex-col ${
        uiTheme === 'dark' ? 'bg-[#081024] text-slate-100' : 'bg-slate-100 text-slate-900'
      }`}
    >
      <StudioHeader
        uiTheme={uiTheme}
        onToggleUiTheme={() => setUiTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
        onOpenWizard={() => setWizardOpen(true)}
      />

      <main className="flex flex-1 flex-col lg:flex-row">
        <ControlPanel config={config} uiTheme={uiTheme} onChange={setConfig} />

        <div className="flex flex-1 flex-col">
          <PreviewStage
            config={config}
            uiTheme={uiTheme}
            onChangeLogoTheme={(theme) => setConfig((prev) => ({ ...prev, theme }))}
          />
          <UsabilityStrip config={config} uiTheme={uiTheme} />
        </div>
      </main>

      <NoIdeaWizard
        open={wizardOpen}
        initialBrandName={config.brandName}
        initialBrandAccent={config.brandAccent}
        initialTagline={config.tagline}
        onClose={() => setWizardOpen(false)}
        onSelectConfig={(nextConfig) => setConfig(nextConfig)}
      />
    </div>
  );
}

export default App;
