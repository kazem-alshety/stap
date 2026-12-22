import 'dart:convert';
import 'package:flutter/foundation.dart';
import 'package:shared_preferences/shared_preferences.dart';
import '../models/models.dart';

class StorageKeys {
  static const String users = 'madrasati_users_v4';
  static const String stages = 'madrasati_stages_v4';
  static const String classes = 'madrasati_classes_v4';
  static const String subjects = 'madrasati_subjects_v4';
  static const String attendance = 'madrasati_attendance_v4';
  static const String leaves = 'madrasati_leaves_v4';
  static const String grades = 'madrasati_grades_v4';
  static const String homework = 'madrasati_homework_v4';
  static const String timetable = 'madrasati_timetable_v4';
  static const String announcements = 'madrasati_announcements_v4';
  static const String exams = 'madrasati_exams_v4';
  static const String videos = 'madrasati_videos_v4';
  static const String pastExams = 'madrasati_past_exams_v4';
  static const String posts = 'madrasati_posts_v4';
  static const String stories = 'madrasati_stories_v4';
  static const String chats = 'madrasati_chats_v4';
  static const String behaviors = 'madrasati_behaviors_v4';
  static const String socialNotifs = 'madrasati_social_notifs_v4';
  static const String settings = 'madrasati_settings_v4';
  static const String inspiration = 'madrasati_inspiration_v4';
  static const String currentUserId = 'madrasati_current_user_id_v4';
}

class MockDatabase extends ChangeNotifier {
  static final MockDatabase instance = MockDatabase._internal();
  factory MockDatabase() => instance;
  MockDatabase._internal();

  SharedPreferences? _prefs;
  bool _initialized = false;

  late List<User> users;
  late List<SchoolStage> stages;
  late List<SchoolClass> classes;
  late List<Subject> subjects;
  late List<AttendanceRecord> attendance;
  late List<LeaveRequest> leaves;
  late List<GradeRecord> grades;
  late List<Homework> homework;
  late List<LessonPeriod> timetable;
  late List<Announcement> announcements;
  late List<ExamScheduleItem> exams;
  late List<VideoLesson> videos;
  late List<PastExam> pastExams;
  late List<SocialPost> posts;
  late List<StoryItem> stories;
  late List<ChatMessage> chats;
  late List<StudentBehaviorRecord> behaviors;
  late List<SocialNotification> socialNotifications;
  late SchoolSettings settings;
  late InspirationCenterpieceConfig inspirationConfig;

  Future<void> init() async {
    if (_initialized) return;
    _prefs = await SharedPreferences.getInstance();
    _loadAll();
    _initialized = true;
  }

  void _loadAll() {
    users = _readList(StorageKeys.users, User.fromJson, _initialUsers);
    stages = _readList(StorageKeys.stages, SchoolStage.fromJson, _initialStages);
    classes =
        _readList(StorageKeys.classes, SchoolClass.fromJson, _initialClasses);
    subjects =
        _readList(StorageKeys.subjects, Subject.fromJson, _initialSubjects);
    attendance = _readList(
        StorageKeys.attendance, AttendanceRecord.fromJson, _initialAttendance);
    leaves =
        _readList(StorageKeys.leaves, LeaveRequest.fromJson, _initialLeaves);
    grades =
        _readList(StorageKeys.grades, GradeRecord.fromJson, _initialGrades);
    homework =
        _readList(StorageKeys.homework, Homework.fromJson, _initialHomework);
    timetable = _readList(
        StorageKeys.timetable, LessonPeriod.fromJson, _initialTimetable);
    announcements = _readList(StorageKeys.announcements, Announcement.fromJson,
        _initialAnnouncements);
    exams =
        _readList(StorageKeys.exams, ExamScheduleItem.fromJson, _initialExams);
    videos =
        _readList(StorageKeys.videos, VideoLesson.fromJson, _initialVideos);
    pastExams =
        _readList(StorageKeys.pastExams, PastExam.fromJson, _initialPastExams);
    posts = _readList(StorageKeys.posts, SocialPost.fromJson, _initialPosts);
    stories =
        _readList(StorageKeys.stories, StoryItem.fromJson, _initialStories);
    chats =
        _readList(StorageKeys.chats, ChatMessage.fromJson, _initialChats);
    behaviors = _readList(StorageKeys.behaviors, StudentBehaviorRecord.fromJson,
        _initialBehaviors);
    socialNotifications = _readList(
        StorageKeys.socialNotifs, SocialNotification.fromJson, () => []);
    settings = _readSingle(
        StorageKeys.settings, SchoolSettings.fromJson, _initialSettings);
    inspirationConfig = _readSingle(StorageKeys.inspiration,
        InspirationCenterpieceConfig.fromJson, _initialInspirationConfig);
  }

  List<T> _readList<T>(
    String key,
    T Function(Map<String, dynamic>) fromJson,
    List<T> Function() fallback,
  ) {
    final raw = _prefs?.getString(key);
    if (raw == null || raw.isEmpty) {
      final initial = fallback();
      return List<T>.from(initial);
    }
    try {
      final decoded = jsonDecode(raw) as List<dynamic>;
      return decoded
          .map((e) => fromJson(e as Map<String, dynamic>))
          .toList();
    } catch (_) {
      return List<T>.from(fallback());
    }
  }

  T _readSingle<T>(
    String key,
    T Function(Map<String, dynamic>) fromJson,
    T Function() fallback,
  ) {
    final raw = _prefs?.getString(key);
    if (raw == null || raw.isEmpty) {
      return fallback();
    }
    try {
      return fromJson(jsonDecode(raw) as Map<String, dynamic>);
    } catch (_) {
      return fallback();
    }
  }

  void _save(String key, Object value) {
    if (_prefs == null) return;
    _prefs!.setString(key, jsonEncode(value));
  }

  String? getSavedCurrentUserId() => _prefs?.getString(StorageKeys.currentUserId);

  Future<void> setSavedCurrentUserId(String userId) async {
    await _prefs?.setString(StorageKeys.currentUserId, userId);
  }

  String _todayIso() {
    final now = DateTime.now();
    return '${now.year}-${now.month.toString().padLeft(2, '0')}-${now.day.toString().padLeft(2, '0')}';
  }

  String _nowTimeLabel() {
    final now = DateTime.now();
    final hour12 = now.hour % 12 == 0 ? 12 : now.hour % 12;
    final min = now.minute.toString().padLeft(2, '0');
    final period = now.hour >= 12 ? 'م' : 'ص';
    return '$hour12:$min $period';
  }

  // ==================== MUTATIONS ====================

  User addUser(User user) {
    users.add(user);
    _save(StorageKeys.users, users.map((u) => u.toJson()).toList());
    notifyListeners();
    return user;
  }

  void updateUserStatus(String userId, AccountStatus status) {
    final idx = users.indexWhere((u) => u.id == userId);
    if (idx != -1) {
      users[idx] = users[idx].copyWith(status: status);
      _save(StorageKeys.users, users.map((u) => u.toJson()).toList());
      notifyListeners();
    }
  }

  void linkChildToParent(String childId, String parentId) {
    final idx = users.indexWhere((u) => u.id == childId);
    if (idx != -1) {
      users[idx] = users[idx].copyWith(parentId: parentId);
      _save(StorageKeys.users, users.map((u) => u.toJson()).toList());
      notifyListeners();
    }
  }

  void toggleFavoriteContact(String currentUserId, String targetUserId) {
    final idx = users.indexWhere((u) => u.id == currentUserId);
    if (idx == -1) return;
    final favs = List<String>.from(users[idx].favoriteContactIds);
    if (favs.contains(targetUserId)) {
      favs.remove(targetUserId);
    } else {
      favs.add(targetUserId);
    }
    users[idx] = users[idx].copyWith(favoriteContactIds: favs);
    _save(StorageKeys.users, users.map((u) => u.toJson()).toList());
    notifyListeners();
  }

  void toggleBlockUser(String currentUserId, String targetUserId) {
    final idx = users.indexWhere((u) => u.id == currentUserId);
    if (idx == -1) return;
    final blocked = List<String>.from(users[idx].blockedUserIds);
    if (blocked.contains(targetUserId)) {
      blocked.remove(targetUserId);
    } else {
      blocked.add(targetUserId);
    }
    users[idx] = users[idx].copyWith(blockedUserIds: blocked);
    _save(StorageKeys.users, users.map((u) => u.toJson()).toList());
    notifyListeners();
  }

  void deleteConversation(String userA, String userB) {
    chats.removeWhere((c) =>
        (c.senderId == userA && c.receiverId == userB) ||
        (c.senderId == userB && c.receiverId == userA));
    _save(StorageKeys.chats, chats.map((c) => c.toJson()).toList());
    notifyListeners();
  }

  bool toggleAnonymousRose(String targetUserId, String giverUserId) {
    final idx = users.indexWhere((u) => u.id == targetUserId);
    if (idx == -1) return false;
    final givers = List<String>.from(users[idx].roseGiverIds);
    bool added;
    if (givers.contains(giverUserId)) {
      givers.remove(giverUserId);
      added = false;
    } else {
      givers.add(giverUserId);
      added = true;
    }
    users[idx] = users[idx].copyWith(
      roseGiverIds: givers,
      rosesCount: givers.length,
    );
    _save(StorageKeys.users, users.map((u) => u.toJson()).toList());
    notifyListeners();
    return added;
  }

  void sendRoseToTeacher(String teacherId, {String? giverUserId}) {
    final idx = users.indexWhere((u) => u.id == teacherId);
    if (idx == -1) return;
    if (giverUserId != null) {
      final givers = List<String>.from(users[idx].roseGiverIds);
      if (!givers.contains(giverUserId)) {
        givers.add(giverUserId);
        users[idx] = users[idx].copyWith(
          roseGiverIds: givers,
          rosesCount: users[idx].rosesCount + 1,
        );
      }
    } else {
      users[idx] = users[idx].copyWith(rosesCount: users[idx].rosesCount + 1);
    }
    _save(StorageKeys.users, users.map((u) => u.toJson()).toList());
    notifyListeners();
  }

  void updateTeacherProgress(String teacherId, int progress) {
    final idx = users.indexWhere((u) => u.id == teacherId);
    if (idx == -1) return;
    users[idx] = users[idx].copyWith(curriculumProgress: progress.clamp(0, 100));
    _save(StorageKeys.users, users.map((u) => u.toJson()).toList());
    notifyListeners();
  }

  void addLeaveRequest({
    required String studentId,
    required String parentId,
    required String startDate,
    required String endDate,
    required String reason,
    required String notes,
  }) {
    final newReq = LeaveRequest(
      id: 'leave-${DateTime.now().millisecondsSinceEpoch}',
      studentId: studentId,
      parentId: parentId,
      startDate: startDate,
      endDate: endDate,
      reason: reason,
      notes: notes,
      isBiometricConfirmed: true,
      status: 'pending',
      createdAt: _todayIso(),
    );
    leaves.insert(0, newReq);
    _save(StorageKeys.leaves, leaves.map((l) => l.toJson()).toList());
    notifyListeners();
  }

  void updateLeaveStatus(String leaveId, String status) {
    final idx = leaves.indexWhere((l) => l.id == leaveId);
    if (idx == -1) return;
    final req = leaves[idx].copyWith(status: status);
    leaves[idx] = req;
    _save(StorageKeys.leaves, leaves.map((l) => l.toJson()).toList());

    if (status == 'approved') {
      final existingIdx = attendance.indexWhere(
          (a) => a.studentId == req.studentId && a.date == req.startDate);
      if (existingIdx != -1) {
        attendance[existingIdx] = attendance[existingIdx].copyWith(
          status: 'excused',
          note: 'إجازة رسمية معتمدة بالبصمة: ${req.reason}',
        );
      } else {
        attendance.add(AttendanceRecord(
          id: 'att-${DateTime.now().millisecondsSinceEpoch}',
          studentId: req.studentId,
          date: req.startDate,
          status: 'excused',
          note: 'إجازة رسمية معتمدة بالبصمة: ${req.reason}',
        ));
      }
      _save(StorageKeys.attendance, attendance.map((a) => a.toJson()).toList());
    }
    notifyListeners();
  }

  void recordAttendance({
    required String studentId,
    required String date,
    required String status,
    String? note,
    String? teacherId,
  }) {
    final existingIdx = attendance
        .indexWhere((a) => a.studentId == studentId && a.date == date);
    if (existingIdx != -1) {
      attendance[existingIdx] = attendance[existingIdx].copyWith(
        status: status,
        note: note ?? attendance[existingIdx].note,
        recordedByTeacherId: teacherId,
      );
    } else {
      attendance.add(AttendanceRecord(
        id: 'att-${DateTime.now().millisecondsSinceEpoch}',
        studentId: studentId,
        date: date,
        status: status,
        note: note,
        recordedByTeacherId: teacherId,
      ));
    }
    _save(StorageKeys.attendance, attendance.map((a) => a.toJson()).toList());
    notifyListeners();
  }

  void addOrUpdateGrade({
    required String studentId,
    required String subjectId,
    int? monthly1,
    int? midyear,
    int? monthly2,
    int? finalScore,
    String? teacherNote,
  }) {
    final idx = grades.indexWhere(
        (g) => g.studentId == studentId && g.subjectId == subjectId);
    if (idx != -1) {
      grades[idx] = grades[idx].copyWith(
        monthly1: monthly1,
        midyear: midyear,
        monthly2: monthly2,
        finalScore: finalScore,
        teacherNote: teacherNote,
      );
    } else {
      grades.add(GradeRecord(
        id: 'grade-${DateTime.now().millisecondsSinceEpoch}',
        studentId: studentId,
        subjectId: subjectId,
        monthly1: monthly1,
        midyear: midyear,
        monthly2: monthly2,
        finalScore: finalScore,
        teacherNote: teacherNote,
      ));
    }
    _save(StorageKeys.grades, grades.map((g) => g.toJson()).toList());
    notifyListeners();
  }

  void addBehaviorRecord({
    required String studentId,
    required String type,
    required String title,
    required String description,
    required String teacherName,
  }) {
    behaviors.insert(
      0,
      StudentBehaviorRecord(
        id: 'beh-${DateTime.now().millisecondsSinceEpoch}',
        studentId: studentId,
        type: type,
        title: title,
        description: description,
        date: _todayIso(),
        recordedByTeacherName: teacherName,
      ),
    );
    _save(StorageKeys.behaviors, behaviors.map((b) => b.toJson()).toList());
    notifyListeners();
  }

  void addHomework({
    required String title,
    required String description,
    required String subjectId,
    required String subjectName,
    required String teacherId,
    required String teacherName,
    required String classId,
    required String section,
    required String dueDate,
    String? imageUrl,
  }) {
    homework.insert(
      0,
      Homework(
        id: 'hw-${DateTime.now().millisecondsSinceEpoch}',
        title: title,
        description: description,
        subjectId: subjectId,
        subjectName: subjectName,
        teacherId: teacherId,
        teacherName: teacherName,
        classId: classId,
        section: section,
        dueDate: dueDate,
        imageUrl: imageUrl,
        completedStudentIds: const [],
      ),
    );
    _save(StorageKeys.homework, homework.map((h) => h.toJson()).toList());
    notifyListeners();
  }

  void toggleHomeworkCompletion(String hwId, String studentId) {
    final idx = homework.indexWhere((h) => h.id == hwId);
    if (idx == -1) return;
    final list = List<String>.from(homework[idx].completedStudentIds);
    if (list.contains(studentId)) {
      list.remove(studentId);
    } else {
      list.add(studentId);
    }
    homework[idx] = homework[idx].copyWith(completedStudentIds: list);
    _save(StorageKeys.homework, homework.map((h) => h.toJson()).toList());
    notifyListeners();
  }

  void addAnnouncement({
    required String title,
    required String content,
    required String authorId,
    required String authorName,
    required String authorRole,
    required String targetAudience,
    required bool isUrgent,
  }) {
    announcements.insert(
      0,
      Announcement(
        id: 'ann-${DateTime.now().millisecondsSinceEpoch}',
        title: title,
        content: content,
        authorId: authorId,
        authorName: authorName,
        authorRole: authorRole,
        targetAudience: targetAudience,
        isUrgent: isUrgent,
        createdAt: _todayIso(),
      ),
    );
    _save(StorageKeys.announcements,
        announcements.map((a) => a.toJson()).toList());
    notifyListeners();
  }

  void addVideoLesson({
    required String title,
    required String description,
    required String youtubeVideoId,
    required String subjectId,
    required String subjectName,
    required String teacherId,
    required String teacherName,
    required String classId,
    String? section,
    String? duration,
  }) {
    videos.insert(
      0,
      VideoLesson(
        id: 'vid-${DateTime.now().millisecondsSinceEpoch}',
        title: title,
        description: description,
        youtubeVideoId: youtubeVideoId,
        subjectId: subjectId,
        subjectName: subjectName,
        teacherId: teacherId,
        teacherName: teacherName,
        classId: classId,
        section: section,
        duration: duration ?? '15:00',
        createdAt: _todayIso(),
      ),
    );
    _save(StorageKeys.videos, videos.map((v) => v.toJson()).toList());
    notifyListeners();
  }

  void addPastExam({
    required String title,
    required String subjectId,
    required String subjectName,
    required String classId,
    required String year,
    required String round,
    String? imageUrl,
    String? questionText,
    required String teacherName,
  }) {
    pastExams.insert(
      0,
      PastExam(
        id: 'pe-${DateTime.now().millisecondsSinceEpoch}',
        title: title,
        subjectId: subjectId,
        subjectName: subjectName,
        classId: classId,
        year: year,
        round: round,
        imageUrl: imageUrl,
        questionText: questionText,
        teacherName: teacherName,
        createdAt: _todayIso(),
      ),
    );
    _save(StorageKeys.pastExams, pastExams.map((e) => e.toJson()).toList());
    notifyListeners();
  }

  void generateAutoTimetable(String classId, String section) {
    timetable
        .removeWhere((t) => t.classId == classId && t.section == section);
    const days = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس'];
    const times = [
      ['08:00', '08:45'],
      ['08:50', '09:35'],
      ['09:45', '10:30'],
      ['10:35', '11:20'],
    ];

    final approvedTeachers = users
        .where(
            (u) => u.role == UserRole.teacher && u.status == AccountStatus.approved)
        .toList();

    for (var dIdx = 0; dIdx < days.length; dIdx++) {
      for (var pIdx = 0; pIdx < 4; pIdx++) {
        final sub = subjects[(dIdx + pIdx) % subjects.length];
        final teacher = approvedTeachers.firstWhere(
          (t) => t.subjectId == sub.id,
          orElse: () => approvedTeachers.isNotEmpty
              ? approvedTeachers.first
              : const User(
                  id: 't-fallback',
                  firstName: 'أستاذ',
                  fatherName: 'المادة',
                  grandfatherName: '',
                  familyName: '',
                  motherFullName: '',
                  phone: '',
                  role: UserRole.teacher,
                  status: AccountStatus.approved,
                  avatarUrl: '',
                ),
        );
        timetable.add(LessonPeriod(
          id: 'tt-$classId-$section-$dIdx-$pIdx',
          day: days[dIdx],
          periodNumber: pIdx + 1,
          subjectId: sub.id,
          subjectName: sub.name,
          teacherName: '${teacher.firstName} ${teacher.fatherName}',
          classId: classId,
          section: section,
          startTime: times[pIdx][0],
          endTime: times[pIdx][1],
        ));
      }
    }
    _save(StorageKeys.timetable, timetable.map((t) => t.toJson()).toList());
    notifyListeners();
  }

  void addStage(String name) {
    stages.add(SchoolStage(
        id: 'stage-${DateTime.now().millisecondsSinceEpoch}', name: name));
    _save(StorageKeys.stages, stages.map((s) => s.toJson()).toList());
    notifyListeners();
  }

  void addClass(String stageId, String name, List<String> sections) {
    classes.add(SchoolClass(
      id: 'class-${DateTime.now().millisecondsSinceEpoch}',
      stageId: stageId,
      name: name,
      sections: sections,
    ));
    _save(StorageKeys.classes, classes.map((c) => c.toJson()).toList());
    notifyListeners();
  }

  void addSubject(String name, String stageId) {
    subjects.add(Subject(
      id: 'sub-${DateTime.now().millisecondsSinceEpoch}',
      name: name,
      stageId: stageId,
    ));
    _save(StorageKeys.subjects, subjects.map((s) => s.toJson()).toList());
    notifyListeners();
  }

  void updateSchoolName(String schoolName) {
    settings = settings.copyWith(schoolName: schoolName);
    _save(StorageKeys.settings, settings.toJson());
    notifyListeners();
  }

  void updateSettings(SchoolSettings newSettings) {
    settings = newSettings;
    _save(StorageKeys.settings, settings.toJson());
    notifyListeners();
  }

  // ==================== SOCIAL & CHAT ====================

  void addPost({
    required String authorId,
    required String authorName,
    required UserRole authorRole,
    required String authorAvatar,
    required String caption,
    String? imageUrl,
    required String audience,
  }) {
    posts.insert(
      0,
      SocialPost(
        id: 'post-${DateTime.now().millisecondsSinceEpoch}',
        authorId: authorId,
        authorName: authorName,
        authorRole: authorRole,
        authorAvatar: authorAvatar,
        caption: caption,
        imageUrl: imageUrl,
        audience: audience,
        likes: const [],
        comments: const [],
        createdAt: 'الآن',
      ),
    );
    _save(StorageKeys.posts, posts.map((p) => p.toJson()).toList());
    notifyListeners();
  }

  void toggleLikePost(String postId, String userId) {
    final idx = posts.indexWhere((p) => p.id == postId);
    if (idx == -1) return;
    final likes = List<String>.from(posts[idx].likes);
    final actor = users.firstWhere(
      (u) => u.id == userId,
      orElse: () => users.first,
    );
    if (likes.contains(userId)) {
      likes.remove(userId);
    } else {
      likes.add(userId);
      if (posts[idx].authorId != userId) {
        addSocialNotification(
          recipientId: posts[idx].authorId,
          actorId: userId,
          actorName: '${actor.firstName} ${actor.fatherName}',
          actorAvatar: actor.avatarUrl,
          type: 'like_post',
          targetId: postId,
          targetPreview: posts[idx].caption.length > 35
              ? '${posts[idx].caption.substring(0, 35)}...'
              : posts[idx].caption,
        );
      }
    }
    posts[idx] = posts[idx].copyWith(likes: likes);
    _save(StorageKeys.posts, posts.map((p) => p.toJson()).toList());
    notifyListeners();
  }

  void addCommentToPost(
      String postId, String authorId, String authorName, String text) {
    final idx = posts.indexWhere((p) => p.id == postId);
    if (idx == -1) return;
    final comments = List<SocialComment>.from(posts[idx].comments);
    comments.add(SocialComment(
      id: 'comm-${DateTime.now().millisecondsSinceEpoch}',
      authorId: authorId,
      authorName: authorName,
      text: text,
      createdAt: 'الآن',
    ));
    posts[idx] = posts[idx].copyWith(comments: comments);

    if (posts[idx].authorId != authorId) {
      final actor = users.firstWhere(
        (u) => u.id == authorId,
        orElse: () => users.first,
      );
      addSocialNotification(
        recipientId: posts[idx].authorId,
        actorId: authorId,
        actorName: authorName,
        actorAvatar: actor.avatarUrl,
        type: 'comment_post',
        targetId: postId,
        targetPreview: text.length > 35 ? '${text.substring(0, 35)}...' : text,
      );
    }
    _save(StorageKeys.posts, posts.map((p) => p.toJson()).toList());
    notifyListeners();
  }

  StoryItem addStory({
    required String authorId,
    required String authorName,
    required String authorAvatar,
    required String mediaUrl,
    String? caption,
    String? durationLabel,
    String? expiresAt,
  }) {
    final story = StoryItem(
      id: 'story-${DateTime.now().millisecondsSinceEpoch}',
      authorId: authorId,
      authorName: authorName,
      authorAvatar: authorAvatar,
      mediaUrl: mediaUrl,
      caption: caption,
      createdAt: 'الآن',
      durationLabel: durationLabel ?? '24 ساعة',
      expiresAt: expiresAt,
      likes: const [],
    );
    stories.insert(0, story);
    _save(StorageKeys.stories, stories.map((s) => s.toJson()).toList());
    notifyListeners();
    return story;
  }

  List<String> likeStory(String storyId, String userId) {
    final idx = stories.indexWhere((s) => s.id == storyId);
    if (idx == -1) return [];
    final likes = List<String>.from(stories[idx].likes);
    if (likes.contains(userId)) {
      likes.remove(userId);
    } else {
      likes.add(userId);
      if (stories[idx].authorId != userId) {
        final actor = users.firstWhere(
          (u) => u.id == userId,
          orElse: () => users.first,
        );
        addSocialNotification(
          recipientId: stories[idx].authorId,
          actorId: userId,
          actorName: '${actor.firstName} ${actor.fatherName}',
          actorAvatar: actor.avatarUrl,
          type: 'like_story',
          targetId: storyId,
          targetPreview: stories[idx].caption ?? 'قصة سريعة',
        );
      }
    }
    stories[idx] = stories[idx].copyWith(likes: likes);
    _save(StorageKeys.stories, stories.map((s) => s.toJson()).toList());
    notifyListeners();
    return likes;
  }

  void addSocialNotification({
    required String recipientId,
    required String actorId,
    required String actorName,
    required String actorAvatar,
    required String type,
    required String targetId,
    String? targetPreview,
  }) {
    socialNotifications.insert(
      0,
      SocialNotification(
        id: 'snotif-${DateTime.now().millisecondsSinceEpoch}',
        recipientId: recipientId,
        actorId: actorId,
        actorName: actorName,
        actorAvatar: actorAvatar,
        type: type,
        targetId: targetId,
        targetPreview: targetPreview,
        isRead: false,
        createdAt: _nowTimeLabel(),
      ),
    );
    _save(StorageKeys.socialNotifs,
        socialNotifications.map((n) => n.toJson()).toList());
    notifyListeners();
  }

  void markSocialNotificationsRead(String userId) {
    var changed = false;
    for (var i = 0; i < socialNotifications.length; i++) {
      if (socialNotifications[i].recipientId == userId &&
          !socialNotifications[i].isRead) {
        socialNotifications[i] = socialNotifications[i].copyWith(isRead: true);
        changed = true;
      }
    }
    if (changed) {
      _save(StorageKeys.socialNotifs,
          socialNotifications.map((n) => n.toJson()).toList());
      notifyListeners();
    }
  }

  ChatMessage sendChatMessage(
    String senderId,
    String receiverId,
    String text, {
    String status = 'pending',
    String? mediaType,
    String? mediaUrl,
    String? fileName,
    String? voiceDuration,
    SocialPost? sharedPost,
  }) {
    final msg = ChatMessage(
      id: 'chat-${DateTime.now().millisecondsSinceEpoch}',
      senderId: senderId,
      receiverId: receiverId,
      text: text,
      timestamp: _nowTimeLabel(),
      date: _todayIso(),
      isRead: false,
      status: status,
      mediaType: mediaType,
      mediaUrl: mediaUrl,
      fileName: fileName,
      voiceDuration: voiceDuration,
      sharedPost: sharedPost,
    );
    chats.add(msg);
    _save(StorageKeys.chats, chats.map((c) => c.toJson()).toList());
    notifyListeners();

    if (status == 'pending') {
      Future.delayed(const Duration(seconds: 6), () {
        final idx = chats.indexWhere((c) => c.id == msg.id);
        if (idx != -1 && chats[idx].status == 'pending') {
          chats[idx] = chats[idx].copyWith(status: 'delivered');
          _save(StorageKeys.chats, chats.map((c) => c.toJson()).toList());
          notifyListeners();
        }
      });
    }
    return msg;
  }

  void deleteChatMessage(String msgId) {
    chats.removeWhere((c) => c.id == msgId);
    _save(StorageKeys.chats, chats.map((c) => c.toJson()).toList());
    notifyListeners();
  }

  void markConversationAsRead(String partnerId, String myId) {
    var changed = false;
    for (var i = 0; i < chats.length; i++) {
      if (chats[i].senderId == partnerId &&
          chats[i].receiverId == myId &&
          !chats[i].isRead) {
        chats[i] = chats[i].copyWith(isRead: true);
        changed = true;
      }
    }
    if (changed) {
      _save(StorageKeys.chats, chats.map((c) => c.toJson()).toList());
      notifyListeners();
    }
  }

  // ==================== INSPIRATION CONFIG ====================

  void updateInspirationConfig(InspirationCenterpieceConfig config) {
    inspirationConfig = config.copyWith(updatedAt: _todayIso());
    _save(StorageKeys.inspiration, inspirationConfig.toJson());
    notifyListeners();
  }

  void addCustomInspirationImage({
    required String title,
    required String imageUrl,
    required String quote,
    double opacity = 0.9,
    bool vignette = true,
    String animationType = 'float',
    String glowStyle = 'cyan',
  }) {
    final newImg = CustomInspirationImage(
      id: 'custom-${DateTime.now().millisecondsSinceEpoch}',
      title: title.isEmpty ? 'صورة مخصصة' : title,
      imageUrl: imageUrl,
      quote: quote.isEmpty ? 'العلم نور يضيء دروب المستقبل' : quote,
      opacity: opacity,
      vignette: vignette,
      animationType: animationType,
      glowStyle: glowStyle,
      createdAt: _todayIso(),
    );
    final updatedList = [...inspirationConfig.images, newImg];
    inspirationConfig = inspirationConfig.copyWith(
      enabled: true,
      activeImageId: newImg.id,
      images: updatedList,
      updatedAt: _todayIso(),
    );
    _save(StorageKeys.inspiration, inspirationConfig.toJson());
    notifyListeners();
  }

  void deleteCustomInspirationImage(String id) {
    if (inspirationConfig.images.length <= 1) return;
    final filtered =
        inspirationConfig.images.where((img) => img.id != id).toList();
    final nextActive = inspirationConfig.activeImageId == id
        ? filtered.first.id
        : inspirationConfig.activeImageId;
    inspirationConfig = inspirationConfig.copyWith(
      images: filtered,
      activeImageId: nextActive,
      updatedAt: _todayIso(),
    );
    _save(StorageKeys.inspiration, inspirationConfig.toJson());
    notifyListeners();
  }

  Future<void> resetDatabase() async {
    await _prefs?.clear();
    _loadAll();
    notifyListeners();
  }

  // ==================== INITIAL SEED DATA ====================

  static InspirationCenterpieceConfig _initialInspirationConfig() =>
      const InspirationCenterpieceConfig(
        enabled: true,
        activeImageId: 'custom-default-1',
        images: [
          CustomInspirationImage(
            id: 'custom-default-1',
            title: 'بوابة بابل والعلم',
            imageUrl:
                'https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=600&q=80',
            quote: 'العلمُ نورٌ والنجاحُ ثمرةُ الاجتهادِ والمثابرة',
            opacity: 0.9,
            vignette: true,
            animationType: 'float',
            glowStyle: 'cyan',
            createdAt: '2025-02-24',
          ),
        ],
        updatedAt: '2025-02-24',
      );

  static SchoolSettings _initialSettings() => const SchoolSettings(
        schoolName: 'ثانوية النخبة النموذجية',
        logoUrl:
            'https://images.unsplash.com/photo-1546410531-bb4caa6b424d?w=200&h=200&fit=crop',
        motto: 'نحو تعليم ذكي يواكب المستقبل ويبني أجيالاً مبدعة',
        address: 'العراق - بغداد، المنصور - شارع 14 رمضان',
        academicYear: '2024 - 2025',
        principalName: 'الأستاذ عبد الله محمود العبيدي',
      );

  static List<SchoolStage> _initialStages() => const [
        SchoolStage(id: 'stage-1', name: 'المرحلة الإبتدائية'),
        SchoolStage(id: 'stage-2', name: 'المرحلة المتوسطة'),
        SchoolStage(id: 'stage-3', name: 'المرحلة الإعدادية'),
      ];

  static List<SchoolClass> _initialClasses() => const [
        SchoolClass(
            id: 'class-1',
            stageId: 'stage-3',
            name: 'السادس العلمي',
            sections: ['أ', 'ب']),
        SchoolClass(
            id: 'class-2',
            stageId: 'stage-3',
            name: 'الخامس العلمي',
            sections: ['أ', 'ب']),
        SchoolClass(
            id: 'class-3',
            stageId: 'stage-2',
            name: 'الثالث متوسط',
            sections: ['أ', 'ب', 'ج']),
        SchoolClass(
            id: 'class-4',
            stageId: 'stage-1',
            name: 'السادس الابتدائي',
            sections: ['أ', 'ب']),
      ];

  static List<Subject> _initialSubjects() => const [
        Subject(
            id: 'sub-math',
            name: 'الرياضيات',
            stageId: 'stage-3',
            teacherId: 'user-teacher-sarah'),
        Subject(
            id: 'sub-phys',
            name: 'الفيزياء',
            stageId: 'stage-3',
            teacherId: 'user-teacher-mustafa'),
        Subject(
            id: 'sub-chem',
            name: 'الكيمياء',
            stageId: 'stage-3',
            teacherId: 'user-teacher-fatima'),
        Subject(
            id: 'sub-arab',
            name: 'اللغة العربية',
            stageId: 'stage-3',
            teacherId: 'user-teacher-sarah'),
        Subject(
            id: 'sub-eng',
            name: 'اللغة الإنجليزية',
            stageId: 'stage-3',
            teacherId: 'user-teacher-mustafa'),
        Subject(id: 'sub-bio', name: 'الأحياء', stageId: 'stage-3'),
        Subject(id: 'sub-islamic', name: 'التربية الإسلامية', stageId: 'stage-3'),
      ];

  static List<User> _initialUsers() => const [
        User(
          id: 'user-prog-1',
          firstName: 'أحمد',
          fatherName: 'كريم',
          grandfatherName: 'منصور',
          familyName: 'الساعدي',
          motherFullName: 'سعاد محمد علي',
          phone: '07700000001',
          username: 'kaz',
          password: 'kaz665102',
          role: UserRole.programmer,
          status: AccountStatus.approved,
          avatarUrl:
              'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&h=200&fit=crop',
          rosesCount: 99,
          createdAt: '2024-09-01',
        ),
        User(
          id: 'user-principal-1',
          firstName: 'عبد الله',
          fatherName: 'محمود',
          grandfatherName: 'جاسم',
          familyName: 'العبيدي',
          motherFullName: 'فاطمة حسن علي',
          phone: '07701112222',
          username: 'principal',
          password: '123',
          role: UserRole.principal,
          status: AccountStatus.approved,
          avatarUrl:
              'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=200&h=200&fit=crop',
          rosesCount: 45,
          createdAt: '2024-09-01',
        ),
        User(
          id: 'user-teacher-sarah',
          firstName: 'سارة',
          fatherName: 'خالد',
          grandfatherName: 'عبد العزيز',
          familyName: 'العمري',
          motherFullName: 'ليلى عبد الله سالم',
          phone: '07702223331',
          username: 'sarah',
          password: '123',
          role: UserRole.teacher,
          status: AccountStatus.approved,
          avatarUrl:
              'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=200&h=200&fit=crop',
          specialization: 'ماجستير رياضيات تطبيقية',
          subjectId: 'sub-math',
          rosesCount: 84,
          curriculumProgress: 75,
          favoriteContactIds: ['user-principal-1', 'user-parent-abuali'],
          createdAt: '2024-09-05',
        ),
        User(
          id: 'user-teacher-mustafa',
          firstName: 'مصطفى',
          fatherName: 'حيدر',
          grandfatherName: 'كريم',
          familyName: 'التميمي',
          motherFullName: 'زينب علي حسن',
          phone: '07702223332',
          username: 'mustafa',
          password: '123',
          role: UserRole.teacher,
          status: AccountStatus.approved,
          avatarUrl:
              'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop',
          specialization: 'بكلوريوس فيزياء حديثة',
          subjectId: 'sub-phys',
          rosesCount: 62,
          curriculumProgress: 60,
          createdAt: '2024-09-05',
        ),
        User(
          id: 'user-parent-abuali',
          firstName: 'حسن',
          fatherName: 'جاسم',
          grandfatherName: 'محمد',
          familyName: 'العامري',
          motherFullName: 'نادية عبد الحسين علي',
          phone: '07703334444',
          username: 'abuali',
          password: '123',
          role: UserRole.parent,
          status: AccountStatus.approved,
          avatarUrl:
              'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&h=200&fit=crop',
          rosesCount: 12,
          favoriteContactIds: ['user-teacher-sarah', 'user-principal-1'],
          createdAt: '2024-09-10',
        ),
        User(
          id: 'user-parent-hassan',
          firstName: 'سعد',
          fatherName: 'حسين',
          grandfatherName: 'علي',
          familyName: 'الدليمي',
          motherFullName: 'آمنة محمود سالم',
          phone: '07704445555',
          username: 'hassan',
          password: '123',
          role: UserRole.parent,
          status: AccountStatus.approved,
          avatarUrl:
              'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=200&h=200&fit=crop',
          rosesCount: 5,
          createdAt: '2024-09-10',
        ),
        User(
          id: 'user-student-ali',
          firstName: 'علي',
          fatherName: 'حسن',
          grandfatherName: 'جاسم',
          familyName: 'العامري',
          motherFullName: 'مريم صادق محمود',
          phone: '07705556661',
          username: 'ali',
          password: '123',
          role: UserRole.student,
          status: AccountStatus.approved,
          avatarUrl:
              'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=200&h=200&fit=crop',
          stageId: 'stage-3',
          classId: 'class-1',
          section: 'أ',
          parentId: 'user-parent-abuali',
          rosesCount: 18,
          favoriteContactIds: ['user-teacher-sarah'],
          createdAt: '2024-09-12',
        ),
        User(
          id: 'user-student-zainab',
          firstName: 'زينب',
          fatherName: 'حسن',
          grandfatherName: 'جاسم',
          familyName: 'العامري',
          motherFullName: 'مريم صادق محمود',
          phone: '07705556662',
          username: 'zainab',
          password: '123',
          role: UserRole.student,
          status: AccountStatus.approved,
          avatarUrl:
              'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=200&h=200&fit=crop',
          stageId: 'stage-2',
          classId: 'class-3',
          section: 'ب',
          parentId: 'user-parent-abuali',
          rosesCount: 24,
          createdAt: '2024-09-12',
        ),
        User(
          id: 'user-student-hussein',
          firstName: 'حسين',
          fatherName: 'سعد',
          grandfatherName: 'حسين',
          familyName: 'الدليمي',
          motherFullName: 'سميرة كاظم عباس',
          phone: '07705556663',
          username: 'hussein',
          password: '123',
          role: UserRole.student,
          status: AccountStatus.approved,
          avatarUrl:
              'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=200&h=200&fit=crop',
          stageId: 'stage-3',
          classId: 'class-1',
          section: 'أ',
          parentId: 'user-parent-hassan',
          rosesCount: 9,
          createdAt: '2024-09-12',
        ),
        User(
          id: 'user-student-noor',
          firstName: 'نور',
          fatherName: 'طالب',
          grandfatherName: 'سلمان',
          familyName: 'الموسوي',
          motherFullName: 'هناء قاسم محمد',
          phone: '07705556664',
          username: 'noor',
          password: '123',
          role: UserRole.student,
          status: AccountStatus.approved,
          avatarUrl:
              'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&h=200&fit=crop',
          stageId: 'stage-3',
          classId: 'class-1',
          section: 'أ',
          rosesCount: 15,
          createdAt: '2024-09-12',
        ),
        User(
          id: 'user-pending-teacher',
          firstName: 'طارق',
          fatherName: 'وليد',
          grandfatherName: 'سالم',
          familyName: 'الجبوري',
          motherFullName: 'وفاء كامل جبر',
          phone: '07709998881',
          role: UserRole.teacher,
          status: AccountStatus.pending,
          avatarUrl:
              'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200&h=200&fit=crop',
          specialization: 'بكلوريوس كيمياء حيوية',
          subjectId: 'sub-chem',
          rosesCount: 0,
          createdAt: '2024-10-15',
        ),
        User(
          id: 'user-pending-principal',
          firstName: 'وليد',
          fatherName: 'خالد',
          grandfatherName: 'عبد الرحمن',
          familyName: 'المشهداني',
          motherFullName: 'بشرى جبار حسون',
          phone: '07709998882',
          role: UserRole.principal,
          status: AccountStatus.pending,
          avatarUrl:
              'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=200&h=200&fit=crop',
          rosesCount: 0,
          createdAt: '2024-10-16',
        ),
      ];

  static List<GradeRecord> _initialGrades() => const [
        GradeRecord(
            id: 'g-1',
            studentId: 'user-student-ali',
            subjectId: 'sub-math',
            monthly1: 96,
            midyear: 98,
            monthly2: 95,
            teacherNote: 'مستوى رائع ومتميز جداً في التفاضل'),
        GradeRecord(
            id: 'g-2',
            studentId: 'user-student-ali',
            subjectId: 'sub-phys',
            monthly1: 91,
            midyear: 94,
            monthly2: 92,
            teacherNote: 'فهم دقيق للقوانين الفيزيائية'),
        GradeRecord(
            id: 'g-3',
            studentId: 'user-student-ali',
            subjectId: 'sub-chem',
            monthly1: 88,
            midyear: 90,
            monthly2: 93,
            teacherNote: 'تحسن ممتاز في المعادلات العضوية'),
        GradeRecord(
            id: 'g-4',
            studentId: 'user-student-ali',
            subjectId: 'sub-arab',
            monthly1: 94,
            midyear: 95,
            monthly2: 97,
            teacherNote: 'أسلوب إنشائي رصين وقواعد متقنة'),
        GradeRecord(
            id: 'g-5',
            studentId: 'user-student-zainab',
            subjectId: 'sub-math',
            monthly1: 99,
            midyear: 100,
            monthly2: 98,
            teacherNote: 'الأولى على الشعبة في الرياضيات'),
        GradeRecord(
            id: 'g-6',
            studentId: 'user-student-zainab',
            subjectId: 'sub-eng',
            monthly1: 95,
            midyear: 96,
            monthly2: 97,
            teacherNote: 'إتقان مبهر للمفردات والمحادثة'),
        GradeRecord(
            id: 'g-7',
            studentId: 'user-student-hussein',
            subjectId: 'sub-math',
            monthly1: 84,
            midyear: 87,
            monthly2: 89,
            teacherNote: 'مجتهد ويحتاج مزيداً من التركيز في الهندسة'),
      ];

  static List<LeaveRequest> _initialLeaves() => const [
        LeaveRequest(
          id: 'leave-1',
          studentId: 'user-student-ali',
          parentId: 'user-parent-abuali',
          startDate: '2024-10-18',
          endDate: '2024-10-18',
          reason: 'مراجعة طبية دورية لطب الأسنان',
          notes: 'نرجو التفضل بالموافقة مع جزيل الشكر لإدارة المدرسة',
          isBiometricConfirmed: true,
          status: 'pending',
          createdAt: '2024-10-17',
        ),
        LeaveRequest(
          id: 'leave-2',
          studentId: 'user-student-zainab',
          parentId: 'user-parent-abuali',
          startDate: '2024-10-12',
          endDate: '2024-10-13',
          reason: 'ظرف عائلي طارئ',
          notes: 'تمت المصادقة بالبصمة الإلكترونية',
          isBiometricConfirmed: true,
          status: 'approved',
          createdAt: '2024-10-11',
        ),
      ];

  static List<AttendanceRecord> _initialAttendance() => const [
        AttendanceRecord(
            id: 'att-1',
            studentId: 'user-student-ali',
            date: '2024-10-14',
            status: 'present',
            recordedByTeacherId: 'user-teacher-sarah'),
        AttendanceRecord(
            id: 'att-2',
            studentId: 'user-student-ali',
            date: '2024-10-15',
            status: 'present',
            recordedByTeacherId: 'user-teacher-sarah'),
        AttendanceRecord(
            id: 'att-3',
            studentId: 'user-student-ali',
            date: '2024-10-16',
            status: 'absent',
            note: 'تأخر عن الدوام الصباحي',
            recordedByTeacherId: 'user-teacher-mustafa'),
        AttendanceRecord(
            id: 'att-4',
            studentId: 'user-student-zainab',
            date: '2024-10-12',
            status: 'excused',
            note: 'إجازة رسمية معتمدة بالبصمة'),
      ];

  static List<StudentBehaviorRecord> _initialBehaviors() => const [
        StudentBehaviorRecord(
          id: 'beh-1',
          studentId: 'user-student-ali',
          type: 'positive',
          title: 'الالتزام والهدوء داخل الصف',
          description:
              'شارك بفاعلية في حل المسائل الصعبة وساعد زملاءه في المختبر.',
          date: '2024-10-15',
          recordedByTeacherName: 'الست سارة العمري',
        ),
        StudentBehaviorRecord(
          id: 'beh-2',
          studentId: 'user-student-zainab',
          type: 'positive',
          title: 'مساعدة الإذاعة المدرسية',
          description: 'تقديم متميز لفقرة هل تعلم الصباحية بلغة عربية فصيحة.',
          date: '2024-10-14',
          recordedByTeacherName: 'إدارة النشاط اللاصفي',
        ),
      ];

  static List<Homework> _initialHomework() => const [
        Homework(
          id: 'hw-1',
          title: 'حل تمارين التفاضل (الكتاب صفحة 45)',
          description:
              'يرجى حل التمارين من رقم 1 إلى 8 في الدفتر الصفي مع كتابة خطوات الحل كاملة وبخط واضح.',
          subjectId: 'sub-math',
          subjectName: 'الرياضيات',
          teacherId: 'user-teacher-sarah',
          teacherName: 'الست سارة العمري',
          classId: 'class-1',
          section: 'أ',
          dueDate: '2024-10-20',
          imageUrl:
              'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=600&fit=crop',
          completedStudentIds: [],
        ),
        Homework(
          id: 'hw-2',
          title: 'قوانين كيرشوف للدوائر الكهربائية',
          description:
              'رسم الدوائر الثلاث الموضحة بالكتاب واستخراج شدة التيار في كل فرع وتحديد الاتجاه.',
          subjectId: 'sub-phys',
          subjectName: 'الفيزياء',
          teacherId: 'user-teacher-mustafa',
          teacherName: 'الأستاذ مصطفى التميمي',
          classId: 'class-1',
          section: 'أ',
          dueDate: '2024-10-19',
          completedStudentIds: ['user-student-ali'],
        ),
        Homework(
          id: 'hw-3',
          title: 'مراجعة جدول الضرب والقسمة المطولة',
          description:
              'حل ورقة العمل المرفقة وإحضارها غداً لوضع الدرجة اليومية.',
          subjectId: 'sub-math',
          subjectName: 'الرياضيات',
          teacherId: 'user-teacher-sarah',
          teacherName: 'الست سارة العمري',
          classId: 'class-3',
          section: 'ب',
          dueDate: '2024-10-21',
          completedStudentIds: [],
        ),
      ];

  static List<LessonPeriod> _initialTimetable() => const [
        LessonPeriod(
            id: 'tt-1',
            day: 'الأحد',
            periodNumber: 1,
            subjectId: 'sub-math',
            subjectName: 'الرياضيات',
            teacherName: 'الست سارة العمري',
            classId: 'class-1',
            section: 'أ',
            startTime: '08:00',
            endTime: '08:45'),
        LessonPeriod(
            id: 'tt-2',
            day: 'الأحد',
            periodNumber: 2,
            subjectId: 'sub-phys',
            subjectName: 'الفيزياء',
            teacherName: 'الأستاذ مصطفى التميمي',
            classId: 'class-1',
            section: 'أ',
            startTime: '08:50',
            endTime: '09:35'),
        LessonPeriod(
            id: 'tt-3',
            day: 'الأحد',
            periodNumber: 3,
            subjectId: 'sub-arab',
            subjectName: 'اللغة العربية',
            teacherName: 'الست سارة العمري',
            classId: 'class-1',
            section: 'أ',
            startTime: '09:45',
            endTime: '10:30'),
        LessonPeriod(
            id: 'tt-4',
            day: 'الإثنين',
            periodNumber: 1,
            subjectId: 'sub-chem',
            subjectName: 'الكيمياء',
            teacherName: 'د. فاطمة الزبيدي',
            classId: 'class-1',
            section: 'أ',
            startTime: '08:00',
            endTime: '08:45'),
        LessonPeriod(
            id: 'tt-5',
            day: 'الإثنين',
            periodNumber: 2,
            subjectId: 'sub-math',
            subjectName: 'الرياضيات',
            teacherName: 'الست سارة العمري',
            classId: 'class-1',
            section: 'أ',
            startTime: '08:50',
            endTime: '09:35'),
        LessonPeriod(
            id: 'tt-6',
            day: 'الإثنين',
            periodNumber: 3,
            subjectId: 'sub-eng',
            subjectName: 'اللغة الإنجليزية',
            teacherName: 'الأستاذ مصطفى التميمي',
            classId: 'class-1',
            section: 'أ',
            startTime: '09:45',
            endTime: '10:30'),
        LessonPeriod(
            id: 'tt-7',
            day: 'الثلاثاء',
            periodNumber: 1,
            subjectId: 'sub-phys',
            subjectName: 'الفيزياء',
            teacherName: 'الأستاذ مصطفى التميمي',
            classId: 'class-1',
            section: 'أ',
            startTime: '08:00',
            endTime: '08:45'),
        LessonPeriod(
            id: 'tt-8',
            day: 'الأربعاء',
            periodNumber: 1,
            subjectId: 'sub-bio',
            subjectName: 'الأحياء',
            teacherName: 'الست نور الهدى',
            classId: 'class-1',
            section: 'أ',
            startTime: '08:00',
            endTime: '08:45'),
        LessonPeriod(
            id: 'tt-9',
            day: 'الخميس',
            periodNumber: 1,
            subjectId: 'sub-math',
            subjectName: 'الرياضيات',
            teacherName: 'الست سارة العمري',
            classId: 'class-1',
            section: 'أ',
            startTime: '08:00',
            endTime: '08:45'),
      ];

  static List<Announcement> _initialAnnouncements() => const [
        Announcement(
          id: 'ann-1',
          title: 'انطلاق امتحانات الشهر الأول لصفوف السادس العلمي',
          content:
              'نسترعي انتباه جميع الطلبة وأولياء الأمور بأن امتحانات الشهر الأول تبدأ يوم الأحد القادم في تمام الساعة الثامنة صباحاً.',
          authorId: 'user-principal-1',
          authorName: 'المدير عبد الله العبيدي',
          authorRole: 'principal',
          targetAudience: 'all',
          isUrgent: true,
          createdAt: '2024-10-17',
        ),
        Announcement(
          id: 'ann-2',
          title: 'حملة تشجير وتجميل حديقة المدرسة 🌿',
          content:
              'ندعو طلبتنا الأعزاء للمشاركة في الحملة التطوعية غداً بعد الحصة الرابعة.',
          authorId: 'user-teacher-sarah',
          authorName: 'الست سارة العمري',
          authorRole: 'teacher',
          targetAudience: 'class-1',
          isUrgent: false,
          createdAt: '2024-10-16',
        ),
      ];

  static List<ExamScheduleItem> _initialExams() => const [
        ExamScheduleItem(
          id: 'ex-1',
          subjectId: 'sub-math',
          classId: 'class-1',
          type: 'monthly',
          date: '2024-10-24',
          time: '08:30 صباحاً',
          hallName: 'القاعة الكبرى رقم 1',
          notes: 'المادة المشمولة: الفصل الأول والثاني',
        ),
        ExamScheduleItem(
          id: 'ex-2',
          subjectId: 'sub-phys',
          classId: 'class-1',
          type: 'monthly',
          date: '2024-10-27',
          time: '08:30 صباحاً',
          hallName: 'مختبر الفيزياء',
          notes: 'يرجى إحضار الآلة الحاسبة الهندسية غير المبرمجة',
        ),
      ];

  static List<VideoLesson> _initialVideos() => const [
        VideoLesson(
          id: 'vid-1',
          title: 'شرح التفاضل والمشتقات من الصفر - المحاضرة الأولى',
          description:
              'شرح مفصل وشامل لقواعد الاشتقاق الأساسية مع أمثلة وزارية محلولة لطلبة السادس العلمي.',
          youtubeVideoId: '5MgBikgcWnY',
          subjectId: 'sub-math',
          subjectName: 'الرياضيات',
          teacherId: 'user-teacher-sarah',
          teacherName: 'الست سارة العمري',
          classId: 'class-1',
          section: 'أ',
          duration: '18:24',
          createdAt: '2024-10-14',
        ),
        VideoLesson(
          id: 'vid-2',
          title: 'أساسيات المتسعات الكهربائية وتطبيقاتها العملية',
          description:
              'شرح مبسط لقوانين ربط المتسعات على التوالي والتوازي لطلبة الصف السادس العلمي.',
          youtubeVideoId: 'dQw4w9WgXcQ',
          subjectId: 'sub-phys',
          subjectName: 'الفيزياء',
          teacherId: 'user-teacher-mustafa',
          teacherName: 'الأستاذ مصطفى التميمي',
          classId: 'class-1',
          section: 'أ',
          duration: '22:10',
          createdAt: '2024-10-15',
        ),
      ];

  static List<PastExam> _initialPastExams() => const [
        PastExam(
          id: 'pe-1',
          title: 'أسئلة الامتحان الوزاري في الرياضيات - السادس العلمي',
          subjectId: 'sub-math',
          subjectName: 'الرياضيات',
          classId: 'class-1',
          year: '2023',
          round: 'الدور الأول',
          imageUrl:
              'https://images.unsplash.com/photo-1596495578065-6e0763fa1178?w=800&fit=crop',
          questionText:
              'س1: جد قيمة x, y الحقيقيتين التي تحققان المعادلة...\nس2: جد معادلة القطع الناقص الذي بؤرتاه...',
          teacherName: 'الست سارة العمري',
          createdAt: '2024-10-10',
        ),
        PastExam(
          id: 'pe-2',
          title: 'أسئلة نصف السنة في الفيزياء - السادس العلمي',
          subjectId: 'sub-phys',
          subjectName: 'الفيزياء',
          classId: 'class-1',
          year: '2024',
          round: 'نصف السنة',
          questionText:
              'س1: ما المقصود بقوة لورنز؟ واين تستثمر؟\nس2: متسعة ذات الصفيحتين المتوازيتين سعتها...',
          teacherName: 'الأستاذ مصطفى التميمي',
          createdAt: '2024-10-12',
        ),
      ];

  static List<SocialPost> _initialPosts() => const [
        SocialPost(
          id: 'post-1',
          authorId: 'user-principal-1',
          authorName: 'المدير عبد الله العبيدي',
          authorRole: UserRole.principal,
          authorAvatar:
              'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=200&h=200&fit=crop',
          caption:
              'صباح العلم والهمة العالية! لحظات من تكريم الطلبة الأوائل في طابور الصباح لهذا الأسبوع. فخورون بكم يا أبطال ثانوية النخبة 🌟🏆',
          imageUrl:
              'https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=800&fit=crop',
          audience: 'general',
          likes: [
            'user-parent-abuali',
            'user-teacher-sarah',
            'user-student-ali'
          ],
          comments: [
            SocialComment(
              id: 'c-1',
              authorId: 'user-parent-abuali',
              authorName: 'أبو علي العامري',
              text:
                  'بارك الله بجهودكم أستاذنا الفاضل، كل التوفيق لأبنائنا الطلبة.',
              createdAt: 'منذ ساعتين',
            ),
          ],
          createdAt: 'اليوم 09:30 ص',
        ),
        SocialPost(
          id: 'post-2',
          authorId: 'user-teacher-sarah',
          authorName: 'الست سارة العمري',
          authorRole: UserRole.teacher,
          authorAvatar:
              'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=200&h=200&fit=crop',
          caption:
              'مناقشة سريعة حول خطة استيعاب الطلبة لمادة التفاضل وتكثيف المراجعات قبل الامتحانات الشهرية، نرجو من أولياء الأمور متابعة دفتر الواجبات المنزلية.',
          audience: 'staff_and_parents',
          likes: ['user-principal-1', 'user-parent-abuali'],
          comments: [],
          createdAt: 'أمس 04:15 م',
        ),
      ];

  static List<StoryItem> _initialStories() => const [
        StoryItem(
          id: 'story-1',
          authorId: 'user-teacher-sarah',
          authorName: 'الست سارة',
          authorAvatar:
              'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=200&h=200&fit=crop',
          mediaUrl:
              'https://images.unsplash.com/photo-1509062522246-3755977927d7?w=700&fit=crop',
          caption: 'تجهيز ملخصات الرياضيات الذهنية للامتحان القادم 📐✨',
          createdAt: 'منذ 3 ساعات',
          durationLabel: '24 ساعة',
          likes: ['user-student-ali', 'user-parent-abuali'],
        ),
        StoryItem(
          id: 'story-2',
          authorId: 'user-teacher-mustafa',
          authorName: 'أ. مصطفى',
          authorAvatar:
              'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop',
          mediaUrl:
              'https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=700&fit=crop',
          caption: 'تجارب مختبر الفيزياء العملية اليوم مع أبطال السادس 🔬⚡',
          createdAt: 'منذ 5 ساعات',
          durationLabel: '12 ساعة',
          likes: ['user-student-ali'],
        ),
        StoryItem(
          id: 'story-3',
          authorId: 'user-principal-1',
          authorName: 'إدارة المدرسة',
          authorAvatar:
              'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=200&h=200&fit=crop',
          mediaUrl:
              'https://images.unsplash.com/photo-1577896851231-70ef18881754?w=700&fit=crop',
          caption: 'الاستعداد الكامل للقاعات الامتحانية في ثانوية النخبة',
          createdAt: 'منذ 7 ساعات',
          durationLabel: '48 ساعة',
          likes: [],
        ),
      ];

  static List<ChatMessage> _initialChats() => const [
        ChatMessage(
          id: 'chat-1',
          senderId: 'user-teacher-sarah',
          receiverId: 'user-parent-abuali',
          text:
              'السلام عليكم أبو علي، أحببت أن أبلغكم أن مستوى ابنكم علي في الرياضيات ممتاز جداً هذا الأسبوع!',
          timestamp: '10:15 ص',
          date: '2024-10-16',
          isRead: false,
          status: 'delivered',
        ),
        ChatMessage(
          id: 'chat-2',
          senderId: 'user-parent-abuali',
          receiverId: 'user-teacher-sarah',
          text:
              'وعليكم السلام ست سارة، شكراً جزيلاً لحرصكم ومتابعتكم المستمرة له، نقدر جهودكم كثيراً.',
          timestamp: '10:18 ص',
          date: '2024-10-16',
          isRead: true,
          status: 'delivered',
        ),
        ChatMessage(
          id: 'chat-3',
          senderId: 'user-principal-1',
          receiverId: 'user-parent-abuali',
          text:
              'حياكم الله أبو علي، تمت الموافقة على إجازة ابنتكم زينب وتحديث سجلها بالبصمة الإلكترونية.',
          timestamp: '09:05 ص',
          date: '2024-10-17',
          isRead: false,
          status: 'delivered',
        ),
        ChatMessage(
          id: 'chat-4',
          senderId: 'user-teacher-mustafa',
          receiverId: 'user-parent-abuali',
          text:
              'مرحباً أبو علي، نرجو تذكير علي بإحضار دفتر تجارب الفيزياء يوم غد في الحصة الثانية.',
          timestamp: '02:30 م',
          date: '2024-10-17',
          isRead: false,
          status: 'delivered',
        ),
        ChatMessage(
          id: 'chat-5',
          senderId: 'user-teacher-sarah',
          receiverId: 'user-student-ali',
          text:
              'أهلاً يا علي، بارك الله فيك على حلك النموذجي لأسئلة التفاضل، استمر بهذا التألق! 🌟',
          timestamp: '11:20 ص',
          date: '2024-10-17',
          isRead: false,
          status: 'delivered',
        ),
        ChatMessage(
          id: 'chat-6',
          senderId: 'user-teacher-mustafa',
          receiverId: 'user-student-ali',
          text:
              'لا تنسَ مراجعة محاضرة المتسعات الفيديوية في قسم شروحات الدروس قبل امتحان الغد يا بطل.',
          timestamp: '04:15 م',
          date: '2024-10-17',
          isRead: false,
          status: 'delivered',
        ),
        ChatMessage(
          id: 'chat-7',
          senderId: 'user-principal-1',
          receiverId: 'user-teacher-sarah',
          text:
              'شكراً جزيلاً ست سارة على مبادرة المراجعة المركزة لطلبة السادس العلمي.',
          timestamp: '01:05 م',
          date: '2024-10-17',
          isRead: false,
          status: 'delivered',
        ),
        ChatMessage(
          id: 'chat-8',
          senderId: 'user-parent-hassan',
          receiverId: 'user-teacher-sarah',
          text:
              'السلام عليكم ست سارة، كيف هو مستوى ابني حسين في اختبار الرياضيات الأخير؟',
          timestamp: '06:40 م',
          date: '2024-10-17',
          isRead: false,
          status: 'delivered',
        ),
        ChatMessage(
          id: 'chat-9',
          senderId: 'user-teacher-sarah',
          receiverId: 'user-principal-1',
          text:
              'أستاذ عبد الله، تم الانتهاء من رصد جميع درجات الشهر الأول لصف السادس أ وب.',
          timestamp: '03:50 م',
          date: '2024-10-17',
          isRead: false,
          status: 'delivered',
        ),
        ChatMessage(
          id: 'chat-10',
          senderId: 'user-prog-1',
          receiverId: 'user-principal-1',
          text:
              'تم تحديث منظومة البصمة الحيوية وتفعيل استوديو الإلهام البصري بنجاح.',
          timestamp: '08:00 م',
          date: '2024-10-17',
          isRead: false,
          status: 'delivered',
        ),
        ChatMessage(
          id: 'chat-11',
          senderId: 'user-principal-1',
          receiverId: 'user-prog-1',
          text:
              'جهود مباركة أستاذ أحمد، المنظومة تعمل بكفاءة عالية وسرعة فائقة.',
          timestamp: '08:15 م',
          date: '2024-10-17',
          isRead: false,
          status: 'delivered',
        ),
      ];
}
