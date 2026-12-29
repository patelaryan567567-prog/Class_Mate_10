import { useState } from 'react';
import { Download, Laptop, MonitorSmartphone, Share2, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'header' | 'sidebar' | 'mobile-drawer';
  onToast?: (title: string, tone?: 'success' | 'info' | 'warning' | 'error') => void;
}

export function PWAInstallButton({ variant = 'header', onToast }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, isAndroid, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) return null;

  const handleClick = async () => {
    if (isInstallable) {
      const ok = await install();
      if (ok) {
        onToast?.('BoardMate 10 installed! Launch it anytime from your home screen or desktop.', 'success');
      }
      return;
    }
    setShowGuide(true);
  };

  const buttonClass =
    variant === 'sidebar'
      ? 'w-full py-2 px-3 rounded-xl border border-cyan-400/35 bg-cyan-500/12 hover:bg-cyan-500/22 text-cyan-200 text-xs font-semibold inline-flex items-center justify-center gap-2 transition-all'
      : variant === 'mobile-drawer'
        ? 'w-full py-2.5 px-3 rounded-xl border border-cyan-400/35 bg-cyan-500/12 hover:bg-cyan-500/22 text-cyan-200 text-xs font-semibold inline-flex items-center justify-center gap-2 transition-all'
        : 'min-h-[38px] px-2.5 sm:px-3 rounded-xl border border-cyan-300/70 dark:border-cyan-500/40 bg-cyan-50/80 dark:bg-cyan-500/12 hover:bg-cyan-100 dark:hover:bg-cyan-500/22 text-cyan-800 dark:text-cyan-200 text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 whitespace-nowrap transition-all';

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        aria-label="Install BoardMate 10 app"
        title="Download & Install App on Phone or Laptop"
        className={buttonClass}
      >
        <Download className="w-3.5 h-3.5 shrink-0" />
        <span className={variant === 'header' ? 'hidden sm:inline' : ''}>Install App</span>
      </button>

      {showGuide && (
        <div
          className="no-print fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/70 backdrop-blur-xs p-4"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="h-1 w-full bg-gradient-to-r from-blue-600 via-cyan-500 to-indigo-500" />
            <div className="p-5 sm:p-6 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#0B192E] via-blue-700 to-cyan-500 text-white flex items-center justify-center shrink-0 shadow-sm">
                    <MonitorSmartphone className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">
                      Install BoardMate 10
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Works offline as a full app on phone &amp; laptop
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowGuide(false)}
                  aria-label="Close install guide"
                  className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-slate-900 dark:hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-3 text-xs">
                <div
                  className={`rounded-xl border p-3.5 space-y-1.5 ${
                    isIOS
                      ? 'border-cyan-400 bg-cyan-50/70 dark:bg-cyan-950/35'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40'
                  }`}
                >
                  <div className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <Smartphone className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
                    iPhone / iPad (Safari)
                  </div>
                  <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                    1. Tap the <strong className="inline-flex items-center gap-0.5"><Share2 className="w-3 h-3" /> Share</strong> button in Safari toolbar.<br />
                    2. Scroll down and tap <strong>Add to Home Screen</strong> → <strong>Add</strong>.
                  </p>
                </div>

                <div
                  className={`rounded-xl border p-3.5 space-y-1.5 ${
                    isAndroid
                      ? 'border-emerald-400 bg-emerald-50/70 dark:bg-emerald-950/35'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40'
                  }`}
                >
                  <div className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <Smartphone className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    Android Phone (Chrome)
                  </div>
                  <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                    1. Open menu (<strong>⋮</strong>) at the top-right of Chrome.<br />
                    2. Tap <strong>Install app</strong> or <strong>Add to Home screen</strong>.
                  </p>
                </div>

                <div
                  className={`rounded-xl border p-3.5 space-y-1.5 ${
                    !isIOS && !isAndroid
                      ? 'border-blue-400 bg-blue-50/70 dark:bg-blue-950/35'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40'
                  }`}
                >
                  <div className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <Laptop className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                    Laptop / Desktop (Chrome or Edge)
                  </div>
                  <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                    1. Look for the <strong>Install</strong> icon inside the browser address bar (top right).<br />
                    2. Or click browser menu (<strong>⋮</strong>) → <strong>Save and share</strong> → <strong>Install BoardMate 10</strong>.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="w-full min-h-[42px] rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-semibold transition-colors"
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
