import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../models/models.dart';
import '../../providers/app_provider.dart';
import '../../theme/app_theme.dart';
import '../../widgets/common/inspiration_centerpiece.dart';
import 'inspiration_image_studio.dart';

class ProgrammerDashboard extends StatefulWidget {
  const ProgrammerDashboard({super.key});

  @override
  State<ProgrammerDashboard> createState() => _ProgrammerDashboardState();
}

class _ProgrammerDashboardState extends State<ProgrammerDashboard> {
  final List<String> _expandedIds = [];
  final _broadcastTitleCtrl = TextEditingController();
  final _broadcastBodyCtrl = TextEditingController();

  @override
  void dispose() {
    _broadcastTitleCtrl.dispose();
    _broadcastBodyCtrl.dispose();
    super.dispose();
  }

  void _toggleApp(String id) {
    setState(() {
      if (_expandedIds.contains(id)) {
        _expandedIds.remove(id);
      } else {
        _expandedIds.insert(0, id);
      }
    });
  }

  @override
  Widget build(BuildContext context) {
    final app = context.watch<AppProvider>();
    final prog = app.currentUser;
    if (prog == null) return const SizedBox.shrink();

    final pendingStaff = app.users
        .where((u) => u.status == AccountStatus.pending)
        .toList();

    final apps = [
      _ProgAppDef(
        id: 'approvals',
        title: 'تفعيل المدراء',
        subtext: 'طلبات الكادر المعلقة',
        icon: Icons.verified_user_rounded,
        gradient: const [Color(0xFF10B981), Color(0xFF0D9488)],
        badge: '${pendingStaff.length}',
      ),
      _ProgAppDef(
        id: 'studio',
        title: 'استوديو الإلهام',
        subtext: 'الصورة التحفيزية والتأثيرات',
        icon: Icons.auto_awesome_rounded,
        gradient: const [Color(0xFF06B6D4), Color(0xFF2563EB)],
        badge: '${app.inspirationConfig.images.length}',
      ),
      _ProgAppDef(
        id: 'impersonation',
        title: 'التقمص السيادي',
        subtext: 'الدخول بحساب أي مستخدم',
        icon: Icons.admin_panel_settings_rounded,
        gradient: const [Color(0xFF6366F1), Color(0xFF9333EA)],
        badge: '${app.users.length}',
      ),
      _ProgAppDef(
        id: 'broadcast',
        title: 'نداء المنظومة',
        subtext: 'بث شريط إعلان عام',
        icon: Icons.cell_tower_rounded,
        gradient: const [Color(0xFFF43F5E), Color(0xFFDB2777)],
        badge: '${app.announcements.length}',
      ),
      const _ProgAppDef(
        id: 'database',
        title: 'قاعدة البيانات',
        subtext: 'إحصائيات وتصفير المنظومة',
        icon: Icons.storage_rounded,
        gradient: [Color(0xFFF59E0B), Color(0xFFEA580C)],
        badge: 'DB',
      ),
    ];

    return ListView(
      padding: const EdgeInsets.fromLTRB(12, 4, 12, 90),
      children: [
        GlassCard(
          padding: const EdgeInsets.all(14),
          child: Column(
            children: [
              Row(
                children: [
                  const Expanded(
                    child: Text(
                      'لوحة المبرمج والتحكم السيادي بالمنظومة',
                      style: TextStyle(
                        fontSize: 12.5,
                        fontWeight: FontWeight.w900,
                        color: Color(0xFF67E8F9),
                      ),
                    ),
                  ),
                  TextButton(
                    onPressed: () {
                      setState(() {
                        if (_expandedIds.length == apps.length) {
                          _expandedIds.clear();
                        } else {
                          _expandedIds
                            ..clear()
                            ..addAll(apps.map((a) => a.id).reversed);
                        }
                      });
                    },
                    child: Text(
                      _expandedIds.length == apps.length
                          ? 'طي الكل'
                          : 'توسيع الكل',
                      style: const TextStyle(
                          fontSize: 11, color: Color(0xFFA5B4FC)),
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 8),
              GridView.count(
                crossAxisCount: 5,
                shrinkWrap: true,
                physics: const NeverScrollableScrollPhysics(),
                mainAxisSpacing: 8,
                crossAxisSpacing: 6,
                childAspectRatio: 0.72,
                children: apps
                    .map((item) => MobileAppTile(
                          title: item.title,
                          subtext: item.subtext,
                          icon: item.icon,
                          gradient: item.gradient,
                          badgeText: item.badge,
                          isExpanded: _expandedIds.contains(item.id),
                          onTap: () => _toggleApp(item.id),
                        ))
                    .toList(),
              ),
            ],
          ),
        ),
        for (final id in _expandedIds)
          () {
            final def = apps.firstWhere((a) => a.id == id);
            return UnstackedAppCard(
              title: def.title,
              subtext: def.subtext,
              icon: def.icon,
              gradient: def.gradient,
              onMinimize: () => _toggleApp(def.id),
              child: _buildBody(app, prog, pendingStaff, def.id),
            );
          }(),
        const InspirationCenterpiece(),
      ],
    );
  }

  Widget _buildBody(
      AppProvider app, User prog, List<User> pendingStaff, String id) {
    switch (id) {
      case 'approvals':
        if (pendingStaff.isEmpty) {
          return const Text('لا توجد طلبات صلاحيات معلقة.',
              style: TextStyle(fontSize: 12, color: Colors.white60));
        }
        return Column(
          children: pendingStaff.map((u) => Container(
                margin: const EdgeInsets.only(bottom: 8),
                padding: const EdgeInsets.all(10),
                decoration: BoxDecoration(
                  color: Colors.white.withOpacity(0.05),
                  borderRadius: BorderRadius.circular(14),
                ),
                child: Row(
                  children: [
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(u.fullName,
                              style: const TextStyle(
                                  fontSize: 12,
                                  fontWeight: FontWeight.bold,
                                  color: Colors.white)),
                          Text('${u.role.arabicLabel} • ${u.phone}',
                              style: const TextStyle(
                                  fontSize: 10, color: Colors.white60)),
                        ],
                      ),
                    ),
                    IconButton(
                      onPressed: () {
                        app.db.updateUserStatus(u.id, AccountStatus.approved);
                        app.playConfetti();
                      },
                      icon: const Icon(Icons.check_circle,
                          color: AppColors.emerald),
                    ),
                    IconButton(
                      onPressed: () =>
                          app.db.updateUserStatus(u.id, AccountStatus.rejected),
                      icon: const Icon(Icons.cancel, color: AppColors.rose),
                    ),
                  ],
                ),
              )).toList(),
        );

      case 'studio':
        return const InspirationImageStudio();

      case 'impersonation':
        return Column(
          children: app.users
              .where((u) => u.status == AccountStatus.approved)
              .map((u) => ListTile(
                    dense: true,
                    contentPadding: EdgeInsets.zero,
                    leading: ClipOval(
                      child: SmartImage(
                          source: u.avatarUrl, width: 34, height: 34),
                    ),
                    title: Text(u.fullName,
                        style: const TextStyle(
                            fontSize: 12,
                            fontWeight: FontWeight.bold,
                            color: Colors.white)),
                    subtitle: Text(u.role.arabicLabel,
                        style: const TextStyle(
                            fontSize: 10, color: Color(0xFFA5B4FC))),
                    trailing: ElevatedButton(
                      style: ElevatedButton.styleFrom(
                        backgroundColor: AppColors.indigo,
                        foregroundColor: Colors.white,
                      ),
                      onPressed: () {
                        app.setCurrentUser(u);
                        app.playConfetti();
                      },
                      child:
                          const Text('تقمص', style: TextStyle(fontSize: 11)),
                    ),
                  ))
              .toList(),
        );

      case 'broadcast':
        return Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            TextField(
              controller: _broadcastTitleCtrl,
              style: const TextStyle(color: Colors.white, fontSize: 12),
              decoration: const InputDecoration(
                labelText: 'عنوان النداء السيادي',
                labelStyle: TextStyle(color: Colors.white60, fontSize: 11),
              ),
            ),
            TextField(
              controller: _broadcastBodyCtrl,
              maxLines: 2,
              style: const TextStyle(color: Colors.white, fontSize: 12),
              decoration: const InputDecoration(
                labelText: 'تفاصيل التوجيه الشامل',
                labelStyle: TextStyle(color: Colors.white60, fontSize: 11),
              ),
            ),
            const SizedBox(height: 10),
            ElevatedButton.icon(
              style: ElevatedButton.styleFrom(
                backgroundColor: AppColors.rose,
                foregroundColor: Colors.white,
              ),
              onPressed: () {
                if (_broadcastTitleCtrl.text.trim().isNotEmpty) {
                  app.db.addAnnouncement(
                    title: _broadcastTitleCtrl.text.trim(),
                    content: _broadcastBodyCtrl.text.trim(),
                    authorId: prog.id,
                    authorName: 'النداء السيادي للمبرمج',
                    authorRole: 'programmer',
                    targetAudience: 'all',
                    isUrgent: true,
                  );
                  _broadcastTitleCtrl.clear();
                  _broadcastBodyCtrl.clear();
                  app.playConfetti();
                }
              },
              icon: const Icon(Icons.send),
              label: const Text('بث فوري في الشريط العاجل'),
            ),
          ],
        );

      case 'database':
        return Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Wrap(
              spacing: 8,
              runSpacing: 8,
              children: [
                _StatPill('المستخدمون', app.users.length),
                _StatPill('الدرجات', app.grades.length),
                _StatPill('الواجبات', app.homework.length),
                _StatPill('المنشورات', app.posts.length),
                _StatPill('الرسائل', app.chats.length),
                _StatPill('القصص', app.stories.length),
              ],
            ),
            const SizedBox(height: 14),
            ElevatedButton.icon(
              style: ElevatedButton.styleFrom(
                backgroundColor: AppColors.rose,
                foregroundColor: Colors.white,
              ),
              onPressed: () async {
                await app.db.resetDatabase();
                app.playConfetti();
              },
              icon: const Icon(Icons.restart_alt),
              label: const Text('تصفير واستعادة قاعدة البيانات الكاملة'),
            ),
          ],
        );
      default:
        return const SizedBox.shrink();
    }
  }
}

class _StatPill extends StatelessWidget {
  final String label;
  final int count;
  const _StatPill(this.label, this.count);

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
      decoration: BoxDecoration(
        color: Colors.white.withOpacity(0.08),
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: Colors.white12),
      ),
      child: Text(
        '$label: $count',
        style: const TextStyle(
            fontSize: 11, fontWeight: FontWeight.bold, color: Colors.white),
      ),
    );
  }
}

class _ProgAppDef {
  final String id;
  final String title;
  final String subtext;
  final IconData icon;
  final List<Color> gradient;
  final String badge;
  const _ProgAppDef({
    required this.id,
    required this.title,
    required this.subtext,
    required this.icon,
    required this.gradient,
    required this.badge,
  });
}
