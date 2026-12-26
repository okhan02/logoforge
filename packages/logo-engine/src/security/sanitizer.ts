/**
 * Security & XSS Sanitization Utilities for LogoForge.
 *
 * Every user-supplied string (brand name, tagline, custom IDs, hex colors)
 * passes through these helpers before entering SVG, HTML, or Canvas outputs
 * so malicious XML/script injection is impossible.
 */

/**
 * Escapes XML/SVG special characters and strips ASCII control characters.
 * Used for all text nodes and attribute values rendered into SVG markup.
 */
export function escapeXmlText(input: string): string {
  // Strip C0 control characters (except tab/newline/CR, normalized to space)
  const cleaned = input.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '');
  return cleaned
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Sanitizes an identifier used for SVG `id` or `url(#...)` gradient references.
 * Restricts characters to `[a-zA-Z0-9_-]` so CSS/SVG attribute injection cannot occur.
 */
export function sanitizeSvgId(input: string): string {
  const stripped = input.replace(/[^a-zA-Z0-9_-]/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '');
  if (!stripped) {
    return 'lf-id';
  }
  // XML IDs should not begin with a digit
  return /^[0-9]/.test(stripped) ? `lf-${stripped}` : stripped;
}

/**
 * Validates and normalizes a CSS hex color (`#RGB`, `#RRGGBB`, or `#RRGGBBAA`).
 * Rejects any non-hex characters (e.g., `url(...)`, `;`, quotes) and returns `fallback`.
 */
export function sanitizeHexColor(input: string, fallback = '#38BDF8'): string {
  const trimmed = input.trim();
  if (/^#[0-9a-fA-F]{3}$/.test(trimmed)) {
    const r = trimmed[1] ?? '0';
    const g = trimmed[2] ?? '0';
    const b = trimmed[3] ?? '0';
    return `#${r}${r}${g}${g}${b}${b}`.toUpperCase();
  }
  if (/^#[0-9a-fA-F]{6}$/.test(trimmed) || /^#[0-9a-fA-F]{8}$/.test(trimmed)) {
    return trimmed.toUpperCase();
  }
  // Ensure fallback itself is valid
  if (/^#[0-9a-fA-F]{6}$/.test(fallback.trim())) {
    return fallback.trim().toUpperCase();
  }
  return '#38BDF8';
}

/** Reserved Windows device names that cannot be used as standalone filenames. */
const WINDOWS_RESERVED_FILENAMES = /^(con|prn|aux|nul|com[1-9]|lpt[1-9])$/i;

/**
 * Sanitizes brand text (primary name, accent text, or tagline).
 * Iteratively strips HTML/XML tags to prevent nested-tag smuggling (e.g. `<<script>`),
 * removes unsafe URI schemes and inline handlers, removes control characters,
 * collapses whitespace, and enforces a safe maximum length so layouts stay predictable.
 */
export function sanitizeBrandText(input: string, maxLength = 48): string {
  let withoutTags = input;
  let prev = '';
  while (withoutTags !== prev) {
    prev = withoutTags;
    withoutTags = withoutTags.replace(/<[^>]*>/g, '');
  }
  const withoutSchemes = withoutTags
    .replace(/javascript\s*:/gi, '')
    .replace(/vbscript\s*:/gi, '')
    .replace(/data\s*:\s*text\/html/gi, '')
    .replace(/\bon[a-z]+\s*=/gi, '');
  const withoutControl = withoutSchemes.replace(/[\u0000-\u001F\u007F]/g, ' ');
  const collapsed = withoutControl.replace(/\s+/g, ' ').trim();
  const limit = Math.max(1, Math.min(120, Math.floor(maxLength)));
  return collapsed.slice(0, limit);
}

/**
 * Defense-in-depth validator run on generated SVG strings.
 * Detects any accidental script tags, inline event handlers (`onload=`, `onclick=`),
 * `javascript:`/`vbscript:`/`data:text/html` URIs, `<foreignObject>`, embedded elements
 * (`<iframe>`/`<embed>`/`<object>`), or external `http(s)://` resource links.
 */
export function assertSafeSvgOutput(svg: string): { safe: boolean; violations: string[] } {
  const violations: string[] = [];

  if (/<script\b/i.test(svg)) {
    violations.push('Contains forbidden <script> tag');
  }
  if (/<(iframe|embed|object)\b/i.test(svg)) {
    violations.push('Contains forbidden embedded element (<iframe>/<embed>/<object>)');
  }
  if (/\son[a-z]+\s*=/i.test(svg)) {
    violations.push('Contains forbidden inline event handler (on*=)');
  }
  if (/javascript\s*:/i.test(svg)) {
    violations.push('Contains forbidden javascript: URI');
  }
  if (/vbscript\s*:/i.test(svg)) {
    violations.push('Contains forbidden vbscript: URI');
  }
  if (/data\s*:\s*text\/html/i.test(svg)) {
    violations.push('Contains forbidden data:text/html URI');
  }
  if (/<foreignObject\b/i.test(svg)) {
    violations.push('Contains forbidden <foreignObject> element');
  }
  if (/(href|src|url)\s*[:=]\s*["'(]?\s*https?:\/\//i.test(svg)) {
    violations.push('Contains external network URL (offline-only policy violation)');
  }

  return {
    safe: violations.length === 0,
    violations,
  };
}

/**
 * Escapes user-supplied text before placing it inside a JS/TS block comment
 * so closing comment markers or line breaks can never break out into executable code.
 */
export function escapeJsComment(input: string): string {
  return input
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/\r|\n/g, ' ')
    .replace(/\*\//g, '*\\/')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Escapes a string for safe embedding inside single- or double-quoted
 * JavaScript/JSX string literals, preventing syntax breakage or script breakout.
 */
export function escapeJsString(input: string): string {
  return input
    .replace(/\\/g, '\\\\')
    .replace(/'/g, "\\'")
    .replace(/"/g, '\\"')
    .replace(/`/g, '\\`')
    .replace(/\$/g, '\\$')
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/\n/g, '\\n')
    .replace(/\r/g, '\\r')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

/**
 * Serializes any JSON-compatible value safely for inline `<script>` embedding.
 * Neutralizes `<`, `>`, and `&` so `</script>` sequences can never break out.
 */
export function serializeSafeJson(value: unknown): string {
  return JSON.stringify(value)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026');
}

/**
 * Produces a safe, cross-platform lowercase filename without path traversal
 * (`..`, slashes), reserved Windows device names (`CON`, `PRN`, `AUX`, `NUL`,
 * `COM1`-`COM9`, `LPT1`-`LPT9`), or special characters.
 */
export function sanitizeFilename(baseName: string, extension: string): string {
  const cleanBase = baseName
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
  const cleanExt = extension.toLowerCase().replace(/[^a-z0-9]/g, '');
  const nonEmptyBase = cleanBase || 'logoforge-logo';
  const safeBase = WINDOWS_RESERVED_FILENAMES.test(nonEmptyBase)
    ? `lf-${nonEmptyBase}`
    : nonEmptyBase;
  return cleanExt ? `${safeBase}.${cleanExt}` : safeBase;
}
