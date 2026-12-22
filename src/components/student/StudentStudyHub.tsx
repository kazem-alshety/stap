import React, { useState } from 'react';
import {
  Video,
  FileQuestion,
  Play,
  Heart,
  ExternalLink,
  Sparkles,
  BookOpen,
  Calendar,
  Layers,
  Search,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { useApp } from '../../context/AppContext';
import { db } from '../../services/mockDatabase';
import { VideoLesson, PastExam } from '../../types';

export const StudentStudyHub: React.FC = () => {
  const { currentUser, videos, pastExams, subjects, users } = useApp();

  const [activeSubTab, setActiveSubTab] = useState<'videos' | 'exams' | 'teachers'>('videos');
  const [selectedVideo, setSelectedVideo] = useState<VideoLesson | null>(null);
  const [selectedPastExam, setSelectedPastExam] = useState<PastExam | null>(null);
  const [selectedSubjectFilter, setSelectedSubjectFilter] = useState<string>('all');

  // Student's class and section
  const studentClassId = currentUser?.classId || 'class-1';
  const studentSection = currentUser?.section || 'أ';

  // Video lessons filtered specifically for this student's class and section
  // "يضيفها أستاذ المادة لطلبته يراها كل طالب لدى هذا الأستاذ لهذه المادة حسب ارتباطه بالدرس فقط"
  const studentVideos = videos.filter(
    (v) =>
      v.classId === studentClassId &&
      (!v.section || v.section === studentSection || v.section === 'الكل') &&
      (selectedSubjectFilter === 'all' || v.subjectId === selectedSubjectFilter)
  );

  // Past exams for this class
  const studentPastExams = pastExams.filter(
    (pe) =>
      pe.classId === studentClassId &&
      (selectedSubjectFilter === 'all' || pe.subjectId === selectedSubjectFilter)
  );

  // Teachers of this class
  const teachers = users.filter((u) => u.role === 'teacher' && u.status === 'approved');

  const handleSendRose = (teacherId: string) => {
    db.sendRoseToTeacher(teacherId);
    confetti({
      particleCount: 80,
      spread: 80,
      colors: ['#f43f5e', '#ec4899', '#fda4af', '#f472b6'],
    });
  };

  return (
    <div className="space-y-4 pb-20">
      {/* Header Banner */}
      <div className="rounded-3xl border border-white/20 bg-gradient-to-r from-slate-900/90 via-cyan-950/80 to-slate-900/90 p-5 text-white shadow-2xl backdrop-blur-2xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
              <BookOpen className="w-7 h-7" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black text-white">
                منصة الشروحات المصورة وبنك أسئلة السنوات السابقة
              </h2>
              <p className="text-xs text-cyan-200 mt-0.5">
                شروحات مخصصة لصفك وشعبتك فقط يرفعها أساتذتك مباشرة
              </p>
            </div>
          </div>

          {/* Sub Navigation Pills */}
          <div className="flex items-center gap-1.5 p-1 rounded-2xl bg-white/10 border border-white/10 text-xs">
            <button
              onClick={() => setActiveSubTab('videos')}
              className={`px-3 py-1.5 rounded-xl font-bold transition flex items-center gap-1.5 ${
                activeSubTab === 'videos'
                  ? 'bg-cyan-500 text-slate-950 shadow-md'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Video className="w-3.5 h-3.5" />
              <span>فيديوهات الشرح ({studentVideos.length})</span>
            </button>

            <button
              onClick={() => setActiveSubTab('exams')}
              className={`px-3 py-1.5 rounded-xl font-bold transition flex items-center gap-1.5 ${
                activeSubTab === 'exams'
                  ? 'bg-cyan-500 text-slate-950 shadow-md'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <FileQuestion className="w-3.5 h-3.5" />
              <span>أسئلة سابقة ({studentPastExams.length})</span>
            </button>

            <button
              onClick={() => setActiveSubTab('teachers')}
              className={`px-3 py-1.5 rounded-xl font-bold transition flex items-center gap-1.5 ${
                activeSubTab === 'teachers'
                  ? 'bg-cyan-500 text-slate-950 shadow-md'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <span>🌹 كادر الأساتذة</span>
            </button>
          </div>
        </div>
      </div>

      {/* Subject Filter Bar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        <button
          onClick={() => setSelectedSubjectFilter('all')}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition border ${
            selectedSubjectFilter === 'all'
              ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/50'
              : 'bg-white/5 text-slate-400 border-white/10 hover:bg-white/10'
          }`}
        >
          جميع المواد
        </button>
        {subjects.map((sub) => (
          <button
            key={sub.id}
            onClick={() => setSelectedSubjectFilter(sub.id)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition border ${
              selectedSubjectFilter === sub.id
                ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/50'
                : 'bg-white/5 text-slate-400 border-white/10 hover:bg-white/10'
            }`}
          >
            {sub.name}
          </button>
        ))}
      </div>

      {/* ================= TAB 1: YOUTUBE VIDEO LESSONS ================= */}
      {activeSubTab === 'videos' && (
        <div className="space-y-4">
          {/* Active Embedded Player if a video is clicked */}
          {selectedVideo && (
            <div className="rounded-3xl border border-cyan-500/40 bg-slate-900/90 p-4 shadow-2xl backdrop-blur-2xl animate-in zoom-in-95 duration-200">
              <div className="flex items-center justify-between pb-3 mb-3 border-b border-white/10">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-xl bg-red-600 text-white">
                    <Play className="w-4 h-4 fill-white" />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-white">{selectedVideo.title}</h3>
                    <p className="text-xs text-cyan-300">
                      {selectedVideo.subjectName} • إعداد: {selectedVideo.teacherName}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedVideo(null)}
                  className="px-3 py-1 rounded-xl bg-white/10 hover:bg-white/20 text-slate-300 text-xs font-bold transition"
                >
                  إغلاق المشغل ✕
                </button>
              </div>

              {/* YouTube IFrame Embed Container */}
              <div className="relative aspect-video w-full rounded-2xl overflow-hidden shadow-2xl border border-white/10 bg-black">
                <iframe
                  src={`https://www.youtube.com/embed/${selectedVideo.youtubeVideoId}?autoplay=1&rel=0`}
                  title={selectedVideo.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="absolute inset-0 w-full h-full"
                />
              </div>

              <p className="mt-3 text-xs text-slate-300 leading-relaxed bg-white/5 p-3 rounded-2xl border border-white/10">
                {selectedVideo.description}
              </p>
            </div>
          )}

          {/* Videos Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {studentVideos.length === 0 ? (
              <div className="col-span-2 p-10 rounded-3xl bg-white/5 border border-white/10 text-center text-xs text-slate-400">
                لا توجد شروحات فيديوية مرفوعة لهذه المادة حالياً.
              </div>
            ) : (
              studentVideos.map((vid) => (
                <div
                  key={vid.id}
                  className="rounded-3xl border border-white/15 bg-slate-900/80 overflow-hidden shadow-xl backdrop-blur-xl hover:border-cyan-500/40 transition group flex flex-col justify-between"
                >
                  <div>
                    {/* Video Thumbnail with YouTube Play Badge */}
                    <div
                      onClick={() => setSelectedVideo(vid)}
                      className="relative aspect-video w-full overflow-hidden cursor-pointer bg-slate-800"
                    >
                      <img
                        src={`https://img.youtube.com/vi/${vid.youtubeVideoId}/hqdefault.jpg`}
                        alt={vid.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                      />
                      <div className="absolute inset-0 bg-black/40 flex items-center justify-center group-hover:bg-black/20 transition">
                        <div className="w-12 h-12 rounded-full bg-red-600/90 text-white flex items-center justify-center shadow-lg group-hover:scale-110 transition">
                          <Play className="w-6 h-6 fill-white ml-0.5" />
                        </div>
                      </div>
                      {vid.duration && (
                        <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded-lg bg-black/80 text-white text-[10px] font-mono">
                          {vid.duration}
                        </span>
                      )}
                    </div>

                    {/* Meta info */}
                    <div className="p-4 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="px-2 py-0.5 rounded-lg bg-indigo-500/20 text-indigo-300 text-[10px] font-bold">
                          {vid.subjectName}
                        </span>
                        <span className="text-[10px] text-slate-400 font-mono">{vid.createdAt}</span>
                      </div>
                      <h4 className="font-bold text-sm text-white leading-snug group-hover:text-cyan-300 transition">
                        {vid.title}
                      </h4>
                      <p className="text-xs text-slate-300 line-clamp-2 leading-relaxed">
                        {vid.description}
                      </p>
                    </div>
                  </div>

                  <div className="p-4 pt-0 flex items-center justify-between border-t border-white/10 mt-2 text-xs">
                    <span className="text-slate-400 font-medium">أستاذ المادة: {vid.teacherName}</span>
                    <button
                      onClick={() => setSelectedVideo(vid)}
                      className="px-3 py-1.5 rounded-xl bg-cyan-500 hover:bg-cyan-600 text-slate-950 font-bold transition flex items-center gap-1 shadow-md"
                    >
                      <Play className="w-3.5 h-3.5 fill-slate-950" />
                      <span>تشغيل الآن</span>
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* ================= TAB 2: PAST EXAMS QUESTIONS BANK ================= */}
      {activeSubTab === 'exams' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {studentPastExams.length === 0 ? (
              <div className="col-span-2 p-10 rounded-3xl bg-white/5 border border-white/10 text-center text-xs text-slate-400">
                لا توجد نماذج أسئلة سنوات سابقة لهذه المادة حالياً.
              </div>
            ) : (
              studentPastExams.map((exam) => (
                <div
                  key={exam.id}
                  className="rounded-3xl border border-white/15 bg-slate-900/80 p-4 shadow-xl backdrop-blur-xl space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-1 rounded-xl bg-amber-500/20 text-amber-300 text-xs font-bold">
                      {exam.round} ({exam.year})
                    </span>
                    <span className="text-xs text-indigo-300 font-medium">{exam.subjectName}</span>
                  </div>

                  <h4 className="font-bold text-sm text-white">{exam.title}</h4>

                  {exam.questionText && (
                    <div className="p-3 rounded-2xl bg-white/5 border border-white/10 text-xs text-slate-200 whitespace-pre-line leading-relaxed font-sans">
                      {exam.questionText}
                    </div>
                  )}

                  {exam.imageUrl && (
                    <div
                      onClick={() => setSelectedPastExam(exam)}
                      className="relative rounded-2xl overflow-hidden border border-white/10 cursor-pointer group max-h-48"
                    >
                      <img
                        src={exam.imageUrl}
                        alt={exam.title}
                        className="w-full h-48 object-cover group-hover:scale-105 transition duration-300"
                      />
                      <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition">
                        <span className="px-3 py-1.5 rounded-xl bg-black/70 text-white text-xs font-bold">
                          تكبير ورقة الأسئلة 🔍
                        </span>
                      </div>
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-2 border-t border-white/10 text-xs text-slate-400">
                    <span>أضافها: {exam.teacherName}</span>
                    <span className="font-mono">{exam.createdAt}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* ================= TAB 3: TEACHERS & SEND ROSE ================= */}
      {activeSubTab === 'teachers' && (
        <div className="rounded-3xl border border-white/20 bg-slate-900/80 p-5 text-white shadow-xl backdrop-blur-xl">
          <div className="mb-4">
            <h3 className="font-black text-base text-white">أساتذة الصف والشكر والتقدير</h3>
            <p className="text-xs text-pink-300">
              يمكنك إهداء وردة تقديرية لأي أستاذ تعبيراً عن امتنانك لجهوده العلمية! 🌹
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {teachers.map((t) => (
              <div
                key={t.id}
                className="flex items-center justify-between p-4 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 transition"
              >
                <div className="flex items-center gap-3">
                  <img
                    src={t.avatarUrl}
                    alt={t.firstName}
                    className="w-12 h-12 rounded-full object-cover ring-2 ring-pink-400/60"
                  />
                  <div>
                    <h4 className="font-bold text-sm text-white">{t.firstName} {t.fatherName}</h4>
                    <p className="text-xs text-indigo-300">{t.specialization}</p>
                    <span className="text-xs text-pink-300 font-bold flex items-center gap-1 mt-1">
                      🌹 {t.rosesCount || 0} وردة مستلمة
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => handleSendRose(t.id)}
                  className="px-3.5 py-2.5 rounded-xl bg-gradient-to-r from-pink-500 to-rose-600 hover:from-pink-600 hover:to-rose-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-lg shadow-pink-500/25 transition active:scale-95"
                >
                  <span className="text-base">🌹</span>
                  <span>إهداء وردة</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Past Exam Modal Preview */}
      {selectedPastExam && (
        <div
          onClick={() => setSelectedPastExam(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md"
        >
          <div className="relative max-w-3xl max-h-[85vh] rounded-3xl overflow-hidden border border-white/20">
            <img
              src={selectedPastExam.imageUrl}
              alt="Past Exam Preview"
              className="w-full h-full object-contain"
            />
            <button
              onClick={() => setSelectedPastExam(null)}
              className="absolute top-3 left-3 p-2 rounded-full bg-black/70 text-white font-bold text-xs"
            >
              ✕ إغلاق
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
