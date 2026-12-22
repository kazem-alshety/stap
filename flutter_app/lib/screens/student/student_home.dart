import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../models/models.dart';
import '../../providers/app_provider.dart';
import '../../theme/app_theme.dart';
import '../../widgets/common/inspiration_centerpiece.dart';

class StudentHome extends StatefulWidget {
  const StudentHome({super.key});

  @override
  State<StudentHome> createState() => _StudentHomeState();
}

class _StudentHomeState extends State<StudentHome> {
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

  String _arabicDayName(int weekday) {
    switch (weekday) {
      case DateTime.sunday:
        return 'الأحد';
      case DateTime.monday:
        return 'الإثنين';
      case DateTime.tuesday:
        return 'الثلاثاء';
      case DateTime.wednesday:
        return 'الأربعاء';
      case DateTime.thursday:
        return 'الخميس';
      case DateTime.friday:
        return 'الجمعة';
      case DateTime.saturday:
        return 'السبت';
      default:
        return 'الأحد';
    }
  }

  @override
  Widget build(BuildContext context) {
    final app = context.watch<AppProvider>();
    final student = app.currentUser;
    if (student == null) return const SizedBox.shrink();

    final classId = student.classId ?? 'class-1';
    final section = student.section ?? 'أ';

    final myHomework = app.homework
        .where((h) => h.classId == classId && h.section == section)
        .toList();
    final unfinishedHw = myHomework
        .where((h) => !h.completedStudentIds.contains(student.id))
        .toList();
    final completedHw = myHomework
        .where((h) => h.completedStudentIds.contains(student.id))
        .toList();
    final myTimetable = app.timetable
        .where((t) => t.classId == classId && t.section == section)
        .toList();
    final myGrades =
        app.grades.where((g) => g.studentId == student.id).toList();
    final myVideos = app.videos
        .where((v) =>
            v.classId == classId &&
            (v.section == null || v.section == section || v.section == 'الكل'))
        .toList();

    final apps = [
      _StuAppDef(
        id: 'homework',
        title: 'الواجبات',
        subtext: 'واجبات غير منجزة',
        icon: Icons.assignment_late_rounded,
        gradient: const [Color(0xFFF59E0B), Color(0xFFEA580C)],
        badge: '${unfinishedHw.length}',
      ),
      _StuAppDef(
        id: 'timetable',
        title: 'الجدول',
        subtext: 'جدول الدروس الأسبوعي',
        icon: Icons.calendar_view_week_rounded,
        gradient: const [Color(0xFF10B981), Color(0xFF0D9488)],
        badge: '${myTimetable.length}',
      ),
      _StuAppDef(
        id: 'grades',
        title: 'درجاتي',
        subtext: 'التفوق والنتائج',
        icon: Icons.military_tech_rounded,
        gradient: const [Color(0xFF6366F1), Color(0xFF9333EA)],
        badge: '${myGrades.length}',
      ),
      _StuAppDef(
        id: 'completed',
        title: 'المنجزة',
        subtext: 'واجبات تم إتمامها',
        icon: Icons.task_alt_rounded,
        gradient: const [Color(0xFF06B6D4), Color(0xFF2563EB)],
        badge: '${completedHw.length}',
      ),
      _StuAppDef(
        id: 'study',
        title: 'شروحاتي',
        subtext: 'مكتبة الفيديو والأسئلة',
        icon: Icons.ondemand_video_rounded,
        gradient: const [Color(0xFFF43F5E), Color(0xFFDB2777)],
        badge: '${myVideos.length}',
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
                      'حقيبة الطالب الذكية: ${student.firstName}',
                      style: const TextStyle(
                        fontSize: 12.5,
                        fontWeight: FontWeight.w900,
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
              child: _buildBody(context, app, student, def.id, unfinishedHw,
                  completedHw, myTimetable, myGrades, myVideos),
            );
          }(),
        const InspirationCenterpiece(),
      ],
    );
  }

  Widget _buildBody(
    BuildContext context,
    AppProvider app,
    User student,
    String id,
    List<Homework> unfinishedHw,
    List<Homework> completedHw,
    List<LessonPeriod> timetable,
    List<GradeRecord> grades,
    List<VideoLesson> videos,
  ) {
    final now = DateTime.now();
    final todayName = _arabicDayName(now.weekday);
    final tomorrowName = _arabicDayName(now.add(const Duration(days: 1)).weekday);

    switch (id) {
      case 'homework':
      case 'completed':
        final list = id == 'homework' ? unfinishedHw : completedHw;
        if (list.isEmpty) {
          return Text(
            id == 'homework'
                ? 'أحسنت! لا توجد واجبات متبقية عليك الآن 🎉'
                : 'لم تؤشر على أي واجب كمنجز بعد.',
            style: const TextStyle(fontSize: 12, color: Colors.white70),
          );
        }
        return Column(
          children: list.map((hw) {
            final done = hw.completedStudentIds.contains(student.id);
            return Container(
              margin: const EdgeInsets.only(bottom: 10),
              padding: const EdgeInsets.all(11),
              decoration: BoxDecoration(
                color: Colors.white.withOpacity(0.05),
                borderRadius: BorderRadius.circular(14),
                border: Border.all(color: Colors.white12),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    children: [
                      Expanded(
                        child: Text(
                          '${hw.subjectName}: ${hw.title}',
                          style: const TextStyle(
                              fontSize: 12.5,
                              fontWeight: FontWeight.bold,
                              color: Colors.white),
                        ),
                      ),
                      Checkbox(
                        value: done,
                        activeColor: AppColors.emerald,
                        onChanged: (_) {
                          app.db.toggleHomeworkCompletion(hw.id, student.id);
                          if (!done) app.playConfetti();
                        },
                      ),
                    ],
                  ),
                  Text(hw.description,
                      style:
                          const TextStyle(fontSize: 11, color: Colors.white70)),
                  if (hw.imageUrl != null) ...[
                    const SizedBox(height: 8),
                    GestureDetector(
                      onTap: () {
                        showDialog(
                          context: context,
                          builder: (_) => Dialog(
                            backgroundColor: Colors.black,
                            child: InteractiveViewer(
                              child: SmartImage(source: hw.imageUrl!),
                            ),
                          ),
                        );
                      },
                      child: SmartImage(
                        source: hw.imageUrl!,
                        height: 120,
                        width: double.infinity,
                        borderRadius: BorderRadius.circular(12),
                      ),
                    ),
                  ],
                  const SizedBox(height: 4),
                  Text('المعلم: ${hw.teacherName} • التسليم: ${hw.dueDate}',
                      style: const TextStyle(
                          fontSize: 10, color: Color(0xFFFCD34D))),
                ],
              ),
            );
          }).toList(),
        );

      case 'timetable':
        const days = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس'];
        return Column(
          children: days.map((day) {
            final lessons = timetable.where((t) => t.day == day).toList()
              ..sort((a, b) => a.periodNumber.compareTo(b.periodNumber));
            final isToday = day == todayName;
            final isTomorrow = day == tomorrowName;
            return Container(
              margin: const EdgeInsets.only(bottom: 8),
              padding: const EdgeInsets.all(10),
              decoration: BoxDecoration(
                color: isToday
                    ? AppColors.emerald.withOpacity(0.15)
                    : isTomorrow
                        ? AppColors.amber.withOpacity(0.15)
                        : Colors.white.withOpacity(0.05),
                borderRadius: BorderRadius.circular(14),
                border: Border.all(
                  color: isToday
                      ? AppColors.emerald
                      : isTomorrow
                          ? AppColors.amber
                          : Colors.white12,
                ),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    children: [
                      Text(
                        day,
                        style: TextStyle(
                          fontSize: 12.5,
                          fontWeight: FontWeight.w900,
                          color: isToday
                              ? const Color(0xFF6EE7B7)
                              : isTomorrow
                                  ? const Color(0xFFFCD34D)
                                  : Colors.white,
                        ),
                      ),
                      const SizedBox(width: 8),
                      if (isToday)
                        const Text('• دروس اليوم',
                            style: TextStyle(
                                fontSize: 10, color: Color(0xFF6EE7B7))),
                      if (isTomorrow)
                        const Text('• دروس الغد',
                            style: TextStyle(
                                fontSize: 10, color: Color(0xFFFCD34D))),
                    ],
                  ),
                  const SizedBox(height: 6),
                  if (lessons.isEmpty)
                    const Text('لا توجد حصص مسجلة',
                        style: TextStyle(fontSize: 10.5, color: Colors.white54))
                  else
                    Wrap(
                      spacing: 6,
                      runSpacing: 6,
                      children: lessons
                          .map((l) => Chip(
                                backgroundColor: Colors.black26,
                                label: Text(
                                  '${l.periodNumber}. ${l.subjectName} (${l.startTime})',
                                  style: const TextStyle(
                                      fontSize: 10.5, color: Colors.white),
                                ),
                              ))
                          .toList(),
                    ),
                ],
              ),
            );
          }).toList(),
        );

      case 'grades':
        return Column(
          children: grades.map((g) {
            final sub =
                app.subjects.where((s) => s.id == g.subjectId).firstOrNull;
            return ListTile(
              dense: true,
              contentPadding: EdgeInsets.zero,
              title: Text(sub?.name ?? 'المادة',
                  style: const TextStyle(
                      fontSize: 12.5,
                      fontWeight: FontWeight.bold,
                      color: Colors.white)),
              subtitle: Text(
                'ش1: ${g.monthly1 ?? "-"} | نصف: ${g.midyear ?? "-"} | ش2: ${g.monthly2 ?? "-"}',
                style:
                    const TextStyle(fontSize: 11, color: Color(0xFFA5B4FC)),
              ),
              trailing: Text(
                '${g.finalScore ?? g.midyear ?? g.monthly1 ?? "-"}',
                style: const TextStyle(
                    fontSize: 16,
                    fontWeight: FontWeight.w900,
                    color: Color(0xFF6EE7B7)),
              ),
            );
          }).toList(),
        );

      case 'study':
        return Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            ...videos.map((v) => ListTile(
                  dense: true,
                  contentPadding: EdgeInsets.zero,
                  leading: const Icon(Icons.play_circle_filled,
                      color: Colors.redAccent),
                  title: Text(v.title,
                      style: const TextStyle(
                          fontSize: 12,
                          fontWeight: FontWeight.bold,
                          color: Colors.white)),
                  subtitle: Text('${v.subjectName} • ${v.teacherName}',
                      style:
                          const TextStyle(fontSize: 10, color: Colors.white60)),
                )),
            const SizedBox(height: 8),
            ElevatedButton.icon(
              style: ElevatedButton.styleFrom(
                backgroundColor: AppColors.cyan,
                foregroundColor: const Color(0xFF020617),
              ),
              onPressed: () => app.setActiveTab(AppTab.studentStudy),
              icon: const Icon(Icons.open_in_new),
              label: const Text('فتح منصة الدروس والأسئلة الكاملة',
                  style: TextStyle(fontWeight: FontWeight.bold)),
            ),
          ],
        );
      default:
        return const SizedBox.shrink();
    }
  }
}

class _StuAppDef {
  final String id;
  final String title;
  final String subtext;
  final IconData icon;
  final List<Color> gradient;
  final String badge;
  const _StuAppDef({
    required this.id,
    required this.title,
    required this.subtext,
    required this.icon,
    required this.gradient,
    required this.badge,
  });
}
