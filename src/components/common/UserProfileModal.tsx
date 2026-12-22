import React, { useState } from 'react';
import {
  X,
  School,
  GraduationCap,
  Briefcase,
  HeartHandshake,
  MessageCircle,
  Sparkles,
  Phone,
  Calendar,
  CheckCircle,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { useApp } from '../../context/AppContext';
import { db } from '../../services/mockDatabase';

export const UserProfileModal: React.FC = () => {
  const {
    activeProfileUserId,
    closeUserProfile,
    users,
    stories,
    currentUser,
    setActiveTab,
    setActiveStoryModalId,
    classes,
    settings,
  } = useApp();

  const [localRosesCount, setLocalRosesCount] = useState<number | null>(null);

  if (!activeProfileUserId) return null;

  const targetUser = users.find((u) => u.id === activeProfileUserId);
  if (!targetUser) return null;

  // Check if target user has an active story
  const userStory = stories.find((s) => s.authorId === targetUser.id);
  const hasStory = !!userStory;

  const userClass = classes.find((c) => c.id === targetUser.classId);
  const roses = localRosesCount !== null ? localRosesCount : targetUser.rosesCount || 0;
  const isGivenByCurrent = (targetUser.roseGivers || []).includes(currentUser?.id || '');
  const [hasGivenRose, setHasGivenRose] = useState<boolean>(isGivenByCurrent);

  // Sync state when activeProfileUserId changes
  React.useEffect(() => {
    if (targetUser && currentUser) {
      setHasGivenRose((targetUser.roseGivers || []).includes(currentUser.id));
      setLocalRosesCount(targetUser.rosesCount || 0);
    }
  }, [targetUser?.id, currentUser?.id]);

  // Anonymous rose gift toggle handler (1 rose per user, clicking again removes the rose)
  const handleToggleRose = () => {
    if (!currentUser) return;
    const res = db.toggleRoseToUser(targetUser.id, currentUser.id);
    setLocalRosesCount(res.rosesCount);
    setHasGivenRose(res.hasGiven);
    if (res.hasGiven) {
      confetti({
        particleCount: 50,
        spread: 60,
        colors: ['#f43f5e', '#ec4899', '#fda4af'],
      });
    }
  };

  const handleStartChat = () => {
    closeUserProfile();
    setActiveTab('messages');
  };

  const handleOpenStory = () => {
    if (userStory) {
      closeUserProfile();
      setActiveStoryModalId(userStory.id);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-in fade-in duration-150">
      <div className="relative w-full max-w-md rounded-3xl border border-white/20 bg-slate-900/95 p-5 text-white shadow-2xl backdrop-blur-2xl">
        {/* Close Button */}
        <button
          onClick={closeUserProfile}
          className="absolute top-4 left-4 p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white transition"
          title="إغلاق"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Profile Card Header */}
        <div className="flex flex-col items-center text-center pt-2">
          {/* Avatar with glowing ring if story is available */}
          <div className="relative mb-3 group">
            <div
              onClick={hasStory ? handleOpenStory : undefined}
              className={`relative cursor-pointer transition transform group-hover:scale-105 ${
                hasStory ? 'cursor-pointer' : ''
              }`}
              title={hasStory ? 'اضغط لمشاهدة قصة المستخدم' : ''}
            >
              {/* Glowing Story Ring */}
              {hasStory ? (
                <div className="absolute -inset-1 rounded-full bg-gradient-to-tr from-amber-400 via-rose-500 to-indigo-500 animate-spin-slow blur-xs" />
              ) : (
                <div className="absolute -inset-0.5 rounded-full bg-white/15" />
              )}

              <img
                src={targetUser.avatarUrl}
                alt={targetUser.firstName}
                className={`relative w-20 h-20 rounded-full object-cover border-2 ${
                  hasStory ? 'border-slate-900 ring-2 ring-rose-400 shadow-[0_0_15px_rgba(244,63,94,0.6)]' : 'border-white/20'
                }`}
              />
            </div>

            {hasStory && (
              <span
                onClick={handleOpenStory}
                className="absolute -bottom-1 inset-x-0 mx-auto w-max px-2 py-0.5 rounded-full bg-rose-600 text-[9px] font-black text-white shadow-md cursor-pointer hover:bg-rose-500 transition"
              >
                يوجد قصة 📸
              </span>
            )}
          </div>

          {/* 4-part User Name */}
          <h3 className="text-base sm:text-lg font-black text-white">
            {targetUser.firstName} {targetUser.fatherName} {targetUser.grandfatherName} {targetUser.greatGrandfatherName || ''}
          </h3>

          {/* Role badge */}
          <div className="mt-1 flex items-center gap-1.5 justify-center">
            {targetUser.role === 'principal' && (
              <span className="px-2.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-xs font-bold">
                مدير المدرسة
              </span>
            )}
            {targetUser.role === 'teacher' && (
              <span className="px-2.5 py-0.5 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30 text-xs font-bold">
                {targetUser.specialization || 'أستاذ المادة'}
              </span>
            )}
            {targetUser.role === 'parent' && (
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-bold">
                ولي أمر طالب
              </span>
            )}
            {targetUser.role === 'student' && (
              <span className="px-2.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 text-xs font-bold">
                طالب • {userClass?.name || 'الصف الأول'} ({targetUser.section || 'أ'})
              </span>
            )}
            {targetUser.role === 'programmer' && (
              <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-400/40 text-xs font-black">
                مبرمج النظام السيادي KAZ
              </span>
            )}
          </div>

          {/* School Badge */}
          <p className="text-xs text-slate-300 mt-1 flex items-center gap-1">
            <School className="w-3.5 h-3.5 text-indigo-400" />
            <span>{settings.schoolName}</span>
          </p>
        </div>

        {/* Anonymous Rose Like Button with 1-rose limit & toggle retraction */}
        <div className="mt-4 p-3 rounded-2xl bg-gradient-to-r from-pink-500/10 via-rose-500/10 to-pink-500/10 border border-pink-500/25 flex items-center justify-between gap-2">
          <div className="text-right">
            <span className="text-xs font-bold text-white block">إعجاب وتقدير بالورد 🌹</span>
            <span className="text-[10px] text-pink-200 block">
              {hasGivenRose
                ? 'لقد أهديت وردة لهذا الحساب (اضغط مرة أخرى لإلغائها)'
                : 'لكل مستخدم وردة واحدة فقط (إعجاب مجهول الهوية)'}
            </span>
          </div>

          <button
            onClick={handleToggleRose}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-extrabold shadow-md active:scale-95 transition ${
              hasGivenRose
                ? 'bg-gradient-to-r from-rose-600 to-red-600 text-white ring-2 ring-rose-400 shadow-rose-600/40'
                : 'bg-gradient-to-r from-pink-500 to-rose-600 hover:from-pink-600 hover:to-rose-700 text-white shadow-pink-500/30'
            }`}
            title={hasGivenRose ? 'اضغط لسحب الوردة' : 'اضغط لإهداء وردة'}
          >
            <span className="text-sm">🌹</span>
            <span>{roses}</span>
            <span className="text-[10px] opacity-90 mr-0.5">
              {hasGivenRose ? '(مهداة ✓)' : '(إهداء)'}
            </span>
          </button>
        </div>

        {/* Action Buttons */}
        <div className="mt-4 grid grid-cols-2 gap-2">
          <button
            onClick={handleStartChat}
            className="py-2.5 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-md shadow-indigo-600/20 transition"
          >
            <MessageCircle className="w-4 h-4" />
            <span>مراسلة مباشرة</span>
          </button>

          {hasStory ? (
            <button
              onClick={handleOpenStory}
              className="py-2.5 px-3 rounded-xl bg-gradient-to-r from-rose-500 to-purple-600 hover:brightness-110 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-md shadow-rose-500/20 transition"
            >
              <Sparkles className="w-4 h-4" />
              <span>مشاهدة القصة 📸</span>
            </button>
          ) : (
            <button
              onClick={closeUserProfile}
              className="py-2.5 px-3 rounded-xl bg-white/10 hover:bg-white/15 text-slate-300 text-xs font-bold transition"
            >
              إغلاق الملف
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
