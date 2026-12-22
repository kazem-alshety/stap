import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../models/models.dart';
import '../../providers/app_provider.dart';
import '../../theme/app_theme.dart';
import '../../widgets/common/inspiration_centerpiece.dart';

class ParentDashboard extends StatefulWidget {
  const ParentDashboard({super.key});

  @override
  State<ParentDashboard> createState() => _ParentDashboardState();
}

class _ParentDashboardState extends State<ParentDashboard> {
  final List<String> _expandedIds = [];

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
    final child = app.selectedChild;
    final me = app.currentUser;
    if (me == null) return const SizedBox.shrink();

    final childGrades = child == null
        ? <GradeRecord>[]
        : app.grades.where((g) => g.studentId == child.id).toList();
    final childLeaves = child == null
        ? <LeaveRequest>[]
        : app.leaves.where((l) => l.studentId == child.id).toList();
    final childAttendance = child == null
        ? <AttendanceRecord>[]
        : app.attendance.where((a) => a.studentId == child.id).toList();
    final childBehaviors = child == null
        ? <StudentBehaviorRecord>[]
        : app.behaviors.where((b) => b.studentId == child.id).toList();
    final childExams = child == null
        ? <ExamScheduleItem>[]
        : app.exams.where((e) => e.classId == child.classId).toList();

    final apps = [
      _ParentAppDef(
        id: 'grades',
        title: 'الدرجات',
        subtext: 'سجل التحصيل العلمي',
        icon: Icons.military_tech_rounded,
        gradient: const [Color(0xFF6366F1), Color(0xFF9333EA)],
        badge: '${childGrades.length}',
      ),
      _ParentAppDef(
        id: 'leave',
        title: 'الإجازات',
        subtext: 'تقديم بالبصمة الحيوية',
        icon: Icons.fingerprint_rounded,
        gradient: const [Color(0xFF10B981), Color(0xFF0D9488)],
        badge: '${childLeaves.length}',
      ),
      _ParentAppDef(
        id: 'exams',
        title: 'الامتحانات',
        subtext: 'الجدول والقاعات',
        icon: Icons.event_note_rounded,
        gradient: const [Color(0xFFF59E0B), Color(0xFFEA580C)],
        badge: '${childExams.length}',
      ),
      _ParentAppDef(
        id: 'attendance',
        title: 'الحضور',
        subtext: 'سجل الغياب والدوام',
        icon: Icons.fact_check_rounded,
        gradient: const [Color(0xFF06B6D4), Color(0xFF2563EB)],
        badge: '${childAttendance.length}',
      ),
      _ParentAppDef(
        id: 'behavior',
        title: 'السلوك',
        subtext: 'ملاحظات الكادر',
        icon: Icons.emoji_events_rounded,
        gradient: const [Color(0xFFF43F5E), Color(0xFFDB2777)],
        badge: '${childBehaviors.length}',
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
                  Expanded(
                    child: Text(
                      'تطبيقات المتابعة للطالب: ${child?.firstName ?? "لم يتم اختيار طالب"}',
                      style: const TextStyle(
                        fontSize: 12,
                        fontWeight: FontWeight.bold,
                        color: Colors.white,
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
              child: _buildCardBody(
                context,
                app,
                me,
                child,
                def.id,
                childGrades,
                childLeaves,
                childExams,
                childAttendance,
                childBehaviors,
              ),
            );
          }(),
        const InspirationCenterpiece(),
      ],
    );
  }

  Widget _buildCardBody(
    BuildContext context,
    AppProvider app,
    User me,
    User? child,
    String id,
    List<GradeRecord> grades,
    List<LeaveRequest> leaves,
    List<ExamScheduleItem> exams,
    List<AttendanceRecord> attendance,
    List<StudentBehaviorRecord> behaviors,
  ) {
    if (child == null) {
      return const Text(
        'قم بإضافة طالب من الشريط العلوي لعرض بياناته.',
        style: TextStyle(fontSize: 12, color: Colors.white60),
      );
    }

    switch (id) {
      case 'grades':
        if (grades.isEmpty) {
          return const Text('لا توجد درجات مرصودة حالياً.',
              style: TextStyle(fontSize: 12, color: Colors.white60));
        }
        return Column(
          children: grades.map((g) {
            final sub =
                app.subjects.where((s) => s.id == g.subjectId).firstOrNull;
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
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Text(
                        sub?.name ?? 'المادة',
                        style: const TextStyle(
                            fontSize: 12.5,
                            fontWeight: FontWeight.w900,
                            color: Colors.white),
                      ),
                      Row(
                        children: [
                          _GradeBadge('ش1', g.monthly1),
                          const SizedBox(width: 4),
                          _GradeBadge('نصف', g.midyear),
                          const SizedBox(width: 4),
                          _GradeBadge('ش2', g.monthly2),
                          if (g.finalScore != null) ...[
                            const SizedBox(width: 4),
                            _GradeBadge('نهائي', g.finalScore),
                          ],
                        ],
                      ),
                    ],
                  ),
                  if (g.teacherNote != null && g.teacherNote!.isNotEmpty) ...[
                    const SizedBox(height: 5),
                    Text(
                      '💬 ${g.teacherNote}',
                      style: const TextStyle(
                          fontSize: 10.5, color: Color(0xFFA5B4FC)),
                    ),
                  ],
                ],
              ),
            );
          }).toList(),
        );

      case 'leave':
        return Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            ...leaves.map((l) => Container(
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
                            Text(
                              l.reason,
                              style: const TextStyle(
                                  fontSize: 12,
                                  fontWeight: FontWeight.bold,
                                  color: Colors.white),
                            ),
                            Text(
                              'من ${l.startDate} إلى ${l.endDate}',
                              style: const TextStyle(
                                  fontSize: 10.5, color: Colors.white60),
                            ),
                          ],
                        ),
                      ),
                      Container(
                        padding: const EdgeInsets.symmetric(
                            horizontal: 8, vertical: 4),
                        decoration: BoxDecoration(
                          color: l.status == 'approved'
                              ? AppColors.emerald.withOpacity(0.2)
                              : l.status == 'rejected'
                                  ? AppColors.rose.withOpacity(0.2)
                                  : AppColors.amber.withOpacity(0.2),
                          borderRadius: BorderRadius.circular(10),
                        ),
                        child: Text(
                          l.status == 'approved'
                              ? 'موافق عليها ✓'
                              : l.status == 'rejected'
                                  ? 'مرفوضة'
                                  : 'قيد المراجعة',
                          style: TextStyle(
                            fontSize: 10,
                            fontWeight: FontWeight.bold,
                            color: l.status == 'approved'
                                ? const Color(0xFF6EE7B7)
                                : l.status == 'rejected'
                                    ? const Color(0xFFFDA4AF)
                                    : const Color(0xFFFCD34D),
                          ),
                        ),
                      ),
                    ],
                  ),
                )),
            const SizedBox(height: 6),
            ElevatedButton.icon(
              style: ElevatedButton.styleFrom(
                backgroundColor: AppColors.emerald,
                foregroundColor: const Color(0xFF020617),
                padding: const EdgeInsets.symmetric(vertical: 11),
                shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(14)),
              ),
              onPressed: () => _openLeaveDialog(context, app, me, child),
              icon: const Icon(Icons.fingerprint),
              label: const Text(
                'تقديم طلب إجازة رسمي بالبصمة',
                style: TextStyle(fontSize: 12, fontWeight: FontWeight.w900),
              ),
            ),
          ],
        );

      case 'exams':
        return Column(
          children: exams.map((ex) {
            final sub =
                app.subjects.where((s) => s.id == ex.subjectId).firstOrNull;
            return Container(
              margin: const EdgeInsets.only(bottom: 8),
              padding: const EdgeInsets.all(10),
              decoration: BoxDecoration(
                color: Colors.white.withOpacity(0.05),
                borderRadius: BorderRadius.circular(14),
                border: Border.all(color: Colors.white12),
              ),
              child: Row(
                children: [
                  Container(
                    padding:
                        const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                    decoration: BoxDecoration(
                      color: AppColors.amber.withOpacity(0.2),
                      borderRadius: BorderRadius.circular(10),
                    ),
                    child: Text(
                      ex.type == 'monthly' ? 'شهري' : 'نهائي',
                      style: const TextStyle(
                          fontSize: 10,
                          fontWeight: FontWeight.bold,
                          color: Color(0xFFFCD34D)),
                    ),
                  ),
                  const SizedBox(width: 10),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(sub?.name ?? 'المادة',
                            style: const TextStyle(
                                fontSize: 12.5,
                                fontWeight: FontWeight.bold,
                                color: Colors.white)),
                        Text('${ex.hallName} • ${ex.notes}',
                            style: const TextStyle(
                                fontSize: 10.5, color: Colors.white60)),
                      ],
                    ),
                  ),
                  Column(
                    crossAxisAlignment: CrossAxisAlignment.end,
                    children: [
                      Text(ex.date,
                          style: const TextStyle(
                              fontSize: 10.5, color: Colors.white70)),
                      Text(ex.time,
                          style: const TextStyle(
                              fontSize: 10, color: Color(0xFFFCD34D))),
                    ],
                  ),
                ],
              ),
            );
          }).toList(),
        );

      case 'attendance':
        if (attendance.isEmpty) {
          return const Text(
            'لا توجد سجلات غياب سابقة، الطالب ملتزم بالدوام بنسبة 100%.',
            style: TextStyle(fontSize: 12, color: Colors.white60),
          );
        }
        return Column(
          children: attendance.map((att) {
            final isPresent = att.status == 'present';
            final isExcused = att.status == 'excused';
            return Container(
              margin: const EdgeInsets.only(bottom: 8),
              padding: const EdgeInsets.all(10),
              decoration: BoxDecoration(
                color: Colors.white.withOpacity(0.05),
                borderRadius: BorderRadius.circular(14),
                border: Border.all(color: Colors.white12),
              ),
              child: Row(
                children: [
                  Icon(
                    isPresent
                        ? Icons.check_circle
                        : isExcused
                            ? Icons.verified_user
                            : Icons.cancel,
                    size: 18,
                    color: isPresent
                        ? AppColors.emerald
                        : isExcused
                            ? AppColors.amber
                            : AppColors.rose,
                  ),
                  const SizedBox(width: 8),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          isPresent
                              ? 'حاضر'
                              : isExcused
                                  ? 'مجاز (إجازة رسمية مؤكدة بالبصمة)'
                                  : 'غائب (غير مبرر)',
                          style: const TextStyle(
                              fontSize: 11.5,
                              fontWeight: FontWeight.bold,
                              color: Colors.white),
                        ),
                        if (att.note != null)
                          Text(att.note!,
                              style: const TextStyle(
                                  fontSize: 10, color: Colors.white60)),
                      ],
                    ),
                  ),
                  Text(att.date,
                      style:
                          const TextStyle(fontSize: 10.5, color: Colors.white60)),
                ],
              ),
            );
          }).toList(),
        );

      case 'behavior':
        if (behaviors.isEmpty) {
          return const Text(
            'لا توجد ملاحظات سلبية، سلوك الطالب مثالي.',
            style: TextStyle(fontSize: 12, color: Colors.white60),
          );
        }
        return Column(
          children: behaviors.map((b) {
            final pos = b.type == 'positive';
            return Container(
              margin: const EdgeInsets.only(bottom: 8),
              padding: const EdgeInsets.all(11),
              decoration: BoxDecoration(
                color: (pos ? AppColors.emerald : AppColors.rose)
                    .withOpacity(0.12),
                borderRadius: BorderRadius.circular(14),
                border: Border.all(
                  color: (pos ? AppColors.emerald : AppColors.rose)
                      .withOpacity(0.35),
                ),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Text(
                        '${pos ? "🌟" : "⚠️"} ${b.title}',
                        style: const TextStyle(
                            fontSize: 12,
                            fontWeight: FontWeight.bold,
                            color: Colors.white),
                      ),
                      Text(b.date,
                          style: const TextStyle(
                              fontSize: 10, color: Colors.white54)),
                    ],
                  ),
                  const SizedBox(height: 4),
                  Text(b.description,
                      style: const TextStyle(
                          fontSize: 11, color: Colors.white70)),
                  const SizedBox(height: 3),
                  Text('المُسجّل: ${b.recordedByTeacherName}',
                      style: const TextStyle(
                          fontSize: 10, color: Color(0xFFA5B4FC))),
                ],
              ),
            );
          }).toList(),
        );
      default:
        return const SizedBox.shrink();
    }
  }

  void _openLeaveDialog(
      BuildContext context, AppProvider app, User me, User child) {
    final startCtrl = TextEditingController(
        text: DateTime.now().toIso8601String().split('T').first);
    final endCtrl = TextEditingController(
        text: DateTime.now().toIso8601String().split('T').first);
    String reason = 'ظرف صحي ومراجعة الطبيب';
    final notesCtrl = TextEditingController();

    showDialog(
      context: context,
      builder: (ctx) => AlertDialog(
        backgroundColor: const Color(0xFF0F172A),
        title: Text('تقديم طلب إجازة لـ ${child.firstName}',
            style: const TextStyle(color: Colors.white, fontSize: 15)),
        content: SingleChildScrollView(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              TextField(
                controller: startCtrl,
                style: const TextStyle(color: Colors.white, fontSize: 12),
                decoration: const InputDecoration(
                    labelText: 'من تاريخ (YYYY-MM-DD)',
                    labelStyle: TextStyle(color: Colors.white60)),
              ),
              TextField(
                controller: endCtrl,
                style: const TextStyle(color: Colors.white, fontSize: 12),
                decoration: const InputDecoration(
                    labelText: 'إلى تاريخ (YYYY-MM-DD)',
                    labelStyle: TextStyle(color: Colors.white60)),
              ),
              DropdownButtonFormField<String>(
                value: reason,
                dropdownColor: const Color(0xFF1E293B),
                style: const TextStyle(color: Colors.white, fontSize: 12),
                items: const [
                  DropdownMenuItem(
                      value: 'ظرف صحي ومراجعة الطبيب',
                      child: Text('ظرف صحي ومراجعة الطبيب')),
                  DropdownMenuItem(
                      value: 'ظرف عائلي طارئ', child: Text('ظرف عائلي طارئ')),
                  DropdownMenuItem(
                      value: 'سفر خارج المحافظة',
                      child: Text('سفر خارج المحافظة')),
                ],
                onChanged: (v) {
                  if (v != null) reason = v;
                },
              ),
              TextField(
                controller: notesCtrl,
                maxLines: 2,
                style: const TextStyle(color: Colors.white, fontSize: 12),
                decoration: const InputDecoration(
                    labelText: 'ملاحظات إضافية',
                    labelStyle: TextStyle(color: Colors.white60)),
              ),
            ],
          ),
        ),
        actions: [
          TextButton(
              onPressed: () => Navigator.pop(ctx), child: const Text('إلغاء')),
          ElevatedButton.icon(
            style: ElevatedButton.styleFrom(
              backgroundColor: AppColors.emerald,
              foregroundColor: const Color(0xFF020617),
            ),
            onPressed: () {
              Navigator.pop(ctx);
              app.triggerBiometricAuth(
                'تأكيد إرسال طلب إجازة الطالب ${child.firstName}',
                () {
                  app.db.addLeaveRequest(
                    studentId: child.id,
                    parentId: me.id,
                    startDate: startCtrl.text.trim(),
                    endDate: endCtrl.text.trim(),
                    reason: reason,
                    notes: notesCtrl.text.trim(),
                  );
                },
              );
            },
            icon: const Icon(Icons.fingerprint, size: 17),
            label: const Text('تأكيد بالبصمة'),
          ),
        ],
      ),
    );
  }
}

class _ParentAppDef {
  final String id;
  final String title;
  final String subtext;
  final IconData icon;
  final List<Color> gradient;
  final String badge;
  const _ParentAppDef({
    required this.id,
    required this.title,
    required this.subtext,
    required this.icon,
    required this.gradient,
    required this.badge,
  });
}

class _GradeBadge extends StatelessWidget {
  final String label;
  final int? value;
  const _GradeBadge(this.label, this.value);

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 7, vertical: 3),
      decoration: BoxDecoration(
        color: AppColors.indigo.withOpacity(0.25),
        borderRadius: BorderRadius.circular(8),
      ),
      child: Text(
        '$label: ${value ?? "-"}',
        style: const TextStyle(
            fontSize: 10,
            fontWeight: FontWeight.bold,
            color: Color(0xFFC7D2FE)),
      ),
    );
  }
}
