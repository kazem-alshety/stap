import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../models/models.dart';
import '../../providers/app_provider.dart';
import '../../theme/app_theme.dart';
import '../../widgets/common/inspiration_centerpiece.dart';

class PrincipalDashboard extends StatefulWidget {
  const PrincipalDashboard({super.key});

  @override
  State<PrincipalDashboard> createState() => _PrincipalDashboardState();
}

class _PrincipalDashboardState extends State<PrincipalDashboard> {
  final List<String> _expandedIds = [];
  bool _editingSchoolName = false;
  final _schoolNameCtrl = TextEditingController();

  @override
  void dispose() {
    _schoolNameCtrl.dispose();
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
    final principal = app.currentUser;
    if (principal == null) return const SizedBox.shrink();

    final pendingLeaves =
        app.leaves.where((l) => l.status == 'pending').toList();
    final pendingAccounts = app.users
        .where((u) =>
            u.status == AccountStatus.pending &&
            (u.role == UserRole.teacher || u.role == UserRole.student))
        .toList();
    final teachers = app.users
        .where((u) =>
            u.role == UserRole.teacher && u.status == AccountStatus.approved)
        .toList();

    final apps = [
      _PrincipalAppDef(
        id: 'leaves',
        title: 'الإجازات',
        subtext: 'المصادقة بالبصمة',
        icon: Icons.fingerprint_rounded,
        gradient: const [Color(0xFF10B981), Color(0xFF0D9488)],
        badge: '${pendingLeaves.length}',
      ),
      _PrincipalAppDef(
        id: 'accounts',
        title: 'طلبات التفعيل',
        subtext: 'اعتماد الأساتذة والطلبة',
        icon: Icons.how_to_reg_rounded,
        gradient: const [Color(0xFFF59E0B), Color(0xFFEA580C)],
        badge: '${pendingAccounts.length}',
      ),
      _PrincipalAppDef(
        id: 'timetable',
        title: 'الجدول الآلي',
        subtext: 'توليد الدروس الأسبوعية',
        icon: Icons.auto_fix_high_rounded,
        gradient: const [Color(0xFF6366F1), Color(0xFF9333EA)],
        badge: '${app.timetable.length}',
      ),
      _PrincipalAppDef(
        id: 'structure',
        title: 'هيكلية المدرسة',
        subtext: 'المراحل والصفوف والمواد',
        icon: Icons.account_tree_rounded,
        gradient: const [Color(0xFF06B6D4), Color(0xFF2563EB)],
        badge: '${app.classes.length}',
      ),
      _PrincipalAppDef(
        id: 'progress',
        title: 'تقدم الأساتذة',
        subtext: 'نسب إنجاز المناهج',
        icon: Icons.trending_up_rounded,
        gradient: const [Color(0xFF8B5CF6), Color(0xFF6D28D9)],
        badge: '${teachers.length}',
      ),
      _PrincipalAppDef(
        id: 'plan',
        title: 'الخطة والامتحانات',
        subtext: 'متابعة المواعيد',
        icon: Icons.event_available_rounded,
        gradient: const [Color(0xFF0EA5E9), Color(0xFF0284C7)],
        badge: '${app.exams.length}',
      ),
      _PrincipalAppDef(
        id: 'announcements',
        title: 'التبليغات الرسمية',
        subtext: 'نشر شريط عاجل',
        icon: Icons.campaign_rounded,
        gradient: const [Color(0xFFF43F5E), Color(0xFFDB2777)],
        badge: '${app.announcements.length}',
      ),
    ];

    return ListView(
      padding: const EdgeInsets.fromLTRB(12, 4, 12, 90),
      children: [
        GlassCard(
          padding: const EdgeInsets.all(14),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Row(
                children: [
                  Expanded(
                    child: _editingSchoolName
                        ? TextField(
                            controller: _schoolNameCtrl,
                            style: const TextStyle(
                                color: Colors.white, fontSize: 12),
                            decoration: const InputDecoration(
                              isDense: true,
                              hintText: 'اسم المدرسة...',
                              hintStyle: TextStyle(color: Colors.white38),
                            ),
                          )
                        : Text(
                            'إدارة: ${app.settings.schoolName}',
                            style: const TextStyle(
                              fontSize: 13,
                              fontWeight: FontWeight.w900,
                              color: Colors.white,
                            ),
                          ),
                  ),
                  IconButton(
                    icon: Icon(
                      _editingSchoolName ? Icons.check : Icons.edit,
                      size: 18,
                      color: AppColors.emerald,
                    ),
                    onPressed: () {
                      if (_editingSchoolName) {
                        if (_schoolNameCtrl.text.trim().isNotEmpty) {
                          app.db.updateSchoolName(_schoolNameCtrl.text.trim());
                        }
                        setState(() => _editingSchoolName = false);
                      } else {
                        _schoolNameCtrl.text = app.settings.schoolName;
                        setState(() => _editingSchoolName = true);
                      }
                    },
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
                crossAxisCount: 4,
                shrinkWrap: true,
                physics: const NeverScrollableScrollPhysics(),
                mainAxisSpacing: 10,
                crossAxisSpacing: 6,
                childAspectRatio: 0.78,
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
              child: _buildBody(context, app, principal, pendingLeaves,
                  pendingAccounts, teachers, def.id),
            );
          }(),
        const InspirationCenterpiece(),
      ],
    );
  }

  Widget _buildBody(
    BuildContext context,
    AppProvider app,
    User principal,
    List<LeaveRequest> pendingLeaves,
    List<User> pendingAccounts,
    List<User> teachers,
    String id,
  ) {
    switch (id) {
      case 'leaves':
        if (pendingLeaves.isEmpty) {
          return const Text('لا توجد طلبات إجازة معلقة حالياً.',
              style: TextStyle(fontSize: 12, color: Colors.white60));
        }
        return Column(
          children: pendingLeaves.map((req) {
            final st =
                app.users.where((u) => u.id == req.studentId).firstOrNull;
            return Container(
              margin: const EdgeInsets.only(bottom: 8),
              padding: const EdgeInsets.all(10),
              decoration: BoxDecoration(
                color: Colors.white.withOpacity(0.05),
                borderRadius: BorderRadius.circular(14),
                border: Border.all(color: Colors.white12),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    'الطالب: ${st?.fullName ?? req.studentId}',
                    style: const TextStyle(
                        fontSize: 12,
                        fontWeight: FontWeight.bold,
                        color: Colors.white),
                  ),
                  Text('السبب: ${req.reason} (${req.startDate})',
                      style:
                          const TextStyle(fontSize: 11, color: Colors.white70)),
                  const SizedBox(height: 8),
                  Row(
                    children: [
                      Expanded(
                        child: ElevatedButton.icon(
                          style: ElevatedButton.styleFrom(
                            backgroundColor: AppColors.emerald,
                            foregroundColor: const Color(0xFF020617),
                          ),
                          onPressed: () {
                            app.triggerBiometricAuth(
                              'مصادقة المدير على إجازة ${st?.firstName ?? ""}',
                              () => app.db.updateLeaveStatus(req.id, 'approved'),
                            );
                          },
                          icon: const Icon(Icons.fingerprint, size: 16),
                          label: const Text('موافقة بالبصمة',
                              style: TextStyle(
                                  fontSize: 11, fontWeight: FontWeight.bold)),
                        ),
                      ),
                      const SizedBox(width: 8),
                      Expanded(
                        child: OutlinedButton(
                          style: OutlinedButton.styleFrom(
                            foregroundColor: const Color(0xFFFDA4AF),
                            side: const BorderSide(color: AppColors.rose),
                          ),
                          onPressed: () =>
                              app.db.updateLeaveStatus(req.id, 'rejected'),
                          child: const Text('رفض',
                              style: TextStyle(fontSize: 11)),
                        ),
                      ),
                    ],
                  ),
                ],
              ),
            );
          }).toList(),
        );

      case 'accounts':
        if (pendingAccounts.isEmpty) {
          return const Text('لا توجد حسابات بانتظار التفعيل.',
              style: TextStyle(fontSize: 12, color: Colors.white60));
        }
        return Column(
          children: pendingAccounts.map((u) => Container(
                margin: const EdgeInsets.only(bottom: 8),
                padding: const EdgeInsets.all(10),
                decoration: BoxDecoration(
                  color: Colors.white.withOpacity(0.05),
                  borderRadius: BorderRadius.circular(14),
                  border: Border.all(color: Colors.white12),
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

      case 'timetable':
        return Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            ElevatedButton.icon(
              style: ElevatedButton.styleFrom(
                backgroundColor: AppColors.indigo,
                foregroundColor: Colors.white,
              ),
              onPressed: () {
                app.db.generateAutoTimetable('class-1', 'أ');
                app.playConfetti();
              },
              icon: const Icon(Icons.auto_fix_high),
              label: const Text('توليد جدول أسبوعي ذكي لصف السادس أ',
                  style: TextStyle(fontWeight: FontWeight.bold)),
            ),
            const SizedBox(height: 10),
            ...app.timetable.take(8).map((t) => Padding(
                  padding: const EdgeInsets.only(bottom: 6),
                  child: Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Text('${t.day} (حصة ${t.periodNumber})',
                          style: const TextStyle(
                              fontSize: 11, color: Color(0xFFA5B4FC))),
                      Text(t.subjectName,
                          style: const TextStyle(
                              fontSize: 11.5,
                              fontWeight: FontWeight.bold,
                              color: Colors.white)),
                      Text('${t.startTime}-${t.endTime}',
                          style: const TextStyle(
                              fontSize: 10, color: Colors.white60)),
                    ],
                  ),
                )),
          ],
        );

      case 'structure':
        return Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Wrap(
              spacing: 8,
              children: [
                ElevatedButton.icon(
                  onPressed: () => _openAddStageOrSubject(context, app, true),
                  icon: const Icon(Icons.add, size: 16),
                  label: const Text('إضافة صف', style: TextStyle(fontSize: 11)),
                ),
                ElevatedButton.icon(
                  onPressed: () => _openAddStageOrSubject(context, app, false),
                  icon: const Icon(Icons.book, size: 16),
                  label:
                      const Text('إضافة مادة', style: TextStyle(fontSize: 11)),
                ),
              ],
            ),
            const SizedBox(height: 8),
            Text(
              'المراحل (${app.stages.length}) • الصفوف (${app.classes.length}) • المواد (${app.subjects.length})',
              style: const TextStyle(fontSize: 11.5, color: Color(0xFF67E8F9)),
            ),
            const SizedBox(height: 6),
            ...app.classes.map((c) => ListTile(
                  dense: true,
                  contentPadding: EdgeInsets.zero,
                  title: Text(c.name,
                      style: const TextStyle(
                          fontSize: 12,
                          fontWeight: FontWeight.bold,
                          color: Colors.white)),
                  subtitle: Text('الشعب: ${c.sections.join(" ، ")}',
                      style:
                          const TextStyle(fontSize: 10, color: Colors.white60)),
                )),
          ],
        );

      case 'progress':
        return Column(
          children: teachers.map((t) {
            final pct = t.curriculumProgress ?? 50;
            return Container(
              margin: const EdgeInsets.only(bottom: 10),
              padding: const EdgeInsets.all(10),
              decoration: BoxDecoration(
                color: Colors.white.withOpacity(0.05),
                borderRadius: BorderRadius.circular(14),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Text('${t.shortName} (${t.specialization ?? ""})',
                          style: const TextStyle(
                              fontSize: 11.5,
                              fontWeight: FontWeight.bold,
                              color: Colors.white)),
                      Text('$pct%',
                          style: const TextStyle(
                              fontSize: 11.5,
                              fontWeight: FontWeight.bold,
                              color: Color(0xFF6EE7B7))),
                    ],
                  ),
                  Slider(
                    value: pct.toDouble(),
                    min: 0,
                    max: 100,
                    divisions: 20,
                    activeColor: AppColors.emerald,
                    onChanged: (v) =>
                        app.db.updateTeacherProgress(t.id, v.round()),
                  ),
                ],
              ),
            );
          }).toList(),
        );

      case 'plan':
        return Column(
          children: app.exams
              .map((ex) => ListTile(
                    dense: true,
                    contentPadding: EdgeInsets.zero,
                    title: Text(
                      '${app.subjects.where((s) => s.id == ex.subjectId).firstOrNull?.name ?? "مادة"} - ${ex.hallName}',
                      style: const TextStyle(
                          fontSize: 12,
                          fontWeight: FontWeight.bold,
                          color: Colors.white),
                    ),
                    subtitle: Text('${ex.date} • ${ex.time}',
                        style: const TextStyle(
                            fontSize: 10.5, color: Colors.white60)),
                  ))
              .toList(),
        );

      case 'announcements':
        return Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            ElevatedButton.icon(
              style: ElevatedButton.styleFrom(
                backgroundColor: AppColors.rose,
                foregroundColor: Colors.white,
              ),
              onPressed: () =>
                  _openOfficialAnnouncementDialog(context, app, principal),
              icon: const Icon(Icons.campaign),
              label: const Text('نشر إعلان رسمي عاجل في الشريط المتحرك',
                  style: TextStyle(fontSize: 11.5, fontWeight: FontWeight.bold)),
            ),
            const SizedBox(height: 10),
            ...app.announcements.map((a) => Container(
                  margin: const EdgeInsets.only(bottom: 6),
                  padding: const EdgeInsets.all(10),
                  decoration: BoxDecoration(
                    color: Colors.white.withOpacity(0.05),
                    borderRadius: BorderRadius.circular(12),
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(a.title,
                          style: const TextStyle(
                              fontSize: 12,
                              fontWeight: FontWeight.bold,
                              color: Colors.white)),
                      Text(a.content,
                          style: const TextStyle(
                              fontSize: 10.5, color: Colors.white70)),
                    ],
                  ),
                )),
          ],
        );
      default:
        return const SizedBox.shrink();
    }
  }

  void _openAddStageOrSubject(
      BuildContext context, AppProvider app, bool isClass) {
    final ctrl = TextEditingController();
    showDialog(
      context: context,
      builder: (ctx) => AlertDialog(
        backgroundColor: const Color(0xFF0F172A),
        title: Text(isClass ? 'إضافة صف جديد' : 'إضافة مادة دراسية',
            style: const TextStyle(color: Colors.white, fontSize: 14)),
        content: TextField(
          controller: ctrl,
          style: const TextStyle(color: Colors.white, fontSize: 12),
          decoration: InputDecoration(
            hintText: isClass ? 'مثال: الرابع العلمي' : 'مثال: الحاسوب',
            hintStyle: const TextStyle(color: Colors.white38),
          ),
        ),
        actions: [
          TextButton(
              onPressed: () => Navigator.pop(ctx), child: const Text('إلغاء')),
          ElevatedButton(
            onPressed: () {
              if (ctrl.text.trim().isNotEmpty) {
                if (isClass) {
                  app.db.addClass('stage-3', ctrl.text.trim(), ['أ', 'ب']);
                } else {
                  app.db.addSubject(ctrl.text.trim(), 'stage-3');
                }
              }
              Navigator.pop(ctx);
            },
            child: const Text('إضافة'),
          ),
        ],
      ),
    );
  }

  void _openOfficialAnnouncementDialog(
      BuildContext context, AppProvider app, User principal) {
    final titleCtrl = TextEditingController();
    final contentCtrl = TextEditingController();
    bool isUrgent = true;
    showDialog(
      context: context,
      builder: (ctx) => StatefulBuilder(
        builder: (ctx, setS) => AlertDialog(
          backgroundColor: const Color(0xFF0F172A),
          title: const Text('إصدار تبليغ إداري رسمي',
              style: TextStyle(color: Colors.white, fontSize: 14)),
          content: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              TextField(
                controller: titleCtrl,
                style: const TextStyle(color: Colors.white, fontSize: 12),
                decoration: const InputDecoration(
                    labelText: 'عنوان الإعلان',
                    labelStyle: TextStyle(color: Colors.white60)),
              ),
              TextField(
                controller: contentCtrl,
                maxLines: 2,
                style: const TextStyle(color: Colors.white, fontSize: 12),
                decoration: const InputDecoration(
                    labelText: 'التفاصيل',
                    labelStyle: TextStyle(color: Colors.white60)),
              ),
              SwitchListTile(
                value: isUrgent,
                title: const Text('إظهار في الشريط العاجل أعلى التطبيق',
                    style: TextStyle(color: Colors.white, fontSize: 11.5)),
                onChanged: (v) => setS(() => isUrgent = v),
              ),
            ],
          ),
          actions: [
            TextButton(
                onPressed: () => Navigator.pop(ctx),
                child: const Text('إلغاء')),
            ElevatedButton(
              onPressed: () {
                if (titleCtrl.text.trim().isNotEmpty) {
                  app.db.addAnnouncement(
                    title: titleCtrl.text.trim(),
                    content: contentCtrl.text.trim(),
                    authorId: principal.id,
                    authorName: principal.shortName,
                    authorRole: 'principal',
                    targetAudience: 'all',
                    isUrgent: isUrgent,
                  );
                  app.playConfetti();
                }
                Navigator.pop(ctx);
              },
              child: const Text('نشر الإعلان'),
            ),
          ],
        ),
      ),
    );
  }
}

class _PrincipalAppDef {
  final String id;
  final String title;
  final String subtext;
  final IconData icon;
  final List<Color> gradient;
  final String badge;
  const _PrincipalAppDef({
    required this.id,
    required this.title,
    required this.subtext,
    required this.icon,
    required this.gradient,
    required this.badge,
  });
}
