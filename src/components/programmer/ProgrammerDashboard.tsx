import React, { useState } from 'react';
import {
  Cpu,
  CheckCircle2,
  XCircle,
  Database,
  Megaphone,
  UserCheck,
  RefreshCw,
  Sliders,
  ChevronUp,
  Wand2,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { useApp } from '../../context/AppContext';
import { db } from '../../services/mockDatabase';
import { User } from '../../types';
import { InspirationImageStudio } from './InspirationImageStudio';

export const ProgrammerDashboard: React.FC = () => {
  const {
    currentUser,
    users,
    classes,
    attendance,
    leaves,
    grades,
    homework,
    timetable,
    posts,
    setCurrentUser,
  } = useApp();

  // Approvals filter: Principal & Teacher pending requests
  const pendingPrincipalRequests = users.filter(
    (u) => u.role === 'principal' && u.status === 'pending'
  );
  const pendingTeacherRequests = users.filter(
    (u) => u.role === 'teacher' && u.status === 'pending'
  );

  // Broadcast Announcement State
  const [broadcastTitle, setBroadcastTitle] = useState('');
  const [broadcastContent, setBroadcastContent] = useState('');
  const [broadcastTarget, setBroadcastTarget] = useState<'all' | 'teachers' | 'parents' | 'students'>('all');
  const [isBroadcastUrgent, setIsBroadcastUrgent] = useState(true);

  // Handle Approvals
  const handleApprove = (userId: string) => {
    db.setAccountStatus(userId, 'approved');
    confetti({ particleCount: 50, spread: 60 });
  };

  const handleReject = (userId: string) => {
    db.setAccountStatus(userId, 'rejected');
  };

  // Handle Send Broadcast
  const handleSendBroadcast = (e: React.FormEvent) => {
    e.preventDefault();
    if (!broadcastTitle.trim() || !currentUser) return;

    db.addAnnouncement({
      authorId: currentUser.id,
      authorName: `المبرمج الرئيسي (Kaz - System Admin)`,
      authorRole: 'programmer',
      targetAudience: broadcastTarget,
      title: broadcastTitle.trim(),
      content: broadcastContent.trim(),
      isUrgent: isBroadcastUrgent,
    });

    setBroadcastTitle('');
    setBroadcastContent('');
    confetti({ particleCount: 70, spread: 70 });
  };

  // God Mode: Impersonate any user
  const handleImpersonate = (user: User) => {
    setCurrentUser(user);
    confetti({ particleCount: 40, spread: 50 });
  };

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
      id: 'approvals',
      title: 'موافقات السيادة',
      subtext: 'اعتماد المدراء والأساتذة',
      icon: UserCheck,
      gradient: 'from-purple-600 via-indigo-700 to-violet-800',
      shadow: 'shadow-purple-500/30',
      badgeText: `${pendingPrincipalRequests.length + pendingTeacherRequests.length} طلب`,
    },
    {
      id: 'inspiration_studio',
      title: 'استوديو الإلهام',
      subtext: 'تخصيص صور المركزية بالذكاء الاصطناعي',
      icon: Wand2,
      gradient: 'from-pink-600 via-rose-700 to-fuchsia-800',
      shadow: 'shadow-pink-500/30',
      badgeText: 'AI Studio',
    },
    {
      id: 'godmode',
      title: 'وضع السيادة',
      subtext: 'انتحال الشخصيات والتحكم',
      icon: Cpu,
      gradient: 'from-red-600 via-rose-700 to-orange-800',
      shadow: 'shadow-red-500/30',
      badgeText: 'Root Access',
    },
    {
      id: 'broadcast',
      title: 'الإعمام السيادي',
      subtext: 'إرسال تعميم مباشر شامل',
      icon: Megaphone,
      gradient: 'from-amber-600 via-amber-700 to-orange-800',
      shadow: 'shadow-amber-500/30',
      badgeText: 'بث شامل',
    },
    {
      id: 'database',
      title: 'قاعدة البيانات',
      subtext: 'فاحص الجداول والمزامنة',
      icon: Database,
      gradient: 'from-emerald-600 via-teal-700 to-emerald-800',
      shadow: 'shadow-emerald-500/30',
      badgeText: 'Live DB',
    },
  ];

  // State to track which apps are currently expanded into full cards (ordered by unstacking time)
  // Default unstacked: 'approvals' and 'godmode'
  const [expandedAppIds, setExpandedAppIds] = useState<string[]>(['approvals', 'godmode']);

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
      case 'approvals':
        return (
          <div className="mt-3.5 space-y-3 text-xs">
            <div className="p-2.5 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-300 flex items-center justify-between">
              <span>حسابات مدراء المدارس تتطلب موافقة المبرمج حصرياً لتفويض الصلاحيات الإدارية</span>
              <span className="font-mono text-[11px] text-slate-300">
                {pendingPrincipalRequests.length + pendingTeacherRequests.length} طلب معلق
              </span>
            </div>

            {pendingPrincipalRequests.length === 0 && pendingTeacherRequests.length === 0 ? (
              <p className="text-xs text-slate-400 p-4 text-center bg-white/5 rounded-2xl">
                لا توجد طلبات معلقة حالياً، جميع الحسابات تمت مراجعتها واعتمادها ✓
              </p>
            ) : (
              <div className="space-y-3">
                {/* Principals */}
                {pendingPrincipalRequests.map((p) => (
                  <div
                    key={p.id}
                    className="p-4 rounded-2xl border border-purple-500/40 bg-purple-500/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                  >
                    <div className="flex items-center gap-3">
                      <img src={p.avatarUrl} alt="" className="w-12 h-12 rounded-full object-cover ring-2 ring-purple-400" />
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-bold text-sm text-white">
                            {p.firstName} {p.fatherName} {p.grandfatherName} {p.greatGrandfatherName}
                          </h4>
                          <span className="px-2 py-0.5 rounded-lg bg-purple-500/30 text-purple-300 font-bold text-[10px]">
                            طلب حساب مدير مدرسة
                          </span>
                        </div>
                        <p className="text-slate-300 mt-0.5">
                          اسم الأم: {p.motherName} {p.motherFatherName} • هاتف: {p.phoneNumber}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleApprove(p.id)}
                        className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold transition active:scale-95"
                      >
                        موافقة واعتماد المدير ✓
                      </button>
                      <button
                        onClick={() => handleReject(p.id)}
                        className="px-3.5 py-2 rounded-xl bg-rose-500/20 text-rose-300 font-bold hover:bg-rose-500/30 transition active:scale-95"
                      >
                        رفض
                      </button>
                    </div>
                  </div>
                ))}

                {/* Teachers */}
                {pendingTeacherRequests.map((t) => (
                  <div
                    key={t.id}
                    className="p-4 rounded-2xl border border-indigo-500/40 bg-indigo-500/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                  >
                    <div className="flex items-center gap-3">
                      <img src={t.avatarUrl} alt="" className="w-12 h-12 rounded-full object-cover ring-2 ring-indigo-400" />
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-bold text-sm text-white">
                            {t.firstName} {t.fatherName} {t.grandfatherName} {t.greatGrandfatherName}
                          </h4>
                          <span className="px-2 py-0.5 rounded-lg bg-indigo-500/30 text-indigo-300 font-bold text-[10px]">
                            طلب حساب أستاذ
                          </span>
                        </div>
                        <p className="text-slate-300 mt-0.5">
                          التخصص: {t.specialization} • الهاتف: {t.phoneNumber}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleApprove(t.id)}
                        className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold transition active:scale-95"
                      >
                        موافقة واعتماد المعلم ✓
                      </button>
                      <button
                        onClick={() => handleReject(t.id)}
                        className="px-3.5 py-2 rounded-xl bg-rose-500/20 text-rose-300 font-bold hover:bg-rose-500/30 transition active:scale-95"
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

      case 'inspiration_studio':
        return (
          <div className="mt-3.5 space-y-3">
            <InspirationImageStudio />
          </div>
        );

      case 'godmode':
        return (
          <div className="mt-3.5 space-y-3 text-xs">
            <div className="p-2.5 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-300 flex items-center justify-between">
              <span>بصفتك مبرمج النظام، يمكنك تجربة المنصة وانتحال هوية أي أستاذ، مدير، طالب، أو ولي أمر</span>
              <span className="font-mono text-[11px] text-slate-300">{users.length} مستخدم</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {users
                .filter((u) => u.id !== currentUser?.id && u.status === 'approved')
                .map((u) => (
                  <div
                    key={u.id}
                    className="p-3.5 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between gap-2 hover:border-amber-400/50 transition"
                  >
                    <div className="flex items-center gap-2.5">
                      <img src={u.avatarUrl} alt="" className="w-9 h-9 rounded-full object-cover border border-white/20" />
                      <div>
                        <h4 className="font-bold text-white text-xs">{u.firstName} {u.fatherName}</h4>
                        <span className="text-[10px] text-amber-300 font-medium">
                          {u.role === 'principal' && 'مدير'}
                          {u.role === 'teacher' && 'أستاذ'}
                          {u.role === 'parent' && 'ولي أمر'}
                          {u.role === 'student' && 'طالب'}
                        </span>
                      </div>
                    </div>

                    <button
                      onClick={() => handleImpersonate(u)}
                      className="px-2.5 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 font-bold transition text-[11px] active:scale-95"
                    >
                      تقمص الحساب
                    </button>
                  </div>
                ))}
            </div>
          </div>
        );

      case 'broadcast':
        return (
          <div className="mt-3.5 space-y-3 max-w-xl mx-auto text-xs">
            <form onSubmit={handleSendBroadcast} className="space-y-3.5">
              <div>
                <label className="block text-slate-300 mb-1">الجهة المستهدفة للإعمام السيادي:</label>
                <select
                  value={broadcastTarget}
                  onChange={(e) => setBroadcastTarget(e.target.value as any)}
                  className="w-full p-2.5 rounded-xl bg-slate-800 border border-white/20 text-white font-bold"
                >
                  <option value="all">عام لجميع مستخدمي النظام (طلبة، كادر، أولياء أمور)</option>
                  <option value="teachers">للكادر التدريسي فقط</option>
                  <option value="parents">لأولياء الأمور فقط</option>
                  <option value="students">للطلبة فقط</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-300 mb-1">عنوان الإعمام:</label>
                <input
                  type="text"
                  value={broadcastTitle}
                  onChange={(e) => setBroadcastTitle(e.target.value)}
                  placeholder="مثال: تحديث أمني وتفعيل ميزة بصمة الإصبع"
                  className="w-full p-2.5 rounded-xl bg-white/10 border border-white/20 text-white font-bold"
                  required
                />
              </div>

              <div>
                <label className="block text-slate-300 mb-1">نص وتفاصيل الإعمام السيادي:</label>
                <textarea
                  rows={4}
                  value={broadcastContent}
                  onChange={(e) => setBroadcastContent(e.target.value)}
                  placeholder="اكتب التوجيهات البرمجية أو النظامية بالتفصيل..."
                  className="w-full p-2.5 rounded-xl bg-white/10 border border-white/20 text-white leading-relaxed"
                  required
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="kazUrg"
                  checked={isBroadcastUrgent}
                  onChange={(e) => setIsBroadcastUrgent(e.target.checked)}
                  className="rounded text-amber-500"
                />
                <label htmlFor="kazUrg" className="text-slate-200 font-bold cursor-pointer">
                  تمييز كإعمام عاجل ذو أولوية سيادية (لون أحمر بارز في الشريط)
                </label>
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-slate-950 font-black text-sm shadow-xl shadow-amber-500/20 transition active:scale-95"
              >
                بث الإعمام السيادي الآن ⚡
              </button>
            </form>
          </div>
        );

      case 'database':
        return (
          <div className="mt-3.5 space-y-4 text-xs">
            <div className="flex items-center justify-between pb-2 border-b border-white/10">
              <div>
                <h4 className="font-bold text-white text-sm">فاحص جداول وسجلات قاعدة البيانات الحية</h4>
                <p className="text-[11px] text-cyan-300">مراقبة الجداول والصفوف وحالة التزامن الحي</p>
              </div>
              <button
                onClick={() => {
                  if (confirm('إعادة ضبط كافة الجداول إلى حالتها الأصلية؟')) {
                    db.resetToDefaults();
                    window.location.reload();
                  }
                }}
                className="px-3 py-1.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/30 text-xs font-bold transition flex items-center gap-1.5 active:scale-95"
              >
                <RefreshCw className="w-3.5 h-3.5" /> إعادة الضبط الافتراضي
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10">
                <span className="text-slate-400 block mb-1">جدول المستخدمين (users)</span>
                <span className="font-mono text-xl font-bold text-amber-400">{users.length} صف</span>
              </div>
              <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10">
                <span className="text-slate-400 block mb-1">جدول الحضور (attendance)</span>
                <span className="font-mono text-xl font-bold text-emerald-400">{attendance.length} صف</span>
              </div>
              <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10">
                <span className="text-slate-400 block mb-1">جدول الإجازات (leaves)</span>
                <span className="font-mono text-xl font-bold text-cyan-400">{leaves.length} صف</span>
              </div>
              <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10">
                <span className="text-slate-400 block mb-1">جدول الدرجات (grades)</span>
                <span className="font-mono text-xl font-bold text-indigo-400">{grades.length} صف</span>
              </div>
              <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10">
                <span className="text-slate-400 block mb-1">جدول الواجبات (homework)</span>
                <span className="font-mono text-xl font-bold text-purple-400">{homework.length} صف</span>
              </div>
              <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10">
                <span className="text-slate-400 block mb-1">جدول الحصص (timetable)</span>
                <span className="font-mono text-xl font-bold text-pink-400">{timetable.length} صف</span>
              </div>
              <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10">
                <span className="text-slate-400 block mb-1">جدول الصفوف (classes)</span>
                <span className="font-mono text-xl font-bold text-teal-400">{classes.length} صف</span>
              </div>
              <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10">
                <span className="text-slate-400 block mb-1">جدول المنشورات (posts)</span>
                <span className="font-mono text-xl font-bold text-rose-400">{posts.length} صف</span>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="space-y-3.5 pb-20">
      {/* Programmer Banner (Kaz) */}
      <div className="rounded-3xl border border-amber-500/40 bg-gradient-to-r from-slate-950 via-slate-900 to-indigo-950 p-5 text-white shadow-2xl backdrop-blur-2xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-amber-500/20 text-amber-400 border border-amber-500/40 shadow-[0_0_15px_rgba(245,158,11,0.5)]">
              <Cpu className="w-8 h-8" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-black text-white">لوحة السيادة والتحكم البرمجي الأعلى</h2>
                <span className="px-2 py-0.5 rounded-lg bg-amber-400 text-slate-950 font-black text-[10px]">
                  KAZ - SOVEREIGN
                </span>
              </div>
              <p className="text-xs text-amber-200 mt-0.5 font-mono">
                المسؤول: {currentUser?.firstName} (username: kaz) • قاعدة بيانات متكاملة
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* ================= PHONE APPS BOARD (مربعات تطبيقات السيادة) ================= */}
      {/* 5 Distinct mobile app icons. Clicking an app expands/unstacks it like ParentDashboard! */}
      <div className="rounded-3xl border border-white/20 bg-slate-900/90 p-3 sm:p-4 text-white shadow-2xl backdrop-blur-2xl">
        <div className="flex items-center justify-between pb-2 mb-2 border-b border-white/10 text-xs">
          <span className="font-bold text-slate-200 flex items-center gap-1.5">
            <span>تطبيقات الإدارة البرمجية والسيادة:</span>
            <span className="text-amber-400 font-extrabold">{currentUser?.firstName} (Kaz Root)</span>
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
              className="text-[10px] text-amber-300 hover:text-white px-2 py-0.5 rounded-lg bg-white/5 hover:bg-white/10 transition"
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
                    <span className="absolute -bottom-1 inset-x-0 mx-auto w-2 h-2 rounded-full bg-amber-400 ring-2 ring-slate-900 shadow" />
                  )}
                </div>

                {/* App Label */}
                <span
                  className={`text-[11px] sm:text-xs font-bold mt-1.5 text-center leading-tight transition ${
                    isExpanded ? 'text-amber-400 font-extrabold' : 'text-slate-200'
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
    </div>
  );
};
