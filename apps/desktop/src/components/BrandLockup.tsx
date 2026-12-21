import logoDark from '../assets/logo-dark.png';
import logoLight from '../assets/logo-light.png';

interface BrandMonogramProps {
  uiTheme: 'dark' | 'light';
  sizeClass?: string;
  alt?: string;
}

/**
 * Official LogoForge 3D folded LF monogram.
 * Uses `mix-blend-lighten` on `#020408` in Dark UI and the transparent-edged
 * `logo-light.png` in Light UI so there is never a visible square backdrop.
 */
export function BrandMonogram({
  uiTheme,
  sizeClass = 'h-9 w-9',
  alt = 'LogoForge official LF monogram',
}: BrandMonogramProps) {
  const isDark = uiTheme === 'dark';

  return (
    <img
      src={isDark ? logoDark : logoLight}
      alt={alt}
      className={`shrink-0 object-contain ${isDark ? 'mix-blend-lighten' : ''} ${sizeClass}`}
    />
  );
}

interface BrandWordmarkProps {
  uiTheme: 'dark' | 'light';
  className?: string;
}

/**
 * Official LogoForge trademark wordmark rendered in self-hosted Poppins ExtraBold:
 * solid `#FFFFFF` (Dark UI) or `#020408` (Light UI) for "Logo" + the exact
 * 7-stop horizontal Cyan-to-Coral gradient for "Forge".
 */
export function BrandWordmark({ uiTheme, className = 'text-base' }: BrandWordmarkProps) {
  return (
    <span className={`inline-flex items-baseline font-extrabold tracking-tight ${className}`}>
      <span className={uiTheme === 'dark' ? 'text-[#FFFFFF]' : 'text-[#020408]'}>Logo</span>
      <span className="brand-gradient-text">Forge</span>
    </span>
  );
}
