import React, { useState } from 'react';
import { X, Phone, UserCheck, Shield, Sparkles, Key, CheckCircle, AlertTriangle } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { db } from '../../services/mockDatabase';
import { UserRole } from '../../types';

export const AuthModal: React.FC = () => {
  const { isAuthModalOpen, authModalMode, closeAuthModal, openAuthModal, loginUser, stages, classes, subjects } = useApp();

  // Mode: 'login' | 'register'
  const isLogin = authModalMode === 'login';

  // Login Form States
  const [loginPhone, setLoginPhone] = useState('');
  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [isUsernameLogin, setIsUsernameLogin] = useState(false);
  const [loginError, setLoginError] = useState('');

  // Register Form States
  const [role, setRole] = useState<UserRole>('parent');
  const [phoneNumber, setPhoneNumber] = useState('');
  
  // 4-part name
  const [firstName, setFirstName] = useState('');
  const [fatherName, setFatherName] = useState('');
  const [grandfatherName, setGrandfatherName] = useState('');
  const [greatGrandfatherName, setGreatGrandfatherName] = useState('');

  // Mother's 3-part name
  const [motherName, setMotherName] = useState('');
  const [motherFatherName, setMotherFatherName] = useState('');
  const [motherGrandfatherName, setMotherGrandfatherName] = useState('');

  // Guardian phone & birthdate
  const [guardianPhone, setGuardianPhone] = useState('');
  const [birthDate, setBirthDate] = useState('2008-01-01');

  // Role specifics
  const [stageId, setStageId] = useState(stages[0]?.id || 'stage-middle');
  const [classId, setClassId] = useState(classes[0]?.id || 'class-1');
  const [section, setSection] = useState('أ');
  const [specialization, setSpecialization] = useState('مدرس الرياضيات');
  const [selectedSubjectId, setSelectedSubjectId] = useState(subjects[0]?.id || 'sub-math');

  // Registration feedback
  const [regSuccessMessage, setRegSuccessMessage] = useState('');

  if (!isAuthModalOpen) return null;

  // Handle Login
  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');

    if (isUsernameLogin) {
      // Check username/password (specifically for Kaz programmer kaz / kaz665102 or others)
      const user = db.getUsers().find(
        (u) =>
          u.username?.toLowerCase() === loginUsername.trim().toLowerCase() &&
          u.password === loginPassword.trim()
      );
      if (user) {
        if (user.status === 'pending') {
          setLoginError('حسابك قيد التدقيق والموافقة من الإدارة / المبرمج.');
          return;
        }
        loginUser(user);
      } else {
        setLoginError('اسم المستخدم أو كلمة المرور غير صحيحة.');
      }
    } else {
      // Login by Phone Number
      const user = db.findUserByPhone(loginPhone.trim());
      if (user) {
        if (user.status === 'pending') {
          setLoginError('حسابك قيد انتظار الموافقة من قبل الإدارة.');
          return;
        }
        loginUser(user);
      } else {
        setLoginError('رقم الهاتف غير مسجل في النظام. يرجى إنشاء حساب جديد أو التأكد من الرقم.');
      }
    }
  };

  // Handle Register
  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setRegSuccessMessage('');

    // Determine approval status
    // Principal needs approval from Programmer
    // Teacher needs approval from Principal
    // Student needs approval from Teacher or Principal
    // Parent is approved directly
    let initialStatus: 'approved' | 'pending' = 'approved';
    if (role === 'principal' || role === 'teacher' || role === 'student') {
      initialStatus = 'pending';
    }

    const newUser = db.createUser({
      role,
      phoneNumber: phoneNumber.trim(),
      guardianPhone: guardianPhone.trim() || phoneNumber.trim(),
      firstName: firstName.trim(),
      fatherName: fatherName.trim(),
      grandfatherName: grandfatherName.trim(),
      greatGrandfatherName: greatGrandfatherName.trim(),
      motherName: motherName.trim(),
      motherFatherName: motherFatherName.trim(),
      motherGrandfatherName: motherGrandfatherName.trim(),
      birthDate,
      status: initialStatus,
      avatarUrl: `https://images.unsplash.com/photo-${1534528741775 + Math.floor(Math.random() * 1000)}?w=150&auto=format&fit=crop&q=80`,
      stageId: role === 'student' ? stageId : undefined,
      classId: role === 'student' ? classId : undefined,
      section: role === 'student' ? section : undefined,
      specialization: role === 'teacher' ? specialization : undefined,
      subjectIds: role === 'teacher' ? [selectedSubjectId] : undefined,
      classIds: role === 'teacher' ? [classId] : undefined,
      rosesCount: role === 'teacher' ? 0 : undefined,
      childrenIds: role === 'parent' ? [] : undefined,
    });

    if (initialStatus === 'pending') {
      let pendingTarget = 'الإدارة والمبرمج';
      if (role === 'principal') pendingTarget = 'المبرمج الرئيسي (Kaz)';
      if (role === 'teacher') pendingTarget = 'مدير المدرسة';
      if (role === 'student') pendingTarget = 'الأستاذ أو مدير المدرسة';

      setRegSuccessMessage(
        `تم تسجيل طلب الحساب بنجاح! حسابك بانتظار موافقة ${pendingTarget}. يمكنك تسجيل الدخول فور اعتماد الحساب.`
      );
    } else {
      setRegSuccessMessage('تم إنشاء الحساب واعتماده بنجاح! جاري تسجيل الدخول...');
      setTimeout(() => {
        loginUser(newUser);
      }, 1000);
    }
  };

  // Quick One-Click Demo logins
  const handleQuickDemoLogin = (userId: string) => {
    const user = db.getUserById(userId);
    if (user) {
      loginUser(user);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-black/70 backdrop-blur-md overflow-y-auto animate-in fade-in duration-200">
      <div className="relative w-full max-w-xl my-6 rounded-3xl border border-white/20 bg-slate-900/95 p-6 text-white shadow-2xl backdrop-blur-2xl">
        {/* Close Button */}
        <button
          onClick={closeAuthModal}
          className="absolute top-4 left-4 p-2 rounded-full bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white transition"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="text-center mb-6">
          <div className="inline-flex p-3 rounded-2xl bg-indigo-500/20 border border-indigo-500/30 text-indigo-400 mb-2">
            <Sparkles className="w-7 h-7" />
          </div>
          <h2 className="text-xl font-black text-white">
            {isLogin ? 'تسجيل الدخول إلى منصة مدرستي الذكية' : 'إنشاء حساب مستخدم جديد'}
          </h2>
          <p className="text-xs text-indigo-200 mt-1">
            {isLogin
              ? 'سجل دخولك برقم الهاتف أو باسم المستخدم السري'
              : 'يرجى إدخال البيانات الشخصية والاسم الرباعي واسم الأم الثلاثي بدقة'}
          </p>
        </div>

        {/* Tabs: Login / Register Toggle */}
        <div className="grid grid-cols-2 gap-2 p-1.5 rounded-2xl bg-white/5 border border-white/10 mb-6">
          <button
            onClick={() => openAuthModal('login')}
            className={`py-2 rounded-xl text-xs font-bold transition ${
              isLogin ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
            }`}
          >
            تسجيل الدخول
          </button>
          <button
            onClick={() => openAuthModal('register')}
            className={`py-2 rounded-xl text-xs font-bold transition ${
              !isLogin ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
            }`}
          >
            إنشاء حساب جديد
          </button>
        </div>

        {/* Error / Success Feedback */}
        {loginError && (
          <div className="mb-4 p-3 rounded-2xl bg-rose-500/20 border border-rose-500/40 text-rose-200 text-xs flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 flex-shrink-0" />
            <span>{loginError}</span>
          </div>
        )}

        {regSuccessMessage && (
          <div className="mb-4 p-4 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-200 text-xs leading-relaxed flex items-start gap-2.5">
            <CheckCircle className="w-5 h-5 flex-shrink-0 text-emerald-400 mt-0.5" />
            <div>
              <p className="font-bold text-white mb-1">حالة الطلب:</p>
              <p>{regSuccessMessage}</p>
            </div>
          </div>
        )}

        {/* ===================== LOGIN FORM ===================== */}
        {isLogin ? (
          <div>
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              {!isUsernameLogin ? (
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    رقم الهاتف المسجل:
                  </label>
                  <div className="relative">
                    <input
                      type="tel"
                      value={loginPhone}
                      onChange={(e) => setLoginPhone(e.target.value)}
                      placeholder="مثال: 07704445566 أو 07700000000"
                      className="w-full py-3 px-4 pl-10 rounded-2xl bg-white/10 border border-white/20 text-white placeholder-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 font-mono"
                      dir="ltr"
                      required
                    />
                    <Phone className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-400" />
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">
                      اسم المستخدم:
                    </label>
                    <input
                      type="text"
                      value={loginUsername}
                      onChange={(e) => setLoginUsername(e.target.value)}
                      placeholder="kaz (للمبرمج الرئيسي)"
                      className="w-full py-3 px-4 rounded-2xl bg-white/10 border border-white/20 text-white placeholder-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 font-mono"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">
                      كلمة المرور:
                    </label>
                    <input
                      type="password"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="kaz665102"
                      className="w-full py-3 px-4 rounded-2xl bg-white/10 border border-white/20 text-white placeholder-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 font-mono"
                      required
                    />
                  </div>
                </div>
              )}

              {/* Login Method Toggle */}
              <div className="flex justify-between items-center text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setIsUsernameLogin(!isUsernameLogin);
                    setLoginError('');
                  }}
                  className="text-indigo-400 hover:text-indigo-300 font-medium"
                >
                  {isUsernameLogin
                    ? '← الدخول برقم الهاتف'
                    : '⚡ الدخول باسم المستخدم وكلمة المرور (للمبرمج والمدير)'}
                </button>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-indigo-500 to-cyan-500 hover:from-indigo-600 hover:to-cyan-600 text-white font-bold text-sm shadow-lg shadow-indigo-500/30 transition"
              >
                تسجيل الدخول
              </button>
            </form>

            {/* Quick Demo Access Bar */}
            <div className="mt-6 pt-5 border-t border-white/10">
              <p className="text-[11px] font-bold text-slate-400 mb-2.5 text-center">
                أو الدخول التجريبي المباشر بنقرة واحدة (تجربة سريعة للأدوار):
              </p>
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-1.5 text-[11px]">
                <button
                  onClick={() => handleQuickDemoLogin('user-parent-abuali')}
                  className="p-2 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 hover:bg-emerald-500/30 transition text-center"
                >
                  👨‍👧 ولي الأمر
                </button>
                <button
                  onClick={() => handleQuickDemoLogin('user-student-ali')}
                  className="p-2 rounded-xl bg-cyan-500/20 border border-cyan-500/40 text-cyan-300 hover:bg-cyan-500/30 transition text-center"
                >
                  🎓 الطالب
                </button>
                <button
                  onClick={() => handleQuickDemoLogin('user-teacher-sarah')}
                  className="p-2 rounded-xl bg-indigo-500/20 border border-indigo-500/40 text-indigo-300 hover:bg-indigo-500/30 transition text-center"
                >
                  👩‍🏫 الأستاذة
                </button>
                <button
                  onClick={() => handleQuickDemoLogin('user-principal-ahmed')}
                  className="p-2 rounded-xl bg-purple-500/20 border border-purple-500/40 text-purple-300 hover:bg-purple-500/30 transition text-center"
                >
                  🏛️ المدير
                </button>
                <button
                  onClick={() => handleQuickDemoLogin('user-kaz')}
                  className="p-2 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-300 hover:bg-amber-500/30 transition text-center font-bold"
                >
                  ⚡ المبرمج
                </button>
              </div>
            </div>
          </div>
        ) : (
          /* ===================== REGISTRATION FORM ===================== */
          <form onSubmit={handleRegisterSubmit} className="space-y-4 max-h-[65vh] overflow-y-auto pr-1">
            {/* Account Type Selector */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                تحديد نوع الحساب المطلوب:
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5 text-xs">
                {[
                  { id: 'parent', label: 'ولي أمر' },
                  { id: 'student', label: 'طالب' },
                  { id: 'teacher', label: 'معلم' },
                  { id: 'principal', label: 'مدير' },
                  { id: 'programmer', label: 'مبرمج' },
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setRole(item.id as UserRole)}
                    className={`py-2 px-1 rounded-xl font-bold transition text-center ${
                      role === item.id
                        ? 'bg-indigo-600 text-white shadow-md'
                        : 'bg-white/5 border border-white/10 text-slate-300 hover:bg-white/10'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {/* 4-part name */}
            <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 space-y-2.5">
              <label className="block text-xs font-bold text-indigo-300">
                الاسم الرباعي (كل اسم على حدى):
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                <div>
                  <input
                    type="text"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    placeholder="الاسم الأول"
                    className="w-full p-2.5 rounded-xl bg-white/10 border border-white/20 text-white placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-indigo-400"
                    required
                  />
                </div>
                <div>
                  <input
                    type="text"
                    value={fatherName}
                    onChange={(e) => setFatherName(e.target.value)}
                    placeholder="اسم الأب"
                    className="w-full p-2.5 rounded-xl bg-white/10 border border-white/20 text-white placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-indigo-400"
                    required
                  />
                </div>
                <div>
                  <input
                    type="text"
                    value={grandfatherName}
                    onChange={(e) => setGrandfatherName(e.target.value)}
                    placeholder="اسم الجد"
                    className="w-full p-2.5 rounded-xl bg-white/10 border border-white/20 text-white placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-indigo-400"
                    required
                  />
                </div>
                <div>
                  <input
                    type="text"
                    value={greatGrandfatherName}
                    onChange={(e) => setGreatGrandfatherName(e.target.value)}
                    placeholder="اسم الجد الثاني"
                    className="w-full p-2.5 rounded-xl bg-white/10 border border-white/20 text-white placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-indigo-400"
                    required
                  />
                </div>
              </div>
            </div>

            {/* Mother's 3-part name */}
            <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 space-y-2.5">
              <label className="block text-xs font-bold text-emerald-300">
                اسم الأم الثلاثي (كل اسم على حدى):
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                <div>
                  <input
                    type="text"
                    value={motherName}
                    onChange={(e) => setMotherName(e.target.value)}
                    placeholder="اسم الأم"
                    className="w-full p-2.5 rounded-xl bg-white/10 border border-white/20 text-white placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-emerald-400"
                    required
                  />
                </div>
                <div>
                  <input
                    type="text"
                    value={motherFatherName}
                    onChange={(e) => setMotherFatherName(e.target.value)}
                    placeholder="اسم أب الأم"
                    className="w-full p-2.5 rounded-xl bg-white/10 border border-white/20 text-white placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-emerald-400"
                    required
                  />
                </div>
                <div>
                  <input
                    type="text"
                    value={motherGrandfatherName}
                    onChange={(e) => setMotherGrandfatherName(e.target.value)}
                    placeholder="اسم جد الأم"
                    className="w-full p-2.5 rounded-xl bg-white/10 border border-white/20 text-white placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-emerald-400"
                    required
                  />
                </div>
              </div>
            </div>

            {/* Contact & Birthdate */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
              <div>
                <label className="block text-slate-300 mb-1">رقم الهاتف الشخصي:</label>
                <input
                  type="tel"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  placeholder="077XXXXXXXX"
                  className="w-full p-2.5 rounded-xl bg-white/10 border border-white/20 text-white placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-indigo-400 font-mono"
                  dir="ltr"
                  required
                />
              </div>

              <div>
                <label className="block text-slate-300 mb-1">رقم هاتف ولي الأمر:</label>
                <input
                  type="tel"
                  value={guardianPhone}
                  onChange={(e) => setGuardianPhone(e.target.value)}
                  placeholder="077XXXXXXXX"
                  className="w-full p-2.5 rounded-xl bg-white/10 border border-white/20 text-white placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-indigo-400 font-mono"
                  dir="ltr"
                  required
                />
              </div>

              <div>
                <label className="block text-slate-300 mb-1">تاريخ الميلاد:</label>
                <input
                  type="date"
                  value={birthDate}
                  onChange={(e) => setBirthDate(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-white/10 border border-white/20 text-white focus:outline-none focus:ring-1 focus:ring-indigo-400"
                  required
                />
              </div>
            </div>

            {/* Student specific: Stage, Class, Section */}
            {role === 'student' && (
              <div className="p-3.5 rounded-2xl bg-indigo-500/10 border border-indigo-500/30 space-y-2 text-xs">
                <label className="block font-bold text-indigo-300">تحديد الصف والشعبة للمرحلة الدراسية:</label>
                <div className="grid grid-cols-3 gap-2">
                  <select
                    value={stageId}
                    onChange={(e) => setStageId(e.target.value)}
                    className="p-2 rounded-xl bg-slate-800 border border-white/20 text-white"
                  >
                    {stages.map((st) => (
                      <option key={st.id} value={st.id}>{st.name}</option>
                    ))}
                  </select>

                  <select
                    value={classId}
                    onChange={(e) => setClassId(e.target.value)}
                    className="p-2 rounded-xl bg-slate-800 border border-white/20 text-white"
                  >
                    {classes.map((cl) => (
                      <option key={cl.id} value={cl.id}>{cl.name}</option>
                    ))}
                  </select>

                  <select
                    value={section}
                    onChange={(e) => setSection(e.target.value)}
                    className="p-2 rounded-xl bg-slate-800 border border-white/20 text-white"
                  >
                    <option value="أ">شعبة (أ)</option>
                    <option value="ب">شعبة (ب)</option>
                    <option value="ج">شعبة (ج)</option>
                    <option value="د">شعبة (د)</option>
                  </select>
                </div>
              </div>
            )}

            {/* Teacher specific: Specialization & Subject */}
            {role === 'teacher' && (
              <div className="p-3.5 rounded-2xl bg-indigo-500/10 border border-indigo-500/30 space-y-2 text-xs">
                <label className="block font-bold text-indigo-300">التخصص والمادة التدريسية:</label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={specialization}
                    onChange={(e) => setSpecialization(e.target.value)}
                    placeholder="مثال: أستاذ الرياضيات"
                    className="p-2 rounded-xl bg-slate-800 border border-white/20 text-white"
                    required
                  />
                  <select
                    value={selectedSubjectId}
                    onChange={(e) => setSelectedSubjectId(e.target.value)}
                    className="p-2 rounded-xl bg-slate-800 border border-white/20 text-white"
                  >
                    {subjects.map((sub) => (
                      <option key={sub.id} value={sub.id}>{sub.name}</option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            {/* Note about approval workflow */}
            <div className="text-[11px] text-slate-400 bg-white/5 p-3 rounded-xl border border-white/10">
              ℹ️ ملاحظة الاعتماد: حساب المدير يتطلب موافقة المبرمج، حساب المعلم يتطلب موافقة المدير، وحساب الطالب يتطلب موافقة المعلم أو المدير.
            </div>

            {/* Submit Register Button */}
            <button
              type="submit"
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:brightness-110 text-white font-bold text-sm shadow-lg shadow-emerald-500/20 transition"
            >
              إرسال طلب إنشاء الحساب
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
