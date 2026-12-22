import React, { useState } from 'react';
import { Bell, Menu, Plus, School, Check, ChevronDown, User as UserIcon } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { db } from '../../services/mockDatabase';
import { PWAInstallButton } from './PWAInstallButton';

interface TopBarProps {
  onOpenAddChildModal?: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({ onOpenAddChildModal }) => {
  const {
    currentUser,
    setIsDrawerOpen,
    setIsNotificationsOpen,
    unreadNotificationsCount,
    settings,
    selectedChildId,
    setSelectedChildId,
    classes,
    markAllNotificationsAsRead,
  } = useApp();

  const [isChildrenSpread, setIsChildrenSpread] = useState(false);

  // If current user is parent, get their linked children
  const isParent = currentUser?.role === 'parent';
  const children = isParent && currentUser ? db.getChildrenForParent(currentUser.id) : [];

  const selectedChild = children.find((c) => c.id === selectedChildId) || children[0];
  const unselectedChildren = children.filter((c) => c.id !== selectedChild?.id);
  const selectedChildClass = classes.find((c) => c.id === selectedChild?.classId);

  // Two-part name
  const twoPartName = currentUser
    ? `${currentUser.firstName} ${currentUser.fatherName}`
    : 'زائر';

  return (
    <div className="w-full px-2 sm:px-4 pt-1">
      {/* Floating Detached Glassmorphic Top Bar - Minimized Height & Border-only Glow Flash */}
      <div
        className={`relative mx-auto max-w-5xl rounded-2xl border px-3 py-1.5 backdrop-blur-2xl transition-all duration-500 ${
          unreadNotificationsCount > 0
            ? 'animate-border-glow bg-slate-900/95'
            : 'border-white/20 bg-slate-900/90 shadow-[0_8px_30px_rgba(0,0,0,0.35)]'
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          {/* ================= RIGHT SECTION (in RTL) ================= */}
          {isParent ? (
            /* PARENT SPECIAL VIEW: Stacked Circular Children Avatars with Selected Child Info Beside */
            <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
              {/* Children Circular Avatar Stack (صورة الطالب المختار متكدسة خلفها صور باقي الطلبة الأبناء) */}
              <div className="relative flex-shrink-0">
                <div className="flex items-center select-none">
                  {/* Front: Selected Student Avatar with Glowing Emerald Ring */}
                  <button
                    type="button"
                    onClick={() => setIsChildrenSpread(!isChildrenSpread)}
                    className="relative z-30 h-9 w-9 sm:h-9.5 sm:w-9.5 rounded-full ring-2 ring-emerald-400 ring-offset-2 ring-offset-slate-900 bg-slate-900 shadow-[0_0_14px_rgba(52,211,153,0.7)] hover:scale-105 transition flex-shrink-0 cursor-pointer overflow-hidden focus:outline-none"
                    title={`الطالب المختار: ${selectedChild?.firstName} (اضغط لفتح القائمة)`}
                  >
                    <img
                      src={
                        selectedChild?.avatarUrl ||
                        'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150'
                      }
                      alt={selectedChild?.firstName}
                      className="h-full w-full object-cover"
                    />
                  </button>

                  {/* Behind: Sibling children stacked directly behind in a row with negative margin */}
                  {unselectedChildren.map((child, idx) => (
                    <button
                      key={child.id}
                      type="button"
                      onClick={() => {
                        setSelectedChildId(child.id);
                        setIsChildrenSpread(false);
                      }}
                      style={{ zIndex: 20 - idx }}
                      className="-mr-3 sm:-mr-3.5 relative h-7.5 w-7.5 sm:h-8 sm:w-8 rounded-full border-2 border-slate-900 ring-1 ring-white/20 shadow-md overflow-hidden opacity-85 hover:opacity-100 hover:scale-110 hover:z-40 transition flex-shrink-0 cursor-pointer focus:outline-none"
                      title={`اضغط لاختيار ${child.firstName}`}
                    >
                      <img
                        src={child.avatarUrl}
                        alt={child.firstName}
                        className="h-full w-full object-cover"
                      />
                    </button>
                  ))}
                </div>

                {/* Badge showing multiple children count */}
                {children.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setIsChildrenSpread(!isChildrenSpread)}
                    className="absolute -bottom-1 -left-1 z-40 flex h-4 w-4 items-center justify-center rounded-full bg-emerald-600 text-[9px] font-black text-white border border-slate-900 shadow hover:scale-110 transition"
                    title="عدد الأبناء"
                  >
                    {children.length}
                  </button>
                )}

                {/* Unpacked Children List Dropdown (يفك تكديس صورهم الواحدة فوق الأخرى) */}
                {isChildrenSpread && (
                  <div className="absolute top-11 right-0 z-50 w-64 rounded-2xl border border-indigo-500/40 bg-slate-900/95 p-2 shadow-2xl backdrop-blur-2xl animate-in zoom-in-95 duration-150">
                    <div className="flex items-center justify-between px-2 py-1 border-b border-white/10 mb-1.5 text-[11px] text-slate-400">
                      <span className="font-bold text-white">الأبناء المسجلون:</span>
                      <button
                        onClick={() => setIsChildrenSpread(false)}
                        className="text-slate-400 hover:text-white"
                      >
                        ✕
                      </button>
                    </div>

                    {/* Unstacked Vertical List (واحدة فوق الأخرى) */}
                    <div className="space-y-1 max-h-56 overflow-y-auto">
                      {children.map((child) => {
                        const isSelected = child.id === selectedChildId;
                        const cClass = classes.find((c) => c.id === child.classId);
                        return (
                          <button
                            key={child.id}
                            onClick={() => {
                              setSelectedChildId(child.id);
                              setIsChildrenSpread(false);
                            }}
                            className={`w-full flex items-center justify-between p-2 rounded-xl transition text-right ${
                              isSelected
                                ? 'bg-emerald-500/20 border border-emerald-500/40'
                                : 'hover:bg-white/10 border border-transparent'
                            }`}
                          >
                            <div className="flex items-center gap-2 overflow-hidden">
                              <img
                                src={child.avatarUrl}
                                alt={child.firstName}
                                className={`w-8 h-8 rounded-full object-cover border ${
                                  isSelected ? 'border-emerald-400' : 'border-white/30'
                                }`}
                              />
                              <div className="truncate">
                                <span className="block text-xs font-bold text-white truncate">
                                  {child.firstName} {child.fatherName}
                                </span>
                                <span className="block text-[10px] text-emerald-300 truncate">
                                  {settings.schoolName} • {cClass?.name || 'الصف الأول'} ({child.section || 'أ'})
                                </span>
                              </div>
                            </div>

                            {isSelected && (
                              <span className="flex-shrink-0 p-1 rounded-full bg-emerald-500 text-white">
                                <Check className="w-3 h-3" />
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {/* Add child button inside unpacked dropdown */}
                    {onOpenAddChildModal && (
                      <button
                        onClick={() => {
                          setIsChildrenSpread(false);
                          onOpenAddChildModal();
                        }}
                        className="mt-2 w-full flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-xl bg-indigo-500/20 hover:bg-indigo-500/30 border border-indigo-500/40 text-indigo-300 text-xs font-bold transition"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>إضافة ابن/ابنة جديد</span>
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Selected Child Full Info Beside the Circular Stack - Display Complete Text without Cutoffs */}
              <div
                onClick={() => setIsChildrenSpread(!isChildrenSpread)}
                className="flex flex-col justify-center cursor-pointer min-w-0 flex-1 py-0.5"
              >
                <div className="flex items-center gap-1 flex-wrap">
                  <span className="text-xs sm:text-sm font-black text-white whitespace-normal leading-snug">
                    {selectedChild
                      ? `${selectedChild.firstName} ${selectedChild.fatherName} ${selectedChild.grandfatherName}`
                      : 'لا يوجد أبناء مرتبطين'}
                  </span>
                  {children.length > 1 && (
                    <ChevronDown className="w-3.5 h-3.5 text-slate-400 flex-shrink-0 inline" />
                  )}
                </div>
                <div className="text-[10px] sm:text-[11px] text-emerald-300 font-medium whitespace-normal leading-tight mt-0.5">
                  {selectedChild
                    ? `${settings.schoolName} • ${selectedChildClass?.name || 'الصف الأول'} (${selectedChild.section || 'أ'})`
                    : 'اضغط لإضافة ابن'}
                </div>
              </div>

              {/* Small Parent Indicator Tag */}
              <button
                onClick={() => setIsDrawerOpen(true)}
                className="hidden md:flex items-center gap-1.5 pr-2 mr-1 border-r border-white/10 text-[10px] text-slate-300 hover:text-white"
                title="الملف الشخصي لولي الأمر"
              >
                <img
                  src={currentUser?.avatarUrl}
                  alt={twoPartName}
                  className="w-5 h-5 rounded-full object-cover"
                />
                <span className="truncate max-w-[80px]">({currentUser.firstName})</span>
              </button>
            </div>
          ) : (
            /* NON-PARENT VIEW (Teacher, Student, Principal, Programmer) */
            <div className="flex items-center gap-2.5 min-w-0">
              <div
                className="relative cursor-pointer transition-transform hover:scale-105 flex-shrink-0"
                onClick={() => setIsDrawerOpen(true)}
              >
                <div className="absolute -inset-0.5 rounded-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 opacity-80 blur-xs animate-pulse" />
                <img
                  src={
                    currentUser?.avatarUrl ||
                    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'
                  }
                  alt={twoPartName}
                  className="relative h-8 w-8 rounded-full object-cover ring-2 ring-indigo-400 ring-offset-1 ring-offset-slate-900"
                />
              </div>

              <div className="flex flex-col min-w-0 flex-1 justify-center">
                <div className="flex items-center gap-1 flex-wrap">
                  <span className="text-xs sm:text-sm font-extrabold text-white whitespace-normal leading-snug">
                    {twoPartName}
                  </span>
                  {currentUser?.role === 'programmer' && (
                    <span className="rounded bg-amber-400/20 px-1 py-0.2 text-[9px] font-black text-amber-300 border border-amber-400/40">
                      KAZ
                    </span>
                  )}
                </div>
                <div className="text-[10px] sm:text-[11px] text-indigo-300 font-medium whitespace-normal leading-tight mt-0.5">
                  {currentUser?.role === 'principal' && 'مدير المدرسة'}
                  {currentUser?.role === 'teacher' && `${currentUser.specialization || 'أستاذ المادة'}`}
                  {currentUser?.role === 'student' && `${currentUser.section ? `الصف الأول شعبة (${currentUser.section})` : 'طالب'}`}
                  {currentUser?.role === 'programmer' && 'المبرمج والمدير العام'}
                </div>
              </div>
            </div>
          )}

          {/* ================= CENTER: School Name Badge ================= */}
          <div className="hidden lg:flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-2.5 py-1 backdrop-blur-md flex-shrink-0">
            <School className="h-3.5 w-3.5 text-indigo-400" />
            <span className="text-[11px] font-bold text-slate-100 max-w-[170px] truncate">
              {settings.schoolName}
            </span>
          </div>

          {/* ================= LEFT SECTION (in RTL): Install + Bell + Drawer ================= */}
          <div className="flex items-center gap-1.5 flex-shrink-0">
            <PWAInstallButton variant="compact" />
            {/* Animated Vibrating Bell */}
            <button
              onClick={() => {
                setIsNotificationsOpen(true);
                markAllNotificationsAsRead();
              }}
              className="relative rounded-xl border border-white/10 bg-white/5 p-1.5 text-slate-200 hover:bg-white/15 hover:text-white transition group focus:outline-none"
              title="الإشعارات والتنبيهات"
            >
              <Bell className="h-4 w-4 text-amber-300 transition-transform duration-300 group-hover:rotate-12 animate-[wiggle_1.5s_ease-in-out_infinite]" />
              {unreadNotificationsCount > 0 && (
                <span className="absolute -top-1 -left-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-rose-500 text-[8px] font-black text-white shadow-md animate-bounce">
                  {unreadNotificationsCount}
                </span>
              )}
            </button>

            {/* Hamburger 3-line Menu */}
            <button
              onClick={() => setIsDrawerOpen(true)}
              className="rounded-xl border border-white/10 bg-indigo-500/20 p-1.5 text-indigo-300 hover:bg-indigo-500/30 hover:text-white transition focus:outline-none"
              title="القائمة الجانبية والإعدادات"
            >
              <Menu className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
