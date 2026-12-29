import { useEffect, useRef, useState } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import { AlertTriangle, FileText, RefreshCw } from 'lucide-react';
import { PaperExamTimer } from './PaperExamTimer';

pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url
).toString();

export async function downloadPdfSafely(
  source: string | Uint8Array,
  filename: string
): Promise<void> {
  const safeName = filename.endsWith('.pdf') ? filename : `${filename}.pdf`;
  let blob: Blob;
  if (typeof source === 'string') {
    const res = await fetch(source);
    if (!res.ok) {
      throw new Error(`Failed to fetch PDF (${res.status})`);
    }
    blob = await res.blob();
  } else {
    const copy = new Uint8Array(source.byteLength);
    copy.set(source);
    blob = new Blob([copy], { type: 'application/pdf' });
  }
  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = objectUrl;
  link.download = safeName;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 10000);
}

export function printCanvasPdfPages(container: HTMLElement | null, title: string): boolean {
  if (!container) {
    window.print();
    return false;
  }
  const canvases = Array.from(container.querySelectorAll('canvas'));
  if (canvases.length === 0) {
    window.print();
    return false;
  }

  const existing = document.getElementById('boardmate-canvas-print-portal');
  if (existing) existing.remove();

  const portal = document.createElement('div');
  portal.id = 'boardmate-canvas-print-portal';
  portal.className = 'canvas-pdf-print-portal';

  canvases.forEach((canvas, idx) => {
    const pageWrap = document.createElement('div');
    pageWrap.className = 'canvas-pdf-print-page';
    const img = document.createElement('img');
    img.src = canvas.toDataURL('image/png');
    img.alt = `${title} — Page ${idx + 1}`;
    img.style.width = '100%';
    img.style.height = 'auto';
    img.style.display = 'block';
    pageWrap.appendChild(img);
    portal.appendChild(pageWrap);
  });

  document.body.appendChild(portal);
  document.body.classList.add('printing-canvas-pdf');

  const cleanup = () => {
    document.body.classList.remove('printing-canvas-pdf');
    portal.remove();
    window.removeEventListener('afterprint', cleanup);
  };
  window.addEventListener('afterprint', cleanup);
  window.setTimeout(cleanup, 45000);

  window.setTimeout(() => {
    window.print();
  }, 100);
  return true;
}

interface PdfCanvasViewerProps {
  url?: string | null;
  data?: Uint8Array | null;
  title: string;
  zoomPercent?: number;
  containerRef?: React.RefObject<HTMLDivElement | null>;
  onRenderReady?: (info: { numPages: number }) => void;
  showTimer?: boolean;
  defaultTimerMinutes?: number;
}

export function PdfCanvasViewer({
  url,
  data,
  title,
  zoomPercent = 100,
  containerRef,
  onRenderReady,
  showTimer = true,
  defaultTimerMinutes,
}: PdfCanvasViewerProps) {
  const internalHostRef = useRef<HTMLDivElement | null>(null);
  const pagesHostRef = containerRef ?? internalHostRef;
  const onRenderReadyRef = useRef(onRenderReady);
  onRenderReadyRef.current = onRenderReady;

  const [loading, setLoading] = useState(true);
  const [renderedCount, setRenderedCount] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [reloadNonce, setReloadNonce] = useState(0);

  useEffect(() => {
    if (!url && !data) {
      setLoading(false);
      setError('No PDF source was provided.');
      return;
    }

    let cancelled = false;
    const host = pagesHostRef.current;
    if (host) host.innerHTML = '';

    setLoading(true);
    setError(null);
    setRenderedCount(0);
    setTotalPages(0);

    const loadingTask = pdfjsLib.getDocument(
      data ? { data: data.slice() } : { url: url as string }
    );

    const renderPdf = async () => {
      try {
        const pdfDoc = await loadingTask.promise;
        if (cancelled) return;

        const numPages = pdfDoc.numPages;
        setTotalPages(numPages);
        onRenderReadyRef.current?.({ numPages });

        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const targetCssScale = (zoomPercent / 100) * 1.15;

        for (let pageNum = 1; pageNum <= numPages; pageNum++) {
          if (cancelled) break;
          const page = await pdfDoc.getPage(pageNum);
          if (cancelled) break;

          const baseViewport = page.getViewport({ scale: 1 });
          const containerWidth = host?.clientWidth ? Math.max(host.clientWidth - 36, 320) : 780;
          const fitScale = Math.min(containerWidth / baseViewport.width, 1.8);
          const cssScale = fitScale * (zoomPercent / 100);
          const renderScale = Math.max(cssScale, targetCssScale * 0.75) * dpr;

          const displayViewport = page.getViewport({ scale: cssScale });
          const renderViewport = page.getViewport({ scale: renderScale });

          const pageCard = document.createElement('div');
          pageCard.className =
            'bg-white rounded-lg shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden mx-auto';
          pageCard.style.width = `${Math.floor(displayViewport.width)}px`;
          pageCard.style.maxWidth = '100%';

          const pageBanner = document.createElement('div');
          pageBanner.className =
            'px-3 py-1 bg-slate-50 border-b border-slate-200 text-[10px] font-mono-num text-slate-500 flex items-center justify-between';
          pageBanner.textContent = `${title} · Page ${pageNum} of ${numPages}`;
          pageCard.appendChild(pageBanner);

          const canvas = document.createElement('canvas');
          canvas.width = Math.floor(renderViewport.width);
          canvas.height = Math.floor(renderViewport.height);
          canvas.style.width = '100%';
          canvas.style.height = 'auto';
          canvas.style.display = 'block';
          pageCard.appendChild(canvas);

          const ctx = canvas.getContext('2d');
          if (ctx) {
            await page.render({
              canvasContext: ctx,
              viewport: renderViewport,
              canvas,
            }).promise;
          }

          if (cancelled) break;
          if (host) host.appendChild(pageCard);
          setRenderedCount(pageNum);
        }

        if (!cancelled) {
          setLoading(false);
        }
      } catch (err) {
        if (cancelled) return;
        const msg = err instanceof Error ? err.message : 'Unable to render this PDF document.';
        setError(msg);
        setLoading(false);
      }
    };

    renderPdf();

    return () => {
      cancelled = true;
      void loadingTask.destroy();
    };
  }, [url, data, title, zoomPercent, reloadNonce, pagesHostRef]);

  if (error) {
    return (
      <div className="p-6 flex items-center justify-center min-h-[360px]">
        <div className="max-w-md w-full rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 p-5 text-center space-y-3">
          <div className="w-10 h-10 rounded-full bg-rose-100 dark:bg-rose-900/50 text-rose-600 dark:text-rose-300 flex items-center justify-center mx-auto">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <div className="text-sm font-bold text-rose-900 dark:text-rose-100">
              Could not render PDF in browser canvas
            </div>
            <p className="text-xs text-rose-700 dark:text-rose-300">{error}</p>
          </div>
          <button
            type="button"
            onClick={() => setReloadNonce((n) => n + 1)}
            className="px-4 py-2 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Retry PDF Render
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-full flex flex-col">
      {showTimer && <PaperExamTimer title={title} defaultMinutes={defaultTimerMinutes} />}
      <div className="relative p-4 md:p-6 space-y-4">
        {loading && (
          <div className="sticky top-12 z-10 mx-auto max-w-sm rounded-lg border border-blue-200 dark:border-blue-900 bg-white/95 dark:bg-slate-900/95 px-4 py-2.5 shadow-sm flex items-center gap-2.5 text-xs text-slate-700 dark:text-slate-200">
            <FileText className="w-4 h-4 text-[#2563EB] animate-pulse shrink-0" />
            <span>
              {totalPages > 0
                ? `Rendering Page ${Math.min(renderedCount + 1, totalPages)} of ${totalPages}...`
                : 'Loading PDF pages cleanly onto canvas...'}
            </span>
          </div>
        )}

        <div ref={pagesHostRef} className="space-y-4" aria-label={title} />
      </div>
    </div>
  );
}
