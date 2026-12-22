import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../models/models.dart';
import '../../providers/app_provider.dart';
import '../../theme/app_theme.dart';

class UserProfileModal extends StatefulWidget {
  const UserProfileModal({super.key});

  @override
  State<UserProfileModal> createState() => _UserProfileModalState();
}

class _UserProfileModalState extends State<UserProfileModal> {
  String? _roseNotice;

  @override
  Widget build(BuildContext context) {
    final app = context.watch<AppProvider>();
    if (!app.isProfileModalOpen || app.profileTargetUserId == null) {
      return const SizedBox.shrink();
    }

    final targetUser = app.users.firstWhere(
      (u) => u.id == app.profileTargetUserId,
      orElse: () => app.users.first,
    );
    final currentUser = app.currentUser;
    final hasGivenRose = currentUser != null &&
        targetUser.roseGiverIds.contains(currentUser.id);
    final stories = app.stories.where((s) => s.authorId == targetUser.id).toList();
    final userClass = targetUser.classId != null
        ? app.classes.where((c) => c.id == targetUser.classId).firstOrNull
        : null;

    return Material(
      color: Colors.black.withOpacity(0.75),
      child: Center(
        child: Padding(
          padding: const EdgeInsets.all(16),
          child: ConstrainedBox(
            constraints: const BoxConstraints(maxWidth: 420),
            child: GlassCard(
              padding: const EdgeInsets.all(20),
              child: Column(
                mainAxisSize: MainAxisSize.min,
                children: [
                  Align(
                    alignment: Alignment.topLeft,
                    child: IconButton(
                      onPressed: () {
                        setState(() => _roseNotice = null);
                        app.closeUserProfile();
                      },
                      icon: const Icon(Icons.close, color: Colors.white70),
                    ),
                  ),
                  GlowingStoryAvatar(
                    imageUrl: targetUser.avatarUrl,
                    size: 86,
                    hasStory: stories.isNotEmpty,
                    onTap: () {
                      if (stories.isNotEmpty) {
                        app.closeUserProfile();
                        app.setActiveStoryModalId(stories.first.id);
                      }
                    },
                  ),
                  const SizedBox(height: 12),
                  Text(
                    targetUser.fullName,
                    textAlign: TextAlign.center,
                    style: const TextStyle(
                      fontSize: 16,
                      fontWeight: FontWeight.w900,
                      color: Colors.white,
                    ),
                  ),
                  const SizedBox(height: 4),
                  Container(
                    padding:
                        const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                    decoration: BoxDecoration(
                      color: AppColors.indigo.withOpacity(0.25),
                      borderRadius: BorderRadius.circular(10),
                      border:
                          Border.all(color: AppColors.indigo.withOpacity(0.4)),
                    ),
                    child: Text(
                      targetUser.role.arabicLabel,
                      style: const TextStyle(
                        fontSize: 11,
                        fontWeight: FontWeight.bold,
                        color: Color(0xFFA5B4FC),
                      ),
                    ),
                  ),
                  const SizedBox(height: 12),
                  Container(
                    width: double.infinity,
                    padding: const EdgeInsets.all(12),
                    decoration: BoxDecoration(
                      color: Colors.white.withOpacity(0.06),
                      borderRadius: BorderRadius.circular(16),
                      border: Border.all(color: Colors.white12),
                    ),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        if (targetUser.specialization != null)
                          Text('🎓 التخصص: ${targetUser.specialization}',
                              style: const TextStyle(
                                  fontSize: 11.5, color: Colors.white70)),
                        if (userClass != null)
                          Text(
                              '🏫 الصف: ${userClass.name} (شعبة ${targetUser.section ?? "أ"})',
                              style: const TextStyle(
                                  fontSize: 11.5, color: Colors.white70)),
                        Text('🌹 مجموع الورود السرية: ${targetUser.rosesCount}',
                            style: const TextStyle(
                                fontSize: 11.5, color: Color(0xFFFDA4AF))),
                        Text('📞 الهاتف: ${targetUser.phone}',
                            style: const TextStyle(
                                fontSize: 11.5, color: Colors.white70)),
                      ],
                    ),
                  ),
                  if (_roseNotice != null) ...[
                    const SizedBox(height: 10),
                    Container(
                      padding: const EdgeInsets.all(8),
                      decoration: BoxDecoration(
                        color: AppColors.rose.withOpacity(0.2),
                        borderRadius: BorderRadius.circular(12),
                        border:
                            Border.all(color: AppColors.rose.withOpacity(0.4)),
                      ),
                      child: Text(
                        _roseNotice!,
                        textAlign: TextAlign.center,
                        style: const TextStyle(
                          fontSize: 11,
                          fontWeight: FontWeight.bold,
                          color: Color(0xFFFECDD3),
                        ),
                      ),
                    ),
                  ],
                  const SizedBox(height: 16),
                  if (currentUser != null && currentUser.id != targetUser.id)
                    Row(
                      children: [
                        Expanded(
                          child: ElevatedButton.icon(
                            style: ElevatedButton.styleFrom(
                              backgroundColor: hasGivenRose
                                  ? Colors.white.withOpacity(0.12)
                                  : AppColors.rose,
                              foregroundColor: Colors.white,
                              padding: const EdgeInsets.symmetric(vertical: 11),
                              shape: RoundedRectangleBorder(
                                borderRadius: BorderRadius.circular(14),
                              ),
                            ),
                            onPressed: () {
                              final added = app.db.toggleAnonymousRose(
                                  targetUser.id, currentUser.id);
                              if (added) app.playConfetti();
                              setState(() {
                                _roseNotice = added
                                    ? 'تم إهداء وردة سرية مجهولة الهوية 🌹'
                                    : 'تم سحب الوردة التقديرية بنجاح.';
                              });
                            },
                            icon: const Text('🌹'),
                            label: Text(
                              hasGivenRose ? 'سحب الوردة' : 'وردة سرية',
                              style: const TextStyle(
                                  fontSize: 12, fontWeight: FontWeight.bold),
                            ),
                          ),
                        ),
                        const SizedBox(width: 10),
                        Expanded(
                          child: ElevatedButton.icon(
                            style: ElevatedButton.styleFrom(
                              backgroundColor: AppColors.indigo,
                              foregroundColor: Colors.white,
                              padding: const EdgeInsets.symmetric(vertical: 11),
                              shape: RoundedRectangleBorder(
                                borderRadius: BorderRadius.circular(14),
                              ),
                            ),
                            onPressed: () {
                              app.closeUserProfile();
                              app.setActiveTab(AppTab.messages);
                            },
                            icon: const Icon(Icons.chat_bubble_outline, size: 17),
                            label: const Text(
                              'مراسلة خاصة',
                              style: TextStyle(
                                  fontSize: 12, fontWeight: FontWeight.bold),
                            ),
                          ),
                        ),
                      ],
                    ),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }
}
