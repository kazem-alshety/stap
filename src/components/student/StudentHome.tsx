import React, { useState } from 'react';
import {
  Calendar,
  Clock,
  BookOpen,
  CheckCircle2,
  Circle,
  FileText,
  Image as ImageIcon,
  Sparkles,
  AlertCircle,
  ChevronUp,
  Award,
  Video,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { useApp } from '../../context/AppContext';
import { db } from '../../services/mockDatabase';
import { Homework, LessonPeriod, VideoLesson } from '../../types';

export const StudentHome: React.FC = () => {
  const { currentUser, homework, timetable, subjects, classes, grades, videos } = useApp();

  const [selectedImageModal, setSelectedImageModal] = useState<string | null>(null);
  const [selectedVideoModal, setSelectedVideoModal] = useState<VideoLesson | null>(null);

  // Student's class and section
  const studentClassId = currentUser?.classId || 'class-1';
  const studentSection = currentUser?.section || 'أ';
  const currentClass = classes.find((c) => c.id === studentClassId);
  const studentGrades = grades.filter((g) => g.studentId === currentUser?.id);

  // Filter homework for this class and section
  const studentHomework = homework.filter(
    (h) => h.classId === studentClassId && h.section === studentSection
  );

  // Filter unfinished vs finished
  const studentId = currentUser?.id || '';
  const unfinishedHomework = studentHomework.filter(
    (h) => !h.completedStudentIds?.includes(studentId)
  );
  const finishedHomework = studentHomework.filter((h) =>
    h.completedStudentIds?.includes(studentId)
  );

  // Student videos for their class & section
  const studentVideos = videos.filter(
    (v) => (!v.classId || v.classId === studentClassId) && (!v.section || v.section === studentSection)
  );

  const handleToggleHomework = (hwId: string) => {
    db.toggleHomeworkCompletion(hwId, studentId);
    confetti({ particleCount: 40, spread: 60 });
  };

  // Day calculations for Timetable highlight:
  const todayDayIndex = new Date().getDay();
  const tomorrowDayIndex = todayDayIndex === 4 ? 0 : (todayDayIndex + 1) % 7;

  const daysList = [
    { dayNumber: 0, name: 'الأحد' },
    { dayNumber: 1, name: 'الإثنين' },
    { dayNumber: 2, name: 'الثلاثاء' },
    { dayNumber: 3, name: 'الأربعاء' },
    { dayNumber: 4, name: 'الخميس' },
  ];

  // ================= APPS DEFINITION =================
  interface AppItem {
    id: string;
    title: string;
    subtext: string;
    icon: React.ElementType;
    gradient: string;
    shadow: string;
    badgeText?: string;
  }

  const apps: AppItem[] = [
    {
      id: 'homework',
      title: 'الواجبات المطلوبة',
      subtext: 'الواجبات اليومية',
      icon: AlertCircle,
      gradient: 'from-rose-600 via-red-700 to-pink-800',
      shadow: 'shadow-rose-500/30',
      badgeText: `${unfinishedHomework.length} متبقي`,
    },
    {
      id: 'timetable',
      title: 'جدول الحصص',
      subtext: 'تلوين اليوم وغداً',
      icon: Calendar,
      gradient: 'from-indigo-600 via-blue-700 to-cyan-800',
      shadow: 'shadow-indigo-500/30',
      badgeText: daysList.find((d) => d.dayNumber === todayDayIndex)?.name || 'اليوم',
    },
    {
      id: 'grades',
      title: 'الدرجات والتقييم',
      subtext: 'تفاصيل المواد والمعدل',
      icon: Award,
      gradient: 'from-emerald-600 via-teal-700 to-emerald-800',
      shadow: 'shadow-emerald-500/30',
      badgeText: 'التقييم',
    },
    {
      id: 'completedHomework',
      title: 'الواجبات المنجزة',
      subtext: 'أرشيف ما تم حله',
      icon: CheckCircle2,
      gradient: 'from-teal-600 via-emerald-700 to-cyan-800',
      shadow: 'shadow-teal-500/30',
      badgeText: `${finishedHomework.length} مكتمل`,
    },
    {
      id: 'studyHub',
      title: 'مركز الشروحات',
      subtext: 'فيديوهات المواد',
      icon: Video,
      gradient: 'from-purple-600 via-violet-700 to-indigo-800',
      shadow: 'shadow-purple-500/30',
      badgeText: `${studentVideos.length} فيديو`,
    },
  ];

  // State to track which apps are currently expanded into full cards (ordered by unstacking time)
  // Default unstacked: 'homework' and 'timetable'
  const [expandedAppIds, setExpandedAppIds] = useState<string[]>(['homework', 'timetable']);

  const toggleApp = (id: string) => {
    setExpandedAppIds((prev) => {
      if (prev.includes(id)) {
        return prev.filter((item) => item !== id);
      }
      // من يفتح تكديسه أولاً يصبح أسفل ما يفتح تكديسه بعده (الأحدث في الأعلى والأقدم في الأسفل)
      return [id, ...prev];
    });
  };

  const isAppExpanded = (id: string) => expandedAppIds.includes(id);

  const expandedApps = expandedAppIds
    .map((id) => apps.find((a) => a.id === id))
    .filter(Boolean) as AppItem[];

  // Render the expanded card body for a specific app
  const renderAppCardContent = (appId: string) => {
    switch (appId) {
      case 'homework':
        return (
          <div className="mt-3.5 space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-white/10 text-xs">
              <span className="text-slate-300">
                الواجبات المدرسية المطلوبة غير المكتملة
              </span>
              <span className="text-rose-400 font-bold font-mono">
                {unfinishedHomework.length} متبقي
              </span>
            </div>

            {unfinishedHomework.length === 0 ? (
              <div className="p-6 rounded-2xl bg-white/5 border border-white/10 text-center text-xs text-emerald-300">
                <CheckCircle2 className="w-8 h-8 mx-auto mb-2 text-emerald-400" />
                أحسنت! لقد أتممت جميع واجباتك المدرسية بنجاح 👏🎉
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {unfinishedHomework.map((hw) => (
                  <div
                    key={hw.id}
                    className="p-3.5 rounded-2xl border border-rose-500/30 bg-rose-500/5 hover:bg-rose-500/10 transition space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="inline-block px-2 py-0.5 rounded-lg bg-indigo-500/20 text-indigo-300 text-[10px] font-bold mb-1">
                          {hw.subjectName} • {hw.teacherName}
                        </span>
                        <h4 className="font-bold text-sm text-white leading-snug">{hw.title}</h4>
                      </div>
                      <button
                        onClick={() => handleToggleHomework(hw.id)}
                        className="p-1 text-slate-400 hover:text-emerald-400 transition"
                        title="تحديد كتم الحل"
                      >
                        <Circle className="w-5 h-5" />
                      </button>
                    </div>

                    <p className="text-xs text-slate-300 leading-relaxed">{hw.description}</p>

                    {/* Attached Image if available */}
                    {hw.imageUrl && (
                      <div
                        onClick={() => setSelectedImageModal(hw.imageUrl || null)}
                        className="relative rounded-xl overflow-hidden border border-white/10 cursor-pointer group max-h-32"
                      >
                        <img
                          src={hw.imageUrl}
                          alt={hw.title}
                          className="w-full h-32 object-cover group-hover:scale-105 transition duration-300"
                        />
                        <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition">
                          <span className="px-2 py-1 rounded-lg bg-black/70 text-white text-[10px] font-bold flex items-center gap-1">
                            <ImageIcon className="w-3.5 h-3.5" /> تكبير صورة الواجب
                          </span>
                        </div>
                      </div>
                    )}

                    <div className="flex items-center justify-between pt-1 border-t border-white/10 text-[11px] text-slate-400">
                      <span className="text-rose-400 font-medium">موعد التسليم: {hw.dueDate}</span>
                      <button
                        onClick={() => handleToggleHomework(hw.id)}
                        className="px-3 py-1 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 font-bold border border-emerald-500/30 transition"
                      >
                        تم إنجاز الواجب ✓
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        );

      case 'timetable':
        return (
          <div className="mt-3.5 space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-white/10 text-xs">
              <div className="flex items-center gap-2">
                <span>الجدول الأسبوعي:</span>
                <span className="text-emerald-400 font-bold">اليوم بلون أخضر</span>
                <span>•</span>
                <span className="text-amber-400 font-bold">غداً بلون ذهبي</span>
              </div>
              <span className="text-xs px-2.5 py-0.5 rounded-xl bg-white/10 text-slate-300 font-bold">
                شعبة ({studentSection})
              </span>
            </div>

            {/* 5 Days Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
              {daysList.map((day) => {
                const isToday = day.dayNumber === todayDayIndex;
                const isTomorrow = day.dayNumber === tomorrowDayIndex;

                const dayPeriods = timetable
                  .filter(
                    (p) =>
                      p.dayOfWeek === day.dayNumber &&
                      p.classId === studentClassId &&
                      p.section === studentSection
                  )
                  .sort((a, b) => a.periodNumber - b.periodNumber);

                return (
                  <div
                    key={day.dayNumber}
                    className={`rounded-2xl border p-3 transition ${
                      isToday
                        ? 'border-emerald-400 bg-emerald-500/15 shadow-[0_0_20px_rgba(52,211,153,0.3)] ring-1 ring-emerald-400'
                        : isTomorrow
                        ? 'border-amber-400 bg-amber-500/15 shadow-[0_0_15px_rgba(251,191,36,0.3)] ring-1 ring-amber-400'
                        : 'border-white/10 bg-white/5'
                    }`}
                  >
                    {/* Day Header with distinctive badge */}
                    <div className="flex items-center justify-between mb-2.5 pb-1.5 border-b border-white/10">
                      <span className="font-extrabold text-sm text-white">{day.name}</span>
                      {isToday && (
                        <span className="px-2 py-0.5 rounded-lg bg-emerald-400 text-slate-950 font-black text-[10px] animate-pulse">
                          اليوم
                        </span>
                      )}
                      {isTomorrow && (
                        <span className="px-2 py-0.5 rounded-lg bg-amber-400 text-slate-950 font-black text-[10px]">
                          غداً
                        </span>
                      )}
                    </div>

                    {/* Periods list */}
                    <div className="space-y-1.5 text-xs">
                      {dayPeriods.length === 0 ? (
                        <p className="text-[11px] text-slate-400 text-center py-4">لا توجد حصص</p>
                      ) : (
                        dayPeriods.map((p) => {
                          const sub = subjects.find((s) => s.id === p.subjectId);
                          return (
                            <div
                              key={p.id}
                              className="p-2 rounded-xl bg-slate-900/60 border border-white/10 space-y-0.5"
                            >
                              <div className="flex items-center justify-between">
                                <span className="font-bold text-white text-[11px]">
                                  {sub?.name || 'مادة علمية'}
                                </span>
                                <span className="text-[10px] font-mono text-slate-400">
                                  الحصة {p.periodNumber}
                                </span>
                              </div>
                              <div className="text-[10px] text-slate-400 flex items-center justify-between">
                                <span>{p.time}</span>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );

      case 'grades':
        return (
          <div className="mt-3.5 space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-white/10 text-xs">
              <span className="text-slate-300 font-bold">
                جدول تفاصيل درجات المواد الدراسية والتحصيل
              </span>
              <span className="text-[10px] text-slate-400">
                (يومي 20 • شهري 100 • نهائي 100 • مشاركات)
              </span>
            </div>

            <div className="divide-y divide-white/10">
              {subjects.map((sub) => {
                const record = studentGrades.find((g) => g.subjectId === sub.id) || {
                  dailyScore: 18,
                  monthlyScore: 92,
                  finalScore: 94,
                  participationsScore: 95,
                };

                const averageScore = Math.round(
                  (record.dailyScore * 5 + record.monthlyScore + record.finalScore + (record.participationsScore || 95)) / 4
                );

                return (
                  <div
                    key={sub.id}
                    className="py-2.5 px-1 first:pt-1 last:pb-1 flex flex-col md:flex-row md:items-center justify-between gap-2.5 hover:bg-white/5 rounded-xl transition text-xs"
                  >
                    {/* Subject Name & Progress Indicator */}
                    <div className="min-w-[180px] flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-bold text-xs sm:text-sm text-white flex items-center gap-1.5">
                          <span className={`w-2 h-2 rounded-full bg-gradient-to-r ${sub.color}`} />
                          {sub.name}
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-emerald-500/20 text-emerald-300 font-mono text-[11px] font-bold">
                          {averageScore}%
                        </span>
                      </div>

                      {/* Progress Bar */}
                      <div className="w-full bg-white/10 rounded-full h-1.5 overflow-hidden">
                        <div
                          className={`h-full rounded-full bg-gradient-to-r ${sub.color}`}
                          style={{ width: `${Math.min(averageScore, 100)}%` }}
                        />
                      </div>
                    </div>

                    {/* 4 Score Metrics in Unified Horizontal Strip */}
                    <div className="grid grid-cols-4 gap-1.5 text-center text-xs flex-shrink-0 sm:min-w-[320px]">
                      <div className="py-1 px-1.5 rounded-lg bg-white/5 border border-white/5">
                        <span className="block text-[9px] text-slate-400">يومي (20)</span>
                        <span className="font-bold text-indigo-300 text-xs">{record.dailyScore}</span>
                      </div>
                      <div className="py-1 px-1.5 rounded-lg bg-white/5 border border-white/5">
                        <span className="block text-[9px] text-slate-400">شهري (100)</span>
                        <span className="font-bold text-cyan-300 text-xs">{record.monthlyScore}</span>
                      </div>
                      <div className="py-1 px-1.5 rounded-lg bg-white/5 border border-white/5">
                        <span className="block text-[9px] text-slate-400">نهائي (100)</span>
                        <span className="font-bold text-emerald-300 text-xs">{record.finalScore}</span>
                      </div>
                      <div className="py-1 px-1.5 rounded-lg bg-white/5 border border-white/5">
                        <span className="block text-[9px] text-slate-400">مشاركات</span>
                        <span className="font-bold text-amber-300 text-xs">{record.participationsScore || 95}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );

      case 'completedHomework':
        return (
          <div className="mt-3.5 space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-white/10 text-xs">
              <span className="text-slate-300">أرشيف الواجبات التي أتممت حلها بنجاح</span>
              <span className="text-emerald-400 font-bold font-mono">
                {finishedHomework.length} واجب منجز
              </span>
            </div>

            {finishedHomework.length === 0 ? (
              <p className="text-xs text-slate-400 p-4 text-center">لا توجد واجبات مكتملة بعد.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                {finishedHomework.map((hw) => (
                  <div
                    key={hw.id}
                    className="flex items-center justify-between p-2.5 rounded-xl bg-white/5 border border-white/5 opacity-80 hover:opacity-100 transition"
                  >
                    <div>
                      <span className="font-medium text-slate-200 line-through block">{hw.title}</span>
                      <span className="text-[10px] text-slate-400">{hw.subjectName}</span>
                    </div>
                    <button
                      onClick={() => handleToggleHomework(hw.id)}
                      className="p-1 text-emerald-400 hover:text-slate-400 transition"
                      title="إعادة للواجبات المطلوبة"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        );

      case 'studyHub':
        return (
          <div className="mt-3.5 space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-white/10 text-xs">
              <span className="text-slate-300">شروحات ومحاضرات أساتذة مادتك لشعبة ({studentSection})</span>
              <span className="text-purple-400 font-bold font-mono">
                {studentVideos.length} فيديو تعليمي
              </span>
            </div>

            {studentVideos.length === 0 ? (
              <p className="text-xs text-slate-400 p-4 text-center">لا توجد فيديوهات مسجلة لشعبتك بعد.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                {studentVideos.map((vid) => (
                  <div
                    key={vid.id}
                    className="p-3 rounded-2xl bg-white/5 border border-white/10 space-y-2 hover:border-purple-500/40 transition"
                  >
                    <div className="aspect-video rounded-xl overflow-hidden bg-black/60 relative">
                      <iframe
                        src={`https://www.youtube.com/embed/${vid.youtubeVideoId}`}
                        title={vid.title}
                        className="w-full h-full border-0"
                        allowFullScreen
                      />
                    </div>
                    <div>
                      <span className="text-[10px] text-purple-300 font-bold">{vid.subjectName} • {vid.teacherName}</span>
                      <h4 className="font-bold text-white text-sm">{vid.title}</h4>
                      <p className="text-[11px] text-slate-300 mt-0.5 line-clamp-2">{vid.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="space-y-3.5 pb-20">
      {/* Student Welcome Banner */}
      <div className="rounded-3xl border border-white/20 bg-gradient-to-r from-slate-900/90 via-indigo-950/80 to-slate-900/90 p-5 text-white shadow-2xl backdrop-blur-2xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="relative">
              <img
                src={currentUser?.avatarUrl || 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150'}
                alt="Student Avatar"
                className="w-14 h-14 rounded-2xl object-cover ring-2 ring-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.5)]"
              />
              <span className="absolute -bottom-1 -right-1 px-1.5 py-0.5 rounded-lg bg-cyan-500 text-[9px] font-black text-white">
                طالب
              </span>
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black text-white">
                أهلاً بك يا {currentUser?.firstName || 'طالبنا العزيز'}! 🌟
              </h2>
              <p className="text-xs text-cyan-300 font-medium mt-0.5">
                {currentClass?.name || 'الصف الأول'} • شعبة ({studentSection}) • مرحلة المتفوقين
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="px-3 py-1.5 rounded-xl bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 text-xs font-bold flex items-center gap-1.5 shadow-md">
              <Sparkles className="w-3.5 h-3.5" />
              {unfinishedHomework.length} واجبات بانتظارك
            </span>
          </div>
        </div>
      </div>

      {/* ================= PHONE APPS BOARD (مربعات تطبيقات الطالب) ================= */}
      {/* 5 Distinct mobile app icons. Clicking an app expands/unstacks it like ParentDashboard! */}
      <div className="rounded-3xl border border-white/20 bg-slate-900/90 p-3 sm:p-4 text-white shadow-2xl backdrop-blur-2xl">
        <div className="flex items-center justify-between pb-2 mb-2 border-b border-white/10 text-xs">
          <span className="font-bold text-slate-200 flex items-center gap-1.5">
            <span>تطبيقات الطالب المدرسية:</span>
            <span className="text-emerald-400 font-extrabold">{currentUser?.firstName} ({currentClass?.name})</span>
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                if (expandedAppIds.length === apps.length) {
                  setExpandedAppIds([]);
                } else {
                  // Reversing so that the first app in list ends up at bottom, and next ones on top
                  setExpandedAppIds([...apps.map((a) => a.id).reverse()]);
                }
              }}
              className="text-[10px] text-indigo-300 hover:text-white px-2 py-0.5 rounded-lg bg-white/5 hover:bg-white/10 transition"
            >
              {expandedAppIds.length === apps.length ? 'طي جميع البطاقات' : 'تكبير جميع البطاقات'}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 sm:gap-3.5">
          {apps.map((app) => {
            const Icon = app.icon;
            const isExpanded = isAppExpanded(app.id);
            return (
              <button
                key={app.id}
                onClick={() => toggleApp(app.id)}
                className={`flex flex-col items-center group focus:outline-none transition-all active:scale-95 ${
                  isExpanded ? 'scale-105' : 'hover:scale-102'
                }`}
                title={isExpanded ? `تصغير بطاقة ${app.title}` : `فتح وتكبير بطاقة ${app.title}`}
              >
                {/* Square Mobile App Icon with glossy light reflection */}
                <div
                  className={`relative w-13 h-13 sm:w-16 sm:h-16 aspect-square rounded-2xl sm:rounded-3xl bg-gradient-to-br ${
                    app.gradient
                  } p-0.5 flex flex-col items-center justify-center transition-all duration-300 ${
                    app.shadow
                  } shadow-lg ${
                    isExpanded
                      ? 'ring-2 sm:ring-4 ring-white ring-offset-2 ring-offset-slate-900 opacity-100 scale-105'
                      : 'opacity-85 hover:opacity-100'
                  }`}
                >
                  {/* Glossy overlay reflection */}
                  <div className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/35 to-transparent rounded-t-2xl pointer-events-none" />

                  {/* Icon */}
                  <Icon className="w-6 h-6 sm:w-7 sm:h-7 text-white drop-shadow-md relative z-10 transition-transform group-hover:scale-110" />

                  {/* Small Stat / Badge Pill */}
                  {app.badgeText && (
                    <span className="absolute -top-1 -right-1 text-[8px] font-black px-1.5 py-0.2 rounded-full bg-slate-900 text-slate-200 border border-white/20 shadow-md">
                      {app.badgeText}
                    </span>
                  )}

                  {/* Active Indicator Dot */}
                  {isExpanded && (
                    <span className="absolute -bottom-1 inset-x-0 mx-auto w-2 h-2 rounded-full bg-emerald-400 ring-2 ring-slate-900 shadow" />
                  )}
                </div>

                {/* App Label */}
                <span
                  className={`text-[11px] sm:text-xs font-bold mt-1.5 text-center leading-tight transition ${
                    isExpanded ? 'text-emerald-400 font-extrabold' : 'text-slate-200'
                  }`}
                >
                  {app.title}
                </span>
                <span className="text-[9px] text-slate-400 font-medium text-center hidden sm:block">
                  {app.subtext}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ================= EXPANDED APP CARDS (يفك تكديسها) ================= */}
      {/* The clicked app itself GROWS into this complete card, with newest on top */}
      {expandedApps.map((app) => {
        const Icon = app.icon;
        return (
          <div
            key={app.id}
            className="rounded-3xl border border-white/20 bg-slate-900/90 p-4 text-white shadow-2xl backdrop-blur-2xl animate-in fade-in zoom-in-95 duration-200"
          >
            {/* Morphing App Header */}
            <div className="flex items-center justify-between pb-2.5 border-b border-white/10">
              <div className="flex items-center gap-2.5">
                <div
                  className={`w-10 h-10 rounded-2xl bg-gradient-to-br ${app.gradient} ${app.shadow} flex items-center justify-center shadow-md p-1.5`}
                >
                  <Icon className="w-5 h-5 text-white drop-shadow" />
                </div>
                <div>
                  <h3 className="font-black text-sm sm:text-base text-white leading-tight">
                    {app.title}
                  </h3>
                  <span className="text-[10px] text-slate-300 font-medium">{app.subtext}</span>
                </div>
              </div>

              {/* Minimize button to shrink the card back into its square app icon */}
              <button
                onClick={() => toggleApp(app.id)}
                className="flex items-center gap-1 py-1 px-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-slate-300 hover:text-white text-xs font-bold transition active:scale-95 border border-white/10"
                title="تصغير إلى أيقونة تطبيق"
              >
                <ChevronUp className="w-3.5 h-3.5" />
                <span>تصغير</span>
              </button>
            </div>

            {/* Rich Card Body */}
            {renderAppCardContent(app.id)}
          </div>
        );
      })}

      {/* Image Zoom Modal */}
      {selectedImageModal && (
        <div
          onClick={() => setSelectedImageModal(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
        >
          <div className="relative max-w-2xl max-h-[85vh] rounded-3xl overflow-hidden border border-white/20">
            <img
              src={selectedImageModal}
              alt="Homework Preview"
              className="w-full h-full object-contain"
            />
            <button
              onClick={() => setSelectedImageModal(null)}
              className="absolute top-3 left-3 p-2 rounded-full bg-black/60 text-white hover:bg-black/90 transition text-xs font-bold"
            >
              ✕ إغلاق
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
