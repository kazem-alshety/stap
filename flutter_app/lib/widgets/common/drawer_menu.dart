import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../models/models.dart';
import '../../providers/app_provider.dart';
import '../../theme/app_theme.dart';

class DrawerMenu extends StatelessWidget {
  const DrawerMenu({super.key});

  @override
  Widget build(BuildContext context) {
    final app = context.watch<AppProvider>();
    if (!app.isDrawerOpen) return const SizedBox.shrink();
    final user = app.currentUser;
    if (user == null) return const SizedBox.shrink();

    return Stack(
      children: [
        GestureDetector(
          onTap: () => app.setDrawerOpen(false),
          child: Container(color: Colors.black.withOpacity(0.65)),
        ),
        Align(
          alignment: Alignment.centerLeft,
          child: Container(
            width: MediaQuery.of(context).size.width * 0.84 > 340
                ? 340
                : MediaQuery.of(context).size.width * 0.84,
            height: double.infinity,
            decoration: BoxDecoration(
              color: const Color(0xFF0F172A),
              border: Border(
                right: BorderSide(color: Colors.white.withOpacity(0.15)),
              ),
            ),
            child: SafeArea(
              child: ListView(
                padding: const EdgeInsets.all(14),
                children: [
                  Row(
                    children: [
                      const Text(
                        'القائمة الجانبية والإعدادات',
                        style: TextStyle(
                          fontSize: 15,
                          fontWeight: FontWeight.w900,
                          color: Colors.white,
                        ),
                      ),
                      const Spacer(),
                      IconButton(
                        onPressed: () => app.setDrawerOpen(false),
                        icon: const Icon(Icons.close, color: Colors.white70),
                      ),
                    ],
                  ),
                  const SizedBox(height: 8),
                  GlassCard(
                    padding: const EdgeInsets.all(12),
                    gradientColors: [
                      AppColors.indigo.withOpacity(0.25),
                      AppColors.purple.withOpacity(0.2),
                    ],
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Row(
                          children: [
                            GlowingStoryAvatar(
                              imageUrl: user.avatarUrl,
                              size: 50,
                              showOnlineDot: true,
                            ),
                            const SizedBox(width: 10),
                            Expanded(
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Text(
                                    user.fullName,
                                    style: const TextStyle(
                                      fontSize: 13,
                                      fontWeight: FontWeight.w900,
                                      color: Colors.white,
                                    ),
                                  ),
                                  Text(
                                    user.role.arabicLabel,
                                    style: const TextStyle(
                                      fontSize: 11,
                                      color: Color(0xFFA5B4FC),
                                      fontWeight: FontWeight.bold,
                                    ),
                                  ),
                                ],
                              ),
                            ),
                          ],
                        ),
                        const SizedBox(height: 10),
                        Text(
                          'الأم: ${user.motherFullName}',
                          style: const TextStyle(
                              fontSize: 11, color: Colors.white70),
                        ),
                        Text(
                          'الهاتف: ${user.phone} • 🌹 ${user.rosesCount} وردة',
                          style: const TextStyle(
                              fontSize: 11, color: Color(0xFFFDA4AF)),
                        ),
                      ],
                    ),
                  ),
                  const SizedBox(height: 14),
                  const Text(
                    'التبديل الفوري بين الأدوار (معاينة)',
                    style: TextStyle(
                      fontSize: 11,
                      fontWeight: FontWeight.bold,
                      color: Colors.white60,
                    ),
                  ),
                  const SizedBox(height: 8),
                  Wrap(
                    spacing: 6,
                    runSpacing: 6,
                    children: [
                      _RoleChip(
                          label: 'ولي أمر',
                          active: user.role == UserRole.parent,
                          onTap: () {
                            app.switchDemoRole(UserRole.parent);
                            app.setDrawerOpen(false);
                          }),
                      _RoleChip(
                          label: 'طالب',
                          active: user.role == UserRole.student,
                          onTap: () {
                            app.switchDemoRole(UserRole.student);
                            app.setDrawerOpen(false);
                          }),
                      _RoleChip(
                          label: 'أستاذ',
                          active: user.role == UserRole.teacher,
                          onTap: () {
                            app.switchDemoRole(UserRole.teacher);
                            app.setDrawerOpen(false);
                          }),
                      _RoleChip(
                          label: 'مدير',
                          active: user.role == UserRole.principal,
                          onTap: () {
                            app.switchDemoRole(UserRole.principal);
                            app.setDrawerOpen(false);
                          }),
                      _RoleChip(
                          label: 'مبرمج',
                          active: user.role == UserRole.programmer,
                          onTap: () {
                            app.switchDemoRole(UserRole.programmer);
                            app.setDrawerOpen(false);
                          }),
                    ],
                  ),
                  const SizedBox(height: 14),
                  _DrawerTile(
                    icon: app.isDark ? Icons.light_mode : Icons.dark_mode,
                    title: app.isDark
                        ? 'تفعيل المظهر النهاري'
                        : 'تفعيل المظهر الليلي',
                    color: AppColors.amber,
                    onTap: () => app.toggleTheme(),
                  ),
                  _DrawerTile(
                    icon: Icons.fingerprint,
                    title: 'اختبار البصمة الحيوية والأمان',
                    color: AppColors.cyan,
                    onTap: () {
                      app.setDrawerOpen(false);
                      app.triggerBiometricAuth(
                        'التحقق الأمني من بصمة المستخدم',
                        () {},
                      );
                    },
                  ),
                  _DrawerTile(
                    icon: Icons.support_agent_rounded,
                    title: 'تقديم مقترح أو دعم فني',
                    color: AppColors.emerald,
                    onTap: () {
                      app.setDrawerOpen(false);
                      _showSupportDialog(context, app);
                    },
                  ),
                  _DrawerTile(
                    icon: Icons.login_rounded,
                    title: 'تسجيل الدخول / حساب جديد',
                    color: AppColors.indigo,
                    onTap: () {
                      app.setDrawerOpen(false);
                      app.setAuthModalOpen(true);
                    },
                  ),
                  _DrawerTile(
                    icon: Icons.restart_alt_rounded,
                    title: 'استعادة البيانات الافتراضية للمنظومة',
                    color: AppColors.rose,
                    onTap: () async {
                      await app.db.resetDatabase();
                      app.setDrawerOpen(false);
                    },
                  ),
                ],
              ),
            ),
          ),
        ),
      ],
    );
  }

  void _showSupportDialog(BuildContext context, AppProvider app) {
    final ctrl = TextEditingController();
    showDialog(
      context: context,
      builder: (ctx) => AlertDialog(
        backgroundColor: const Color(0xFF0F172A),
        title: const Text('إرسال رسالة للدعم والإدارة',
            style: TextStyle(color: Colors.white, fontSize: 15)),
        content: TextField(
          controller: ctrl,
          maxLines: 3,
          style: const TextStyle(color: Colors.white, fontSize: 13),
          decoration: const InputDecoration(
            hintText: 'اكتب مقترحك أو مشكلتك هنا...',
            hintStyle: TextStyle(color: Colors.white38),
          ),
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(ctx),
            child: const Text('إلغاء'),
          ),
          ElevatedButton(
            onPressed: () {
              if (ctrl.text.trim().isNotEmpty && app.currentUser != null) {
                app.db.sendChatMessage(
                  app.currentUser!.id,
                  'user-prog-1',
                  '📩 بلاغ دعم فني: ${ctrl.text.trim()}',
                  status: 'delivered',
                );
              }
              Navigator.pop(ctx);
              app.playConfetti();
            },
            child: const Text('إرسال'),
          ),
        ],
      ),
    );
  }
}

class _RoleChip extends StatelessWidget {
  final String label;
  final bool active;
  final VoidCallback onTap;

  const _RoleChip({
    required this.label,
    required this.active,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: onTap,
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
        decoration: BoxDecoration(
          color: active ? AppColors.indigo : Colors.white.withOpacity(0.08),
          borderRadius: BorderRadius.circular(12),
          border: Border.all(
            color: active ? Colors.white38 : Colors.white12,
          ),
        ),
        child: Text(
          label,
          style: TextStyle(
            fontSize: 11,
            fontWeight: FontWeight.bold,
            color: active ? Colors.white : Colors.white70,
          ),
        ),
      ),
    );
  }
}

class _DrawerTile extends StatelessWidget {
  final IconData icon;
  final String title;
  final Color color;
  final VoidCallback onTap;

  const _DrawerTile({
    required this.icon,
    required this.title,
    required this.color,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return ListTile(
      onTap: onTap,
      dense: true,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
      leading: Container(
        padding: const EdgeInsets.all(7),
        decoration: BoxDecoration(
          color: color.withOpacity(0.18),
          borderRadius: BorderRadius.circular(10),
        ),
        child: Icon(icon, size: 18, color: color),
      ),
      title: Text(
        title,
        style: const TextStyle(
          fontSize: 12.5,
          fontWeight: FontWeight.bold,
          color: Colors.white,
        ),
      ),
    );
  }
}
