import 'package:confetti/confetti.dart';
import 'package:flutter/material.dart';
import 'package:flutter_localizations/flutter_localizations.dart';
import 'package:provider/provider.dart';
import 'models/models.dart';
import 'providers/app_provider.dart';
import 'screens/auth/auth_modal.dart';
import 'screens/chat/messages_view.dart';
import 'screens/parent/parent_dashboard.dart';
import 'screens/principal/principal_dashboard.dart';
import 'screens/programmer/programmer_dashboard.dart';
import 'screens/social/social_feed.dart';
import 'screens/student/student_home.dart';
import 'screens/student/student_mind_games.dart';
import 'screens/student/student_study_hub.dart';
import 'screens/teacher/teacher_dashboard.dart';
import 'theme/app_theme.dart';
import 'widgets/common/biometric_modal.dart';
import 'widgets/common/bottom_bar.dart';
import 'widgets/common/drawer_menu.dart';
import 'widgets/common/global_story_viewer_modal.dart';
import 'widgets/common/notifications_modal.dart';
import 'widgets/common/sub_top_marquee.dart';
import 'widgets/common/top_bar.dart';
import 'widgets/common/user_profile_modal.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  final provider = AppProvider();
  await provider.initialize();
  runApp(
    ChangeNotifierProvider.value(
      value: provider,
      child: const MadrasatiSmartApp(),
    ),
  );
}

class MadrasatiSmartApp extends StatelessWidget {
  const MadrasatiSmartApp({super.key});

  @override
  Widget build(BuildContext context) {
    final app = context.watch<AppProvider>();

    return MaterialApp(
      title: 'مدرستي الذكية',
      debugShowCheckedModeBanner: false,
      locale: const Locale('ar'),
      supportedLocales: const [Locale('ar')],
      localizationsDelegates: const [
        GlobalMaterialLocalizations.delegate,
        GlobalWidgetsLocalizations.delegate,
        GlobalCupertinoLocalizations.delegate,
      ],
      themeMode: app.themeMode,
      theme: AppTheme.lightTheme(),
      darkTheme: AppTheme.darkTheme(),
      builder: (context, child) {
        return Directionality(
          textDirection: TextDirection.rtl,
          child: child ?? const SizedBox.shrink(),
        );
      },
      home: const _MainShell(),
    );
  }
}

class _MainShell extends StatelessWidget {
  const _MainShell();

  Widget _buildActiveScreen(AppProvider app) {
    switch (app.activeTab) {
      case AppTab.messages:
        return const MessagesView();
      case AppTab.social:
        return const SocialFeed();
      case AppTab.studentStudy:
        return const StudentStudyHub();
      case AppTab.studentGames:
        return const StudentMindGames();
      case AppTab.dashboard:
      case AppTab.home:
        final role = app.currentUser?.role ?? UserRole.parent;
        switch (role) {
          case UserRole.parent:
            return const ParentDashboard();
          case UserRole.student:
            return const StudentHome();
          case UserRole.teacher:
            return const TeacherDashboard();
          case UserRole.principal:
            return const PrincipalDashboard();
          case UserRole.programmer:
            return const ProgrammerDashboard();
        }
    }
  }

  @override
  Widget build(BuildContext context) {
    final app = context.watch<AppProvider>();
    final isDark = app.isDark;

    return Scaffold(
      backgroundColor: isDark ? AppColors.darkBg : AppColors.lightBg,
      body: Stack(
        children: [
          // Ambient Glow Orbs
          Positioned(
            top: -80,
            right: -60,
            child: Container(
              width: 260,
              height: 260,
              decoration: BoxDecoration(
                shape: BoxShape.circle,
                color: AppColors.indigo.withOpacity(isDark ? 0.16 : 0.08),
              ),
            ),
          ),
          Positioned(
            bottom: -90,
            left: -70,
            child: Container(
              width: 280,
              height: 280,
              decoration: BoxDecoration(
                shape: BoxShape.circle,
                color: AppColors.emerald.withOpacity(isDark ? 0.12 : 0.08),
              ),
            ),
          ),

          // Main Column
          Column(
            children: [
              const TopBar(),
              const SubTopMarquee(),
              Expanded(child: _buildActiveScreen(app)),
            ],
          ),

          // Floating Bottom Navigation
          const Positioned(
            left: 0,
            right: 0,
            bottom: 0,
            child: BottomBar(),
          ),

          // Overlays & Modals
          const DrawerMenu(),
          const AuthModal(),
          const NotificationsModal(),
          const BiometricModal(),
          const UserProfileModal(),
          const GlobalStoryViewerModal(),

          // Global Confetti Overlay
          Align(
            alignment: Alignment.topCenter,
            child: ConfettiWidget(
              confettiController: app.confettiController,
              blastDirectionality: BlastDirectionality.explosive,
              shouldLoop: false,
              colors: const [
                AppColors.indigo,
                AppColors.emerald,
                AppColors.amber,
                AppColors.rose,
                AppColors.cyan,
              ],
            ),
          ),
        ],
      ),
    );
  }
}
