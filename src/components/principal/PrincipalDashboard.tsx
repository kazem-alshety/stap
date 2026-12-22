import React, { useState } from 'react';
import {
  School,
  CheckCircle2,
  Calendar,
  Users,
  Zap,
  BookOpen,
  Megaphone,
  Fingerprint,
  TrendingUp,
  FileCheck,
  Edit3,
  ChevronUp,
  Plus,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { useApp } from '../../context/AppContext';
import { db } from '../../services/mockDatabase';

export const PrincipalDashboard: React.FC = () => {
  const {
    currentUser,
    settings,
    stages,
    classes,
    subjects,
    users,
    leaves,
    announcements,
  } = useApp();

  // School Name Editing
  const [schoolNameInput, setSchoolNameInput] = useState(settings.schoolName);
  const [isEditingSchoolName, setIsEditingSchoolName] = useState(false);

  // Leave Approvals Filter
  const pendingLeaves = leaves.filter((l) => l.status === 'pending');

  // Teacher Registrations Awaiting Principal Approval
  const pendingTeachers = users.filter((u) => u.role === 'teacher' && u.status === 'pending');
  const pendingStudents = users.filter((u) => u.role === 'student' && u.status === 'pending');

  // Timetable Generator Controls
  const [selectedTimetableClassId, setSelectedTimetableClassId] = useState(classes[0]?.id || 'class-1');
  const [selectedTimetableSection, setSelectedTimetableSection] = useState('أ');
  const [timetableGeneratedSuccess, setTimetableGeneratedSuccess] = useState(false);

  // New Announcement
  const [isAnnModalOpen, setIsAnnModalOpen] = useState(false);
  const [annTitle, setAnnTitle] = useState('');
  const [annContent, setAnnContent] = useState('');
  const [annTarget, setAnnTarget] = useState<'all' | 'parents' | 'teachers'>('all');
  const [annUrgent, setAnnUrgent] = useState(true);

  // New Class Form
  const [isClassModalOpen, setIsClassModalOpen] = useState(false);
  const [newClassName, setNewClassName] = useState('');
  const [newClassStageId, setNewClassStageId] = useState(stages[0]?.id || 'stage-middle');
  const [newClassSections, setNewClassSections] = useState('أ, ب, ج, د');

  // New Subject Form
  const [isSubModalOpen, setIsSubModalOpen] = useState(false);
  const [newSubName, setNewSubName] = useState('');
  const [newSubCode, setNewSubCode] = useState('');

  // Handle Save School Name
  const handleSaveSchoolName = () => {
    if (schoolNameInput.trim()) {
      db.updateSettings({ schoolName: schoolNameInput.trim() });
      setIsEditingSchoolName(false);
      confetti({ particleCount: 50, spread: 60 });
    }
  };

  // Handle Leave Approvals
  const handleReviewLeave = (leaveId: string, status: 'approved' | 'rejected') => {
    if (!currentUser) return;
    db.updateLeaveStatus(leaveId, status, currentUser.id);
    confetti({ particleCount: 40, spread: 50 });
  };

  // Handle User Approvals
  const handleReviewUser = (userId: string, status: 'approved' | 'rejected') => {
    db.setAccountStatus(userId, status);
    confetti({ particleCount: 40, spread: 50 });
  };

  // Auto Generate Timetable
  const handleAutoGenerateTimetable = () => {
    db.autoGenerateTimetable(selectedTimetableClassId, selectedTimetableSection);
    setTimetableGeneratedSuccess(true);
    confetti({ particleCount: 70, spread: 70 });
    setTimeout(() => setTimetableGeneratedSuccess(false), 2500);
  };

  // Handle Post Announcement
  const handlePostAnnouncement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!annTitle.trim() || !currentUser) return;

    db.addAnnouncement({
      authorId: currentUser.id,
      authorName: `د. أحمد عبدالرحيم (المدير)`,
      authorRole: 'principal',
      targetAudience: annTarget,
      title: annTitle.trim(),
      content: annContent.trim(),
      isUrgent: annUrgent,
    });

    setIsAnnModalOpen(false);
    setAnnTitle('');
    setAnnContent('');
    confetti({ particleCount: 50, spread: 60 });
  };

  // Handle Add Class
  const handleAddClass = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newClassName.trim()) return;

    db.addClass({
      name: newClassName.trim(),
      stageId: newClassStageId,
      sections: newClassSections.split(',').map((s) => s.trim()),
    });

    setIsClassModalOpen(false);
    setNewClassName('');
    confetti({ particleCount: 40, spread: 50 });
  };

  // Handle Add Subject
  const handleAddSubject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubName.trim()) return;

    db.addSubject({
      name: newSubName.trim(),
      code: newSubCode.trim().toUpperCase() || 'SUB',
      color: 'from-indigo-500 to-purple-600',
    });

    setIsSubModalOpen(false);
    setNewSubName('');
    setNewSubCode('');
    confetti({ particleCount: 40, spread: 50 });
  };

  // Teachers ranked by students' progress rate
  const teachers = users.filter((u) => u.role === 'teacher' && u.status === 'approved');

  // Principal's announcements
  const principalAnnouncements = announcements.filter((a) => a.authorRole === 'principal');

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
      id: 'leaves',
      title: 'مصادقة الإجازات',
      subtext: 'تدقيق البصمة الحيوية',
      icon: FileCheck,
      gradient: 'from-emerald-600 via-teal-700 to-emerald-800',
      shadow: 'shadow-emerald-500/30',
      badgeText: `${pendingLeaves.length} معلقة`,
    },
    {
      id: 'usersApproval',
      title: 'طلبات التسجيل',
      subtext: 'اعتماد المعلمين والطلاب',
      icon: Users,
      gradient: 'from-purple-600 via-indigo-700 to-violet-800',
      shadow: 'shadow-purple-500/30',
      badgeText: `${pendingTeachers.length + pendingStudents.length} طلب`,
    },
    {
      id: 'timetable',
      title: 'بناء الجداول',
      subtext: 'التوليد الآلي للحصص',
      icon: Calendar,
      gradient: 'from-cyan-600 via-sky-700 to-blue-800',
      shadow: 'shadow-cyan-500/30',
      badgeText: 'الجدول الذكي',
    },
    {
      id: 'schoolStructure',
      title: 'الهيكل المدرسي',
      subtext: 'إدارة الصفوف والشعب والمواد',
      icon: School,
      gradient: 'from-amber-600 via-amber-700 to-orange-800',
      shadow: 'shadow-amber-500/30',
      badgeText: `${classes.length} صفوف`,
    },
    {
      id: 'teachersProgress',
      title: 'أداء الأساتذة',
      subtext: 'مؤشرات الإنجاز والنشاط',
      icon: TrendingUp,
      gradient: 'from-blue-600 via-indigo-700 to-purple-800',
      shadow: 'shadow-blue-500/30',
      badgeText: `${teachers.length} معلماً`,
    },
    {
      id: 'studyPlan',
      title: 'الخطة والمناهج',
      subtext: 'التقويم الأكاديمي السنوي',
      icon: BookOpen,
      gradient: 'from-rose-600 via-pink-700 to-fuchsia-800',
      shadow: 'shadow-rose-500/30',
      badgeText: `${subjects.length} مقررات`,
    },
    {
      id: 'announcements',
      title: 'الإعلانات الرسمية',
      subtext: 'إصدار إعمامات المدرسة',
      icon: Megaphone,
      gradient: 'from-violet-600 via-purple-700 to-indigo-800',
      shadow: 'shadow-violet-500/30',
      badgeText: 'إعمام فوري',
    },
  ];

  // State to track which apps are currently expanded into full cards (ordered by unstacking time)
  // Default unstacked: 'leaves' and 'usersApproval'
  const [expandedAppIds, setExpandedAppIds] = useState<string[]>(['leaves', 'usersApproval']);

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
      case 'leaves':
        return (
          <div className="mt-3.5 space-y-3">
            <div className="p-2.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-300 flex items-center justify-between">
              <span>الموافقة على الإجازة تثبّت الطالب تلقائياً كـ "مجاز رسمي" في كشف حضور الأستاذ</span>
              <span className="font-mono text-[11px] text-slate-300">
                {pendingLeaves.length} طلبات قيد التدقيق
              </span>
            </div>

            {pendingLeaves.length === 0 ? (
              <p className="text-xs text-slate-400 p-4 text-center bg-white/5 rounded-2xl">
                لا توجد طلبات إجازة معلقة حالياً، جميع طلبات أولياء الأمور تمت معالجتها بنجاح ✓
              </p>
            ) : (
              pendingLeaves.map((lv) => (
                <div
                  key={lv.id}
                  className="p-4 rounded-2xl border border-emerald-500/30 bg-emerald-500/5 hover:bg-emerald-500/10 transition flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-white">{lv.studentName}</span>
                      <span className="px-2 py-0.5 rounded-lg bg-cyan-500/20 text-cyan-300 font-bold text-[10px] flex items-center gap-1">
                        <Fingerprint className="w-3 h-3" /> مؤكد بالبصمة الحيوية
                      </span>
                    </div>
                    <p className="text-slate-300 leading-relaxed">
                      ولي الأمر: {lv.parentName} ({lv.parentPhone}) • السبب: {lv.reason}
                    </p>
                    <p className="text-slate-400 text-[11px] font-mono">
                      الفترة: من {lv.startDate} إلى {lv.endDate} • البصمة: {lv.biometricTimestamp}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 flex-shrink-0">
                    <button
                      onClick={() => handleReviewLeave(lv.id, 'approved')}
                      className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold flex items-center gap-1 shadow-md transition active:scale-95"
                    >
                      <CheckCircle2 className="w-4 h-4" /> موافقة واعتماد
                    </button>
                    <button
                      onClick={() => handleReviewLeave(lv.id, 'rejected')}
                      className="px-3.5 py-2 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 font-bold border border-rose-500/30 transition active:scale-95"
                    >
                      رفض
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        );

      case 'usersApproval':
        return (
          <div className="mt-3.5 space-y-3">
            <div className="p-2.5 rounded-2xl bg-purple-500/10 border border-purple-500/20 text-xs text-purple-300 flex items-center justify-between">
              <span>كل حساب معلم أو طالب جديد يتطلب تدقيق الإدارة لمنحه الوصول إلى المنظومة</span>
              <span className="font-mono text-[11px] text-slate-300">
                {pendingTeachers.length + pendingStudents.length} طلب معلق
              </span>
            </div>

            {pendingTeachers.length === 0 && pendingStudents.length === 0 ? (
              <p className="text-xs text-slate-400 p-4 text-center bg-white/5 rounded-2xl">
                لا توجد طلبات تسجيل معلقة حالياً، كافة الحسابات معتمدة.
              </p>
            ) : (
              <div className="space-y-2.5">
                {pendingTeachers.map((t) => (
                  <div
                    key={t.id}
                    className="p-3.5 rounded-2xl border border-indigo-500/30 bg-indigo-500/5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                  >
                    <div className="flex items-center gap-3">
                      <img src={t.avatarUrl} alt="" className="w-10 h-10 rounded-full object-cover border border-indigo-400/30" />
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-white text-sm">
                            {t.firstName} {t.fatherName} {t.grandfatherName} {t.greatGrandfatherName}
                          </span>
                          <span className="px-2 py-0.5 rounded-lg bg-indigo-500/20 text-indigo-300 font-bold text-[10px]">
                            طلب حساب معلم
                          </span>
                        </div>
                        <p className="text-slate-300 mt-0.5">
                          التخصص: {t.specialization} • الهاتف: {t.phoneNumber}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleReviewUser(t.id, 'approved')}
                        className="px-3.5 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold transition active:scale-95"
                      >
                        قبول المعلم ✓
                      </button>
                      <button
                        onClick={() => handleReviewUser(t.id, 'rejected')}
                        className="px-3 py-1.5 rounded-xl bg-rose-500/20 text-rose-300 font-bold hover:bg-rose-500/30 transition active:scale-95"
                      >
                        رفض
                      </button>
                    </div>
                  </div>
                ))}

                {pendingStudents.map((st) => (
                  <div
                    key={st.id}
                    className="p-3.5 rounded-2xl border border-cyan-500/30 bg-cyan-500/5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                  >
                    <div className="flex items-center gap-3">
                      <img src={st.avatarUrl} alt="" className="w-10 h-10 rounded-full object-cover border border-cyan-400/30" />
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-white text-sm">
                            {st.firstName} {st.fatherName} {st.grandfatherName}
                          </span>
                          <span className="px-2 py-0.5 rounded-lg bg-cyan-500/20 text-cyan-300 font-bold text-[10px]">
                            طلب حساب طالب
                          </span>
                        </div>
                        <p className="text-slate-300 mt-0.5">
                          ولي الأمر: {st.guardianPhone} • تاريخ الميلاد: {st.birthDate}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleReviewUser(st.id, 'approved')}
                        className="px-3.5 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold transition active:scale-95"
                      >
                        قبول الطالب ✓
                      </button>
                      <button
                        onClick={() => handleReviewUser(st.id, 'rejected')}
                        className="px-3 py-1.5 rounded-xl bg-rose-500/20 text-rose-300 font-bold hover:bg-rose-500/30 transition active:scale-95"
                      >
                        رفض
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
          <div className="mt-3.5 space-y-4 text-xs">
            {/* Generator Action Bar */}
            <div className="p-4 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="font-bold text-white">اختر الصف والشعبة:</span>
                <select
                  value={selectedTimetableClassId}
                  onChange={(e) => setSelectedTimetableClassId(e.target.value)}
                  className="p-2 rounded-xl bg-slate-800 border border-white/20 text-white font-bold"
                >
                  {classes.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>

                <select
                  value={selectedTimetableSection}
                  onChange={(e) => setSelectedTimetableSection(e.target.value)}
                  className="p-2 rounded-xl bg-slate-800 border border-white/20 text-white font-bold"
                >
                  {['أ', 'ب', 'ج', 'د'].map((sec) => (
                    <option key={sec} value={sec}>شعبة ({sec})</option>
                  ))}
                </select>
              </div>

              <button
                onClick={handleAutoGenerateTimetable}
                className="py-2.5 px-4 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-slate-950 font-black flex items-center gap-2 shadow-lg shadow-amber-500/30 transition transform hover:scale-105 active:scale-95"
              >
                <Zap className="w-4 h-4 fill-slate-950" />
                <span>توليد وتوزيع الجدول آلياً بنقرة واحدة ⚡</span>
              </button>
            </div>

            {timetableGeneratedSuccess && (
              <div className="p-3 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-center font-bold animate-in fade-in">
                تم توزيع الجدول آلياً وتثبيت الحصص الأسبوعية بنجاح دون تضارب!
              </div>
            )}
          </div>
        );

      case 'schoolStructure':
        return (
          <div className="mt-3.5 space-y-4 text-xs">
            <div className="flex items-center justify-between pb-2 border-b border-white/10">
              <span className="font-bold text-slate-300">إدارة الصفوف والشعب والمناهج المعتمدة:</span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsClassModalOpen(true)}
                  className="px-3 py-1.5 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-500/40 text-cyan-300 font-bold transition flex items-center gap-1 active:scale-95"
                >
                  <Plus className="w-3.5 h-3.5" /> إضافة صف جديد
                </button>
                <button
                  onClick={() => setIsSubModalOpen(true)}
                  className="px-3 py-1.5 rounded-xl bg-purple-500/20 hover:bg-purple-500/30 border border-purple-500/40 text-purple-300 font-bold transition flex items-center gap-1 active:scale-95"
                >
                  <Plus className="w-3.5 h-3.5" /> إضافة مادة
                </button>
              </div>
            </div>

            {/* Classes Badges */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {classes.map((cl) => (
                <div key={cl.id} className="p-3 rounded-2xl bg-white/5 border border-white/10">
                  <div className="font-bold text-white text-sm mb-1">{cl.name}</div>
                  <div className="flex items-center gap-1 text-slate-400">
                    <span>الشعب:</span>
                    {cl.sections.map((s) => (
                      <span key={s} className="px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300 font-bold">
                        ({s})
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* Subjects Badges */}
            <div className="pt-2 border-t border-white/10">
              <span className="font-bold text-slate-300 block mb-2">المواد الدراسية المسجلة:</span>
              <div className="flex flex-wrap gap-2">
                {subjects.map((s) => (
                  <span
                    key={s.id}
                    className="px-3 py-1 rounded-xl bg-white/10 border border-white/15 text-white font-bold"
                  >
                    {s.name}
                  </span>
                ))}
              </div>
            </div>
          </div>
        );

      case 'teachersProgress':
        return (
          <div className="mt-3.5 space-y-3 text-xs">
            <div className="p-2.5 rounded-2xl bg-blue-500/10 border border-blue-500/20 text-blue-300 flex items-center justify-between">
              <span>تحليل التحصيل العلمي ونسب تفوق طلبة كل أستاذ والورود التقديرية</span>
              <span className="font-mono text-[11px] text-slate-300">{teachers.length} معلماً مسجلاً</span>
            </div>

            {teachers.map((t, idx) => {
              const progressRate = idx === 0 ? 98 : 94;
              return (
                <div
                  key={t.id}
                  className="p-3.5 rounded-2xl bg-white/5 border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                >
                  <div className="flex items-center gap-3">
                    <img src={t.avatarUrl} alt="" className="w-10 h-10 rounded-full object-cover border border-white/20" />
                    <div>
                      <h4 className="font-bold text-white text-sm">
                        {t.firstName} {t.fatherName} {t.grandfatherName}
                      </h4>
                      <p className="text-slate-400">{t.specialization} • 🌹 {t.rosesCount || 0} وردة تقديرية</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 sm:w-64">
                    <div className="flex-1">
                      <div className="flex justify-between text-[11px] mb-1">
                        <span className="text-slate-300">نسبة تقدم الطلبة</span>
                        <span className="font-bold text-emerald-400 font-mono">{progressRate}%</span>
                      </div>
                      <div className="w-full bg-white/10 rounded-full h-2 overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full"
                          style={{ width: `${progressRate}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        );

      case 'studyPlan':
        return (
          <div className="mt-3.5 space-y-3 text-xs">
            <div className="p-4 rounded-2xl bg-white/5 border border-white/10 text-slate-200 leading-relaxed space-y-2">
              <p className="font-medium">{settings.generalPlanNotes}</p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2 text-center font-bold">
                <div className="p-2.5 rounded-xl bg-white/5 text-indigo-300 border border-white/5">الفصل الأول: 15 أسبوعاً مكثفاً</div>
                <div className="p-2.5 rounded-xl bg-white/5 text-amber-300 border border-white/5">امتحانات نصف السنة: منتصف كانون الثاني</div>
                <div className="p-2.5 rounded-xl bg-white/5 text-emerald-300 border border-white/5">العام الدراسي: {settings.academicYear}</div>
              </div>
            </div>
          </div>
        );

      case 'announcements':
        return (
          <div className="mt-3.5 space-y-3 text-xs">
            <div className="flex items-center justify-between pb-2 border-b border-white/10">
              <span className="font-bold text-slate-300">الإعلانات والإعمامات الإدارية الصادرة من الإدارة:</span>
              <button
                onClick={() => setIsAnnModalOpen(true)}
                className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-600 hover:to-indigo-700 text-white font-bold flex items-center gap-1 shadow-md shadow-purple-500/20 transition active:scale-95"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>إصدار إعمام جديد</span>
              </button>
            </div>

            {principalAnnouncements.length === 0 ? (
              <p className="text-xs text-slate-400 p-4 text-center bg-white/5 rounded-2xl">
                لا توجد إعمامات سابقة منشورة.
              </p>
            ) : (
              <div className="space-y-2.5">
                {principalAnnouncements.map((ann) => (
                  <div
                    key={ann.id}
                    className="p-3.5 rounded-2xl bg-white/5 border border-white/10 space-y-1.5"
                  >
                    <div className="flex items-center justify-between">
                      <h4 className="font-bold text-white text-sm">{ann.title}</h4>
                      <span className="text-[10px] text-slate-400 font-mono">{ann.createdAt}</span>
                    </div>
                    <p className="text-slate-300 leading-relaxed">{ann.content}</p>
                    <div className="flex items-center gap-2 pt-1 text-[10px] text-slate-400">
                      <span>الفئة: {ann.targetAudience === 'all' ? 'كافة المستخدمين' : ann.targetAudience === 'teachers' ? 'الأساتذة' : 'أولياء الأمور'}</span>
                      {ann.isUrgent && <span className="text-rose-400 font-bold">★ تعميم رسمي عاجل</span>}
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
      {/* Principal Top Banner */}
      <div className="rounded-3xl border border-white/20 bg-gradient-to-r from-slate-900/90 via-purple-950/80 to-slate-900/90 p-5 text-white shadow-2xl backdrop-blur-2xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <img
              src={currentUser?.avatarUrl || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150'}
              alt="Principal"
              className="w-14 h-14 rounded-2xl object-cover ring-2 ring-purple-400 shadow-[0_0_15px_rgba(168,85,247,0.5)]"
            />
            <div>
              <h2 className="text-base sm:text-lg font-black text-white">
                د. {currentUser?.firstName} {currentUser?.fatherName} {currentUser?.grandfatherName}
              </h2>
              <p className="text-xs text-purple-300 font-medium">
                مدير المدرسة العام • الصلاحيات الإدارية والأكاديمية الكاملة
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsAnnModalOpen(true)}
              className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-600 hover:to-indigo-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-lg shadow-purple-500/25 transition active:scale-95"
            >
              <Megaphone className="w-4 h-4" />
              <span>إصدار إعمام رسمي</span>
            </button>
          </div>
        </div>

        {/* School Name Quick Edit Bar */}
        <div className="mt-4 pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2">
            <School className="w-4 h-4 text-purple-400" />
            <span className="text-slate-400 font-medium">اسم المؤسسة التعليمية:</span>
            {!isEditingSchoolName ? (
              <span className="font-extrabold text-white text-sm">{settings.schoolName}</span>
            ) : (
              <input
                type="text"
                value={schoolNameInput}
                onChange={(e) => setSchoolNameInput(e.target.value)}
                className="py-1 px-3 rounded-lg bg-white/10 border border-purple-400 text-white font-bold text-xs"
              />
            )}
          </div>

          <div>
            {!isEditingSchoolName ? (
              <button
                onClick={() => setIsEditingSchoolName(true)}
                className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-slate-300 font-bold transition flex items-center gap-1"
              >
                <Edit3 className="w-3.5 h-3.5" /> تعديل اسم المدرسة
              </button>
            ) : (
              <div className="flex items-center gap-1.5">
                <button
                  onClick={handleSaveSchoolName}
                  className="px-3 py-1 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white font-bold transition"
                >
                  حفظ التغيير ✓
                </button>
                <button
                  onClick={() => setIsEditingSchoolName(false)}
                  className="px-2.5 py-1 rounded-lg bg-white/10 text-slate-400 hover:text-white"
                >
                  إلغاء
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ================= PHONE APPS BOARD (مربعات تطبيقات الإدارة) ================= */}
      {/* 7 Mobile app icons that unstack on click exactly like ParentDashboard */}
      <div className="rounded-3xl border border-white/20 bg-slate-900/90 p-3 sm:p-4 text-white shadow-2xl backdrop-blur-2xl">
        <div className="flex items-center justify-between pb-2 mb-2 border-b border-white/10 text-xs">
          <span className="font-bold text-slate-200 flex items-center gap-1.5">
            <span>تطبيقات الإدارة والقيادة المدرسية:</span>
            <span className="text-emerald-400 font-extrabold">د. {currentUser?.firstName} ({settings.schoolName})</span>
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

        <div className="grid grid-cols-4 sm:grid-cols-7 gap-2 sm:gap-3">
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

      {/* ================= MODAL: NEW ANNOUNCEMENT ================= */}
      {isAnnModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md">
          <div className="relative w-full max-w-md rounded-3xl border border-white/20 bg-slate-900/95 p-6 text-white shadow-2xl backdrop-blur-2xl">
            <h3 className="text-lg font-black text-white mb-1">إصدار إعمام رسمي من الإدارة</h3>
            <p className="text-xs text-purple-200 mb-4">
              سيظهر باللون الأحمر العريض والواضح في الشريط المتحرك أعلى التطبيق لجميع المستخدمين المعنيين
            </p>

            <form onSubmit={handlePostAnnouncement} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-slate-300 mb-1">الفئة المستهدفة بالإعمام:</label>
                <select
                  value={annTarget}
                  onChange={(e) => setAnnTarget(e.target.value as any)}
                  className="w-full p-2.5 rounded-xl bg-slate-800 border border-white/20 text-white font-bold"
                >
                  <option value="all">كافة مستخدمي المدرسة (الجميع)</option>
                  <option value="parents">أولياء الأمور فقط</option>
                  <option value="teachers">الأساتذة والمعلمون فقط</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-300 mb-1">عنوان الإعمام:</label>
                <input
                  type="text"
                  value={annTitle}
                  onChange={(e) => setAnnTitle(e.target.value)}
                  placeholder="مثال: موعد عطلة رسمية أو بدء الامتحانات"
                  className="w-full p-2.5 rounded-xl bg-white/10 border border-white/20 text-white font-bold"
                  required
                />
              </div>

              <div>
                <label className="block text-slate-300 mb-1">نص البلاغ الرسمي:</label>
                <textarea
                  rows={3}
                  value={annContent}
                  onChange={(e) => setAnnContent(e.target.value)}
                  placeholder="اكتب التوجيهات الإدارية بوضوح..."
                  className="w-full p-2.5 rounded-xl bg-white/10 border border-white/20 text-white leading-relaxed"
                  required
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="prinUrgentChk"
                  checked={annUrgent}
                  onChange={(e) => setAnnUrgent(e.target.checked)}
                  className="rounded text-purple-500"
                />
                <label htmlFor="prinUrgentChk" className="text-slate-200 font-bold cursor-pointer">
                  تمييز كإعمام عاجل وهام جداً
                </label>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="submit"
                  className="flex-1 py-3 rounded-xl bg-gradient-to-r from-purple-500 to-indigo-600 text-white font-bold shadow-lg shadow-purple-500/20"
                >
                  نشر الإعمام وتعميمه
                </button>
                <button
                  type="button"
                  onClick={() => setIsAnnModalOpen(false)}
                  className="py-3 px-4 rounded-xl bg-white/10 hover:bg-white/20 text-slate-300 font-bold"
                >
                  إلغاء
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL: ADD CLASS ================= */}
      {isClassModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md">
          <div className="relative w-full max-w-md rounded-3xl border border-white/20 bg-slate-900/95 p-6 text-white shadow-2xl backdrop-blur-2xl">
            <h3 className="text-lg font-black text-white mb-3">إضافة صف دراسي جديد</h3>
            <form onSubmit={handleAddClass} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-300 mb-1">اسم الصف:</label>
                <input
                  type="text"
                  value={newClassName}
                  onChange={(e) => setNewClassName(e.target.value)}
                  placeholder="مثال: الصف الرابع العلمي"
                  className="w-full p-2.5 rounded-xl bg-white/10 border border-white/20 text-white"
                  required
                />
              </div>

              <div>
                <label className="block text-slate-300 mb-1">المرحلة الدراسية:</label>
                <select
                  value={newClassStageId}
                  onChange={(e) => setNewClassStageId(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-slate-800 border border-white/20 text-white"
                >
                  {stages.map((stg) => (
                    <option key={stg.id} value={stg.id}>{stg.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-300 mb-1">الشعب (مفصولة بفواصل):</label>
                <input
                  type="text"
                  value={newClassSections}
                  onChange={(e) => setNewClassSections(e.target.value)}
                  placeholder="أ, ب, ج"
                  className="w-full p-2.5 rounded-xl bg-white/10 border border-white/20 text-white"
                  required
                />
              </div>

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="submit"
                  className="flex-1 py-3 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white font-bold"
                >
                  إضافة الصف
                </button>
                <button
                  type="button"
                  onClick={() => setIsClassModalOpen(false)}
                  className="py-3 px-4 rounded-xl bg-white/10 text-slate-300 font-bold"
                >
                  إلغاء
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL: ADD SUBJECT ================= */}
      {isSubModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md">
          <div className="relative w-full max-w-md rounded-3xl border border-white/20 bg-slate-900/95 p-6 text-white shadow-2xl backdrop-blur-2xl">
            <h3 className="text-lg font-black text-white mb-3">إضافة مادة دراسية جديدة</h3>
            <form onSubmit={handleAddSubject} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-300 mb-1">اسم المادة:</label>
                <input
                  type="text"
                  value={newSubName}
                  onChange={(e) => setNewSubName(e.target.value)}
                  placeholder="مثال: علم الأحياء"
                  className="w-full p-2.5 rounded-xl bg-white/10 border border-white/20 text-white"
                  required
                />
              </div>

              <div>
                <label className="block text-slate-300 mb-1">رمز المادة (اختياري):</label>
                <input
                  type="text"
                  value={newSubCode}
                  onChange={(e) => setNewSubCode(e.target.value)}
                  placeholder="BIO"
                  className="w-full p-2.5 rounded-xl bg-white/10 border border-white/20 text-white uppercase"
                />
              </div>

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="submit"
                  className="flex-1 py-3 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold"
                >
                  إضافة المادة
                </button>
                <button
                  type="button"
                  onClick={() => setIsSubModalOpen(false)}
                  className="py-3 px-4 rounded-xl bg-white/10 text-slate-300 font-bold"
                >
                  إلغاء
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
