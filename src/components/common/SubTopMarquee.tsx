import React, { useState, useRef, useEffect } from 'react';
import { Megaphone, AlertCircle, X, ChevronLeft, ChevronRight, Maximize2, Minimize2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const SubTopMarquee: React.FC = () => {
  const { announcements, currentUser, markNotificationAsRead } = useApp();
  const [isDismissed, setIsDismissed] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [scrollLeft, setScrollLeft] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  // Filter circulars relevant to current user:
  const relevantAnnouncements = announcements.filter((ann) => {
    if (!currentUser) return ann.targetAudience === 'all';
    if (currentUser.role === 'programmer' || currentUser.role === 'principal') return true;
    if (ann.targetAudience === 'all') return true;
    if (currentUser.role === 'parent' && ann.targetAudience === 'parents') return true;
    if (currentUser.role === 'teacher' && ann.targetAudience === 'teachers') return true;
    if (currentUser.role === 'student' && ann.targetAudience === 'students') return true;
    return false;
  });

  // Automated gentle continuous marquee scroll
  useEffect(() => {
    if (isExpanded || isPaused || isDismissed) return;
    const el = scrollRef.current;
    if (!el) return;

    const interval = setInterval(() => {
      // In RTL, scrollLeft can be negative or positive depending on browser,
      // so incrementing scrollLeft gently
      if (el.scrollWidth > el.clientWidth) {
        if (Math.abs(el.scrollLeft) + el.clientWidth >= el.scrollWidth - 5) {
          el.scrollLeft = 0;
        } else {
          el.scrollLeft += 1;
        }
      }
    }, 45);

    return () => clearInterval(interval);
  }, [isExpanded, isPaused, isDismissed]);

  if (isDismissed || relevantAnnouncements.length === 0) return null;

  const latest = relevantAnnouncements[0];

  // Mouse / touch drag handlers for hand-swiping left or right
  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setIsPaused(true);
    if (scrollRef.current) {
      setStartX(e.pageX - scrollRef.current.offsetLeft);
      setScrollLeft(scrollRef.current.scrollLeft);
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging || !scrollRef.current) return;
    e.preventDefault();
    const x = e.pageX - scrollRef.current.offsetLeft;
    const walk = (x - startX) * 1.5;
    scrollRef.current.scrollLeft = scrollLeft - walk;
  };

  const handleMouseUpOrLeave = () => {
    setIsDragging(false);
    setTimeout(() => setIsPaused(false), 2000);
  };

  return (
    <div className="w-full px-2 sm:px-4 pt-1 transition-all">
      <div className="mx-auto max-w-5xl">
        {/* Ticker Row - Intensely red in daylight mode to be crystal clear as requested */}
        <div
          className={`rounded-2xl px-3 py-1.5 text-[11px] transition-all duration-200 border-2 shadow-lg ${
            latest.isUrgent
              ? 'bg-red-600 text-white border-red-700 shadow-red-600/35 dark:bg-red-950/90 dark:border-rose-500/60 dark:text-rose-100'
              : 'bg-red-600 text-white border-red-700 shadow-red-600/30 dark:bg-rose-950/90 dark:border-rose-500/50 dark:text-rose-100'
          }`}
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
        >
          <div className="flex items-center justify-between gap-2">
            {/* Ticker Icon */}
            <span className="flex-shrink-0 flex items-center justify-center p-1 rounded-xl bg-white/25 text-white border border-white/30 shadow-xs">
              {latest.isUrgent ? (
                <AlertCircle className="w-3.5 h-3.5 text-white animate-pulse" />
              ) : (
                <Megaphone className="w-3.5 h-3.5 text-white" />
              )}
            </span>

            <span className="font-black whitespace-nowrap text-white text-[11px] sm:text-xs flex-shrink-0 tracking-wide drop-shadow-xs">
              {latest.isUrgent ? 'إعمام عاجل:' : 'تبليغ وإعمام:'}
            </span>

            {/* Hand-swipeable and Auto-scrolling text track */}
            <div
              ref={scrollRef}
              onClick={() => {
                setIsExpanded(!isExpanded);
                if (latest) markNotificationAsRead(latest.id);
              }}
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUpOrLeave}
              onTouchStart={() => setIsPaused(true)}
              onTouchEnd={() => setTimeout(() => setIsPaused(false), 2500)}
              className={`flex-1 overflow-x-auto whitespace-nowrap scrollbar-none select-none cursor-pointer transition ${
                isDragging ? 'cursor-grabbing' : 'cursor-grab'
              }`}
              title="اضغط للتوسيع والقراءة الكاملة، أو اسحب باليد لليمين واليسار"
            >
              <span className="inline-block font-extrabold text-[11px] sm:text-xs px-1 text-white hover:underline drop-shadow-xs">
                <span className="underline decoration-white/40">{latest.title}</span> — {latest.content}
              </span>
            </div>

            {/* Action Buttons: Expand/Collapse & Dismiss */}
            <div className="flex items-center gap-1 flex-shrink-0">
              <button
                onClick={() => setIsExpanded(!isExpanded)}
                className="p-1 rounded-lg bg-white/20 hover:bg-white/30 text-white transition border border-white/20"
                title={isExpanded ? 'طي التبليغ' : 'توسيع التبليغ وقراءته كاملاً'}
              >
                {isExpanded ? (
                  <Minimize2 className="w-3 h-3 text-white" />
                ) : (
                  <Maximize2 className="w-3 h-3 text-white" />
                )}
              </button>

              <button
                onClick={() => setIsDismissed(true)}
                className="p-1 rounded-lg bg-white/20 hover:bg-white/30 text-white transition border border-white/20"
                title="إخفاء التنبيه"
              >
                <X className="w-3 h-3 text-white" />
              </button>
            </div>
          </div>

          {/* Expanded View on Click (او توسعه عند الضغط عليه) */}
          {isExpanded && (
            <div className="mt-2.5 pt-2.5 border-t border-white/30 space-y-2 animate-in fade-in duration-150">
              <div className="flex items-center justify-between text-[11px] text-white/95 font-bold">
                <span className="bg-black/20 px-2 py-0.5 rounded-lg border border-white/20">المُرسل: {latest.authorName}</span>
                <span className="font-mono bg-black/20 px-2 py-0.5 rounded-lg border border-white/20">{latest.createdAt}</span>
              </div>
              <h4 className="font-black text-sm text-white leading-snug drop-shadow-xs">{latest.title}</h4>
              <p className="text-xs text-white leading-relaxed whitespace-pre-line bg-black/35 p-3 rounded-2xl border border-white/25 shadow-inner font-medium">
                {latest.content}
              </p>
              <div className="flex justify-end pt-1">
                <button
                  onClick={() => setIsExpanded(false)}
                  className="px-3 py-1 rounded-xl bg-white text-red-700 hover:bg-red-50 text-xs font-black shadow-md transition"
                >
                  طي التوسيع ✕
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
