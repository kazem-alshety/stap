import React, { useState } from 'react';
import {
  Award,
  Calendar,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Fingerprint,
  Sparkles,
  Smile,
  Frown,
  X,
  ChevronUp,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { useApp } from '../../context/AppContext';
import { db } from '../../services/mockDatabase';
import { AddChildModal } from './AddChildModal';

export const ParentDashboard: React.FC = () => {
  const {
    currentUser,
    selectedChild,
    triggerBiometricAuth,
    isAddChildModalOpen,
    setIsAddChildModalOpen,
    classes,
    subjects,
    grades,
    attendance,
    behaviors,
    exams,
  } = useApp();

  // State to track which apps are currently expanded into full cards (ordered by unstacking time)
  // By default 'grades' is expanded so the user immediately sees their student's evaluation
  const [expandedAppIds, setExpandedAppIds] = useState<string[]>(['grades']);
  const [selectedRadarSubjectId, setSelectedRadarSubjectId] = useState<string | null>(null);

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

  // Leave Request Form State
  const [isLeaveModalOpen, setIsLeaveModalOpen] = useState(false);
  const [leaveStartDate, setLeaveStartDate] = useState(
    new Date(Date.now() + 86400000).toISOString().split('T')[0]
  );
  const [leaveEndDate, setLeaveEndDate] = useState(
    new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0]
  );
  const [leaveReason, setLeaveReason] = useState('ظرف صحي ومراجعة الطبيب');
  const [leaveNotes, setLeaveNotes] = useState('');
  const [leaveSubmitted, setLeaveSubmitted] = useState(false);

  // Handle Leave Request Submission with Biometric Fingerprint Confirmation
  const handleOpenLeaveBiometricConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedChild || !currentUser) return;

    triggerBiometricAuth(
      `تأكيد طلب إجازة للطالب (${selectedChild.firstName}) بالبصمة الحيوية`,
      () => {
        db.createLeaveRequest({
          studentId: selectedChild.id,
          studentName: `${selectedChild.firstName} ${selectedChild.fatherName} ${selectedChild.grandfatherName}`,
          parentId: currentUser.id,
          parentName: `${currentUser.firstName} ${currentUser.fatherName} ${currentUser.grandfatherName}`,
          parentPhone: currentUser.phoneNumber,
          startDate: leaveStartDate,
          endDate: leaveEndDate,
          reason: `${leaveReason} - ${leaveNotes}`.trim(),
        });

        setLeaveSubmitted(true);
        confetti({ particleCount: 50, spread: 60 });
        setTimeout(() => {
          setLeaveSubmitted(false);
          setIsLeaveModalOpen(false);
        }, 1800);
      }
    );
  };

  // Filter records for selected child
  const childGrades = selectedChild
    ? grades.filter((g) => g.studentId === selectedChild.id)
    : [];
  const childAttendance = selectedChild
    ? attendance.filter((a) => a.studentId === selectedChild.id)
    : [];
  const childBehaviors = selectedChild
    ? behaviors.filter((b) => b.studentId === selectedChild.id)
    : [];

  if (!currentUser) return null;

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
      id: 'grades',
      title: 'التقييم',
      subtext: 'الدرجات والتحصيل',
      icon: Award,
      gradient: 'from-indigo-600 via-indigo-700 to-violet-800',
      shadow: 'shadow-indigo-500/30',
      badgeText: '94% المعدل',
    },
    {
      id: 'leave',
      title: 'طلب إجازة',
      subtext: 'بصمة حيوية',
      icon: Fingerprint,
      gradient: 'from-emerald-600 via-teal-700 to-emerald-800',
      shadow: 'shadow-emerald-500/30',
      badgeText: 'إلكتروني',
    },
    {
      id: 'exams',
      title: 'الامتحانات',
      subtext: 'الجداول والمواعيد',
      icon: Calendar,
      gradient: 'from-amber-600 via-amber-700 to-orange-800',
      shadow: 'shadow-amber-500/30',
      badgeText: `${exams.length} مواد`,
    },
    {
      id: 'attendance',
      title: 'الحضور',
      subtext: 'الغياب والالتزام',
      icon: CheckCircle2,
      gradient: 'from-cyan-600 via-sky-700 to-blue-800',
      shadow: 'shadow-cyan-500/30',
      badgeText: '98%',
    },
    {
      id: 'behavior',
      title: 'السلوك',
      subtext: 'الانضباط والملاحظات',
      icon: Sparkles,
      gradient: 'from-rose-600 via-pink-700 to-fuchsia-800',
      shadow: 'shadow-rose-500/30',
      badgeText: 'ممتاز',
    },
  ];

  // Render the expanded card body for a specific app
  const renderAppCardContent = (appId: string) => {
    switch (appId) {
      case 'grades':
        return (
          <div className="mt-3 space-y-3.5">
            {/* Subject-by-Subject Detailed Scores Breakdown Table */}
            <div className="rounded-2xl border border-white/10 bg-slate-900/60 p-3 sm:p-4 backdrop-blur-md">
              <div className="flex items-center justify-between pb-2 mb-2 border-b border-white/10 text-xs">
                <span className="font-extrabold text-white flex items-center gap-1.5">
                  <span>جدول تفاصيل درجات المواد</span>
                  <span className="text-[10px] text-emerald-400 font-bold">({selectedChild?.firstName})</span>
                </span>
                <span className="text-[10px] text-slate-400">
                  (يومي 20 • شهري 100 • نهائي 100 • مشاركات)
                </span>
              </div>

              <div className="divide-y divide-white/10">
                {subjects.map((sub) => {
                  const record = childGrades.find((g) => g.subjectId === sub.id) || {
                    dailyScore: 18,
                    monthlyScore: 92,
                    finalScore: 94,
                    participationsScore: 95,
                  };

                  const averageScore = Math.round(
                    (record.dailyScore * 5 + record.monthlyScore + record.finalScore + record.participationsScore) / 4
                  );

                  return (
                    <div
                      key={sub.id}
                      className="py-2.5 px-1 first:pt-1 last:pb-1 flex flex-col md:flex-row md:items-center justify-between gap-2.5 hover:bg-white/5 rounded-xl transition"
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
                          <span className="font-bold text-amber-300 text-xs">{record.participationsScore}</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Spider-Web Polygon (المضلع العنكبوتي لبيان المستوى العام) */}
            {subjects.length >= 3 && (() => {
              const items = subjects.map((sub) => {
                const record = childGrades.find((g) => g.subjectId === sub.id) || {
                  dailyScore: 18,
                  monthlyScore: 92,
                  finalScore: 94,
                  participationsScore: 95,
                };
                const averageScore = Math.round(
                  (record.dailyScore * 5 +
                    record.monthlyScore +
                    record.finalScore +
                    record.participationsScore) /
                    4
                );
                return { sub, record, averageScore };
              });

              const count = items.length;
              const overallAvg = Math.round(
                items.reduce((sum, it) => sum + it.averageScore, 0) / count
              );

              const shapeNames: Record<number, string> = {
                3: 'الثلاثي',
                4: 'الرباعي',
                5: 'الخماسي',
                6: 'السداسي',
                7: 'السباعي',
                8: 'الثماني',
                9: 'التساعي',
                10: 'العشاري',
              };
              const shapeLabel = shapeNames[count] || `ذو ${count} أضلاع`;

              const cx = 230;
              const cy = 180;
              const maxR = 104;
              const levels = [20, 40, 60, 80, 100];

              const pointAt = (index: number, radius: number) => {
                const angle = -Math.PI / 2 + (2 * Math.PI * index) / count;
                return {
                  x: cx + radius * Math.cos(angle),
                  y: cy + radius * Math.sin(angle),
                  cos: Math.cos(angle),
                  sin: Math.sin(angle),
                };
              };

              const dataPoints = items
                .map((it, idx) => {
                  const r = (Math.min(Math.max(it.averageScore, 0), 100) / 100) * maxR;
                  const pt = pointAt(idx, r);
                  return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
                })
                .join(' ');

              const activeItem =
                items.find((it) => it.sub.id === selectedRadarSubjectId) || items[0];

              return (
                <div className="rounded-2xl border border-white/10 bg-slate-900/60 p-3 sm:p-4 backdrop-blur-md">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-2 mb-2 border-b border-white/10 text-xs">
                    <span className="font-extrabold text-white flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-emerald-400" />
                      <span>المضلع العنكبوتي للمستوى العام ({shapeLabel})</span>
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-lg bg-indigo-500/20 border border-indigo-400/30 text-indigo-200 text-[10px] font-bold">
                        {count} مواد
                      </span>
                      <span className="px-2.5 py-0.5 rounded-lg bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-[11px] font-black font-mono">
                        المعدل العام: {overallAvg}%
                      </span>
                    </div>
                  </div>

                  <div className="w-full flex flex-col items-center">
                    <svg
                      viewBox="0 0 460 360"
                      className="w-full max-w-[440px] h-auto overflow-visible select-none [direction:ltr]"
                      aria-label="المضلع العنكبوتي للمستوى العام للمواد"
                    >
                      <defs>
                        <radialGradient id="spiderWebFill" cx="50%" cy="50%" r="55%">
                          <stop offset="0%" stopColor="#34d399" stopOpacity="0.48" />
                          <stop offset="65%" stopColor="#6366f1" stopOpacity="0.34" />
                          <stop offset="100%" stopColor="#a855f7" stopOpacity="0.22" />
                        </radialGradient>
                        <linearGradient id="spiderWebStroke" x1="0%" y1="0%" x2="100%" y2="100%">
                          <stop offset="0%" stopColor="#34d399" />
                          <stop offset="50%" stopColor="#38bdf8" />
                          <stop offset="100%" stopColor="#a855f7" />
                        </linearGradient>
                      </defs>

                      {/* Concentric Spider-Web Polygon Rings */}
                      {levels.map((lvl) => {
                        const r = (lvl / 100) * maxR;
                        const ringPts = items
                          .map((_, idx) => {
                            const pt = pointAt(idx, r);
                            return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
                          })
                          .join(' ');
                        return (
                          <g key={lvl}>
                            <polygon
                              points={ringPts}
                              fill={lvl === 100 ? 'rgba(255,255,255,0.02)' : 'none'}
                              stroke="rgba(148,163,184,0.24)"
                              strokeWidth={lvl === 100 ? 1.4 : 1}
                              strokeDasharray={lvl === 100 ? undefined : '3 3'}
                            />
                            <text
                              x={cx + 4}
                              y={cy - r + 3}
                              fill="rgba(148,163,184,0.65)"
                              fontSize="8.5"
                              fontWeight="bold"
                            >
                              {lvl}
                            </text>
                          </g>
                        );
                      })}

                      {/* Radial Axes from Center to Polygon Vertices */}
                      {items.map((it, idx) => {
                        const outer = pointAt(idx, maxR);
                        return (
                          <line
                            key={it.sub.id}
                            x1={cx}
                            y1={cy}
                            x2={outer.x}
                            y2={outer.y}
                            stroke="rgba(148,163,184,0.28)"
                            strokeWidth="1"
                          />
                        );
                      })}

                      {/* Student Overall Performance Polygon */}
                      <polygon
                        points={dataPoints}
                        fill="url(#spiderWebFill)"
                        stroke="url(#spiderWebStroke)"
                        strokeWidth="2.4"
                        strokeLinejoin="round"
                      />

                      {/* Vertex Dots & Subject Names on Outer Vertices */}
                      {items.map((it, idx) => {
                        const scoreR =
                          (Math.min(Math.max(it.averageScore, 0), 100) / 100) * maxR;
                        const dataPt = pointAt(idx, scoreR);
                        const labelPt = pointAt(idx, maxR + 22);
                        const isSelected = activeItem.sub.id === it.sub.id;

                        // Adjust text anchor for crisp RTL Arabic positioning without overlapping the web
                        let anchor: 'middle' | 'start' | 'end' = 'middle';
                        if (Math.abs(labelPt.cos) > 0.28) {
                          anchor = labelPt.cos > 0 ? 'start' : 'end';
                        }
                        const labelY =
                          labelPt.sin < -0.75
                            ? labelPt.y - 4
                            : labelPt.sin > 0.75
                            ? labelPt.y + 10
                            : labelPt.y + 3;

                        return (
                          <g
                            key={it.sub.id}
                            className="cursor-pointer"
                            onClick={() => setSelectedRadarSubjectId(it.sub.id)}
                          >
                            {/* Outer vertex anchor dot */}
                            <circle
                              cx={pointAt(idx, maxR).x}
                              cy={pointAt(idx, maxR).y}
                              r="2.5"
                              fill="rgba(148,163,184,0.55)"
                            />

                            {/* Score vertex glowing point */}
                            <circle
                              cx={dataPt.x}
                              cy={dataPt.y}
                              r={isSelected ? 6 : 4.2}
                              fill={isSelected ? '#34d399' : '#38bdf8'}
                              stroke="#0f172a"
                              strokeWidth="1.8"
                            />

                            {/* Subject Name & Percentage at Polygon Vertex */}
                            <text
                              x={labelPt.x}
                              y={labelY}
                              textAnchor={anchor}
                              fill={isSelected ? '#6ee7b7' : '#e2e8f0'}
                              fontSize="10.5"
                              fontWeight={isSelected ? '900' : '700'}
                            >
                              {it.sub.name}
                            </text>
                            <text
                              x={labelPt.x}
                              y={labelY + 12}
                              textAnchor={anchor}
                              fill="#34d399"
                              fontSize="9.5"
                              fontWeight="800"
                            >
                              {it.averageScore}%
                            </text>
                          </g>
                        );
                      })}
                    </svg>

                    {/* Interactive Highlighted Subject Breakdown Pill */}
                    <div className="w-full mt-1 px-3 py-2 rounded-xl bg-white/5 border border-white/10 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                      <span className="font-bold text-emerald-300">
                        {activeItem.sub.name}: {activeItem.averageScore}%
                      </span>
                      <div className="flex items-center gap-2.5 text-slate-300">
                        <span>يومي: {activeItem.record.dailyScore}/20</span>
                        <span>شهري: {activeItem.record.monthlyScore}</span>
                        <span>نهائي: {activeItem.record.finalScore}</span>
                        <span>مشاركات: {activeItem.record.participationsScore}</span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })()}
          </div>
        );

      case 'leave':
        return (
          <div className="mt-3.5 space-y-3">
            <p className="text-xs text-slate-300 leading-relaxed">
              تقديم إجازة رسمية للطالب لأي ظرف صحي أو عائلي مع تأكيد أمني بالبصمة الحيوية لضمان مصداقية الإشعار المدرسي.
            </p>
            <button
              onClick={() => setIsLeaveModalOpen(true)}
              className="w-full sm:w-auto py-2.5 px-5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 transition active:scale-95"
            >
              <Fingerprint className="w-4 h-4" />
              <span>تقديم طلب إجازة رسمي جديد بالبصمة</span>
            </button>
          </div>
        );

      case 'exams':
        return (
          <div className="mt-3 space-y-2">
            {exams.map((ex) => {
              const sub = subjects.find((s) => s.id === ex.subjectId);
              return (
                <div
                  key={ex.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 transition"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-xl bg-amber-500/20 text-amber-300 text-xs font-bold flex-shrink-0">
                      {ex.type === 'monthly' ? 'شهري' : 'نهائي'}
                    </div>
                    <div>
                      <h4 className="font-bold text-sm text-white">{sub?.name || 'المادة'}</h4>
                      <p className="text-xs text-slate-400">{ex.hallName} • {ex.notes}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 text-xs text-slate-300 flex-shrink-0">
                    <span className="flex items-center gap-1 font-mono">
                      <Calendar className="w-3.5 h-3.5 text-amber-400" /> {ex.date}
                    </span>
                    <span className="flex items-center gap-1 font-mono">
                      <Clock className="w-3.5 h-3.5 text-amber-400" /> {ex.time}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        );

      case 'attendance':
        return (
          <div className="mt-3 space-y-2">
            {childAttendance.length === 0 ? (
              <p className="text-xs text-slate-400 p-3 text-center">
                لا توجد سجلات غياب سابقة، الطالب ملتزم بالدوام بنسبة 100%.
              </p>
            ) : (
              childAttendance.map((att) => (
                <div
                  key={att.id}
                  className="flex items-center justify-between p-3 rounded-2xl bg-white/5 border border-white/10"
                >
                  <div className="flex items-center gap-2.5">
                    {att.status === 'present' && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
                    {att.status === 'absent' && <XCircle className="w-4 h-4 text-rose-400" />}
                    {att.status === 'excused' && <AlertCircle className="w-4 h-4 text-amber-400" />}
                    <div>
                      <span className="text-xs font-bold text-white">
                        {att.status === 'present' && 'حاضر'}
                        {att.status === 'absent' && 'غائب (غير مبرر)'}
                        {att.status === 'excused' && 'مجاز (إجازة رسمية مؤكدة بالبصمة)'}
                      </span>
                      {att.note && <p className="text-[11px] text-slate-400">{att.note}</p>}
                    </div>
                  </div>
                  <span className="text-xs font-mono text-slate-400">{att.date}</span>
                </div>
              ))
            )}
          </div>
        );

      case 'behavior':
        return (
          <div className="mt-3 space-y-2">
            {childBehaviors.length === 0 ? (
              <p className="text-xs text-slate-400 p-3 text-center">لا توجد ملاحظات سلبية، سلوك الطالب مثالي.</p>
            ) : (
              childBehaviors.map((beh) => (
                <div
                  key={beh.id}
                  className={`p-3.5 rounded-2xl border text-xs ${
                    beh.type === 'positive'
                      ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-200'
                      : 'bg-rose-500/10 border-rose-500/30 text-rose-200'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-white flex items-center gap-1.5">
                      {beh.type === 'positive' ? (
                        <Smile className="w-4 h-4 text-emerald-400" />
                      ) : (
                        <Frown className="w-4 h-4 text-rose-400" />
                      )}
                      {beh.title}
                    </span>
                    <span className="text-[10px] text-slate-400">{beh.date}</span>
                  </div>
                  <p className="text-slate-300 leading-relaxed mb-1">{beh.description}</p>
                  <span className="text-[10px] text-indigo-300 font-medium">
                    المُسجّل: {beh.recordedByTeacherName}
                  </span>
                </div>
              ))
            )}
          </div>
        );

      default:
        return null;
    }
  };

  // Separate collapsed apps and expanded apps
  const collapsedApps = apps.filter((app) => !isAppExpanded(app.id));
  // ترتيب البطاقات حسب فتح التكديس: الأحدث في الأعلى، ومن فُتح تكديسه أولاً يكون أسفل ما فُتح بعده
  const expandedApps = expandedAppIds
    .map((id) => apps.find((app) => app.id === id))
    .filter((app): app is AppItem => !!app);

  return (
    <div className="space-y-3.5 pb-20">
      {/* ================= PHONE APPS BOARD (مربعات تطبيقات الهاتف) ================= */}
      {/* 5 Distinct mobile app icons. Clicking an app expands it into the full card! */}
      <div className="rounded-2xl sm:rounded-3xl border border-white/20 bg-slate-900/90 px-3 py-2 sm:px-4 sm:py-2.5 text-white shadow-2xl backdrop-blur-2xl">
        <div className="flex items-center justify-between pb-1.5 mb-1.5 border-b border-white/10 text-[11px]">
          <span className="font-bold text-slate-200 flex items-center gap-1.5">
            <span>تطبيقات المتابعة المدرسية للطالب:</span>
            <span className="text-emerald-400 font-extrabold">{selectedChild?.firstName}</span>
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

        <div className="grid grid-cols-5 gap-1.5 sm:gap-2.5">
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
                  className={`relative w-10 h-10 sm:w-12 sm:h-12 aspect-square rounded-xl sm:rounded-2xl bg-gradient-to-br ${
                    app.gradient
                  } p-0.5 flex flex-col items-center justify-center transition-all duration-300 ${
                    app.shadow
                  } shadow-lg ${
                    isExpanded
                      ? 'ring-2 sm:ring-3 ring-white ring-offset-1 ring-offset-slate-900 opacity-100 scale-105'
                      : 'opacity-85 hover:opacity-100'
                  }`}
                >
                  {/* Glossy overlay reflection */}
                  <div className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/35 to-transparent rounded-t-xl sm:rounded-t-2xl pointer-events-none" />

                  {/* Icon */}
                  <Icon className="w-5 h-5 sm:w-6 sm:h-6 text-white drop-shadow-md relative z-10 transition-transform group-hover:scale-110" />

                  {/* Small Stat / Badge Pill */}
                  {app.badgeText && (
                    <span className="absolute -top-1 -right-1 text-[8px] font-black px-1.5 py-0.2 rounded-full bg-slate-900 text-slate-200 border border-white/20 shadow-md">
                      {app.badgeText}
                    </span>
                  )}

                  {/* Active Indicator Dot */}
                  {isExpanded && (
                    <span className="absolute -bottom-1 inset-x-0 mx-auto w-1.5 h-1.5 rounded-full bg-emerald-400 ring-2 ring-slate-900 shadow" />
                  )}
                </div>

                {/* App Label */}
                <span
                  className={`text-[10px] sm:text-[11px] font-bold mt-1 text-center leading-tight transition ${
                    isExpanded ? 'text-emerald-400 font-extrabold' : 'text-slate-200'
                  }`}
                >
                  {app.title}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ================= EXPANDED APP CARDS ================= */}
      {/* The clicked app itself GROWS into this complete card, with zero old duplicate lists! */}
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

      {/* ================= MODAL: SUBMIT LEAVE REQUEST ================= */}
      {isLeaveModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md">
          <div className="relative w-full max-w-md rounded-3xl border border-white/20 bg-slate-900/95 p-6 text-white shadow-2xl backdrop-blur-2xl">
            <h3 className="text-lg font-black text-white mb-1">تقديم طلب إجازة للطالب</h3>
            <p className="text-xs text-indigo-200 mb-4">
              الطالب المعني: <span className="font-bold text-white">{selectedChild?.firstName} {selectedChild?.fatherName}</span>
            </p>

            {leaveSubmitted ? (
              <div className="p-6 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 text-center text-emerald-300">
                <CheckCircle2 className="w-10 h-10 mx-auto mb-2 text-emerald-400" />
                <h4 className="font-bold text-base text-white">تم تأكيد الإجازة بالبصمة!</h4>
                <p className="text-xs text-slate-300 mt-1">
                  تم إرسال الطلب بنجاح إلى مدير المدرسة للمصادقة وتحديث حالة الحضور.
                </p>
              </div>
            ) : (
              <form onSubmit={handleOpenLeaveBiometricConfirm} className="space-y-3.5 text-xs">
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-slate-300 mb-1">من تاريخ:</label>
                    <input
                      type="date"
                      value={leaveStartDate}
                      onChange={(e) => setLeaveStartDate(e.target.value)}
                      className="w-full p-2.5 rounded-xl bg-white/10 border border-white/20 text-white"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-slate-300 mb-1">إلى تاريخ:</label>
                    <input
                      type="date"
                      value={leaveEndDate}
                      onChange={(e) => setLeaveEndDate(e.target.value)}
                      className="w-full p-2.5 rounded-xl bg-white/10 border border-white/20 text-white"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-slate-300 mb-1">سبب الإجازة:</label>
                  <select
                    value={leaveReason}
                    onChange={(e) => setLeaveReason(e.target.value)}
                    className="w-full p-2.5 rounded-xl bg-slate-800 border border-white/20 text-white"
                  >
                    <option value="ظرف صحي ومراجعة الطبيب">ظرف صحي ومراجعة الطبيب</option>
                    <option value="ظرف عائلي طارئ">ظرف عائلي طارئ</option>
                    <option value="سفر خارج المحافظة">سفر خارج المحافظة</option>
                    <option value="مشاركة في مسابقة علمية خارجية">مشاركة في مسابقة علمية خارجية</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 mb-1">ملاحظات إضافية:</label>
                  <textarea
                    rows={3}
                    value={leaveNotes}
                    onChange={(e) => setLeaveNotes(e.target.value)}
                    placeholder="اكتب أي ملاحظة لتوضيح حالة الطالب للإدارة..."
                    className="w-full p-2.5 rounded-xl bg-white/10 border border-white/20 text-white placeholder-slate-400"
                  />
                </div>

                <div className="p-3 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center gap-2 text-cyan-200 text-[11px]">
                  <Fingerprint className="w-4 h-4 flex-shrink-0" />
                  <span>عند الضغط على إرسال، ستظهر شاشة البصمة الحيوية لتأكيد هويتكم.</span>
                </div>

                <div className="flex items-center gap-2 pt-2">
                  <button
                    type="submit"
                    className="flex-1 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-bold flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20"
                  >
                    <Fingerprint className="w-4 h-4" />
                    <span>تأكيد بالبصمة وإرسال</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsLeaveModalOpen(false)}
                    className="py-3 px-4 rounded-xl bg-white/10 hover:bg-white/20 text-slate-300 font-bold"
                  >
                    إلغاء
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* ================= MODAL: ADD CHILD BY AUTO SEARCH ================= */}
      <AddChildModal
        isOpen={isAddChildModalOpen}
        onClose={() => setIsAddChildModalOpen(false)}
      />
    </div>
  );
};
