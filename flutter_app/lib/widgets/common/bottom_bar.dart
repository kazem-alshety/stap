import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../models/models.dart';
import '../../providers/app_provider.dart';
import '../../theme/app_theme.dart';

class BottomBar extends StatelessWidget {
  const BottomBar({super.key});

  @override
  Widget build(BuildContext context) {
    final app = context.watch<AppProvider>();
    final user = app.currentUser;
    final isStudent = user?.role == UserRole.student;

    return SafeArea(
      top: false,
      child: Padding(
        padding: const EdgeInsets.fromLTRB(12, 4, 12, 8),
        child: GlassCard(
          padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 6),
          borderRadius: 24,
          child: Row(
            mainAxisAlignment: MainAxisAlignment.spaceAround,
            children: [
              _NavItem(
                label: 'الرئيسية',
                icon: Icons.home_rounded,
                active: app.activeTab == AppTab.home,
                onTap: () => app.setActiveTab(AppTab.home),
              ),
              _NavItem(
                label: 'الرسائل',
                icon: Icons.chat_bubble_rounded,
                active: app.activeTab == AppTab.messages,
                badgeCount: app.unreadMessagesCount,
                badgeColor: AppColors.emerald,
                onTap: () => app.setActiveTab(AppTab.messages),
              ),
              _NavItem(
                label: 'سوشيال',
                icon: Icons.auto_awesome_rounded,
                active: app.activeTab == AppTab.social,
                badgeCount: app.unreadSocialCount,
                badgeColor: AppColors.rose,
                onTap: () => app.setActiveTab(AppTab.social),
              ),
              if (isStudent) ...[
                _NavItem(
                  label: 'الدروس',
                  icon: Icons.play_lesson_rounded,
                  active: app.activeTab == AppTab.studentStudy,
                  onTap: () => app.setActiveTab(AppTab.studentStudy),
                ),
                _NavItem(
                  label: 'الألعاب',
                  icon: Icons.sports_esports_rounded,
                  active: app.activeTab == AppTab.studentGames,
                  onTap: () => app.setActiveTab(AppTab.studentGames),
                ),
              ],
            ],
          ),
        ),
      ),
    );
  }
}

class _NavItem extends StatelessWidget {
  final String label;
  final IconData icon;
  final bool active;
  final int badgeCount;
  final Color badgeColor;
  final VoidCallback onTap;

  const _NavItem({
    required this.label,
    required this.icon,
    required this.active,
    this.badgeCount = 0,
    this.badgeColor = AppColors.indigo,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: onTap,
      child: AnimatedContainer(
        duration: const Duration(milliseconds: 200),
        padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 7),
        decoration: BoxDecoration(
          borderRadius: BorderRadius.circular(18),
          gradient: active
              ? const LinearGradient(
                  colors: [AppColors.indigo, AppColors.purple],
                )
              : null,
          boxShadow: active
              ? [
                  BoxShadow(
                    color: AppColors.indigo.withOpacity(0.45),
                    blurRadius: 12,
                  ),
                ]
              : null,
        ),
        child: Stack(
          clipBehavior: Clip.none,
          children: [
            Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                Icon(
                  icon,
                  size: 20,
                  color: active ? Colors.white : Colors.white60,
                ),
                const SizedBox(height: 2),
                Text(
                  label,
                  style: TextStyle(
                    fontSize: 10,
                    fontWeight: active ? FontWeight.w900 : FontWeight.w600,
                    color: active ? Colors.white : Colors.white60,
                  ),
                ),
              ],
            ),
            if (badgeCount > 0)
              Positioned(
                top: -4,
                left: -6,
                child: Container(
                  padding:
                      const EdgeInsets.symmetric(horizontal: 5, vertical: 1),
                  decoration: BoxDecoration(
                    color: badgeColor,
                    borderRadius: BorderRadius.circular(999),
                  ),
                  child: Text(
                    '$badgeCount',
                    style: const TextStyle(
                      fontSize: 8.5,
                      fontWeight: FontWeight.w900,
                      color: Colors.white,
                    ),
                  ),
                ),
              ),
          ],
        ),
      ),
    );
  }
}
