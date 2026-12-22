import React, { useState } from 'react';
import {
  X,
  User as UserIcon,
  Sun,
  Moon,
  Fingerprint,
  Send,
  HelpCircle,
  Settings as SettingsIcon,
  LogOut,
  Users,
  Shield,
  GraduationCap,
  Briefcase,
  HeartHandshake,
  Check,
  RefreshCw,
  Phone,
  Calendar,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { db } from '../../services/mockDatabase';
import { PWAInstallButton } from './PWAInstallButton';

export const DrawerMenu: React.FC = () => {
  const {
    isDrawerOpen,
    setIsDrawerOpen,
    currentUser,
    theme,
    toggleTheme,
    triggerBiometricAuth,
    switchDemoRole,
    logout,
    settings,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'menu' | 'profile' | 'support' | 'request'>('menu');
  const [requestText, setRequestText] = useState('');
  const [requestType, setRequestType] = useState('مقترح تطوير');
  const [requestSent, setRequestSent] = useState(false);

  if (!isDrawerOpen) return null;

  const handleSendRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!requestText.trim()) return;
    setRequestSent(true);
    setTimeout(() => {
      setRequestSent(false);
      setRequestText('');
      setActiveTab('menu');
    }, 1500);
  };

  const handleTestBiometrics = () => {
    triggerBiometricAuth('تسجيل الدخول وفتح قفل التطبيق بالبصمة', () => {
      alert('تم فتح قفل التطبيق بالبصمة بنجاح!');
    });
  };

  const handleResetData = () => {
    if (confirm('هل أنت متأكد من إعادة ضبط البيانات التجريبية إلى الوضع الافتراضي؟')) {
      db.resetToDefaults();
      setIsDrawerOpen(false);
      window.location.reload();
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-black/60 backdrop-blur-md transition-opacity">
      <div className="fixed inset-y-0 right-0 flex max-w-full pl-10">
        <div className="w-screen max-w-sm rounded-l-3xl border-l border-white/20 bg-slate-900/95 p-6 text-white shadow-2xl backdrop-blur-2xl overflow-y-auto">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-6">
            <div className="flex items-center gap-3">
              <div className="relative">
                <img
                  src={currentUser?.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'}
                  alt="Avatar"
                  className="w-12 h-12 rounded-full object-cover ring-2 ring-indigo-400 ring-offset-2 ring-offset-slate-900 shadow-[0_0_15px_rgba(99,102,241,0.5)]"
                />
                <span className="absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full bg-emerald-400 border-2 border-slate-900" />
              </div>
              <div>
                <h4 className="font-bold text-base text-white">
                  {currentUser ? `${currentUser.firstName} ${currentUser.fatherName}` : 'زائر'}
                </h4>
                <p className="text-xs text-indigo-300 font-medium">
                  {currentUser?.role === 'programmer' && 'مبرمج النظام (Kaz)'}
                  {currentUser?.role === 'principal' && 'مدير المدرسة'}
                  {currentUser?.role === 'teacher' && 'أستاذ / معلم'}
                  {currentUser?.role === 'parent' && 'ولي أمر'}
                  {currentUser?.role === 'student' && 'طالب'}
                </p>
              </div>
            </div>

            <button
              onClick={() => setIsDrawerOpen(false)}
              className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Sub Navigation if in sub-screen */}
          {activeTab !== 'menu' && (
            <button
              onClick={() => setActiveTab('menu')}
              className="mb-4 text-xs font-semibold text-indigo-400 hover:text-indigo-300 flex items-center gap-1"
            >
              ← العودة للقائمة الرئيسية
            </button>
          )}

          {/* Tab: Main Menu */}
          {activeTab === 'menu' && (
            <div className="space-y-6">
              {/* Quick Actions Card */}
              <div className="space-y-2">
                <PWAInstallButton variant="full" />
                <button
                  onClick={() => setActiveTab('profile')}
                  className="w-full flex items-center justify-between p-3.5 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 transition"
                >
                  <span className="flex items-center gap-3 text-sm font-medium">
                    <UserIcon className="w-5 h-5 text-indigo-400" /> الملف الشخصي الكامل
                  </span>
                  <span className="text-xs text-slate-400">عرض ←</span>
                </button>

                <button
                  onClick={() => setActiveTab('request')}
                  className="w-full flex items-center justify-between p-3.5 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 transition"
                >
                  <span className="flex items-center gap-3 text-sm font-medium">
                    <Send className="w-5 h-5 text-emerald-400" /> تقديم طلب أو مقترح
                  </span>
                  <span className="text-xs text-slate-400">إرسال ←</span>
                </button>

                <button
                  onClick={() => setActiveTab('support')}
                  className="w-full flex items-center justify-between p-3.5 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 transition"
                >
                  <span className="flex items-center gap-3 text-sm font-medium">
                    <HelpCircle className="w-5 h-5 text-amber-400" /> المساعدة والدعم الفني
                  </span>
                  <span className="text-xs text-slate-400">تواصل ←</span>
                </button>
              </div>

              {/* Theme & Biometric Toggles */}
              <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium flex items-center gap-2">
                    {theme === 'dark' ? <Moon className="w-4 h-4 text-indigo-400" /> : <Sun className="w-4 h-4 text-amber-400" />}
                    الوضع {theme === 'dark' ? 'الليلي' : 'النهاري'}
                  </span>
                  <button
                    onClick={toggleTheme}
                    className="px-3 py-1.5 rounded-xl bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-xs font-bold hover:bg-indigo-500/30 transition"
                  >
                    تبديل إلى {theme === 'dark' ? 'النهاري ☀️' : 'الليلي 🌙'}
                  </button>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-white/10">
                  <span className="text-sm font-medium flex items-center gap-2">
                    <Fingerprint className="w-4 h-4 text-cyan-400" />
                    قفل التطبيق بالبصمة
                  </span>
                  <button
                    onClick={handleTestBiometrics}
                    className="px-3 py-1.5 rounded-xl bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 text-xs font-bold hover:bg-cyan-500/30 transition"
                  >
                    تجربة البصمة
                  </button>
                </div>
              </div>

              {/* Role Switcher Demo Bar */}
              <div className="p-4 rounded-2xl bg-gradient-to-br from-indigo-900/40 to-purple-900/30 border border-indigo-500/30">
                <h5 className="text-xs font-bold text-indigo-300 mb-3 flex items-center gap-1.5">
                  <Users className="w-4 h-4" /> التبديل السريع بين الحسابات الخمسة (Demo)
                </h5>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <button
                    onClick={() => { switchDemoRole('parent'); setIsDrawerOpen(false); }}
                    className={`p-2.5 rounded-xl font-medium flex items-center gap-1.5 transition ${
                      currentUser?.role === 'parent' ? 'bg-indigo-500 text-white shadow-md' : 'bg-white/10 text-slate-300 hover:bg-white/20'
                    }`}
                  >
                    <HeartHandshake className="w-3.5 h-3.5" /> ولي الأمر
                  </button>

                  <button
                    onClick={() => { switchDemoRole('student'); setIsDrawerOpen(false); }}
                    className={`p-2.5 rounded-xl font-medium flex items-center gap-1.5 transition ${
                      currentUser?.role === 'student' ? 'bg-indigo-500 text-white shadow-md' : 'bg-white/10 text-slate-300 hover:bg-white/20'
                    }`}
                  >
                    <GraduationCap className="w-3.5 h-3.5" /> الطالب
                  </button>

                  <button
                    onClick={() => { switchDemoRole('teacher'); setIsDrawerOpen(false); }}
                    className={`p-2.5 rounded-xl font-medium flex items-center gap-1.5 transition ${
                      currentUser?.role === 'teacher' ? 'bg-indigo-500 text-white shadow-md' : 'bg-white/10 text-slate-300 hover:bg-white/20'
                    }`}
                  >
                    <Briefcase className="w-3.5 h-3.5" /> الأستاذ
                  </button>

                  <button
                    onClick={() => { switchDemoRole('principal'); setIsDrawerOpen(false); }}
                    className={`p-2.5 rounded-xl font-medium flex items-center gap-1.5 transition ${
                      currentUser?.role === 'principal' ? 'bg-indigo-500 text-white shadow-md' : 'bg-white/10 text-slate-300 hover:bg-white/20'
                    }`}
                  >
                    <Shield className="w-3.5 h-3.5" /> المدير
                  </button>
                </div>

                {/* Master Kaz */}
                <button
                  onClick={() => { switchDemoRole('programmer'); setIsDrawerOpen(false); }}
                  className={`mt-2 w-full p-2.5 rounded-xl font-bold flex items-center justify-center gap-2 transition ${
                    currentUser?.role === 'programmer'
                      ? 'bg-amber-500 text-slate-950 shadow-md'
                      : 'bg-amber-500/20 text-amber-300 border border-amber-500/30 hover:bg-amber-500/30'
                  }`}
                >
                  ⚡ المبرمج الرئيسي (Kaz - Sovereign)
                </button>
              </div>

              {/* Reset Data Button */}
              <button
                onClick={handleResetData}
                className="w-full py-2.5 px-3 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-slate-200 text-xs font-medium flex items-center justify-center gap-1.5 transition"
              >
                <RefreshCw className="w-3.5 h-3.5" /> إعادة تعيين قاعدة البيانات للتجربة
              </button>

              {/* Logout */}
              <button
                onClick={() => { logout(); setIsDrawerOpen(false); }}
                className="w-full py-3 px-4 rounded-2xl bg-rose-500/20 border border-rose-500/30 text-rose-300 font-bold flex items-center justify-center gap-2 hover:bg-rose-500/30 transition"
              >
                <LogOut className="w-4 h-4" /> تسجيل الخروج
              </button>
            </div>
          )}

          {/* Tab: Full Profile with 4-part name & Mother's 3-part name */}
          {activeTab === 'profile' && currentUser && (
            <div className="space-y-4 text-xs">
              <h4 className="font-bold text-sm text-white mb-2">بيانات الحساب الشخصي التفصيلية</h4>

              <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 space-y-2">
                <div className="text-slate-400 font-medium">الاسم الرباعي المسجل:</div>
                <div className="text-sm font-bold text-indigo-300">
                  {currentUser.firstName} {currentUser.fatherName} {currentUser.grandfatherName} {currentUser.greatGrandfatherName}
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 space-y-2">
                <div className="text-slate-400 font-medium">اسم الأم الثلاثي:</div>
                <div className="text-sm font-semibold text-emerald-300">
                  {currentUser.motherName} {currentUser.motherFatherName} {currentUser.motherGrandfatherName}
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 space-y-2">
                <div className="text-slate-400 font-medium">رقم الهاتف وولي الأمر:</div>
                <div className="text-slate-200 flex items-center gap-1.5 font-mono">
                  <Phone className="w-3.5 h-3.5 text-slate-400" />
                  رقم الهاتف: {currentUser.phoneNumber}
                </div>
                <div className="text-slate-200 flex items-center gap-1.5 font-mono">
                  <Phone className="w-3.5 h-3.5 text-slate-400" />
                  هاتف ولي الأمر: {currentUser.guardianPhone}
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 space-y-1">
                <div className="text-slate-400 font-medium">تاريخ الميلاد:</div>
                <div className="text-slate-200 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  {currentUser.birthDate}
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 space-y-1">
                <div className="text-slate-400 font-medium">حالة الحساب والمصادقة:</div>
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-bold">
                    معتمد ومفعّل ✓
                  </span>
                  <span className="text-slate-400">انضم في {currentUser.createdAt.split('T')[0]}</span>
                </div>
              </div>
            </div>
          )}

          {/* Tab: Submit Request */}
          {activeTab === 'request' && (
            <form onSubmit={handleSendRequest} className="space-y-4 text-xs">
              <h4 className="font-bold text-sm text-white">تقديم طلب أو شكوى أو مقترح للإدارة</h4>

              {requestSent ? (
                <div className="p-6 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 text-center text-emerald-300">
                  <Check className="w-8 h-8 mx-auto mb-2 text-emerald-400" />
                  <p className="font-bold">تم إرسال طلبك بنجاح!</p>
                  <p className="text-xs text-slate-300 mt-1">سيتم مراجعة الطلب من قبل الإدارة والرد عليكم بأقرب وقت.</p>
                </div>
              ) : (
                <>
                  <div>
                    <label className="block text-slate-300 mb-1.5 font-medium">نوع الطلب:</label>
                    <select
                      value={requestType}
                      onChange={(e) => setRequestType(e.target.value)}
                      className="w-full p-3 rounded-xl bg-white/10 border border-white/20 text-white focus:outline-none focus:ring-2 focus:ring-indigo-400"
                    >
                      <option value="مقترح تطوير">مقترح تطوير تعليمي</option>
                      <option value="استفسار إداري">استفسار إداري</option>
                      <option value="طلب مقابلة المدير">طلب مقابلة المدير</option>
                      <option value="شكوى خاصة">شكوى خاصة أو ملاحظة</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-300 mb-1.5 font-medium">تفاصيل الطلب:</label>
                    <textarea
                      rows={5}
                      value={requestText}
                      onChange={(e) => setRequestText(e.target.value)}
                      placeholder="اكتب تفاصيل طلبك أو مقترحك هنا بدقة..."
                      className="w-full p-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-400"
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-bold shadow-lg shadow-emerald-500/20 hover:brightness-110 transition"
                  >
                    إرسال الطلب الآن
                  </button>
                </>
              )}
            </form>
          )}

          {/* Tab: Support */}
          {activeTab === 'support' && (
            <div className="space-y-4 text-xs">
              <h4 className="font-bold text-sm text-white">الدعم الفني والتقني</h4>
              <p className="text-slate-300 leading-relaxed">
                فريق الدعم الفني لمدرسة <span className="text-indigo-300 font-bold">{settings.schoolName}</span> متواجد على مدار الساعة لمساعدتكم.
              </p>

              <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-3">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-indigo-500/20 text-indigo-400">
                    <Phone className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-slate-400">الخط الساخن للمدرسة:</div>
                    <div className="font-mono text-sm font-bold text-white">07700011223</div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-emerald-500/20 text-emerald-400">
                    <HelpCircle className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-slate-400">المبرمج المسؤول:</div>
                    <div className="font-bold text-emerald-300">Eng. Kaz (kaz665102)</div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
