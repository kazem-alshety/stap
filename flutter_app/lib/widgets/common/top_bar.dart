import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../models/models.dart';
import '../../providers/app_provider.dart';
import '../../theme/app_theme.dart';
import '../../screens/parent/add_child_modal.dart';

class TopBar extends StatefulWidget {
  const TopBar({super.key});

  @override
  State<TopBar> createState() => _TopBarState();
}

class _TopBarState extends State<TopBar> {
  bool _isChildrenExpanded = false;

  @override
  Widget build(BuildContext context) {
    final app = context.watch<AppProvider>();
    final user = app.currentUser;
    if (user == null) return const SizedBox.shrink();

    final children = app.parentChildren;
    final selectedChild = app.selectedChild;
    final isParent = user.role == UserRole.parent;

    return SafeArea(
      bottom: false,
      child: Padding(
        padding: const EdgeInsets.fromLTRB(12, 8, 12, 4),
        child: Column(
          children: [
            GlassCard(
              padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
              borderRadius: 22,
              child: Row(
                children: [
                  if (isParent)
                    _buildParentChildStack(context, app, children, selectedChild)
                  else
                    _buildUserAvatarBadge(context, app, user),
                  const Spacer(),
                  Column(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      Row(
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          Container(
                            width: 24,
                            height: 24,
                            decoration: BoxDecoration(
                              shape: BoxShape.circle,
                              border: Border.all(
                                  color: Colors.amberAccent.withOpacity(0.7)),
                            ),
                            child: ClipOval(
                              child: SmartImage(
                                source: app.settings.logoUrl,
                                width: 24,
                                height: 24,
                              ),
                            ),
                          ),
                          const SizedBox(width: 6),
                          Text(
                            app.settings.schoolName,
                            style: const TextStyle(
                              fontSize: 12,
                              fontWeight: FontWeight.w900,
                              color: Colors.white,
                            ),
                          ),
                        ],
                      ),
                      Text(
                        app.settings.academicYear,
                        style: const TextStyle(
                          fontSize: 9,
                          color: Color(0xFFA5B4FC),
                          fontWeight: FontWeight.bold,
                        ),
                      ),
                    ],
                  ),
                  const Spacer(),
                  Row(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      _IconBadgeButton(
                        icon: Icons.notifications_active_outlined,
                        badgeCount: app.unreadNotificationsCount,
                        badgeColor: AppColors.rose,
                        onTap: () => app.setNotificationsModalOpen(true),
                      ),
                      const SizedBox(width: 6),
                      _IconBadgeButton(
                        icon: Icons.menu_rounded,
                        badgeCount: 0,
                        badgeColor: AppColors.indigo,
                        onTap: () => app.setDrawerOpen(true),
                      ),
                    ],
                  ),
                ],
              ),
            ),
            if (isParent && _isChildrenExpanded)
              Padding(
                padding: const EdgeInsets.only(top: 6),
                child: GlassCard(
                  padding: const EdgeInsets.all(10),
                  borderRadius: 20,
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.stretch,
                    children: [
                      Row(
                        children: [
                          const Text(
                            'الأبناء المسجلون في المدرسة',
                            style: TextStyle(
                              fontSize: 11,
                              fontWeight: FontWeight.bold,
                              color: Colors.white70,
                            ),
                          ),
                          const Spacer(),
                          TextButton.icon(
                            onPressed: () {
                              setState(() => _isChildrenExpanded = false);
                              showDialog(
                                context: context,
                                builder: (_) => const AddChildModal(),
                              );
                            },
                            icon: const Icon(Icons.person_add_alt_1, size: 15),
                            label: const Text(
                              'إضافة طالب',
                              style: TextStyle(fontSize: 11),
                            ),
                          ),
                        ],
                      ),
                      Wrap(
                        spacing: 8,
                        runSpacing: 8,
                        children: children.map((child) {
                          final isSelected = selectedChild?.id == child.id;
                          return InkWell(
                            onTap: () {
                              app.selectChild(child.id);
                              setState(() => _isChildrenExpanded = false);
                            },
                            borderRadius: BorderRadius.circular(14),
                            child: Container(
                              padding: const EdgeInsets.symmetric(
                                  horizontal: 10, vertical: 6),
                              decoration: BoxDecoration(
                                color: isSelected
                                    ? AppColors.emerald.withOpacity(0.25)
                                    : Colors.white.withOpacity(0.08),
                                borderRadius: BorderRadius.circular(14),
                                border: Border.all(
                                  color: isSelected
                                      ? AppColors.emerald
                                      : Colors.white12,
                                ),
                              ),
                              child: Row(
                                mainAxisSize: MainAxisSize.min,
                                children: [
                                  ClipOval(
                                    child: SmartImage(
                                      source: child.avatarUrl,
                                      width: 26,
                                      height: 26,
                                    ),
                                  ),
                                  const SizedBox(width: 6),
                                  Column(
                                    crossAxisAlignment:
                                        CrossAxisAlignment.start,
                                    mainAxisSize: MainAxisSize.min,
                                    children: [
                                      Text(
                                        child.firstName,
                                        style: const TextStyle(
                                          fontSize: 11,
                                          fontWeight: FontWeight.bold,
                                          color: Colors.white,
                                        ),
                                      ),
                                      Text(
                                        'شعبة ${child.section ?? 'أ'}',
                                        style: const TextStyle(
                                          fontSize: 9,
                                          color: Colors.white60,
                                        ),
                                      ),
                                    ],
                                  ),
                                ],
                              ),
                            ),
                          );
                        }).toList(),
                      ),
                    ],
                  ),
                ),
              ),
          ],
        ),
      ),
    );
  }

  Widget _buildParentChildStack(BuildContext context, AppProvider app,
      List<User> children, User? selectedChild) {
    return GestureDetector(
      onTap: () => setState(() => _isChildrenExpanded = !_isChildrenExpanded),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          SizedBox(
            width: children.length > 1 ? 56 : 38,
            height: 36,
            child: Stack(
              children: [
                for (var i = 0; i < children.take(2).length; i++)
                  Positioned(
                    right: i * 18.0,
                    child: Container(
                      decoration: BoxDecoration(
                        shape: BoxShape.circle,
                        border: Border.all(
                          color: selectedChild?.id == children[i].id
                              ? AppColors.emerald
                              : Colors.white54,
                          width: 2,
                        ),
                      ),
                      child: ClipOval(
                        child: SmartImage(
                          source: children[i].avatarUrl,
                          width: 32,
                          height: 32,
                        ),
                      ),
                    ),
                  ),
              ],
            ),
          ),
          const SizedBox(width: 6),
          Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            mainAxisSize: MainAxisSize.min,
            children: [
              Text(
                selectedChild?.firstName ?? 'إضافة طالب',
                style: const TextStyle(
                  fontSize: 11,
                  fontWeight: FontWeight.w900,
                  color: Colors.white,
                ),
              ),
              Row(
                mainAxisSize: MainAxisSize.min,
                children: [
                  const Text(
                    'تبديل الابن',
                    style: TextStyle(fontSize: 9, color: Color(0xFF34D399)),
                  ),
                  Icon(
                    _isChildrenExpanded
                        ? Icons.keyboard_arrow_up
                        : Icons.keyboard_arrow_down,
                    size: 13,
                    color: const Color(0xFF34D399),
                  ),
                ],
              ),
            ],
          ),
        ],
      ),
    );
  }

  Widget _buildUserAvatarBadge(
      BuildContext context, AppProvider app, User user) {
    final st = app.stories.where((s) => s.authorId == user.id).toList();
    return GestureDetector(
      onTap: () {
        if (st.isNotEmpty) {
          app.setActiveStoryModalId(st.first.id);
        } else {
          app.openUserProfile(user.id);
        }
      },
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          GlowingStoryAvatar(
            imageUrl: user.avatarUrl,
            size: 36,
            hasStory: true,
            showOnlineDot: true,
          ),
          const SizedBox(width: 8),
          Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            mainAxisSize: MainAxisSize.min,
            children: [
              Text(
                user.shortName,
                style: const TextStyle(
                  fontSize: 11,
                  fontWeight: FontWeight.w900,
                  color: Colors.white,
                ),
              ),
              Text(
                user.role.arabicLabel,
                style: const TextStyle(
                  fontSize: 9,
                  color: Color(0xFFA5B4FC),
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }
}

class _IconBadgeButton extends StatelessWidget {
  final IconData icon;
  final int badgeCount;
  final Color badgeColor;
  final VoidCallback onTap;

  const _IconBadgeButton({
    required this.icon,
    required this.badgeCount,
    required this.badgeColor,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: onTap,
      child: Stack(
        clipBehavior: Clip.none,
        children: [
          Container(
            padding: const EdgeInsets.all(8),
            decoration: BoxDecoration(
              color: Colors.white.withOpacity(0.1),
              borderRadius: BorderRadius.circular(14),
              border: Border.all(color: Colors.white12),
            ),
            child: Icon(icon, color: Colors.white, size: 19),
          ),
          if (badgeCount > 0)
            Positioned(
              top: -4,
              left: -4,
              child: Container(
                padding: const EdgeInsets.symmetric(horizontal: 5, vertical: 1),
                decoration: BoxDecoration(
                  color: badgeColor,
                  borderRadius: BorderRadius.circular(999),
                  boxShadow: [
                    BoxShadow(
                        color: badgeColor.withOpacity(0.5), blurRadius: 6),
                  ],
                ),
                child: Text(
                  badgeCount > 99 ? '99+' : '$badgeCount',
                  style: const TextStyle(
                    fontSize: 9,
                    fontWeight: FontWeight.w900,
                    color: Colors.white,
                  ),
                ),
              ),
            ),
        ],
      ),
    );
  }
}
