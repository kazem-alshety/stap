import React, { useState } from 'react';
import {
  Users,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Megaphone,
  Award,
  Search,
  Plus,
  Video,
  ChevronUp,
  ArrowUpDown,
  BookOpen,
  Edit3,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { useApp } from '../../context/AppContext';
import { db } from '../../services/mockDatabase';
import { User, Subject } from '../../types';

export const TeacherDashboard: React.FC = () => {
  const {
    currentUser,
    classes,
    subjects,
    users,
    attendance,
    leaves,
    grades,
    homework,
    videos,
    announcements,
    openUserProfile,
  } = useApp();

  // Selected class & section for attendance / grading
  const [selectedClassId, setSelectedClassId] = useState<string>(classes[0]?.id || 'class-1');
  const [selectedSection, setSelectedSection] = useState<string>('أ');

  // Search student
  const [studentSearchQuery, setStudentSearchQuery] = useState('');
  const [inspectedStudent, setInspectedStudent] = useState<User | null>(null);

  // Score quick editing state
  const [editingGradeStudent, setEditingGradeStudent] = useState<User | null>(null);
  const [editDailyScore, setEditDailyScore] = useState<number>(18);
  const [editMonthlyScore, setEditMonthlyScore] = useState<number>(90);
  const [editFinalScore, setEditFinalScore] = useState<number>(92);

  // Sorting for student ranking: 'rank' | 'name'
  const [sortMode, setSortMode] = useState<'rank' | 'name'>('rank');

  // New Homework Form State
  const [isHwModalOpen, setIsHwModalOpen] = useState(false);
  const [hwTitle, setHwTitle] = useState('');
  const [hwDesc, setHwDesc] = useState('');
  const [hwDueDate, setHwDueDate] = useState(
    new Date(Date.now() + 86400000 * 3).toISOString().split('T')[0]
  );
  const [hwImageUrl, setHwImageUrl] = useState('');

  // New Announcement Form State
  const [isAnnModalOpen, setIsAnnModalOpen] = useState(false);
  const [annTitle, setAnnTitle] = useState('');
  const [annContent, setAnnContent] = useState('');
  const [annAudience, setAnnAudience] = useState<'all' | 'students' | 'parents'>('students');
  const [annUrgent, setAnnUrgent] = useState(false);

  // New Video Form State
  const [isVideoModalOpen, setIsVideoModalOpen] = useState(false);
  const [videoTitle, setVideoTitle] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [videoDesc, setVideoDesc] = useState('');

  // Extract YouTube ID helper
  const extractYouTubeId = (url: string) => {
    const match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([\w-]{11})/);
    return match ? match[1] : 'dQw4w9WgXcQ';
  };

  // Filter students belonging to the chosen class and section
  const currentStudents = users.filter(
    (u) =>
      u.role === 'student' &&
      u.status === 'approved' &&
      u.classId === selectedClassId &&
      u.section === selectedSection
  );

  // Active teacher's subjects
  const teacherSubjectIds = currentUser?.subjectIds || ['sub-math'];
  const primarySubject = subjects.find((s) => teacherSubjectIds.includes(s.id)) || subjects[0];

  // Attendance date
  const todayDate = new Date().toISOString().split('T')[0];

  // Record attendance action
  const handleMarkAttendance = (studentId: string, status: 'present' | 'absent' | 'excused') => {
    db.recordAttendance({
      studentId,
      date: todayDate,
      classId: selectedClassId,
      section: selectedSection,
      status,
      teacherId: currentUser?.id || 'user-teacher-sarah',
      note: status === 'excused' ? 'إجازة مقدمة تتطلب تدقيق المدير أو مؤكدة' : undefined,
    });
  };

  // Check if student has an approved leave from principal for today
  const hasApprovedLeave = (studentId: string) => {
    return leaves.some(
      (l) => l.studentId === studentId && l.status === 'approved'
    );
  };

  // Add Homework
  const handleAddHomework = (e: React.FormEvent) => {
    e.preventDefault();
    if (!hwTitle.trim() || !currentUser) return;

    db.addHomework({
      teacherId: currentUser.id,
      teacherName: `${currentUser.firstName} ${currentUser.fatherName}`,
      subjectId: primarySubject.id,
      subjectName: primarySubject.name,
      classId: selectedClassId,
      className: classes.find((c) => c.id === selectedClassId)?.name || 'الصف الأول',
      section: selectedSection,
      title: hwTitle.trim(),
      description: hwDesc.trim(),
      imageUrl: hwImageUrl.trim() || undefined,
      dueDate: hwDueDate,
    });

    setIsHwModalOpen(false);
    setHwTitle('');
    setHwDesc('');
    setHwImageUrl('');
    confetti({ particleCount: 50, spread: 60 });
  };

  // Add Announcement
  const handleAddAnnouncement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!annTitle.trim() || !currentUser) return;

    db.addAnnouncement({
      authorId: currentUser.id,
      authorName: `${currentUser.firstName} ${currentUser.fatherName} (${primarySubject.name})`,
      authorRole: 'teacher',
      targetAudience: annAudience,
      title: annTitle.trim(),
      content: annContent.trim(),
      isUrgent: annUrgent,
    });

    setIsAnnModalOpen(false);
    setAnnTitle('');
    setAnnContent('');
    confetti({ particleCount: 40, spread: 50 });
  };

  // Add Video
  const handleAddVideo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!videoTitle.trim() || !currentUser) return;

    const ytId = extractYouTubeId(videoUrl);
    db.addVideo({
      teacherId: currentUser.id,
      teacherName: `${currentUser.firstName} ${currentUser.fatherName}`,
      subjectId: primarySubject.id,
      subjectName: primarySubject.name,
      classId: selectedClassId,
      section: selectedSection,
      title: videoTitle.trim(),
      youtubeUrl: videoUrl.trim() || `https://www.youtube.com/watch?v=${ytId}`,
      youtubeVideoId: ytId,
      description: videoDesc.trim(),
      duration: '15 دقيقة',
    });

    setIsVideoModalOpen(false);
    setVideoTitle('');
    setVideoUrl('');
    setVideoDesc('');
    confetti({ particleCount: 50, spread: 60 });
  };

  // Quick Grade save
  const handleSaveStudentGrade = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingGradeStudent) return;

    db.saveGrade({
      studentId: editingGradeStudent.id,
      subjectId: primarySubject.id,
      dailyScore: editDailyScore,
      monthlyScore: editMonthlyScore,
      finalScore: editFinalScore,
      participationsScore: 95,
      teacherId: currentUser?.id || 'user-teacher-sarah',
    });

    setEditingGradeStudent(null);
    confetti({ particleCount: 40, spread: 50 });
  };

  // Sorted Students for Ranking Table
  const rankedStudents = [...currentStudents].sort((a, b) => {
    if (sortMode === 'name') {
      return a.firstName.localeCompare(b.firstName, 'ar');
    }
    const scoreA = grades.find((g) => g.studentId === a.id && g.subjectId === primarySubject.id)?.monthlyScore || 0;
    const scoreB = grades.find((g) => g.studentId === b.id && g.subjectId === primarySubject.id)?.monthlyScore || 0;
    return scoreB - scoreA;
  });

  // Filtered students for search
  const searchedStudents = studentSearchQuery.trim()
    ? currentStudents.filter((st) =>
        `${st.firstName} ${st.fatherName} ${st.grandfatherName}`.toLowerCase().includes(studentSearchQuery.trim().toLowerCase())
      )
    : currentStudents.slice(0, 4);

  // Teacher's posted homework
  const teacherHomework = homework.filter((h) => h.teacherId === currentUser?.id || h.subjectId === primarySubject.id);

  // Teacher's posted videos
  const teacherVideos = videos.filter((v) => v.teacherId === currentUser?.id || v.subjectId === primarySubject.id);

  // Teacher's announcements
  const teacherAnnouncements = announcements.filter((a) => a.authorId === currentUser?.id);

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
      id: 'attendance',
      title: 'كشف الحضور',
      subtext: 'تسجيل الحضور والإجازات',
      icon: Users,
      gradient: 'from-emerald-600 via-teal-700 to-emerald-800',
      shadow: 'shadow-emerald-500/30',
      badgeText: `${currentStudents.length} طلاب`,
    },
    {
      id: 'ranking',
      title: 'مراتب والتقييم',
      subtext: 'رصد الدرجات والتفوق',
      icon: Award,
      gradient: 'from-indigo-600 via-indigo-700 to-violet-800',
      shadow: 'shadow-indigo-500/30',
      badgeText: 'رصد الدرجات',
    },
    {
      id: 'search',
      title: 'البحث والاستعلام',
      subtext: 'سجلات وملفات الطلاب',
      icon: Search,
      gradient: 'from-cyan-600 via-sky-700 to-blue-800',
      shadow: 'shadow-cyan-500/30',
      badgeText: 'ملف الطالب',
    },
    {
      id: 'homework',
      title: 'الواجبات المدرسية',
      subtext: 'إضافة ومتابعة الواجبات',
      icon: BookOpen,
      gradient: 'from-rose-600 via-pink-700 to-fuchsia-800',
      shadow: 'shadow-rose-500/30',
      badgeText: `${teacherHomework.length} واجبات`,
    },
    {
      id: 'announcements',
      title: 'التبليغات',
      subtext: 'إصدار تبليغ وإعمام',
      icon: Megaphone,
      gradient: 'from-amber-600 via-amber-700 to-orange-800',
      shadow: 'shadow-amber-500/30',
      badgeText: `${teacherAnnouncements.length} تبليغ`,
    },
    {
      id: 'videos',
      title: 'شروحات الفيديو',
      subtext: 'المحاضرات المرئية',
      icon: Video,
      gradient: 'from-purple-600 via-violet-700 to-indigo-800',
      shadow: 'shadow-purple-500/30',
      badgeText: `${teacherVideos.length} فيديو`,
    },
  ];

  // State to track which apps are currently expanded into full cards (ordered by unstacking time)
  // Default unstacked: 'attendance' and 'ranking'
  const [expandedAppIds, setExpandedAppIds] = useState<string[]>(['attendance', 'ranking']);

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
      case 'attendance':
        return (
          <div className="mt-3.5 space-y-3">
            <div className="p-2.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-300 flex items-center justify-between">
              <span>الطلاب الذين وافق المدير على إجازاتهم يظهرون كـ "مجاز رسمي" تلقائياً</span>
              <span className="font-mono text-[11px] text-slate-300">{todayDate}</span>
            </div>

            {currentStudents.length === 0 ? (
              <p className="text-xs text-slate-400 p-4 text-center">لا يوجد طلاب مسجلين في هذه الشعبة بعد.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {currentStudents.map((st) => {
                  const todayRecord = attendance.find(
                    (a) => a.studentId === st.id && a.date === todayDate
                  );
                  const isExcusedOfficial = hasApprovedLeave(st.id);
                  const currentStatus = todayRecord?.status || (isExcusedOfficial ? 'excused' : 'present');

                  return (
                    <div
                      key={st.id}
                      className={`p-3 rounded-2xl border transition flex items-center justify-between ${
                        currentStatus === 'present'
                          ? 'bg-emerald-500/10 border-emerald-500/30'
                          : currentStatus === 'absent'
                          ? 'bg-rose-500/15 border-rose-500/40'
                          : 'bg-amber-500/15 border-amber-500/40'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <img
                          src={st.avatarUrl}
                          alt={st.firstName}
                          className="w-10 h-10 rounded-full object-cover border border-white/20 cursor-pointer hover:ring-2 hover:ring-emerald-400"
                          onClick={() => openUserProfile(st.id)}
                        />
                        <div>
                          <h4
                            onClick={() => openUserProfile(st.id)}
                            className="font-bold text-xs text-white cursor-pointer hover:underline"
                          >
                            {st.firstName} {st.fatherName}
                          </h4>
                          <span className="text-[10px] text-slate-400">
                            {currentStatus === 'present' && 'حاضر ✓'}
                            {currentStatus === 'absent' && 'غائب ✕'}
                            {currentStatus === 'excused' && (
                              <span className="text-amber-300 font-bold">
                                {isExcusedOfficial ? 'مجاز رسمي (موافق عليه من المدير) ★' : 'مجاز (بانتظار المدير)'}
                              </span>
                            )}
                          </span>
                        </div>
                      </div>

                      {/* Action buttons */}
                      <div className="flex items-center gap-1 text-xs">
                        <button
                          onClick={() => handleMarkAttendance(st.id, 'present')}
                          className={`p-1.5 rounded-lg font-bold transition ${
                            currentStatus === 'present'
                              ? 'bg-emerald-500 text-white shadow-md'
                              : 'bg-white/10 text-slate-400 hover:text-white'
                          }`}
                          title="تسجيل حاضر"
                        >
                          <CheckCircle2 className="w-4 h-4" />
                        </button>

                        <button
                          onClick={() => handleMarkAttendance(st.id, 'absent')}
                          className={`p-1.5 rounded-lg font-bold transition ${
                            currentStatus === 'absent'
                              ? 'bg-rose-500 text-white shadow-md'
                              : 'bg-white/10 text-slate-400 hover:text-white'
                          }`}
                          title="تسجيل غائب"
                        >
                          <XCircle className="w-4 h-4" />
                        </button>

                        <button
                          onClick={() => handleMarkAttendance(st.id, 'excused')}
                          className={`p-1.5 rounded-lg font-bold transition ${
                            currentStatus === 'excused'
                              ? 'bg-amber-500 text-slate-950 font-black shadow-md'
                              : 'bg-white/10 text-slate-400 hover:text-white'
                          }`}
                          title="تسجيل مجاز"
                        >
                          <AlertCircle className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        );

      case 'ranking':
        return (
          <div className="mt-3.5 space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-white/10 text-xs">
              <span className="text-slate-300">
                رصد درجات مادة: <strong className="text-indigo-300">{primarySubject.name}</strong> • الشعبة ({selectedSection})
              </span>
              <button
                onClick={() => setSortMode(sortMode === 'rank' ? 'name' : 'rank')}
                className="px-2.5 py-1 rounded-xl bg-white/10 hover:bg-white/20 text-slate-300 text-xs font-bold flex items-center gap-1 transition"
              >
                <ArrowUpDown className="w-3.5 h-3.5" />
                <span>{sortMode === 'rank' ? 'ترتيب بالدرجة' : 'ترتيب بالاسم'}</span>
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-right text-xs">
                <thead>
                  <tr className="border-b border-white/10 text-slate-400">
                    <th className="pb-2">#</th>
                    <th className="pb-2">الطالب</th>
                    <th className="pb-2 text-center">يومي (20)</th>
                    <th className="pb-2 text-center">شهري (100)</th>
                    <th className="pb-2 text-center">نهائي (100)</th>
                    <th className="pb-2 text-center">المعدل</th>
                    <th className="pb-2 text-center">إجراء</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {rankedStudents.map((st, idx) => {
                    const gr = grades.find((g) => g.studentId === st.id && g.subjectId === primarySubject.id) || {
                      dailyScore: 18,
                      monthlyScore: 90,
                      finalScore: 92,
                      participationsScore: 95,
                    };
                    const avg = Math.round((gr.dailyScore * 5 + gr.monthlyScore + gr.finalScore + (gr.participationsScore || 95)) / 4);

                    return (
                      <tr key={st.id} className="hover:bg-white/5 transition">
                        <td className="py-2.5 font-bold font-mono text-amber-400">{idx + 1}</td>
                        <td className="py-2.5 font-medium flex items-center gap-2">
                          <img
                            src={st.avatarUrl}
                            alt=""
                            onClick={() => openUserProfile(st.id)}
                            className="w-7 h-7 rounded-full object-cover cursor-pointer hover:ring-2 hover:ring-indigo-400"
                          />
                          <span
                            onClick={() => openUserProfile(st.id)}
                            className="cursor-pointer hover:underline text-white font-bold"
                          >
                            {st.firstName} {st.fatherName}
                          </span>
                        </td>
                        <td className="py-2.5 text-center font-bold text-indigo-300">{gr.dailyScore}</td>
                        <td className="py-2.5 text-center font-bold text-cyan-300">{gr.monthlyScore}</td>
                        <td className="py-2.5 text-center font-bold text-emerald-300">{gr.finalScore}</td>
                        <td className="py-2.5 text-center">
                          <span className="px-2 py-0.5 rounded-lg bg-emerald-500/20 text-emerald-300 font-mono font-bold text-[11px]">
                            {avg}%
                          </span>
                        </td>
                        <td className="py-2.5 text-center">
                          <button
                            onClick={() => {
                              setEditingGradeStudent(st);
                              setEditDailyScore(gr.dailyScore);
                              setEditMonthlyScore(gr.monthlyScore);
                              setEditFinalScore(gr.finalScore);
                            }}
                            className="px-2.5 py-1 rounded-lg bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-300 font-bold flex items-center gap-1 mx-auto transition"
                          >
                            <Edit3 className="w-3 h-3" />
                            <span>تعديل الدرجات</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        );

      case 'search':
        return (
          <div className="mt-3.5 space-y-3">
            <div className="relative">
              <input
                type="text"
                value={studentSearchQuery}
                onChange={(e) => setStudentSearchQuery(e.target.value)}
                placeholder="اكتب اسم الطالب للبحث المباشر عن سجله..."
                className="w-full py-2.5 px-4 pr-10 rounded-xl bg-white/10 border border-white/20 text-white text-xs placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-400"
              />
              <Search className="w-4 h-4 absolute right-3.5 top-3 text-slate-400" />
            </div>

            {/* Quick Students Selection Pills */}
            <div className="flex flex-wrap gap-1.5 pt-1">
              {searchedStudents.map((st) => (
                <button
                  key={st.id}
                  onClick={() => setInspectedStudent(st)}
                  className={`px-2.5 py-1 rounded-xl text-xs font-bold border transition flex items-center gap-1.5 ${
                    inspectedStudent?.id === st.id
                      ? 'bg-cyan-500 text-slate-950 border-cyan-400 font-black'
                      : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  <img src={st.avatarUrl} alt="" className="w-4 h-4 rounded-full object-cover" />
                  <span>{st.firstName} {st.fatherName}</span>
                </button>
              ))}
            </div>

            {/* If inspected student is set */}
            {inspectedStudent && (
              <div className="p-4 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 text-xs space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <img
                      src={inspectedStudent.avatarUrl}
                      alt={inspectedStudent.firstName}
                      className="w-12 h-12 rounded-full object-cover border border-cyan-400"
                    />
                    <div>
                      <h4 className="font-bold text-sm text-white">
                        {inspectedStudent.firstName} {inspectedStudent.fatherName} {inspectedStudent.grandfatherName}
                      </h4>
                      <p className="text-[11px] text-cyan-300 font-mono">
                        هاتف ولي الأمر: {inspectedStudent.guardianPhone}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => openUserProfile(inspectedStudent.id)}
                      className="px-2.5 py-1 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 font-bold"
                    >
                      الملف الشامل
                    </button>
                    <button
                      onClick={() => setInspectedStudent(null)}
                      className="p-1 text-slate-400 hover:text-white"
                    >
                      ✕
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="p-2 rounded-xl bg-white/5">
                    <span className="text-[10px] text-slate-400 block">الحضور في المادة</span>
                    <span className="text-emerald-400 font-bold text-sm">96%</span>
                  </div>
                  <div className="p-2 rounded-xl bg-white/5">
                    <span className="text-[10px] text-slate-400 block">إنجاز الواجبات</span>
                    <span className="text-cyan-400 font-bold text-sm">100%</span>
                  </div>
                  <div className="p-2 rounded-xl bg-white/5">
                    <span className="text-[10px] text-slate-400 block">درجة الشهر</span>
                    <span className="text-amber-400 font-bold text-sm">94 / 100</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        );

      case 'homework':
        return (
          <div className="mt-3.5 space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-white/10 text-xs">
              <span className="text-slate-300">
                الواجبات المدرسية المضافة لشعبة ({selectedSection})
              </span>
              <button
                onClick={() => setIsHwModalOpen(true)}
                className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-rose-500 to-pink-600 hover:from-rose-600 hover:to-pink-700 text-white font-bold text-xs flex items-center gap-1 shadow-md shadow-rose-500/20 transition active:scale-95"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>إضافة واجب جديد</span>
              </button>
            </div>

            {teacherHomework.length === 0 ? (
              <p className="text-xs text-slate-400 p-4 text-center">لم تقم بإضافة واجبات مدرسية لهذه الشعبة بعد.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {teacherHomework.map((hw) => (
                  <div
                    key={hw.id}
                    className="p-3.5 rounded-2xl bg-white/5 border border-white/10 hover:border-rose-500/40 transition space-y-2 text-xs"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="inline-block px-2 py-0.5 rounded-lg bg-rose-500/20 text-rose-300 text-[10px] font-bold mb-1">
                          {hw.subjectName}
                        </span>
                        <h4 className="font-bold text-white text-sm">{hw.title}</h4>
                      </div>
                      <span className="text-[10px] text-slate-400 font-mono">
                        {hw.dueDate}
                      </span>
                    </div>
                    <p className="text-slate-300 line-clamp-2">{hw.description}</p>
                    <div className="flex items-center justify-between pt-1 border-t border-white/10 text-[10px] text-slate-400">
                      <span>إنجاز الطلاب: {hw.completedStudentIds?.length || 0} أتموا الحل</span>
                      <span className="text-emerald-400 font-bold">نشط</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        );

      case 'announcements':
        return (
          <div className="mt-3.5 space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-white/10 text-xs">
              <span className="text-slate-300">
                التبليغات والإعلانات الصادرة من الأستاذ
              </span>
              <button
                onClick={() => setIsAnnModalOpen(true)}
                className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white font-bold text-xs flex items-center gap-1 shadow-md shadow-amber-500/20 transition active:scale-95"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>إصدار تبليغ رسمي</span>
              </button>
            </div>

            {teacherAnnouncements.length === 0 ? (
              <p className="text-xs text-slate-400 p-4 text-center">لا توجد تبليغات منشورة حالياً.</p>
            ) : (
              <div className="space-y-2.5">
                {teacherAnnouncements.map((ann) => (
                  <div
                    key={ann.id}
                    className="p-3 rounded-2xl bg-white/5 border border-white/10 space-y-1 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <h4 className="font-bold text-white text-sm">{ann.title}</h4>
                      <span className="text-[10px] text-slate-400 font-mono">{ann.createdAt}</span>
                    </div>
                    <p className="text-slate-300">{ann.content}</p>
                    <div className="flex items-center gap-2 pt-1 text-[10px] text-slate-400">
                      <span>الجمهور: {ann.targetAudience === 'students' ? 'الطلبة' : ann.targetAudience === 'parents' ? 'أولياء الأمور' : 'الجميع'}</span>
                      {ann.isUrgent && <span className="text-rose-400 font-bold">★ عاجل وهام</span>}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        );

      case 'videos':
        return (
          <div className="mt-3.5 space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-white/10 text-xs">
              <span className="text-slate-300">
                مكتبة الشروحات التعليمية المسجلة لمادة {primarySubject.name}
              </span>
              <button
                onClick={() => setIsVideoModalOpen(true)}
                className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-600 hover:to-indigo-700 text-white font-bold text-xs flex items-center gap-1 shadow-md shadow-purple-500/20 transition active:scale-95"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>إضافة شرح يوتيوب</span>
              </button>
            </div>

            {teacherVideos.length === 0 ? (
              <p className="text-xs text-slate-400 p-4 text-center">لم تقم بإضافة شروحات فيديو بعد.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {teacherVideos.map((vid) => (
                  <div
                    key={vid.id}
                    className="p-3 rounded-2xl bg-white/5 border border-white/10 space-y-2 text-xs"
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
                      <h4 className="font-bold text-white text-sm">{vid.title}</h4>
                      <p className="text-[11px] text-slate-300 mt-1 line-clamp-2">{vid.description}</p>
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
      {/* Teacher Header Banner with Rose Counter */}
      <div className="rounded-3xl border border-white/20 bg-gradient-to-r from-slate-900/90 via-indigo-950/80 to-slate-900/90 p-5 text-white shadow-2xl backdrop-blur-2xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <img
              src={currentUser?.avatarUrl || 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150'}
              alt="Teacher Avatar"
              className="w-14 h-14 rounded-2xl object-cover ring-2 ring-indigo-400 shadow-[0_0_15px_rgba(99,102,241,0.5)]"
            />
            <div>
              <h2 className="text-base sm:text-lg font-black text-white">
                {currentUser?.firstName} {currentUser?.fatherName} {currentUser?.grandfatherName}
              </h2>
              <p className="text-xs text-indigo-300 font-medium">
                {currentUser?.specialization || 'أستاذ المادة'} • مادة {primarySubject.name}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Rose Counter */}
            <div className="px-3.5 py-1.5 rounded-2xl bg-pink-500/20 border border-pink-500/40 text-pink-300 text-xs font-bold flex items-center gap-1.5 shadow-md">
              <span className="text-base">🌹</span>
              <span>{currentUser?.rosesCount || 0} وردة تقديرية</span>
            </div>
          </div>
        </div>

        {/* Class and Section Selector */}
        <div className="mt-4 pt-3 border-t border-white/10 flex flex-wrap items-center gap-3 text-xs">
          <span className="text-slate-300 font-bold">الصف والشعبة الحالية:</span>
          <select
            value={selectedClassId}
            onChange={(e) => setSelectedClassId(e.target.value)}
            className="p-2 rounded-xl bg-slate-800 border border-white/20 text-white font-bold"
          >
            {classes.map((cl) => (
              <option key={cl.id} value={cl.id}>{cl.name}</option>
            ))}
          </select>

          <div className="flex items-center gap-1">
            {['أ', 'ب', 'ج', 'د'].map((sec) => (
              <button
                key={sec}
                onClick={() => setSelectedSection(sec)}
                className={`w-8 h-8 rounded-xl font-bold transition ${
                  selectedSection === sec
                    ? 'bg-indigo-500 text-white shadow-md'
                    : 'bg-white/5 text-slate-300 hover:bg-white/10'
                }`}
              >
                {sec}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ================= PHONE APPS BOARD (مربعات تطبيقات المعلم) ================= */}
      {/* 6 Mobile app icons that unstack on click exactly like ParentDashboard */}
      <div className="rounded-3xl border border-white/20 bg-slate-900/90 p-3 sm:p-4 text-white shadow-2xl backdrop-blur-2xl">
        <div className="flex items-center justify-between pb-2 mb-2 border-b border-white/10 text-xs">
          <span className="font-bold text-slate-200 flex items-center gap-1.5">
            <span>تطبيقات الأستاذ المدرسية:</span>
            <span className="text-emerald-400 font-extrabold">{currentUser?.firstName} (مادة {primarySubject.name})</span>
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

        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 sm:gap-3.5">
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

      {/* ================= MODAL: EDIT STUDENT GRADE ================= */}
      {editingGradeStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md">
          <div className="relative w-full max-w-sm rounded-3xl border border-white/20 bg-slate-900/95 p-6 text-white shadow-2xl backdrop-blur-2xl">
            <h3 className="text-base font-black text-white mb-1">
              رصد وتعديل درجات الطالب
            </h3>
            <p className="text-xs text-indigo-300 mb-4">
              الطالب: <span className="font-bold text-white">{editingGradeStudent.firstName} {editingGradeStudent.fatherName}</span> • مادة {primarySubject.name}
            </p>

            <form onSubmit={handleSaveStudentGrade} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-slate-300 mb-1">الدرجة اليومية (من 20):</label>
                <input
                  type="number"
                  min={0}
                  max={20}
                  value={editDailyScore}
                  onChange={(e) => setEditDailyScore(Number(e.target.value))}
                  className="w-full p-2.5 rounded-xl bg-white/10 border border-white/20 text-white font-mono font-bold"
                  required
                />
              </div>

              <div>
                <label className="block text-slate-300 mb-1">درجة الامتحان الشهري (من 100):</label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={editMonthlyScore}
                  onChange={(e) => setEditMonthlyScore(Number(e.target.value))}
                  className="w-full p-2.5 rounded-xl bg-white/10 border border-white/20 text-white font-mono font-bold"
                  required
                />
              </div>

              <div>
                <label className="block text-slate-300 mb-1">درجة الامتحان النهائي (من 100):</label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={editFinalScore}
                  onChange={(e) => setEditFinalScore(Number(e.target.value))}
                  className="w-full p-2.5 rounded-xl bg-white/10 border border-white/20 text-white font-mono font-bold"
                  required
                />
              </div>

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-bold"
                >
                  حفظ الدرجات
                </button>
                <button
                  type="button"
                  onClick={() => setEditingGradeStudent(null)}
                  className="py-2.5 px-4 rounded-xl bg-white/10 hover:bg-white/20 text-slate-300 font-bold"
                >
                  إلغاء
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL: ADD HOMEWORK ================= */}
      {isHwModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md">
          <div className="relative w-full max-w-md rounded-3xl border border-white/20 bg-slate-900/95 p-6 text-white shadow-2xl backdrop-blur-2xl">
            <h3 className="text-lg font-black text-white mb-1">إضافة واجب دراسي جديد</h3>
            <p className="text-xs text-indigo-200 mb-4">
              المادة: {primarySubject.name} • شعبة ({selectedSection})
            </p>

            <form onSubmit={handleAddHomework} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-300 mb-1">عنوان الواجب:</label>
                <input
                  type="text"
                  value={hwTitle}
                  onChange={(e) => setHwTitle(e.target.value)}
                  placeholder="مثال: تمارين حل المعادلات ص 45"
                  className="w-full p-2.5 rounded-xl bg-white/10 border border-white/20 text-white"
                  required
                />
              </div>

              <div>
                <label className="block text-slate-300 mb-1">شرح وتفاصيل الواجب المطلوبة:</label>
                <textarea
                  rows={3}
                  value={hwDesc}
                  onChange={(e) => setHwDesc(e.target.value)}
                  placeholder="اكتب التمارين والملاحظات المطلوب حلها من قبل الطلبة..."
                  className="w-full p-2.5 rounded-xl bg-white/10 border border-white/20 text-white"
                  required
                />
              </div>

              <div>
                <label className="block text-slate-300 mb-1">رابط صورة الواجب (اختياري):</label>
                <input
                  type="url"
                  value={hwImageUrl}
                  onChange={(e) => setHwImageUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full p-2.5 rounded-xl bg-white/10 border border-white/20 text-white"
                />
              </div>

              <div>
                <label className="block text-slate-300 mb-1">موعد التسليم النهائي:</label>
                <input
                  type="date"
                  value={hwDueDate}
                  onChange={(e) => setHwDueDate(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-white/10 border border-white/20 text-white"
                  required
                />
              </div>

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="submit"
                  className="flex-1 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold"
                >
                  نشر الواجب للطلبة وأولياء الأمور
                </button>
                <button
                  type="button"
                  onClick={() => setIsHwModalOpen(false)}
                  className="py-3 px-4 rounded-xl bg-white/10 hover:bg-white/20 text-slate-300 font-bold"
                >
                  إلغاء
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL: ADD ANNOUNCEMENT ================= */}
      {isAnnModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md">
          <div className="relative w-full max-w-md rounded-3xl border border-white/20 bg-slate-900/95 p-6 text-white shadow-2xl backdrop-blur-2xl">
            <h3 className="text-lg font-black text-white mb-1">نشر تبليغ أو إعمام</h3>
            <p className="text-xs text-emerald-200 mb-4">
              سيظهر في الشريط المباشر أعلى التطبيق للمستخدمين المعنيين
            </p>

            <form onSubmit={handleAddAnnouncement} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-300 mb-1">الفئة المستهدفة:</label>
                <select
                  value={annAudience}
                  onChange={(e) => setAnnAudience(e.target.value as any)}
                  className="w-full p-2.5 rounded-xl bg-slate-800 border border-white/20 text-white"
                >
                  <option value="students">للطلبة فقط</option>
                  <option value="parents">لأولياء الأمور فقط</option>
                  <option value="all">عام لجميع المستخدمين</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-300 mb-1">عنوان التبليغ:</label>
                <input
                  type="text"
                  value={annTitle}
                  onChange={(e) => setAnnTitle(e.target.value)}
                  placeholder="مثال: موعد اختبار الرياضيات الشفهي"
                  className="w-full p-2.5 rounded-xl bg-white/10 border border-white/20 text-white"
                  required
                />
              </div>

              <div>
                <label className="block text-slate-300 mb-1">نص التبليغ:</label>
                <textarea
                  rows={3}
                  value={annContent}
                  onChange={(e) => setAnnContent(e.target.value)}
                  placeholder="اكتب التبليغ بوضوح..."
                  className="w-full p-2.5 rounded-xl bg-white/10 border border-white/20 text-white"
                  required
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="urgentChk"
                  checked={annUrgent}
                  onChange={(e) => setAnnUrgent(e.target.checked)}
                  className="rounded text-indigo-500"
                />
                <label htmlFor="urgentChk" className="text-slate-200 cursor-pointer">
                  تمييز كإعمام عاجل وهام جداً
                </label>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="submit"
                  className="flex-1 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold"
                >
                  نشر التبليغ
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

      {/* ================= MODAL: ADD YOUTUBE VIDEO ================= */}
      {isVideoModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md">
          <div className="relative w-full max-w-md rounded-3xl border border-white/20 bg-slate-900/95 p-6 text-white shadow-2xl backdrop-blur-2xl">
            <h3 className="text-lg font-black text-white mb-1">إضافة فيديو شرح تعليمي من يوتيوب</h3>
            <p className="text-xs text-cyan-200 mb-4">
              يظهر لطلبة مادة {primarySubject.name}
            </p>

            <form onSubmit={handleAddVideo} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-300 mb-1">عنوان الدرس والشرح:</label>
                <input
                  type="text"
                  value={videoTitle}
                  onChange={(e) => setVideoTitle(e.target.value)}
                  placeholder="مثال: شرح نظرية فيثاغورس بالتفصيل"
                  className="w-full p-2.5 rounded-xl bg-white/10 border border-white/20 text-white"
                  required
                />
              </div>

              <div>
                <label className="block text-slate-300 mb-1">رابط فيديو اليوتيوب (URL):</label>
                <input
                  type="url"
                  value={videoUrl}
                  onChange={(e) => setVideoUrl(e.target.value)}
                  placeholder="https://www.youtube.com/watch?v=..."
                  className="w-full p-2.5 rounded-xl bg-white/10 border border-white/20 text-white font-mono"
                  dir="ltr"
                  required
                />
              </div>

              <div>
                <label className="block text-slate-300 mb-1">وصف موجز للفيديو:</label>
                <textarea
                  rows={3}
                  value={videoDesc}
                  onChange={(e) => setVideoDesc(e.target.value)}
                  placeholder="اكتب النقاط الرئيسية التي يغطيها الفيديو..."
                  className="w-full p-2.5 rounded-xl bg-white/10 border border-white/20 text-white"
                  required
                />
              </div>

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="submit"
                  className="flex-1 py-3 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-slate-950 font-black"
                >
                  إضافة الفيديو للمكتبة
                </button>
                <button
                  type="button"
                  onClick={() => setIsVideoModalOpen(false)}
                  className="py-3 px-4 rounded-xl bg-white/10 hover:bg-white/20 text-slate-300 font-bold"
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
