import React, { useState } from 'react';
import {
  Bell,
  CheckCheck,
  X,
  Megaphone,
  FileText,
  Calendar,
  ShieldAlert,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const NotificationsModal: React.FC = () => {
  const {
    isNotificationsOpen,
    setIsNotificationsOpen,
    announcements,
    exams,
    homework,
    readNotificationIds,
    markNotificationAsRead,
    markAllNotificationsAsRead,
  } = useApp();

  // State to track which notification items are expanded
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});

  // Auto-mark all notifications as read when opening notifications modal
  React.useEffect(() => {
    if (isNotificationsOpen) {
      markAllNotificationsAsRead();
    }
  }, [isNotificationsOpen]);

  const toggleItem = (id: string) => {
    markNotificationAsRead(id);
    setExpandedIds((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  if (!isNotificationsOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-20 px-3 bg-black/60 backdrop-blur-md animate-in fade-in duration-150">
      <div className="relative w-full max-w-md overflow-hidden rounded-3xl border border-white/20 bg-slate-900/95 p-4 sm:p-5 text-white shadow-2xl backdrop-blur-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-3">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-amber-500/20 text-amber-400">
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base sm:text-lg text-white">مركز الإشعارات والتنبيهات</h3>
              <p className="text-[11px] text-slate-400">إشعارات مكدسة — اضغط على أي إشعار لعرض تفاصيله</p>
            </div>
          </div>
          
          <div className="flex items-center gap-1.5">
            <button
              onClick={markAllNotificationsAsRead}
              className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-white/10 hover:bg-white/15 text-slate-300 hover:text-white text-[10px] font-bold transition"
              title="تحديد كافة الإشعارات كمقروءة"
            >
              <CheckCheck className="w-3 h-3 text-emerald-400" />
              <span>مقروءة ✓</span>
            </button>
            <button
              onClick={() => setIsNotificationsOpen(false)}
              className="p-1.5 rounded-full hover:bg-white/10 text-slate-400 hover:text-white transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Stacked Notifications List */}
        <div className="max-h-[65vh] overflow-y-auto space-y-2 pr-1">
          {/* Announcements */}
          {announcements.map((ann) => {
            const isExpanded = !!expandedIds[ann.id];
            return (
              <div
                key={ann.id}
                className={`rounded-2xl border transition-all duration-200 overflow-hidden ${
                  ann.isUrgent
                    ? 'border-rose-500/40 bg-rose-500/10'
                    : 'border-white/10 bg-white/5 hover:bg-white/10'
                }`}
              >
                {/* Stacked Row Header (Always Visible) */}
                <button
                  type="button"
                  onClick={() => toggleItem(ann.id)}
                  className="w-full p-3 flex items-center justify-between gap-2 text-right focus:outline-none"
                >
                  <div className="flex items-center gap-2.5 overflow-hidden">
                    <div
                      className={`p-1.5 rounded-xl flex-shrink-0 ${
                        ann.isUrgent ? 'bg-rose-500/20 text-rose-300' : 'bg-indigo-500/20 text-indigo-300'
                      }`}
                    >
                      {ann.isUrgent ? (
                        <ShieldAlert className="w-4 h-4 text-rose-400" />
                      ) : (
                        <Megaphone className="w-4 h-4 text-indigo-400" />
                      )}
                    </div>

                    <div className="truncate">
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-xs text-white truncate max-w-[200px]">
                          {ann.title}
                        </span>
                        {ann.isUrgent && (
                          <span className="px-1.5 py-0.2 rounded bg-rose-500/30 text-rose-300 text-[9px] font-black">
                            عاجل
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] text-slate-400 truncate block">
                        {ann.authorName} • {ann.createdAt}
                      </span>
                    </div>
                  </div>

                  <div className="p-1 text-slate-400 hover:text-white flex-shrink-0">
                    {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </div>
                </button>

                {/* Expanded Details Section */}
                {isExpanded && (
                  <div className="px-3 pb-3 pt-1 border-t border-white/10 text-xs text-slate-200 leading-relaxed bg-black/20 animate-in fade-in duration-150">
                    <p className="whitespace-pre-line bg-white/5 p-2.5 rounded-xl border border-white/10 text-slate-100">
                      {ann.content}
                    </p>
                    <div className="flex items-center justify-between mt-2 text-[10px] text-slate-400">
                      <span>الفئة: {ann.targetAudience === 'all' ? 'الجميع' : ann.targetAudience}</span>
                      <span className="font-mono">{ann.createdAt}</span>
                    </div>
                  </div>
                )}
              </div>
            );
          })}

          {/* Upcoming Homework */}
          {homework.map((hw) => {
            const isExpanded = !!expandedIds[hw.id];
            return (
              <div
                key={hw.id}
                className="rounded-2xl border border-indigo-500/30 bg-indigo-500/10 transition-all duration-200 overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => toggleItem(hw.id)}
                  className="w-full p-3 flex items-center justify-between gap-2 text-right focus:outline-none"
                >
                  <div className="flex items-center gap-2.5 overflow-hidden">
                    <div className="p-1.5 rounded-xl bg-indigo-500/20 text-indigo-300 flex-shrink-0">
                      <FileText className="w-4 h-4" />
                    </div>

                    <div className="truncate">
                      <span className="font-bold text-xs text-white truncate block">
                        واجب: {hw.title} ({hw.subjectName})
                      </span>
                      <span className="text-[10px] text-indigo-300 font-mono block">
                        التسليم: {hw.dueDate}
                      </span>
                    </div>
                  </div>

                  <div className="p-1 text-slate-400 hover:text-white flex-shrink-0">
                    {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </div>
                </button>

                {isExpanded && (
                  <div className="px-3 pb-3 pt-1 border-t border-white/10 text-xs text-slate-200 bg-black/20 animate-in fade-in duration-150 space-y-2">
                    <p className="bg-white/5 p-2.5 rounded-xl border border-white/10 text-slate-100 leading-relaxed">
                      {hw.description}
                    </p>
                    <div className="flex items-center justify-between text-[10px] text-indigo-300">
                      <span>الأستاذ: {hw.teacherName}</span>
                      <span>موعد التسليم: {hw.dueDate}</span>
                    </div>
                  </div>
                )}
              </div>
            );
          })}

          {/* Exams */}
          {exams.map((ex) => {
            const isExpanded = !!expandedIds[ex.id];
            return (
              <div
                key={ex.id}
                className="rounded-2xl border border-amber-500/30 bg-amber-500/10 transition-all duration-200 overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => toggleItem(ex.id)}
                  className="w-full p-3 flex items-center justify-between gap-2 text-right focus:outline-none"
                >
                  <div className="flex items-center gap-2.5 overflow-hidden">
                    <div className="p-1.5 rounded-xl bg-amber-500/20 text-amber-300 flex-shrink-0">
                      <Calendar className="w-4 h-4" />
                    </div>

                    <div className="truncate">
                      <span className="font-bold text-xs text-white truncate block">
                        امتحان {ex.type === 'monthly' ? 'شهري' : 'نهائي'} • {ex.time}
                      </span>
                      <span className="text-[10px] text-amber-300 font-mono block">
                        التاريخ: {ex.date}
                      </span>
                    </div>
                  </div>

                  <div className="p-1 text-slate-400 hover:text-white flex-shrink-0">
                    {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </div>
                </button>

                {isExpanded && (
                  <div className="px-3 pb-3 pt-1 border-t border-white/10 text-xs text-slate-200 bg-black/20 animate-in fade-in duration-150 space-y-1.5">
                    <p className="bg-white/5 p-2.5 rounded-xl border border-white/10 text-slate-100">
                      القاعة: {ex.hallName} {ex.notes && `• ${ex.notes}`}
                    </p>
                    <div className="flex items-center justify-between text-[10px] text-amber-300">
                      <span>الموعد: {ex.time}</span>
                      <span className="font-mono">{ex.date}</span>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="mt-3 pt-2.5 border-t border-white/10 flex justify-between items-center text-xs text-slate-400">
          <span className="flex items-center gap-1 text-emerald-400 text-[11px]">
            <CheckCheck className="w-3.5 h-3.5" /> جميع الإشعارات محدثة
          </span>
          <button
            onClick={() => setIsNotificationsOpen(false)}
            className="px-3 py-1 rounded-xl bg-white/10 hover:bg-white/20 text-white font-medium text-xs transition"
          >
            إغلاق
          </button>
        </div>
      </div>
    </div>
  );
};
