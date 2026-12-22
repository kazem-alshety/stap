import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../models/models.dart';
import '../../providers/app_provider.dart';
import '../../theme/app_theme.dart';
import '../../widgets/common/inspiration_centerpiece.dart';

class TeacherDashboard extends StatefulWidget {
  const TeacherDashboard({super.key});

  @override
  State<TeacherDashboard> createState() => _TeacherDashboardState();
}

class _TeacherDashboardState extends State<TeacherDashboard> {
  final List<String> _expandedIds = [];
  String _selectedClassId = 'class-1';
  String _selectedSection = 'أ';
  String _searchQuery = '';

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
    final teacher = app.currentUser;
    if (teacher == null) return const SizedBox.shrink();

    final studentsInClass = app.users
        .where((u) =>
            u.role == UserRole.student &&
            u.status == AccountStatus.approved &&
            u.classId == _selectedClassId &&
            (u.section ?? 'أ') == _selectedSection)
        .toList();

    final mySubject = app.subjects
        .where((s) => s.id == teacher.subjectId)
        .firstOrNull ??
        app.subjects.first;

    final apps = [
      _TeacherAppDef(
        id: 'attendance',
        title: 'سجل الحضور',
        subtext: 'متزامن مع إجازات المدير',
        icon: Icons.fact_check_rounded,
        gradient: const [Color(0xFF10B981), Color(0xFF0D9488)],
        badge: '${studentsInClass.length}',
      ),
      _TeacherAppDef(
        id: 'grades',
        title: 'الدرجات والترتيب',
        subtext: 'تقييم ورصد الدرجات',
        icon: Icons.leaderboard_rounded,
        gradient: const [Color(0xFF6366F1), Color(0xFF9333EA)],
        badge: '${app.grades.length}',
      ),
      _TeacherAppDef(
        id: 'search',
        title: 'بحث الطلبة',
        subtext: 'الملف الشامل والسلوك',
        icon: Icons.person_search_rounded,
        gradient: const [Color(0xFF06B6D4), Color(0xFF2563EB)],
        badge: '${studentsInClass.length}',
      ),
      _TeacherAppDef(
        id: 'homework',
        title: 'الواجبات',
        subtext: 'نشر واجب يومي للشعبة',
        icon: Icons.assignment_rounded,
        gradient: const [Color(0xFFF59E0B), Color(0xFFEA580C)],
        badge: '${app.homework.length}',
      ),
      _TeacherAppDef(
        id: 'announcements',
        title: 'التبليغات',
        subtext: 'إعلانات وتوجيهات الصف',
        icon: Icons.campaign_rounded,
        gradient: const [Color(0xFFF43F5E), Color(0xFFDB2777)],
        badge: '${app.announcements.length}',
      ),
      _TeacherAppDef(
        id: 'videos',
        title: 'الشروحات',
        subtext: 'فيديوهات يوتيوب والأسئلة',
        icon: Icons.ondemand_video_rounded,
        gradient: const [Color(0xFFEF4444), Color(0xFFB91C1C)],
        badge: '${app.videos.length}',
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
                    child: DropdownButtonFormField<String>(
                      value: _selectedClassId,
                      dropdownColor: const Color(0xFF0F172A),
                      style:
                          const TextStyle(color: Colors.white, fontSize: 12),
                      decoration: _dropDec('الصف الدراسي'),
                      items: app.classes
                          .map((c) => DropdownMenuItem(
                              value: c.id, child: Text(c.name)))
                          .toList(),
                      onChanged: (v) {
                        if (v != null) setState(() => _selectedClassId = v);
                      },
                    ),
                  ),
                  const SizedBox(width: 8),
                  Expanded(
                    child: DropdownButtonFormField<String>(
                      value: _selectedSection,
                      dropdownColor: const Color(0xFF0F172A),
                      style:
                          const TextStyle(color: Colors.white, fontSize: 12),
                      decoration: _dropDec('الشعبة'),
                      items: const ['أ', 'ب', 'ج']
                          .map((s) => DropdownMenuItem(
                              value: s, child: Text('شعبة $s')))
                          .toList(),
                      onChanged: (v) {
                        if (v != null) setState(() => _selectedSection = v);
                      },
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 10),
              Row(
                children: [
                  Expanded(
                    child: Text(
                      'تطبيقات الأستاذ • مادة ${mySubject.name} (${teacher.rosesCount} 🌹)',
                      style: const TextStyle(
                          fontSize: 11.5,
                          fontWeight: FontWeight.bold,
                          color: Colors.white),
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
              const SizedBox(height: 6),
              GridView.count(
                crossAxisCount: 3,
                shrinkWrap: true,
                physics: const NeverScrollableScrollPhysics(),
                mainAxisSpacing: 10,
                crossAxisSpacing: 8,
                childAspectRatio: 1.05,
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
              child: _buildBody(
                  context, app, teacher, mySubject, studentsInClass, def.id),
            );
          }(),
        const InspirationCenterpiece(),
      ],
    );
  }

  Widget _buildBody(
    BuildContext context,
    AppProvider app,
    User teacher,
    Subject subject,
    List<User> students,
    String id,
  ) {
    final today = DateTime.now().toIso8601String().split('T').first;
    switch (id) {
      case 'attendance':
        return Column(
          children: students.map((st) {
            final hasApprovedLeave = app.leaves.any((l) =>
                l.studentId == st.id &&
                l.status == 'approved' &&
                l.startDate == today);
            final att = app.attendance
                .where((a) => a.studentId == st.id && a.date == today)
                .firstOrNull;
            final currentStatus =
                hasApprovedLeave ? 'excused' : (att?.status ?? 'present');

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
                  ClipOval(
                    child: SmartImage(
                        source: st.avatarUrl, width: 34, height: 34),
                  ),
                  const SizedBox(width: 8),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(st.shortName,
                            style: const TextStyle(
                                fontSize: 12,
                                fontWeight: FontWeight.bold,
                                color: Colors.white)),
                        Text(
                          currentStatus == 'excused'
                              ? 'مجاز رسمياً بالبصمة'
                              : currentStatus == 'absent'
                                  ? 'غائب اليوم'
                                  : 'حاضر في الدرس',
                          style: TextStyle(
                            fontSize: 10,
                            color: currentStatus == 'excused'
                                ? const Color(0xFFFCD34D)
                                : currentStatus == 'absent'
                                    ? const Color(0xFFFDA4AF)
                                    : const Color(0xFF6EE7B7),
                          ),
                        ),
                      ],
                    ),
                  ),
                  if (!hasApprovedLeave) ...[
                    _AttBtn(
                      label: 'حاضر',
                      active: currentStatus == 'present',
                      color: AppColors.emerald,
                      onTap: () => app.db.recordAttendance(
                        studentId: st.id,
                        date: today,
                        status: 'present',
                        teacherId: teacher.id,
                      ),
                    ),
                    const SizedBox(width: 6),
                    _AttBtn(
                      label: 'غائب',
                      active: currentStatus == 'absent',
                      color: AppColors.rose,
                      onTap: () => app.db.recordAttendance(
                        studentId: st.id,
                        date: today,
                        status: 'absent',
                        teacherId: teacher.id,
                      ),
                    ),
                  ],
                ],
              ),
            );
          }).toList(),
        );

      case 'grades':
        return Column(
          children: students.map((st) {
            final rec = app.grades
                .where(
                    (g) => g.studentId == st.id && g.subjectId == subject.id)
                .firstOrNull;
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
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(st.shortName,
                            style: const TextStyle(
                                fontSize: 12,
                                fontWeight: FontWeight.bold,
                                color: Colors.white)),
                        Text(
                          'ش1: ${rec?.monthly1 ?? "-"} | نصف: ${rec?.midyear ?? "-"} | ش2: ${rec?.monthly2 ?? "-"}',
                          style: const TextStyle(
                              fontSize: 10.5, color: Color(0xFFA5B4FC)),
                        ),
                      ],
                    ),
                  ),
                  ElevatedButton(
                    style: ElevatedButton.styleFrom(
                      backgroundColor: AppColors.indigo,
                      foregroundColor: Colors.white,
                      padding: const EdgeInsets.symmetric(
                          horizontal: 10, vertical: 6),
                    ),
                    onPressed: () =>
                        _openGradeEditor(context, app, st, subject, rec),
                    child: const Text('رصد الدرجة',
                        style: TextStyle(fontSize: 11)),
                  ),
                ],
              ),
            );
          }).toList(),
        );

      case 'search':
        final filtered = app.users.where((u) {
          if (u.role != UserRole.student) return false;
          if (_searchQuery.trim().isEmpty) return u.classId == _selectedClassId;
          return u.fullName
              .toLowerCase()
              .contains(_searchQuery.trim().toLowerCase());
        }).toList();
        return Column(
          children: [
            TextField(
              onChanged: (v) => setState(() => _searchQuery = v),
              style: const TextStyle(color: Colors.white, fontSize: 12),
              decoration: InputDecoration(
                hintText: 'ابحث عن اسم طالب أو لقب...',
                hintStyle:
                    const TextStyle(color: Colors.white38, fontSize: 11.5),
                prefixIcon: const Icon(Icons.search, color: Colors.white54),
                filled: true,
                fillColor: Colors.white.withOpacity(0.08),
                border: OutlineInputBorder(
                  borderRadius: BorderRadius.circular(12),
                  borderSide: BorderSide.none,
                ),
              ),
            ),
            const SizedBox(height: 10),
            ...filtered.map((st) => Container(
                  margin: const EdgeInsets.only(bottom: 8),
                  padding: const EdgeInsets.all(10),
                  decoration: BoxDecoration(
                    color: Colors.white.withOpacity(0.05),
                    borderRadius: BorderRadius.circular(14),
                    border: Border.all(color: Colors.white12),
                  ),
                  child: Row(
                    children: [
                      ClipOval(
                        child: SmartImage(
                            source: st.avatarUrl, width: 38, height: 38),
                      ),
                      const SizedBox(width: 10),
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(st.fullName,
                                style: const TextStyle(
                                    fontSize: 12,
                                    fontWeight: FontWeight.bold,
                                    color: Colors.white)),
                            Text('الأم: ${st.motherFullName}',
                                style: const TextStyle(
                                    fontSize: 10, color: Colors.white60)),
                          ],
                        ),
                      ),
                      IconButton(
                        tooltip: 'تسجيل ملاحظة سلوكية',
                        onPressed: () =>
                            _openBehaviorDialog(context, app, st, teacher),
                        icon: const Icon(Icons.rate_review_rounded,
                            color: AppColors.cyan),
                      ),
                      IconButton(
                        tooltip: 'عرض الملف',
                        onPressed: () => app.openUserProfile(st.id),
                        icon: const Icon(Icons.account_circle_outlined,
                            color: Colors.white70),
                      ),
                    ],
                  ),
                )),
          ],
        );

      case 'homework':
        return Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            ElevatedButton.icon(
              style: ElevatedButton.styleFrom(
                backgroundColor: AppColors.amber,
                foregroundColor: const Color(0xFF020617),
              ),
              onPressed: () =>
                  _openAddHomeworkDialog(context, app, teacher, subject),
              icon: const Icon(Icons.add_task),
              label: const Text('نشر واجب بيتي جديد للشعبة',
                  style: TextStyle(fontWeight: FontWeight.w900)),
            ),
            const SizedBox(height: 10),
            ...app.homework.take(5).map((hw) => ListTile(
                  dense: true,
                  contentPadding: EdgeInsets.zero,
                  title: Text(hw.title,
                      style: const TextStyle(
                          fontSize: 12,
                          fontWeight: FontWeight.bold,
                          color: Colors.white)),
                  subtitle: Text('${hw.subjectName} • التسليم: ${hw.dueDate}',
                      style:
                          const TextStyle(fontSize: 10, color: Colors.white60)),
                  trailing: Text('${hw.completedStudentIds.length} أنجزوه',
                      style: const TextStyle(
                          fontSize: 10, color: Color(0xFF6EE7B7))),
                )),
          ],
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
              onPressed: () => _openAddAnnouncementDialog(context, app, teacher),
              icon: const Icon(Icons.campaign),
              label: const Text('نشر تبليغ أو نشاط للطلبة',
                  style: TextStyle(fontWeight: FontWeight.bold)),
            ),
            const SizedBox(height: 10),
            ...app.announcements.take(4).map((a) => Container(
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

      case 'videos':
        return Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            ElevatedButton.icon(
              style: ElevatedButton.styleFrom(
                backgroundColor: Colors.redAccent,
                foregroundColor: Colors.white,
              ),
              onPressed: () =>
                  _openAddVideoDialog(context, app, teacher, subject),
              icon: const Icon(Icons.video_call_rounded),
              label: const Text('إضافة درس فيديو من يوتيوب',
                  style: TextStyle(fontWeight: FontWeight.bold)),
            ),
            const SizedBox(height: 10),
            ...app.videos.map((v) => ListTile(
                  dense: true,
                  contentPadding: EdgeInsets.zero,
                  leading: const Icon(Icons.play_circle_fill,
                      color: Colors.redAccent),
                  title: Text(v.title,
                      style: const TextStyle(
                          fontSize: 12,
                          fontWeight: FontWeight.bold,
                          color: Colors.white)),
                  subtitle: Text('${v.subjectName} • ${v.duration ?? "15:00"}',
                      style:
                          const TextStyle(fontSize: 10, color: Colors.white60)),
                )),
          ],
        );
      default:
        return const SizedBox.shrink();
    }
  }

  void _openGradeEditor(BuildContext context, AppProvider app, User st,
      Subject sub, GradeRecord? rec) {
    final m1 = TextEditingController(text: rec?.monthly1?.toString() ?? '');
    final mid = TextEditingController(text: rec?.midyear?.toString() ?? '');
    final m2 = TextEditingController(text: rec?.monthly2?.toString() ?? '');
    final fin = TextEditingController(text: rec?.finalScore?.toString() ?? '');
    final note = TextEditingController(text: rec?.teacherNote ?? '');

    showDialog(
      context: context,
      builder: (ctx) => AlertDialog(
        backgroundColor: const Color(0xFF0F172A),
        title: Text('درجات ${st.firstName} (${sub.name})',
            style: const TextStyle(color: Colors.white, fontSize: 14)),
        content: SingleChildScrollView(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              _NumField(ctrl: m1, label: 'الشهر الأول'),
              _NumField(ctrl: mid, label: 'نصف السنة'),
              _NumField(ctrl: m2, label: 'الشهر الثاني'),
              _NumField(ctrl: fin, label: 'النهائي'),
              TextField(
                controller: note,
                style: const TextStyle(color: Colors.white, fontSize: 12),
                decoration: const InputDecoration(
                    labelText: 'ملاحظة الأستاذ',
                    labelStyle: TextStyle(color: Colors.white60)),
              ),
            ],
          ),
        ),
        actions: [
          TextButton(
              onPressed: () => Navigator.pop(ctx), child: const Text('إلغاء')),
          ElevatedButton(
            onPressed: () {
              app.db.addOrUpdateGrade(
                studentId: st.id,
                subjectId: sub.id,
                monthly1: int.tryParse(m1.text),
                midyear: int.tryParse(mid.text),
                monthly2: int.tryParse(m2.text),
                finalScore: int.tryParse(fin.text),
                teacherNote: note.text.trim(),
              );
              app.playConfetti();
              Navigator.pop(ctx);
            },
            child: const Text('حفظ الدرجة'),
          ),
        ],
      ),
    );
  }

  void _openBehaviorDialog(
      BuildContext context, AppProvider app, User st, User teacher) {
    String type = 'positive';
    final titleCtrl = TextEditingController();
    final descCtrl = TextEditingController();

    showDialog(
      context: context,
      builder: (ctx) => AlertDialog(
        backgroundColor: const Color(0xFF0F172A),
        title: Text('تسجيل ملاحظة سلوكية لـ ${st.firstName}',
            style: const TextStyle(color: Colors.white, fontSize: 14)),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            DropdownButtonFormField<String>(
              value: type,
              dropdownColor: const Color(0xFF1E293B),
              style: const TextStyle(color: Colors.white, fontSize: 12),
              items: const [
                DropdownMenuItem(value: 'positive', child: Text('سلوك إيجابي 🌟')),
                DropdownMenuItem(value: 'negative', child: Text('تنبيه سلوكي ⚠️')),
              ],
              onChanged: (v) {
                if (v != null) type = v;
              },
            ),
            TextField(
              controller: titleCtrl,
              style: const TextStyle(color: Colors.white, fontSize: 12),
              decoration: const InputDecoration(
                  labelText: 'العنوان',
                  labelStyle: TextStyle(color: Colors.white60)),
            ),
            TextField(
              controller: descCtrl,
              style: const TextStyle(color: Colors.white, fontSize: 12),
              decoration: const InputDecoration(
                  labelText: 'التفاصيل',
                  labelStyle: TextStyle(color: Colors.white60)),
            ),
          ],
        ),
        actions: [
          TextButton(
              onPressed: () => Navigator.pop(ctx), child: const Text('إلغاء')),
          ElevatedButton(
            onPressed: () {
              if (titleCtrl.text.trim().isNotEmpty) {
                app.db.addBehaviorRecord(
                  studentId: st.id,
                  type: type,
                  title: titleCtrl.text.trim(),
                  description: descCtrl.text.trim(),
                  teacherName: teacher.shortName,
                );
              }
              Navigator.pop(ctx);
            },
            child: const Text('حفظ'),
          ),
        ],
      ),
    );
  }

  void _openAddHomeworkDialog(
      BuildContext context, AppProvider app, User teacher, Subject sub) {
    final titleCtrl = TextEditingController();
    final descCtrl = TextEditingController();
    final dueCtrl = TextEditingController(
        text: DateTime.now()
            .add(const Duration(days: 2))
            .toIso8601String()
            .split('T')
            .first);

    showDialog(
      context: context,
      builder: (ctx) => AlertDialog(
        backgroundColor: const Color(0xFF0F172A),
        title: const Text('إضافة واجب بيتي',
            style: TextStyle(color: Colors.white, fontSize: 14)),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            TextField(
              controller: titleCtrl,
              style: const TextStyle(color: Colors.white, fontSize: 12),
              decoration: const InputDecoration(
                  labelText: 'عنوان الواجب',
                  labelStyle: TextStyle(color: Colors.white60)),
            ),
            TextField(
              controller: descCtrl,
              maxLines: 2,
              style: const TextStyle(color: Colors.white, fontSize: 12),
              decoration: const InputDecoration(
                  labelText: 'وصف المطلوب',
                  labelStyle: TextStyle(color: Colors.white60)),
            ),
            TextField(
              controller: dueCtrl,
              style: const TextStyle(color: Colors.white, fontSize: 12),
              decoration: const InputDecoration(
                  labelText: 'تاريخ التسليم',
                  labelStyle: TextStyle(color: Colors.white60)),
            ),
          ],
        ),
        actions: [
          TextButton(
              onPressed: () => Navigator.pop(ctx), child: const Text('إلغاء')),
          ElevatedButton(
            onPressed: () {
              if (titleCtrl.text.trim().isNotEmpty) {
                app.db.addHomework(
                  title: titleCtrl.text.trim(),
                  description: descCtrl.text.trim(),
                  subjectId: sub.id,
                  subjectName: sub.name,
                  teacherId: teacher.id,
                  teacherName: teacher.shortName,
                  classId: _selectedClassId,
                  section: _selectedSection,
                  dueDate: dueCtrl.text.trim(),
                );
                app.playConfetti();
              }
              Navigator.pop(ctx);
            },
            child: const Text('نشر'),
          ),
        ],
      ),
    );
  }

  void _openAddAnnouncementDialog(
      BuildContext context, AppProvider app, User teacher) {
    final titleCtrl = TextEditingController();
    final contentCtrl = TextEditingController();
    showDialog(
      context: context,
      builder: (ctx) => AlertDialog(
        backgroundColor: const Color(0xFF0F172A),
        title: const Text('نشر تبليغ صفي',
            style: TextStyle(color: Colors.white, fontSize: 14)),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            TextField(
              controller: titleCtrl,
              style: const TextStyle(color: Colors.white, fontSize: 12),
              decoration: const InputDecoration(
                  labelText: 'العنوان',
                  labelStyle: TextStyle(color: Colors.white60)),
            ),
            TextField(
              controller: contentCtrl,
              maxLines: 2,
              style: const TextStyle(color: Colors.white, fontSize: 12),
              decoration: const InputDecoration(
                  labelText: 'نص التبليغ',
                  labelStyle: TextStyle(color: Colors.white60)),
            ),
          ],
        ),
        actions: [
          TextButton(
              onPressed: () => Navigator.pop(ctx), child: const Text('إلغاء')),
          ElevatedButton(
            onPressed: () {
              if (titleCtrl.text.trim().isNotEmpty) {
                app.db.addAnnouncement(
                  title: titleCtrl.text.trim(),
                  content: contentCtrl.text.trim(),
                  authorId: teacher.id,
                  authorName: teacher.shortName,
                  authorRole: 'teacher',
                  targetAudience: _selectedClassId,
                  isUrgent: false,
                );
              }
              Navigator.pop(ctx);
            },
            child: const Text('نشر'),
          ),
        ],
      ),
    );
  }

  void _openAddVideoDialog(
      BuildContext context, AppProvider app, User teacher, Subject sub) {
    final titleCtrl = TextEditingController();
    final ytCtrl = TextEditingController(text: '5MgBikgcWnY');
    final descCtrl = TextEditingController();

    showDialog(
      context: context,
      builder: (ctx) => AlertDialog(
        backgroundColor: const Color(0xFF0F172A),
        title: const Text('رفع شرح فيديو يوتيوب',
            style: TextStyle(color: Colors.white, fontSize: 14)),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            TextField(
              controller: titleCtrl,
              style: const TextStyle(color: Colors.white, fontSize: 12),
              decoration: const InputDecoration(
                  labelText: 'عنوان المحاضرة',
                  labelStyle: TextStyle(color: Colors.white60)),
            ),
            TextField(
              controller: ytCtrl,
              style: const TextStyle(color: Colors.white, fontSize: 12),
              decoration: const InputDecoration(
                  labelText: 'معرّف فيديو يوتيوب (Video ID)',
                  labelStyle: TextStyle(color: Colors.white60)),
            ),
            TextField(
              controller: descCtrl,
              style: const TextStyle(color: Colors.white, fontSize: 12),
              decoration: const InputDecoration(
                  labelText: 'وصف الدرس',
                  labelStyle: TextStyle(color: Colors.white60)),
            ),
          ],
        ),
        actions: [
          TextButton(
              onPressed: () => Navigator.pop(ctx), child: const Text('إلغاء')),
          ElevatedButton(
            onPressed: () {
              if (titleCtrl.text.trim().isNotEmpty) {
                app.db.addVideoLesson(
                  title: titleCtrl.text.trim(),
                  description: descCtrl.text.trim(),
                  youtubeVideoId: ytCtrl.text.trim(),
                  subjectId: sub.id,
                  subjectName: sub.name,
                  teacherId: teacher.id,
                  teacherName: teacher.shortName,
                  classId: _selectedClassId,
                  section: _selectedSection,
                );
                app.playConfetti();
              }
              Navigator.pop(ctx);
            },
            child: const Text('نشر الفيديو'),
          ),
        ],
      ),
    );
  }

  InputDecoration _dropDec(String label) => InputDecoration(
        labelText: label,
        labelStyle: const TextStyle(color: Colors.white60, fontSize: 11),
        filled: true,
        fillColor: Colors.white.withOpacity(0.08),
        border: OutlineInputBorder(
          borderRadius: BorderRadius.circular(12),
          borderSide: BorderSide.none,
        ),
        contentPadding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
      );
}

class _AttBtn extends StatelessWidget {
  final String label;
  final bool active;
  final Color color;
  final VoidCallback onTap;
  const _AttBtn(
      {required this.label,
      required this.active,
      required this.color,
      required this.onTap});

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: onTap,
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 9, vertical: 5),
        decoration: BoxDecoration(
          color: active ? color : Colors.white.withOpacity(0.08),
          borderRadius: BorderRadius.circular(10),
        ),
        child: Text(
          label,
          style: TextStyle(
            fontSize: 10.5,
            fontWeight: FontWeight.bold,
            color: active ? Colors.white : Colors.white60,
          ),
        ),
      ),
    );
  }
}

class _NumField extends StatelessWidget {
  final TextEditingController ctrl;
  final String label;
  const _NumField({required this.ctrl, required this.label});

  @override
  Widget build(BuildContext context) {
    return TextField(
      controller: ctrl,
      keyboardType: TextInputType.number,
      style: const TextStyle(color: Colors.white, fontSize: 12),
      decoration: InputDecoration(
          labelText: label,
          labelStyle: const TextStyle(color: Colors.white60)),
    );
  }
}

class _TeacherAppDef {
  final String id;
  final String title;
  final String subtext;
  final IconData icon;
  final List<Color> gradient;
  final String badge;
  const _TeacherAppDef({
    required this.id,
    required this.title,
    required this.subtext,
    required this.icon,
    required this.gradient,
    required this.badge,
  });
}
