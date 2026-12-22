import React, { useState } from 'react';
import { Download, Smartphone, Share, PlusSquare, Check, Copy, ExternalLink, X } from 'lucide-react';
import { usePWAInstall } from '../../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'compact' | 'full';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ variant = 'full' }) => {
  const { isInstallable, isInstalled, isIOS, isInIframe, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);
  const [copied, setCopied] = useState(false);

  // If already running as an installed PWA, hide the button
  if (isInstalled) {
    return null;
  }

  const handleAction = async () => {
    if (isInstallable) {
      const accepted = await install();
      if (!accepted) return;
    } else {
      setShowGuide(true);
    }
  };

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API fallback ignored cleanly
    }
  };

  return (
    <>
      {variant === 'compact' ? (
        <button
          type="button"
          onClick={handleAction}
          className="flex items-center gap-1 rounded-xl border border-emerald-400/40 bg-emerald-500/20 px-2 py-1.5 text-[11px] font-bold text-emerald-300 hover:bg-emerald-500/30 hover:text-white transition active:scale-95"
          title={isInstallable ? 'تثبيت التطبيق على الهاتف' : 'طريقة تثبيت التطبيق على الهاتف'}
        >
          <Download className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">تثبيت</span>
        </button>
      ) : (
        <button
          type="button"
          onClick={handleAction}
          className="w-full flex items-center justify-between p-3.5 rounded-2xl bg-gradient-to-r from-emerald-500/20 to-cyan-500/20 hover:from-emerald-500/30 hover:to-cyan-500/30 border border-emerald-500/40 text-emerald-200 transition active:scale-98"
        >
          <span className="flex items-center gap-3 text-sm font-bold text-white">
            <Smartphone className="w-5 h-5 text-emerald-400" />
            {isInstallable ? 'تثبيت التطبيق على الهاتف الآن' : 'تثبيت التطبيق على الهاتف (PWA)'}
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-emerald-500 text-slate-950 text-[11px] font-black">
            {isInstallable ? 'تثبيت' : 'الخطوات'}
          </span>
        </button>
      )}

      {showGuide && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 backdrop-blur-md p-4"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="w-full max-w-md rounded-3xl border border-white/20 bg-slate-900 p-6 text-white shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-emerald-500/20 text-emerald-400">
                  <Smartphone className="w-5 h-5" />
                </div>
                <h3 className="text-base font-black text-white">تثبيت منصة مدرستي على الهاتف</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-slate-300"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isInIframe && (
              <div className="p-3.5 rounded-2xl bg-amber-500/15 border border-amber-500/40 text-xs text-amber-200 leading-relaxed space-y-2">
                <p className="font-bold text-amber-300">
                  ملاحظة مهمة: أنت تفتح التطبيق حالياً داخل إطار المعاينة!
                </p>
                <p>
                  المتصفحات تمنع التثبيت من داخل الإطارات المدمجة. افتح الرابط المباشر للتطبيق في متصفح الهاتف (Chrome أو Safari) ليظهر لك خيار التثبيت مباشرة.
                </p>
                <div className="flex items-center gap-2 pt-1">
                  <a
                    href={window.location.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-amber-500 text-slate-950 font-black hover:bg-amber-400 transition"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>فتح في تبويب مستقل</span>
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyUrl}
                    className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold transition"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copied ? 'تم النسخ' : 'نسخ الرابط'}</span>
                  </button>
                </div>
              </div>
            )}

            {isIOS ? (
              <div className="space-y-3 text-xs text-slate-200 leading-relaxed">
                <p className="font-bold text-cyan-300">خطوات التثبيت على أجهزة iPhone / iPad (Safari):</p>
                <div className="p-3 rounded-2xl bg-white/5 border border-white/10 flex items-start gap-2.5">
                  <Share className="w-4 h-4 text-cyan-400 flex-shrink-0 mt-0.5" />
                  <span>1. اضغط على زر <strong>المشاركة (Share)</strong> في شريط متصفح Safari.</span>
                </div>
                <div className="p-3 rounded-2xl bg-white/5 border border-white/10 flex items-start gap-2.5">
                  <PlusSquare className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                  <span>2. مرّر للأسفل واختر <strong>إضافة إلى الشاشة الرئيسية (Add to Home Screen)</strong> ثم اضغط إضافة.</span>
                </div>
              </div>
            ) : (
              <div className="space-y-3 text-xs text-slate-200 leading-relaxed">
                <p className="font-bold text-emerald-300">خطوات التثبيت على هواتف Android (Chrome / Edge):</p>
                <div className="p-3 rounded-2xl bg-white/5 border border-white/10">
                  1. افتح رابط التطبيق المباشر في متصفح <strong>Google Chrome</strong> (وليس متصفحاً داخلياً لتطبيق آخر).
                </div>
                <div className="p-3 rounded-2xl bg-white/5 border border-white/10">
                  2. اضغط على قائمة النقاط الثلاث <strong>(⋮)</strong> أعلى المتصفح واختر <strong>تثبيت التطبيق (Install app)</strong> أو <strong>الإضافة إلى الشاشة الرئيسية</strong>.
                </div>
                <p className="text-[11px] text-slate-400">
                  ملاحظة للآيفون: استخدم متصفح Safari ثم اضغط مشاركة ← إضافة إلى الشاشة الرئيسية.
                </p>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="w-full py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs transition"
            >
              إغلاق
            </button>
          </div>
        </div>
      )}
    </>
  );
};
