import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../models/models.dart';
import '../../providers/app_provider.dart';
import '../../theme/app_theme.dart';

class AuthModal extends StatefulWidget {
  const AuthModal({super.key});

  @override
  State<AuthModal> createState() => _AuthModalState();
}

class _AuthModalState extends State<AuthModal> {
  String _mode = 'login'; // 'login' | 'register' | 'secret'
  final _phoneCtrl = TextEditingController();
  final _usernameCtrl = TextEditingController();
  final _passwordCtrl = TextEditingController();

  // Registration fields
  UserRole _regRole = UserRole.student;
  final _firstCtrl = TextEditingController();
  final _fatherCtrl = TextEditingController();
  final _grandCtrl = TextEditingController();
  final _familyCtrl = TextEditingController();
  final _motherCtrl = TextEditingController();
  final _regPhoneCtrl = TextEditingController();
  final _regPassCtrl = TextEditingController();
  final _specCtrl = TextEditingController();
  String _stageId = 'stage-3';
  String _classId = 'class-1';
  String _section = 'أ';
  String _subjectId = 'sub-math';

  String? _errorMsg;
  String? _successMsg;

  @override
  void dispose() {
    _phoneCtrl.dispose();
    _usernameCtrl.dispose();
    _passwordCtrl.dispose();
    _firstCtrl.dispose();
    _fatherCtrl.dispose();
    _grandCtrl.dispose();
    _familyCtrl.dispose();
    _motherCtrl.dispose();
    _regPhoneCtrl.dispose();
    _regPassCtrl.dispose();
    _specCtrl.dispose();
    super.dispose();
  }

  void _handlePhoneLogin(AppProvider app) {
    setState(() {
      _errorMsg = null;
      _successMsg = null;
    });
    final phone = _phoneCtrl.text.trim();
    final pass = _passwordCtrl.text.trim();
    final found = app.users.where((u) => u.phone == phone).firstOrNull;
    if (found == null) {
      setState(() => _errorMsg = 'رقم الهاتف غير مسجل في المنظومة.');
      return;
    }
    if (found.password != null &&
        found.password!.isNotEmpty &&
        pass.isNotEmpty &&
        found.password != pass) {
      setState(() => _errorMsg = 'كلمة المرور غير صحيحة.');
      return;
    }
    if (found.status == AccountStatus.pending) {
      setState(
          () => _errorMsg = 'حسابك قيد المراجعة والمصادقة من الإدارة حالياً.');
      return;
    }
    if (found.status == AccountStatus.rejected) {
      setState(() => _errorMsg = 'تم رفض هذا الحساب من الإدارة.');
      return;
    }
    app.setCurrentUser(found);
    app.setAuthModalOpen(false);
    app.playConfetti();
  }

  void _handleSecretLogin(AppProvider app) {
    setState(() {
      _errorMsg = null;
      _successMsg = null;
    });
    final uname = _usernameCtrl.text.trim();
    final pass = _passwordCtrl.text.trim();
    final found = app.users
        .where((u) => u.username == uname && u.password == pass)
        .firstOrNull;
    if (found == null) {
      setState(() => _errorMsg = 'اسم المستخدم أو كلمة المرور السرية غير صحيحة.');
      return;
    }
    if (found.status != AccountStatus.approved) {
      setState(() => _errorMsg = 'الحساب بانتظار التفعيل.');
      return;
    }
    app.setCurrentUser(found);
    app.setAuthModalOpen(false);
    app.playConfetti();
  }

  void _handleRegister(AppProvider app) {
    setState(() {
      _errorMsg = null;
      _successMsg = null;
    });
    if (_firstCtrl.text.trim().isEmpty ||
        _fatherCtrl.text.trim().isEmpty ||
        _grandCtrl.text.trim().isEmpty ||
        _familyCtrl.text.trim().isEmpty ||
        _motherCtrl.text.trim().isEmpty ||
        _regPhoneCtrl.text.trim().isEmpty) {
      setState(() =>
          _errorMsg = 'يرجى إكمال الاسم الرباعي واسم الأم الثلاثي ورقم الهاتف.');
      return;
    }

    final needsApproval = _regRole != UserRole.parent;
    final newUser = User(
      id: 'user-${DateTime.now().millisecondsSinceEpoch}',
      firstName: _firstCtrl.text.trim(),
      fatherName: _fatherCtrl.text.trim(),
      grandfatherName: _grandCtrl.text.trim(),
      familyName: _familyCtrl.text.trim(),
      motherFullName: _motherCtrl.text.trim(),
      phone: _regPhoneCtrl.text.trim(),
      password: _regPassCtrl.text.trim().isEmpty
          ? '123'
          : _regPassCtrl.text.trim(),
      role: _regRole,
      status:
          needsApproval ? AccountStatus.pending : AccountStatus.approved,
      avatarUrl:
          'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&h=200&fit=crop',
      stageId: _regRole == UserRole.student ? _stageId : null,
      classId: _regRole == UserRole.student ? _classId : null,
      section: _regRole == UserRole.student ? _section : null,
      specialization:
          _regRole == UserRole.teacher ? _specCtrl.text.trim() : null,
      subjectId: _regRole == UserRole.teacher ? _subjectId : null,
      createdAt: DateTime.now().toIso8601String().split('T').first,
    );

    app.db.addUser(newUser);
    if (needsApproval) {
      setState(() {
        _successMsg =
            'تم إرسال طلب التسجيل بنجاح! سيتم تفعيله فور مصادقة المدير/المبرمج.';
      });
    } else {
      app.setCurrentUser(newUser);
      app.setAuthModalOpen(false);
      app.playConfetti();
    }
  }

  @override
  Widget build(BuildContext context) {
    final app = context.watch<AppProvider>();
    if (!app.isAuthModalOpen) return const SizedBox.shrink();

    return Material(
      color: Colors.black.withOpacity(0.78),
      child: Center(
        child: Padding(
          padding: const EdgeInsets.all(14),
          child: ConstrainedBox(
            constraints: const BoxConstraints(maxWidth: 460, maxHeight: 650),
            child: GlassCard(
              padding: const EdgeInsets.all(18),
              child: SingleChildScrollView(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    Row(
                      children: [
                        const Icon(Icons.security_rounded,
                            color: Color(0xFFA5B4FC)),
                        const SizedBox(width: 8),
                        const Text(
                          'بوابة الدخول والتسجيل الذكي',
                          style: TextStyle(
                            fontSize: 15,
                            fontWeight: FontWeight.w900,
                            color: Colors.white,
                          ),
                        ),
                        const Spacer(),
                        IconButton(
                          onPressed: () => app.setAuthModalOpen(false),
                          icon: const Icon(Icons.close, color: Colors.white70),
                        ),
                      ],
                    ),
                    const SizedBox(height: 10),
                    Row(
                      children: [
                        _TabBtn(
                          label: 'بالهاتف',
                          active: _mode == 'login',
                          onTap: () => setState(() => _mode = 'login'),
                        ),
                        const SizedBox(width: 6),
                        _TabBtn(
                          label: 'الدخول السري',
                          active: _mode == 'secret',
                          onTap: () => setState(() => _mode = 'secret'),
                        ),
                        const SizedBox(width: 6),
                        _TabBtn(
                          label: 'حساب جديد',
                          active: _mode == 'register',
                          onTap: () => setState(() => _mode = 'register'),
                        ),
                      ],
                    ),
                    const SizedBox(height: 14),
                    if (_errorMsg != null)
                      Container(
                        margin: const EdgeInsets.only(bottom: 10),
                        padding: const EdgeInsets.all(10),
                        decoration: BoxDecoration(
                          color: AppColors.rose.withOpacity(0.2),
                          borderRadius: BorderRadius.circular(12),
                          border: Border.all(color: AppColors.rose),
                        ),
                        child: Text(
                          _errorMsg!,
                          style: const TextStyle(
                              fontSize: 11.5, color: Color(0xFFFECDD3)),
                        ),
                      ),
                    if (_successMsg != null)
                      Container(
                        margin: const EdgeInsets.only(bottom: 10),
                        padding: const EdgeInsets.all(10),
                        decoration: BoxDecoration(
                          color: AppColors.emerald.withOpacity(0.2),
                          borderRadius: BorderRadius.circular(12),
                          border: Border.all(color: AppColors.emerald),
                        ),
                        child: Text(
                          _successMsg!,
                          style: const TextStyle(
                              fontSize: 11.5, color: Color(0xFFA7F3D0)),
                        ),
                      ),
                    if (_mode == 'login') ...[
                      _AuthField(
                        controller: _phoneCtrl,
                        label: 'رقم الهاتف (مثال: 07703334444)',
                        keyboardType: TextInputType.phone,
                      ),
                      const SizedBox(height: 10),
                      _AuthField(
                        controller: _passwordCtrl,
                        label: 'كلمة المرور (اختياري للتجربة: 123)',
                        obscure: true,
                      ),
                      const SizedBox(height: 14),
                      ElevatedButton(
                        style: ElevatedButton.styleFrom(
                          backgroundColor: AppColors.indigo,
                          foregroundColor: Colors.white,
                          padding: const EdgeInsets.symmetric(vertical: 12),
                          shape: RoundedRectangleBorder(
                            borderRadius: BorderRadius.circular(14),
                          ),
                        ),
                        onPressed: () => _handlePhoneLogin(app),
                        child: const Text('تسجيل الدخول',
                            style: TextStyle(fontWeight: FontWeight.bold)),
                      ),
                      const SizedBox(height: 14),
                      const Text(
                        'دخول تجريبي سريع للأدوار الخمسة:',
                        style: TextStyle(fontSize: 11, color: Colors.white60),
                      ),
                      const SizedBox(height: 8),
                      Wrap(
                        spacing: 6,
                        runSpacing: 6,
                        children: UserRole.values.map((role) {
                          return ActionChip(
                            backgroundColor: Colors.white.withOpacity(0.1),
                            label: Text(
                              role.arabicLabel,
                              style: const TextStyle(
                                  fontSize: 10.5, color: Colors.white),
                            ),
                            onPressed: () {
                              app.switchDemoRole(role);
                              app.setAuthModalOpen(false);
                              app.playConfetti();
                            },
                          );
                        }).toList(),
                      ),
                    ] else if (_mode == 'secret') ...[
                      _AuthField(
                        controller: _usernameCtrl,
                        label: 'اسم المستخدم السري (مثال: kaz)',
                      ),
                      const SizedBox(height: 10),
                      _AuthField(
                        controller: _passwordCtrl,
                        label: 'رمز المرور السري',
                        obscure: true,
                      ),
                      const SizedBox(height: 14),
                      ElevatedButton(
                        style: ElevatedButton.styleFrom(
                          backgroundColor: AppColors.purple,
                          foregroundColor: Colors.white,
                          padding: const EdgeInsets.symmetric(vertical: 12),
                          shape: RoundedRectangleBorder(
                            borderRadius: BorderRadius.circular(14),
                          ),
                        ),
                        onPressed: () => _handleSecretLogin(app),
                        child: const Text('دخول فوري بالصلاحية',
                            style: TextStyle(fontWeight: FontWeight.bold)),
                      ),
                    ] else ...[
                      DropdownButtonFormField<UserRole>(
                        value: _regRole,
                        dropdownColor: const Color(0xFF0F172A),
                        style:
                            const TextStyle(color: Colors.white, fontSize: 12),
                        decoration: _inputDec('نوع الحساب المطلوب'),
                        items: const [
                          DropdownMenuItem(
                              value: UserRole.student, child: Text('طالب')),
                          DropdownMenuItem(
                              value: UserRole.parent, child: Text('ولي أمر')),
                          DropdownMenuItem(
                              value: UserRole.teacher,
                              child: Text('أستاذ مادة')),
                          DropdownMenuItem(
                              value: UserRole.principal,
                              child: Text('مدير مدرسة')),
                        ],
                        onChanged: (v) {
                          if (v != null) setState(() => _regRole = v);
                        },
                      ),
                      const SizedBox(height: 8),
                      Row(
                        children: [
                          Expanded(
                              child: _AuthField(
                                  controller: _firstCtrl, label: 'الاسم الأول')),
                          const SizedBox(width: 8),
                          Expanded(
                              child: _AuthField(
                                  controller: _fatherCtrl, label: 'اسم الأب')),
                        ],
                      ),
                      const SizedBox(height: 8),
                      Row(
                        children: [
                          Expanded(
                              child: _AuthField(
                                  controller: _grandCtrl, label: 'اسم الجد')),
                          const SizedBox(width: 8),
                          Expanded(
                              child: _AuthField(
                                  controller: _familyCtrl, label: 'اللقب')),
                        ],
                      ),
                      const SizedBox(height: 8),
                      _AuthField(
                          controller: _motherCtrl,
                          label: 'اسم الأم الثلاثي الكامل'),
                      const SizedBox(height: 8),
                      Row(
                        children: [
                          Expanded(
                            child: _AuthField(
                              controller: _regPhoneCtrl,
                              label: 'رقم الهاتف',
                              keyboardType: TextInputType.phone,
                            ),
                          ),
                          const SizedBox(width: 8),
                          Expanded(
                            child: _AuthField(
                              controller: _regPassCtrl,
                              label: 'كلمة المرور',
                              obscure: true,
                            ),
                          ),
                        ],
                      ),
                      if (_regRole == UserRole.student) ...[
                        const SizedBox(height: 8),
                        Row(
                          children: [
                            Expanded(
                              child: DropdownButtonFormField<String>(
                                value: _classId,
                                dropdownColor: const Color(0xFF0F172A),
                                style: const TextStyle(
                                    color: Colors.white, fontSize: 11.5),
                                decoration: _inputDec('الصف'),
                                items: app.classes
                                    .map((c) => DropdownMenuItem(
                                        value: c.id, child: Text(c.name)))
                                    .toList(),
                                onChanged: (v) {
                                  if (v != null) setState(() => _classId = v);
                                },
                              ),
                            ),
                            const SizedBox(width: 8),
                            Expanded(
                              child: DropdownButtonFormField<String>(
                                value: _section,
                                dropdownColor: const Color(0xFF0F172A),
                                style: const TextStyle(
                                    color: Colors.white, fontSize: 11.5),
                                decoration: _inputDec('الشعبة'),
                                items: const ['أ', 'ب', 'ج']
                                    .map((s) => DropdownMenuItem(
                                        value: s, child: Text('شعبة $s')))
                                    .toList(),
                                onChanged: (v) {
                                  if (v != null) setState(() => _section = v);
                                },
                              ),
                            ),
                          ],
                        ),
                      ],
                      if (_regRole == UserRole.teacher) ...[
                        const SizedBox(height: 8),
                        _AuthField(
                            controller: _specCtrl,
                            label: 'التخصص والشهادة العلمية'),
                      ],
                      const SizedBox(height: 14),
                      ElevatedButton(
                        style: ElevatedButton.styleFrom(
                          backgroundColor: AppColors.emerald,
                          foregroundColor: const Color(0xFF020617),
                          padding: const EdgeInsets.symmetric(vertical: 12),
                          shape: RoundedRectangleBorder(
                            borderRadius: BorderRadius.circular(14),
                          ),
                        ),
                        onPressed: () => _handleRegister(app),
                        child: const Text('إرسال طلب التسجيل',
                            style: TextStyle(fontWeight: FontWeight.w900)),
                      ),
                    ],
                  ],
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }

  InputDecoration _inputDec(String label) => InputDecoration(
        labelText: label,
        labelStyle: const TextStyle(color: Colors.white60, fontSize: 11.5),
        filled: true,
        fillColor: Colors.white.withOpacity(0.08),
        border: OutlineInputBorder(
          borderRadius: BorderRadius.circular(12),
          borderSide: BorderSide(color: Colors.white.withOpacity(0.15)),
        ),
        contentPadding:
            const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
      );
}

class _TabBtn extends StatelessWidget {
  final String label;
  final bool active;
  final VoidCallback onTap;

  const _TabBtn(
      {required this.label, required this.active, required this.onTap});

  @override
  Widget build(BuildContext context) {
    return Expanded(
      child: GestureDetector(
        onTap: onTap,
        child: Container(
          padding: const EdgeInsets.symmetric(vertical: 8),
          decoration: BoxDecoration(
            color: active ? AppColors.indigo : Colors.white.withOpacity(0.08),
            borderRadius: BorderRadius.circular(12),
          ),
          child: Text(
            label,
            textAlign: TextAlign.center,
            style: TextStyle(
              fontSize: 11.5,
              fontWeight: FontWeight.bold,
              color: active ? Colors.white : Colors.white70,
            ),
          ),
        ),
      ),
    );
  }
}

class _AuthField extends StatelessWidget {
  final TextEditingController controller;
  final String label;
  final bool obscure;
  final TextInputType? keyboardType;

  const _AuthField({
    required this.controller,
    required this.label,
    this.obscure = false,
    this.keyboardType,
  });

  @override
  Widget build(BuildContext context) {
    return TextField(
      controller: controller,
      obscureText: obscure,
      keyboardType: keyboardType,
      style: const TextStyle(color: Colors.white, fontSize: 12),
      decoration: InputDecoration(
        labelText: label,
        labelStyle: const TextStyle(color: Colors.white60, fontSize: 11),
        filled: true,
        fillColor: Colors.white.withOpacity(0.08),
        border: OutlineInputBorder(
          borderRadius: BorderRadius.circular(12),
          borderSide: BorderSide(color: Colors.white.withOpacity(0.15)),
        ),
        contentPadding:
            const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
      ),
    );
  }
}
