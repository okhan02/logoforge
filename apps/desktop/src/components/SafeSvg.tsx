import { assertSafeSvgOutput } from '@logoforge/logo-engine';
import { useEffect, useRef, type CSSProperties } from 'react';

interface SafeSvgProps {
  svg: string;
  className?: string;
  style?: CSSProperties;
  as?: 'div' | 'span';
}

/**
 * Safely mounts an SVG string into the DOM using `DOMParser` (`image/svg+xml`)
 * and `document.importNode`, after validating the markup with `assertSafeSvgOutput`.
 * Eliminates `dangerouslySetInnerHTML` across the Desktop Studio UI.
 */
export function SafeSvg({ svg, className, style, as = 'div' }: SafeSvgProps) {
  const divRef = useRef<HTMLDivElement | null>(null);
  const spanRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    const el = as === 'span' ? spanRef.current : divRef.current;
    if (!el) return;

    const safety = assertSafeSvgOutput(svg);
    if (!safety.safe) {
      el.replaceChildren();
      return;
    }

    const parser = new DOMParser();
    const doc = parser.parseFromString(svg, 'image/svg+xml');
    const root = doc.documentElement;
    if (
      !root ||
      root.tagName.toLowerCase() !== 'svg' ||
      doc.querySelector('parsererror')
    ) {
      el.replaceChildren();
      return;
    }

    el.replaceChildren(document.importNode(root, true));
  }, [svg, as]);

  if (as === 'span') {
    return <span ref={spanRef} className={className} style={style} />;
  }
  return <div ref={divRef} className={className} style={style} />;
}
