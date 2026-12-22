import 'package:flutter/material.dart';
import 'package:confetti/confetti.dart';
import '../models/models.dart';
import '../services/mock_database.dart';

class AppProvider extends ChangeNotifier {
  final MockDatabase db = MockDatabase.instance;
  final ConfettiController confettiController =
      ConfettiController(duration: const Duration(milliseconds: 1200));

  bool _isReady = false;
  bool get isReady => _isReady;

  ThemeMode _themeMode = ThemeMode.dark;
  ThemeMode get themeMode => _themeMode;
  bool get isDark => _themeMode == ThemeMode.dark;

  String _currentUserId = 'user-parent-abuali';
  String _selectedChildId = 'user-student-ali';
  AppTab _activeTab = AppTab.home;
  AppTab get activeTab => _activeTab;

  bool _isDrawerOpen = false;
  bool get isDrawerOpen => _isDrawerOpen;

  bool _isAuthModalOpen = false;
  bool get isAuthModalOpen => _isAuthModalOpen;

  bool _isNotificationsModalOpen = false;
  bool get isNotificationsModalOpen => _isNotificationsModalOpen;

  bool _isProfileModalOpen = false;
  bool get isProfileModalOpen => _isProfileModalOpen;
  String? _profileTargetUserId;
  String? get profileTargetUserId => _profileTargetUserId;

  String? _activeStoryModalId;
  String? get activeStoryModalId => _activeStoryModalId;

  bool _isBiometricModalOpen = false;
  bool get isBiometricModalOpen => _isBiometricModalOpen;
  String _biometricPrompt = 'تأكيد الهوية عبر البصمة الحيوية';
  String get biometricPrompt => _biometricPrompt;
  VoidCallback? _biometricOnConfirm;

  Future<void> initialize() async {
    await db.init();
    db.addListener(_onDbChanged);
    final savedId = db.getSavedCurrentUserId();
    if (savedId != null && db.users.any((u) => u.id == savedId)) {
      _currentUserId = savedId;
    }
    _syncDefaultChildForParent();
    _isReady = true;
    notifyListeners();
  }

  void _onDbChanged() {
    _syncDefaultChildForParent();
    notifyListeners();
  }

  void _syncDefaultChildForParent() {
    final user = currentUser;
    if (user != null && user.role == UserRole.parent) {
      final myChildren =
          db.users.where((u) => u.parentId == user.id).toList();
      if (myChildren.isNotEmpty &&
          !myChildren.any((c) => c.id == _selectedChildId)) {
        _selectedChildId = myChildren.first.id;
      }
    }
  }

  User? get currentUser {
    try {
      return db.users.firstWhere((u) => u.id == _currentUserId);
    } catch (_) {
      return db.users.isNotEmpty ? db.users.first : null;
    }
  }

  User? get selectedChild {
    final children = parentChildren;
    if (children.isEmpty) return null;
    return children.firstWhere(
      (c) => c.id == _selectedChildId,
      orElse: () => children.first,
    );
  }

  List<User> get parentChildren {
    final me = currentUser;
    if (me == null) return [];
    return db.users
        .where((u) => u.role == UserRole.student && u.parentId == me.id)
        .toList();
  }

  List<User> get users => db.users;
  List<SchoolStage> get stages => db.stages;
  List<SchoolClass> get classes => db.classes;
  List<Subject> get subjects => db.subjects;
  List<AttendanceRecord> get attendance => db.attendance;
  List<LeaveRequest> get leaves => db.leaves;
  List<GradeRecord> get grades => db.grades;
  List<Homework> get homework => db.homework;
  List<LessonPeriod> get timetable => db.timetable;
  List<Announcement> get announcements => db.announcements;
  List<ExamScheduleItem> get exams => db.exams;
  List<VideoLesson> get videos => db.videos;
  List<PastExam> get pastExams => db.pastExams;
  List<SocialPost> get posts => db.posts;
  List<StoryItem> get stories => db.stories;
  List<ChatMessage> get chats => db.chats;
  List<StudentBehaviorRecord> get behaviors => db.behaviors;
  SchoolSettings get settings => db.settings;
  InspirationCenterpieceConfig get inspirationConfig => db.inspirationConfig;

  List<SocialNotification> get socialNotifications {
    final me = currentUser;
    if (me == null) return [];
    return db.socialNotifications
        .where((n) => n.recipientId == me.id)
        .toList();
  }

  int get unreadSocialCount =>
      socialNotifications.where((n) => !n.isRead).length;

  int get unreadMessagesCount {
    final me = currentUser;
    if (me == null) return 0;
    return db.chats
        .where((c) => c.receiverId == me.id && !c.isRead)
        .length;
  }

  int get unreadNotificationsCount {
    final urgentCount = db.announcements.where((a) => a.isUrgent).length;
    final me = currentUser;
    int roleSpecific = 0;
    if (me?.role == UserRole.principal) {
      roleSpecific = db.leaves.where((l) => l.status == 'pending').length +
          db.users.where((u) => u.status == AccountStatus.pending).length;
    } else if (me?.role == UserRole.student) {
      roleSpecific = db.homework
          .where((h) => !h.completedStudentIds.contains(me!.id))
          .length;
    }
    return urgentCount + roleSpecific + 1;
  }

  void playConfetti() {
    confettiController.play();
  }

  void toggleTheme() {
    _themeMode =
        _themeMode == ThemeMode.dark ? ThemeMode.light : ThemeMode.dark;
    notifyListeners();
  }

  void setActiveTab(AppTab tab) {
    _activeTab = tab;
    notifyListeners();
  }

  void setDrawerOpen(bool open) {
    _isDrawerOpen = open;
    notifyListeners();
  }

  void setAuthModalOpen(bool open) {
    _isAuthModalOpen = open;
    notifyListeners();
  }

  void setNotificationsModalOpen(bool open) {
    _isNotificationsModalOpen = open;
    notifyListeners();
  }

  void openUserProfile(String userId) {
    _profileTargetUserId = userId;
    _isProfileModalOpen = true;
    notifyListeners();
  }

  void closeUserProfile() {
    _isProfileModalOpen = false;
    _profileTargetUserId = null;
    notifyListeners();
  }

  void setActiveStoryModalId(String? storyId) {
    _activeStoryModalId = storyId;
    notifyListeners();
  }

  void selectChild(String childId) {
    _selectedChildId = childId;
    notifyListeners();
  }

  Future<void> setCurrentUser(User user) async {
    _currentUserId = user.id;
    await db.setSavedCurrentUserId(user.id);
    _syncDefaultChildForParent();
    _activeTab = AppTab.home;
    notifyListeners();
  }

  Future<void> switchDemoRole(UserRole role) async {
    final match = db.users.firstWhere(
      (u) => u.role == role && u.status == AccountStatus.approved,
      orElse: () => db.users.first,
    );
    await setCurrentUser(match);
  }

  void triggerBiometricAuth(String prompt, VoidCallback onSuccess) {
    _biometricPrompt = prompt;
    _biometricOnConfirm = onSuccess;
    _isBiometricModalOpen = true;
    notifyListeners();
  }

  void confirmBiometricSuccess() {
    final cb = _biometricOnConfirm;
    _isBiometricModalOpen = false;
    _biometricOnConfirm = null;
    notifyListeners();
    playConfetti();
    cb?.call();
  }

  void cancelBiometric() {
    _isBiometricModalOpen = false;
    _biometricOnConfirm = null;
    notifyListeners();
  }

  @override
  void dispose() {
    db.removeListener(_onDbChanged);
    confettiController.dispose();
    super.dispose();
  }
}
