import { useEffect, useMemo, useRef } from 'react';
import DOMPurify from 'dompurify';

declare global {
  interface Window {
    MathJax?: {
      typesetPromise?: (elements?: HTMLElement[]) => Promise<void>;
      typesetClear?: (elements?: HTMLElement[]) => void;
    };
  }
}

interface MathContentProps {
  content: string;
  className?: string;
}

function formatLightMarkdown(raw: string): string {
  if (!raw) return '';
  // Protect existing inline SVG blocks before formatting markdown lines
  const svgPlaceholders: string[] = [];
  let text = raw.replace(/<svg[\s\S]*?<\/svg>/gi, (match) => {
    const idx = svgPlaceholders.length;
    svgPlaceholders.push(match);
    return `__SVG_BLOCK_${idx}__`;
  });

  // Protect LaTeX display blocks
  const hasHtmlTags = /<(div|p|h2|h3|h4|table|ul|ol|li|strong|br)\b/i.test(text);
  if (!hasHtmlTags) {
    text = text
      .replace(/^### (.+)$/gm, '<h4 class="text-base font-semibold mt-4 mb-1.5 text-slate-900 dark:text-slate-100">$1</h4>')
      .replace(/^## (.+)$/gm, '<h3 class="text-lg font-bold mt-5 mb-2 text-slate-900 dark:text-slate-100">$1</h3>')
      .replace(/^# (.+)$/gm, '<h2 class="text-xl font-bold mt-5 mb-2 text-slate-900 dark:text-slate-100">$1</h2>')
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/^\s*[-*]\s+(.+)$/gm, '<li class="ml-5 list-disc my-0.5">$1</li>')
      .replace(/\n{2,}/g, '</p><p class="my-2 leading-relaxed">')
      .replace(/\n/g, '<br/>');
    text = `<p class="my-2 leading-relaxed">${text}</p>`;
  }

  svgPlaceholders.forEach((svg, idx) => {
    text = text.replace(`__SVG_BLOCK_${idx}__`, `<div class="my-3 overflow-x-auto max-w-full">${svg}</div>`);
  });

  // Wrap tables so wide CBSE tables scroll horizontally on mobile instead of overflowing viewport
  if (text.includes('<table') && !text.includes('data-bm-table-wrap')) {
    text = text
      .replace(/<table\b/gi, '<div data-bm-table-wrap="1" class="my-3 w-full max-w-full overflow-x-auto"><table')
      .replace(/<\/table>/gi, '</table></div>');
  }

  return text;
}

export function MathContent({ content, className = '' }: MathContentProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  const sanitizedHtml = useMemo(() => {
    const formatted = formatLightMarkdown(content);
    return DOMPurify.sanitize(formatted, {
      ADD_TAGS: [
        'svg', 'path', 'circle', 'rect', 'line', 'polygon', 'polyline',
        'ellipse', 'text', 'tspan', 'g', 'defs', 'marker', 'pattern',
        'linearGradient', 'radialGradient', 'stop', 'clipPath', 'title',
      ],
      ADD_ATTR: [
        'viewBox', 'd', 'fill', 'fill-opacity', 'stroke', 'stroke-width',
        'stroke-dasharray', 'stroke-linecap', 'stroke-linejoin', 'stroke-opacity',
        'opacity', 'x', 'y', 'x1', 'y1', 'x2', 'y2', 'dx', 'dy', 'cx', 'cy',
        'r', 'rx', 'ry', 'width', 'height', 'points', 'font-size', 'font-weight',
        'font-family', 'font-style', 'text-anchor', 'dominant-baseline',
        'letter-spacing', 'preserveAspectRatio', 'transform', 'clip-path',
        'marker-start', 'marker-mid', 'marker-end', 'markerUnits',
        'patternUnits', 'patternTransform', 'id', 'orient',
        'markerWidth', 'markerHeight', 'refX', 'refY', 'offset',
        'stop-color', 'stop-opacity', 'colspan', 'rowspan', 'class',
      ],
    });
  }, [content]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    let cancelled = false;
    const runTypeset = () => {
      if (cancelled || !el) return;
      if (window.MathJax?.typesetPromise) {
        window.MathJax.typesetClear?.([el]);
        window.MathJax.typesetPromise([el]).catch(() => {});
      }
    };
    const timer = window.setTimeout(runTypeset, 30);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [sanitizedHtml]);

  return (
    <div
      ref={containerRef}
      className={`prose-boardmate text-sm md:text-[15px] leading-relaxed text-slate-800 dark:text-slate-200 ${className}`}
      dangerouslySetInnerHTML={{ __html: sanitizedHtml }}
    />
  );
}
