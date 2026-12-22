import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:url_launcher/url_launcher.dart';
import '../../models/models.dart';
import '../../providers/app_provider.dart';
import '../../theme/app_theme.dart';

class StudentStudyHub extends StatefulWidget {
  const StudentStudyHub({super.key});

  @override
  State<StudentStudyHub> createState() => _StudentStudyHubState();
}

class _StudentStudyHubState extends State<StudentStudyHub> {
  String _subTab = 'videos'; // 'videos' | 'exams' | 'teachers'
  String _subjectFilter = 'all';

  Future<void> _launchYoutube(String videoId) async {
    final uri = Uri.parse('https://www.youtube.com/watch?v=$videoId');
    await launchUrl(uri, mode: LaunchMode.externalApplication);
  }

  @override
  Widget build(BuildContext context) {
    final app = context.watch<AppProvider>();
    final me = app.currentUser;
    final classId = me?.classId ?? 'class-1';
    final section = me?.section ?? 'أ';

    final studentVideos = app.videos.where((v) {
      final matchesClass = v.classId == classId &&
          (v.section == null || v.section == section || v.section == 'الكل');
      final matchesSub =
          _subjectFilter == 'all' || v.subjectId == _subjectFilter;
      return matchesClass && matchesSub;
    }).toList();

    final studentPastExams = app.pastExams.where((pe) {
      return pe.classId == classId &&
          (_subjectFilter == 'all' || pe.subjectId == _subjectFilter);
    }).toList();

    final teachers = app.users
        .where((u) =>
            u.role == UserRole.teacher && u.status == AccountStatus.approved)
        .toList();

    return ListView(
      padding: const EdgeInsets.fromLTRB(12, 4, 12, 90),
      children: [
        GlassCard(
          padding: const EdgeInsets.all(14),
          gradientColors: [
            const Color(0xFF0F172A),
            const Color(0xFF083344).withOpacity(0.9),
          ],
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const Text(
                'منصة الشروحات المصورة وبنك أسئلة السنوات السابقة',
                style: TextStyle(
                  fontSize: 14,
                  fontWeight: FontWeight.w900,
                  color: Colors.white,
                ),
              ),
              const SizedBox(height: 3),
              const Text(
                'شروحات مخصصة لصفك وشعبتك فقط يرفعها أساتذتك مباشرة',
                style: TextStyle(fontSize: 11, color: Color(0xFFA5F3FC)),
              ),
              const SizedBox(height: 12),
              Row(
                children: [
                  _SubTabPill(
                    label: 'فيديوهات (${studentVideos.length})',
                    active: _subTab == 'videos',
                    onTap: () => setState(() => _subTab = 'videos'),
                  ),
                  const SizedBox(width: 6),
                  _SubTabPill(
                    label: 'أسئلة سابقة (${studentPastExams.length})',
                    active: _subTab == 'exams',
                    onTap: () => setState(() => _subTab = 'exams'),
                  ),
                  const SizedBox(width: 6),
                  _SubTabPill(
                    label: '🌹 الأساتذة',
                    active: _subTab == 'teachers',
                    onTap: () => setState(() => _subTab = 'teachers'),
                  ),
                ],
              ),
            ],
          ),
        ),
        const SizedBox(height: 10),
        SingleChildScrollView(
          scrollDirection: Axis.horizontal,
          child: Row(
            children: [
              _FilterChip(
                label: 'جميع المواد',
                active: _subjectFilter == 'all',
                onTap: () => setState(() => _subjectFilter = 'all'),
              ),
              ...app.subjects.map((s) => Padding(
                    padding: const EdgeInsets.only(right: 6),
                    child: _FilterChip(
                      label: s.name,
                      active: _subjectFilter == s.id,
                      onTap: () => setState(() => _subjectFilter = s.id),
                    ),
                  )),
            ],
          ),
        ),
        const SizedBox(height: 10),
        if (_subTab == 'videos') ...[
          if (studentVideos.isEmpty)
            const Padding(
              padding: EdgeInsets.all(24),
              child: Text(
                'لا توجد شروحات فيديوية مرفوعة لهذه المادة حالياً.',
                textAlign: TextAlign.center,
                style: TextStyle(color: Colors.white60, fontSize: 12),
              ),
            )
          else
            ...studentVideos.map((vid) => Padding(
                  padding: const EdgeInsets.only(bottom: 10),
                  child: GlassCard(
                    padding: EdgeInsets.zero,
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.stretch,
                      children: [
                        GestureDetector(
                          onTap: () => _launchYoutube(vid.youtubeVideoId),
                          child: Stack(
                            alignment: Alignment.center,
                            children: [
                              ClipRRect(
                                borderRadius: const BorderRadius.vertical(
                                    top: Radius.circular(24)),
                                child: SmartImage(
                                  source:
                                      'https://img.youtube.com/vi/${vid.youtubeVideoId}/hqdefault.jpg',
                                  height: 170,
                                  width: double.infinity,
                                ),
                              ),
                              Container(
                                width: 52,
                                height: 52,
                                decoration: const BoxDecoration(
                                  color: Colors.redAccent,
                                  shape: BoxShape.circle,
                                ),
                                child: const Icon(Icons.play_arrow,
                                    color: Colors.white, size: 32),
                              ),
                            ],
                          ),
                        ),
                        Padding(
                          padding: const EdgeInsets.all(12),
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                '${vid.subjectName} • ${vid.duration ?? "15:00"}',
                                style: const TextStyle(
                                    fontSize: 10.5,
                                    color: Color(0xFF67E8F9),
                                    fontWeight: FontWeight.bold),
                              ),
                              const SizedBox(height: 4),
                              Text(
                                vid.title,
                                style: const TextStyle(
                                    fontSize: 13.5,
                                    fontWeight: FontWeight.w900,
                                    color: Colors.white),
                              ),
                              const SizedBox(height: 4),
                              Text(vid.description,
                                  style: const TextStyle(
                                      fontSize: 11.5, color: Colors.white70)),
                              const SizedBox(height: 8),
                              Row(
                                mainAxisAlignment:
                                    MainAxisAlignment.spaceBetween,
                                children: [
                                  Text('الأستاذ: ${vid.teacherName}',
                                      style: const TextStyle(
                                          fontSize: 11, color: Colors.white60)),
                                  ElevatedButton.icon(
                                    style: ElevatedButton.styleFrom(
                                      backgroundColor: AppColors.cyan,
                                      foregroundColor: const Color(0xFF020617),
                                    ),
                                    onPressed: () =>
                                        _launchYoutube(vid.youtubeVideoId),
                                    icon: const Icon(Icons.play_arrow, size: 17),
                                    label: const Text('تشغيل يوتيوب',
                                        style: TextStyle(
                                            fontSize: 11,
                                            fontWeight: FontWeight.bold)),
                                  ),
                                ],
                              ),
                            ],
                          ),
                        ),
                      ],
                    ),
                  ),
                )),
        ],
        if (_subTab == 'exams') ...[
          if (studentPastExams.isEmpty)
            const Padding(
              padding: EdgeInsets.all(24),
              child: Text(
                'لا توجد نماذج أسئلة سنوات سابقة لهذه المادة حالياً.',
                textAlign: TextAlign.center,
                style: TextStyle(color: Colors.white60, fontSize: 12),
              ),
            )
          else
            ...studentPastExams.map((exam) => Padding(
                  padding: const EdgeInsets.only(bottom: 10),
                  child: GlassCard(
                    padding: const EdgeInsets.all(14),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Row(
                          mainAxisAlignment: MainAxisAlignment.spaceBetween,
                          children: [
                            Container(
                              padding: const EdgeInsets.symmetric(
                                  horizontal: 8, vertical: 3),
                              decoration: BoxDecoration(
                                color: AppColors.amber.withOpacity(0.2),
                                borderRadius: BorderRadius.circular(10),
                              ),
                              child: Text('${exam.round} (${exam.year})',
                                  style: const TextStyle(
                                      fontSize: 10.5,
                                      fontWeight: FontWeight.bold,
                                      color: Color(0xFFFCD34D))),
                            ),
                            Text(exam.subjectName,
                                style: const TextStyle(
                                    fontSize: 11, color: Color(0xFFA5B4FC))),
                          ],
                        ),
                        const SizedBox(height: 8),
                        Text(exam.title,
                            style: const TextStyle(
                                fontSize: 13.5,
                                fontWeight: FontWeight.bold,
                                color: Colors.white)),
                        if (exam.questionText != null) ...[
                          const SizedBox(height: 8),
                          Container(
                            width: double.infinity,
                            padding: const EdgeInsets.all(10),
                            decoration: BoxDecoration(
                              color: Colors.white.withOpacity(0.05),
                              borderRadius: BorderRadius.circular(12),
                            ),
                            child: Text(exam.questionText!,
                                style: const TextStyle(
                                    fontSize: 11.5, color: Colors.white70)),
                          ),
                        ],
                        if (exam.imageUrl != null) ...[
                          const SizedBox(height: 8),
                          GestureDetector(
                            onTap: () {
                              showDialog(
                                context: context,
                                builder: (_) => Dialog(
                                  backgroundColor: Colors.black,
                                  child: InteractiveViewer(
                                    child: SmartImage(source: exam.imageUrl!),
                                  ),
                                ),
                              );
                            },
                            child: SmartImage(
                              source: exam.imageUrl!,
                              height: 150,
                              width: double.infinity,
                              borderRadius: BorderRadius.circular(14),
                            ),
                          ),
                        ],
                        const SizedBox(height: 8),
                        Text('أضافها: ${exam.teacherName} • ${exam.createdAt}',
                            style: const TextStyle(
                                fontSize: 10, color: Colors.white54)),
                      ],
                    ),
                  ),
                )),
        ],
        if (_subTab == 'teachers')
          ...teachers.map((t) => Padding(
                padding: const EdgeInsets.only(bottom: 10),
                child: GlassCard(
                  padding: const EdgeInsets.all(12),
                  child: Row(
                    children: [
                      ClipOval(
                        child: SmartImage(
                            source: t.avatarUrl, width: 46, height: 46),
                      ),
                      const SizedBox(width: 10),
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(t.shortName,
                                style: const TextStyle(
                                    fontSize: 13,
                                    fontWeight: FontWeight.bold,
                                    color: Colors.white)),
                            Text(t.specialization ?? 'أستاذ مادة',
                                style: const TextStyle(
                                    fontSize: 10.5, color: Color(0xFFA5B4FC))),
                            Text('🌹 ${t.rosesCount} وردة مستلمة',
                                style: const TextStyle(
                                    fontSize: 11, color: Color(0xFFFDA4AF))),
                          ],
                        ),
                      ),
                      ElevatedButton(
                        style: ElevatedButton.styleFrom(
                          backgroundColor: AppColors.rose,
                          foregroundColor: Colors.white,
                        ),
                        onPressed: () {
                          app.db.sendRoseToTeacher(t.id);
                          app.playConfetti();
                        },
                        child: const Text('🌹 إهداء وردة',
                            style: TextStyle(
                                fontSize: 11, fontWeight: FontWeight.bold)),
                      ),
                    ],
                  ),
                ),
              )),
      ],
    );
  }
}

class _SubTabPill extends StatelessWidget {
  final String label;
  final bool active;
  final VoidCallback onTap;
  const _SubTabPill(
      {required this.label, required this.active, required this.onTap});

  @override
  Widget build(BuildContext context) {
    return Expanded(
      child: GestureDetector(
        onTap: onTap,
        child: Container(
          padding: const EdgeInsets.symmetric(vertical: 8),
          decoration: BoxDecoration(
            color: active ? AppColors.cyan : Colors.white.withOpacity(0.1),
            borderRadius: BorderRadius.circular(12),
          ),
          child: Text(
            label,
            textAlign: TextAlign.center,
            style: TextStyle(
              fontSize: 10.5,
              fontWeight: FontWeight.w900,
              color: active ? const Color(0xFF020617) : Colors.white70,
            ),
          ),
        ),
      ),
    );
  }
}

class _FilterChip extends StatelessWidget {
  final String label;
  final bool active;
  final VoidCallback onTap;
  const _FilterChip(
      {required this.label, required this.active, required this.onTap});

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: onTap,
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
        decoration: BoxDecoration(
          color: active
              ? AppColors.cyan.withOpacity(0.22)
              : Colors.white.withOpacity(0.06),
          borderRadius: BorderRadius.circular(12),
          border: Border.all(
              color: active ? AppColors.cyan : Colors.white.withOpacity(0.12)),
        ),
        child: Text(
          label,
          style: TextStyle(
            fontSize: 11,
            fontWeight: FontWeight.bold,
            color: active ? const Color(0xFF67E8F9) : Colors.white70,
          ),
        ),
      ),
    );
  }
}
