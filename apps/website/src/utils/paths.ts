/**
 * Base-path safe URL helper for GitHub Pages deployments.
 *
 * Ensures internal routes (`/download/`, `/announcements/`) and public assets
 * (`/favicon.png`) work identically whether hosted at `/` or `/logoforge/`.
 */
export function withBase(path: string, base: string = import.meta.env.BASE_URL ?? '/'): string {
  if (/^https?:\/\//i.test(path) || path.startsWith('#')) {
    return path;
  }

  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  const cleanPath = path.replace(/^\/+/, '');
  return `${normalizedBase}${cleanPath}`;
}
