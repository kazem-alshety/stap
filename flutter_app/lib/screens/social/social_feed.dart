import 'package:flutter/material.dart';
import 'package:image_picker/image_picker.dart';
import 'package:provider/provider.dart';
import '../../models/models.dart';
import '../../providers/app_provider.dart';
import '../../theme/app_theme.dart';

class SocialFeed extends StatefulWidget {
  const SocialFeed({super.key});

  @override
  State<SocialFeed> createState() => _SocialFeedState();
}

class _SocialFeedState extends State<SocialFeed> {
  String _feedTab = 'general'; // 'general' | 'staff_and_parents'
  bool _showSocialNotifs = false;
  String? _openCommentsPostId;
  final Map<String, TextEditingController> _commentCtrls = {};

  @override
  void dispose() {
    for (final c in _commentCtrls.values) {
      c.dispose();
    }
    super.dispose();
  }

  TextEditingController _ctrlFor(String postId) =>
      _commentCtrls.putIfAbsent(postId, () => TextEditingController());

  @override
  Widget build(BuildContext context) {
    final app = context.watch<AppProvider>();
    final me = app.currentUser;
    if (me == null) return const SizedBox.shrink();
    final isStudent = me.role == UserRole.student;

    final displayedPosts = app.posts.where((p) {
      if (isStudent) return p.audience == 'general';
      return p.audience == _feedTab;
    }).toList();

    return ListView(
      padding: const EdgeInsets.fromLTRB(12, 4, 12, 90),
      children: [
        // 1. Compact Stories Carousel
        GlassCard(
          padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 8),
          borderRadius: 20,
          child: SizedBox(
            height: 68,
            child: ListView(
              scrollDirection: Axis.horizontal,
              children: [
                GestureDetector(
                  onTap: () => _openAddStoryDialog(context, app, me),
                  child: SizedBox(
                    width: 60,
                    child: Column(
                      children: [
                        Stack(
                          clipBehavior: Clip.none,
                          children: [
                            Container(
                              width: 42,
                              height: 42,
                              padding: const EdgeInsets.all(2),
                              decoration: BoxDecoration(
                                shape: BoxShape.circle,
                                border: Border.all(
                                    color: AppColors.indigo, width: 2),
                              ),
                              child: ClipOval(
                                child: SmartImage(
                                  source: me.avatarUrl,
                                  width: 38,
                                  height: 38,
                                ),
                              ),
                            ),
                            Positioned(
                              bottom: -2,
                              right: -2,
                              child: Container(
                                width: 16,
                                height: 16,
                                decoration: const BoxDecoration(
                                  color: AppColors.indigo,
                                  shape: BoxShape.circle,
                                ),
                                child: const Icon(Icons.add,
                                    size: 12, color: Colors.white),
                              ),
                            ),
                          ],
                        ),
                        const SizedBox(height: 4),
                        const Text(
                          'قصتك',
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                          style: TextStyle(
                              fontSize: 10,
                              fontWeight: FontWeight.bold,
                              color: Color(0xFFA5B4FC)),
                        ),
                      ],
                    ),
                  ),
                ),
                ...app.stories.map((st) => GestureDetector(
                      onTap: () => app.setActiveStoryModalId(st.id),
                      child: SizedBox(
                        width: 62,
                        child: Column(
                          children: [
                            GlowingStoryAvatar(
                              imageUrl: st.authorAvatar,
                              size: 42,
                              hasStory: true,
                            ),
                            const SizedBox(height: 4),
                            Text(
                              st.authorName,
                              maxLines: 1,
                              overflow: TextOverflow.ellipsis,
                              style: const TextStyle(
                                  fontSize: 10,
                                  fontWeight: FontWeight.bold,
                                  color: Colors.white),
                            ),
                          ],
                        ),
                      ),
                    )),
              ],
            ),
          ),
        ),
        const SizedBox(height: 10),

        // 2. Audience Tabs & Actions
        GlassCard(
          padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 8),
          borderRadius: 18,
          child: Row(
            children: [
              if (!isStudent) ...[
                _AudiencePill(
                  label: 'عام',
                  icon: Icons.public,
                  active: _feedTab == 'general',
                  onTap: () => setState(() => _feedTab = 'general'),
                ),
                const SizedBox(width: 6),
                _AudiencePill(
                  label: 'خاص',
                  icon: Icons.lock_outline,
                  active: _feedTab == 'staff_and_parents',
                  onTap: () => setState(() => _feedTab = 'staff_and_parents'),
                ),
              ] else
                const Row(
                  children: [
                    Icon(Icons.public, size: 16, color: Color(0xFFA5B4FC)),
                    SizedBox(width: 6),
                    Text(
                      'مجتمع المدرسة',
                      style: TextStyle(
                          fontSize: 12,
                          fontWeight: FontWeight.bold,
                          color: Color(0xFFA5B4FC)),
                    ),
                  ],
                ),
              const Spacer(),
              Stack(
                clipBehavior: Clip.none,
                children: [
                  IconButton(
                    onPressed: () =>
                        setState(() => _showSocialNotifs = !_showSocialNotifs),
                    icon: const Icon(Icons.notifications_none_rounded,
                        color: Color(0xFFFDA4AF), size: 21),
                  ),
                  if (app.unreadSocialCount > 0)
                    Positioned(
                      top: 4,
                      left: 4,
                      child: Container(
                        padding: const EdgeInsets.symmetric(
                            horizontal: 5, vertical: 1),
                        decoration: BoxDecoration(
                          color: AppColors.rose,
                          borderRadius: BorderRadius.circular(999),
                        ),
                        child: Text(
                          '${app.unreadSocialCount}',
                          style: const TextStyle(
                              fontSize: 8.5,
                              fontWeight: FontWeight.bold,
                              color: Colors.white),
                        ),
                      ),
                    ),
                ],
              ),
              ElevatedButton.icon(
                style: ElevatedButton.styleFrom(
                  backgroundColor: AppColors.indigo,
                  foregroundColor: Colors.white,
                  padding:
                      const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
                  shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(12)),
                ),
                onPressed: () =>
                    _openAddPostDialog(context, app, me, isStudent),
                icon: const Icon(Icons.add, size: 16),
                label: const Text('منشور',
                    style:
                        TextStyle(fontSize: 11.5, fontWeight: FontWeight.bold)),
              ),
            ],
          ),
        ),

        if (_showSocialNotifs)
          Padding(
            padding: const EdgeInsets.only(top: 8),
            child: GlassCard(
              padding: const EdgeInsets.all(12),
              borderColor: AppColors.rose.withOpacity(0.4),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  Row(
                    children: [
                      const Text(
                        'إشعارات السوشيال',
                        style: TextStyle(
                            fontSize: 12.5,
                            fontWeight: FontWeight.bold,
                            color: Colors.white),
                      ),
                      const Spacer(),
                      TextButton(
                        onPressed: () =>
                            app.db.markSocialNotificationsRead(me.id),
                        child: const Text('تم القراءة',
                            style: TextStyle(fontSize: 11)),
                      ),
                    ],
                  ),
                  if (app.socialNotifications.isEmpty)
                    const Text('لا توجد إشعارات سوشيال جديدة.',
                        style: TextStyle(fontSize: 11.5, color: Colors.white54))
                  else
                    ...app.socialNotifications.map((n) => ListTile(
                          dense: true,
                          contentPadding: EdgeInsets.zero,
                          leading: ClipOval(
                            child: SmartImage(
                                source: n.actorAvatar, width: 30, height: 30),
                          ),
                          title: Text(
                            '${n.actorName} ${n.type == "like_story" ? "أعجب بقصتك ❤️" : n.type == "like_post" ? "أعجب بمنشورك 🌟" : "علّق على منشورك 💬"}',
                            style: const TextStyle(
                                fontSize: 11.5, color: Colors.white),
                          ),
                          trailing: Text(n.createdAt,
                              style: const TextStyle(
                                  fontSize: 9.5, color: Colors.white54)),
                        )),
                ],
              ),
            ),
          ),

        const SizedBox(height: 10),

        // 3. Posts Feed
        if (displayedPosts.isEmpty)
          const Padding(
            padding: EdgeInsets.all(24),
            child: Text(
              'لا توجد منشورات في هذا القسم حالياً.',
              textAlign: TextAlign.center,
              style: TextStyle(fontSize: 12, color: Colors.white54),
            ),
          )
        else
          ...displayedPosts.map((post) {
            final liked = post.likes.contains(me.id);
            final commentsOpen = _openCommentsPostId == post.id;
            final authorStory =
                app.stories.where((s) => s.authorId == post.authorId).firstOrNull;
            final commentCtrl = _ctrlFor(post.id);

            return Padding(
              padding: const EdgeInsets.only(bottom: 12),
              child: GlassCard(
                padding: EdgeInsets.zero,
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    Padding(
                      padding: const EdgeInsets.all(12),
                      child: Row(
                        children: [
                          GlowingStoryAvatar(
                            imageUrl: post.authorAvatar,
                            size: 38,
                            hasStory: authorStory != null,
                            onTap: () {
                              if (authorStory != null) {
                                app.setActiveStoryModalId(authorStory.id);
                              } else {
                                app.openUserProfile(post.authorId);
                              }
                            },
                          ),
                          const SizedBox(width: 10),
                          Expanded(
                            child: GestureDetector(
                              onTap: () => app.openUserProfile(post.authorId),
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Text(
                                    post.authorName,
                                    style: const TextStyle(
                                        fontSize: 12.5,
                                        fontWeight: FontWeight.bold,
                                        color: Colors.white),
                                  ),
                                  Text(
                                    '${post.createdAt} • ${post.audience == "general" ? "عام" : "خاص بالكادر وأولياء الأمور"}',
                                    style: const TextStyle(
                                        fontSize: 10, color: Colors.white60),
                                  ),
                                ],
                              ),
                            ),
                          ),
                          IconButton(
                            onPressed: () => app.openUserProfile(post.authorId),
                            icon: const Icon(Icons.more_horiz,
                                color: Colors.white60),
                          ),
                        ],
                      ),
                    ),
                    Padding(
                      padding: const EdgeInsets.fromLTRB(12, 0, 12, 10),
                      child: Text(
                        post.caption,
                        style: const TextStyle(
                            fontSize: 12.5, color: Colors.white, height: 1.5),
                      ),
                    ),
                    if (post.imageUrl != null && post.imageUrl!.isNotEmpty)
                      SmartImage(
                        source: post.imageUrl!,
                        height: 220,
                        width: double.infinity,
                      ),
                    Container(
                      padding: const EdgeInsets.symmetric(
                          horizontal: 12, vertical: 6),
                      decoration: BoxDecoration(
                        border: Border(
                          top: BorderSide(color: Colors.white.withOpacity(0.1)),
                        ),
                      ),
                      child: Row(
                        children: [
                          TextButton.icon(
                            onPressed: () {
                              app.db.toggleLikePost(post.id, me.id);
                              if (!liked) app.playConfetti();
                            },
                            icon: Icon(
                              liked ? Icons.favorite : Icons.favorite_border,
                              size: 18,
                              color: liked ? AppColors.rose : Colors.white70,
                            ),
                            label: Text(
                              '${post.likes.length}',
                              style: TextStyle(
                                  fontSize: 12,
                                  color: liked ? AppColors.rose : Colors.white70),
                            ),
                          ),
                          TextButton.icon(
                            onPressed: () => setState(() {
                              _openCommentsPostId =
                                  commentsOpen ? null : post.id;
                            }),
                            icon: const Icon(Icons.chat_bubble_outline,
                                size: 17, color: Colors.white70),
                            label: Text(
                              '${post.comments.length}',
                              style: const TextStyle(
                                  fontSize: 12, color: Colors.white70),
                            ),
                          ),
                          TextButton.icon(
                            onPressed: () =>
                                _openSharePostDialog(context, app, me, post),
                            icon: const Icon(Icons.share_outlined,
                                size: 17, color: Color(0xFFA5B4FC)),
                            label: const Text(
                              'مشاركة',
                              style: TextStyle(
                                  fontSize: 12, color: Color(0xFFA5B4FC)),
                            ),
                          ),
                        ],
                      ),
                    ),
                    if (commentsOpen)
                      Container(
                        padding: const EdgeInsets.all(12),
                        color: Colors.black26,
                        child: Column(
                          children: [
                            if (post.comments.isEmpty)
                              const Padding(
                                padding: EdgeInsets.symmetric(vertical: 6),
                                child: Text(
                                  'لا توجد تعليقات بعد. كن أول من يعلق!',
                                  style: TextStyle(
                                      fontSize: 11, color: Colors.white54),
                                ),
                              )
                            else
                              ...post.comments.map((c) => Container(
                                    margin: const EdgeInsets.only(bottom: 6),
                                    padding: const EdgeInsets.all(8),
                                    decoration: BoxDecoration(
                                      color: Colors.white.withOpacity(0.06),
                                      borderRadius: BorderRadius.circular(10),
                                    ),
                                    child: Column(
                                      crossAxisAlignment:
                                          CrossAxisAlignment.start,
                                      children: [
                                        Row(
                                          mainAxisAlignment:
                                              MainAxisAlignment.spaceBetween,
                                          children: [
                                            Text(c.authorName,
                                                style: const TextStyle(
                                                    fontSize: 11,
                                                    fontWeight: FontWeight.bold,
                                                    color: Color(0xFFA5B4FC))),
                                            Text(c.createdAt,
                                                style: const TextStyle(
                                                    fontSize: 9.5,
                                                    color: Colors.white54)),
                                          ],
                                        ),
                                        Text(c.text,
                                            style: const TextStyle(
                                                fontSize: 11.5,
                                                color: Colors.white)),
                                      ],
                                    ),
                                  )),
                            const SizedBox(height: 6),
                            Row(
                              children: [
                                Expanded(
                                  child: TextField(
                                    controller: commentCtrl,
                                    style: const TextStyle(
                                        color: Colors.white, fontSize: 12),
                                    decoration: InputDecoration(
                                      hintText: 'اكتب تعليقاً...',
                                      hintStyle: const TextStyle(
                                          color: Colors.white38, fontSize: 11),
                                      isDense: true,
                                      filled: true,
                                      fillColor: Colors.white.withOpacity(0.08),
                                      border: OutlineInputBorder(
                                        borderRadius: BorderRadius.circular(12),
                                        borderSide: BorderSide.none,
                                      ),
                                    ),
                                  ),
                                ),
                                const SizedBox(width: 6),
                                IconButton(
                                  style: IconButton.styleFrom(
                                    backgroundColor: AppColors.indigo,
                                    foregroundColor: Colors.white,
                                  ),
                                  onPressed: () {
                                    final t = commentCtrl.text.trim();
                                    if (t.isNotEmpty) {
                                      app.db.addCommentToPost(
                                        post.id,
                                        me.id,
                                        me.shortName,
                                        t,
                                      );
                                      commentCtrl.clear();
                                    }
                                  },
                                  icon: const Icon(Icons.send, size: 16),
                                ),
                              ],
                            ),
                          ],
                        ),
                      ),
                  ],
                ),
              ),
            );
          }),
      ],
    );
  }

  void _openAddPostDialog(
      BuildContext context, AppProvider app, User me, bool isStudent) {
    final captionCtrl = TextEditingController();
    final urlCtrl = TextEditingController();
    String audience = _feedTab;

    showDialog(
      context: context,
      builder: (ctx) => StatefulBuilder(
        builder: (ctx, setS) => AlertDialog(
          backgroundColor: const Color(0xFF0F172A),
          title: const Text('إضافة منشور جديد',
              style: TextStyle(color: Colors.white, fontSize: 15)),
          content: SingleChildScrollView(
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                TextField(
                  controller: captionCtrl,
                  maxLines: 3,
                  style: const TextStyle(color: Colors.white, fontSize: 12),
                  decoration: const InputDecoration(
                    labelText: 'نص المنشور',
                    labelStyle: TextStyle(color: Colors.white60),
                  ),
                ),
                TextField(
                  controller: urlCtrl,
                  style: const TextStyle(color: Colors.white, fontSize: 12),
                  decoration: const InputDecoration(
                    labelText: 'رابط صورة (اختياري)',
                    labelStyle: TextStyle(color: Colors.white60),
                  ),
                ),
                const SizedBox(height: 8),
                OutlinedButton.icon(
                  onPressed: () async {
                    final picked = await ImagePicker()
                        .pickImage(source: ImageSource.gallery);
                    if (picked != null) {
                      setS(() => urlCtrl.text = picked.path);
                    }
                  },
                  icon: const Icon(Icons.photo_library_outlined, size: 16),
                  label: const Text('اختيار صورة من الجهاز',
                      style: TextStyle(fontSize: 11.5)),
                ),
                if (!isStudent)
                  DropdownButtonFormField<String>(
                    value: audience,
                    dropdownColor: const Color(0xFF1E293B),
                    style: const TextStyle(color: Colors.white, fontSize: 12),
                    items: const [
                      DropdownMenuItem(value: 'general', child: Text('عام')),
                      DropdownMenuItem(
                          value: 'staff_and_parents',
                          child: Text('خاص بالكادر وأولياء الأمور')),
                    ],
                    onChanged: (v) {
                      if (v != null) audience = v;
                    },
                  ),
              ],
            ),
          ),
          actions: [
            TextButton(
                onPressed: () => Navigator.pop(ctx),
                child: const Text('إلغاء')),
            ElevatedButton(
              onPressed: () {
                if (captionCtrl.text.trim().isNotEmpty) {
                  app.db.addPost(
                    authorId: me.id,
                    authorName: me.shortName,
                    authorRole: me.role,
                    authorAvatar: me.avatarUrl,
                    caption: captionCtrl.text.trim(),
                    imageUrl:
                        urlCtrl.text.trim().isEmpty ? null : urlCtrl.text.trim(),
                    audience: isStudent ? 'general' : audience,
                  );
                  app.playConfetti();
                }
                Navigator.pop(ctx);
              },
              child: const Text('نشر المنشور'),
            ),
          ],
        ),
      ),
    );
  }

  void _openAddStoryDialog(BuildContext context, AppProvider app, User me) {
    final captionCtrl = TextEditingController();
    final urlCtrl = TextEditingController(
        text:
            'https://images.unsplash.com/photo-1580582932707-520aed937b7b?w=700');
    String duration = '24 ساعة';

    showDialog(
      context: context,
      builder: (ctx) => StatefulBuilder(
        builder: (ctx, setS) => AlertDialog(
          backgroundColor: const Color(0xFF0F172A),
          title: const Text('نشر قصة جديدة في سوشيال',
              style: TextStyle(color: Colors.white, fontSize: 15)),
          content: SingleChildScrollView(
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                TextField(
                  controller: captionCtrl,
                  style: const TextStyle(color: Colors.white, fontSize: 12),
                  decoration: const InputDecoration(
                      labelText: 'وصف القصة',
                      labelStyle: TextStyle(color: Colors.white60)),
                ),
                TextField(
                  controller: urlCtrl,
                  style: const TextStyle(color: Colors.white, fontSize: 12),
                  decoration: const InputDecoration(
                      labelText: 'رابط الصورة',
                      labelStyle: TextStyle(color: Colors.white60)),
                ),
                const SizedBox(height: 8),
                OutlinedButton.icon(
                  onPressed: () async {
                    final picked = await ImagePicker()
                        .pickImage(source: ImageSource.gallery);
                    if (picked != null) setS(() => urlCtrl.text = picked.path);
                  },
                  icon: const Icon(Icons.photo, size: 16),
                  label: const Text('اختيار من المعرض',
                      style: TextStyle(fontSize: 11.5)),
                ),
                DropdownButtonFormField<String>(
                  value: duration,
                  dropdownColor: const Color(0xFF1E293B),
                  style: const TextStyle(color: Colors.white, fontSize: 12),
                  decoration: const InputDecoration(
                      labelText: 'مدة القصة',
                      labelStyle: TextStyle(color: Colors.white60)),
                  items: const [
                    DropdownMenuItem(value: '3 ساعات', child: Text('3 ساعات')),
                    DropdownMenuItem(value: '12 ساعة', child: Text('12 ساعة')),
                    DropdownMenuItem(value: '24 ساعة', child: Text('24 ساعة')),
                    DropdownMenuItem(value: 'يومان', child: Text('يومان')),
                    DropdownMenuItem(value: 'أسبوع', child: Text('أسبوع')),
                  ],
                  onChanged: (v) {
                    if (v != null) duration = v;
                  },
                ),
              ],
            ),
          ),
          actions: [
            TextButton(
                onPressed: () => Navigator.pop(ctx),
                child: const Text('إلغاء')),
            ElevatedButton(
              style: ElevatedButton.styleFrom(backgroundColor: AppColors.rose),
              onPressed: () {
                if (urlCtrl.text.trim().isNotEmpty) {
                  app.db.addStory(
                    authorId: me.id,
                    authorName: me.shortName,
                    authorAvatar: me.avatarUrl,
                    mediaUrl: urlCtrl.text.trim(),
                    caption: captionCtrl.text.trim(),
                    durationLabel: duration,
                  );
                  app.playConfetti();
                }
                Navigator.pop(ctx);
              },
              child: const Text('نشر القصة 📸',
                  style: TextStyle(color: Colors.white)),
            ),
          ],
        ),
      ),
    );
  }

  void _openSharePostDialog(
      BuildContext context, AppProvider app, User me, SocialPost post) {
    final others = app.users.where((u) => u.id != me.id).toList();
    String recipientId = others.isNotEmpty ? others.first.id : '';
    final noteCtrl = TextEditingController();

    showDialog(
      context: context,
      builder: (ctx) => StatefulBuilder(
        builder: (ctx, setS) => AlertDialog(
          backgroundColor: const Color(0xFF0F172A),
          title: const Text('مشاركة المنشور في الرسائل الخاصة',
              style: TextStyle(color: Colors.white, fontSize: 14)),
          content: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              DropdownButtonFormField<String>(
                value: recipientId,
                dropdownColor: const Color(0xFF1E293B),
                style: const TextStyle(color: Colors.white, fontSize: 12),
                items: others
                    .map((u) => DropdownMenuItem(
                        value: u.id, child: Text(u.shortName)))
                    .toList(),
                onChanged: (v) {
                  if (v != null) setS(() => recipientId = v);
                },
              ),
              TextField(
                controller: noteCtrl,
                style: const TextStyle(color: Colors.white, fontSize: 12),
                decoration: const InputDecoration(
                    labelText: 'ملاحظة مرافقة (اختياري)',
                    labelStyle: TextStyle(color: Colors.white60)),
              ),
            ],
          ),
          actions: [
            TextButton(
                onPressed: () => Navigator.pop(ctx),
                child: const Text('إلغاء')),
            ElevatedButton(
              onPressed: () {
                if (recipientId.isNotEmpty) {
                  app.db.sendChatMessage(
                    me.id,
                    recipientId,
                    noteCtrl.text.trim().isEmpty
                        ? 'شارك منشوراً معك من شبكة مدرستي 📢'
                        : noteCtrl.text.trim(),
                    status: 'delivered',
                    mediaType: 'post',
                    sharedPost: post,
                  );
                  app.playConfetti();
                  Navigator.pop(ctx);
                  app.setActiveTab(AppTab.messages);
                }
              },
              child: const Text('إرسال للمحادثة'),
            ),
          ],
        ),
      ),
    );
  }
}

class _AudiencePill extends StatelessWidget {
  final String label;
  final IconData icon;
  final bool active;
  final VoidCallback onTap;
  const _AudiencePill(
      {required this.label,
      required this.icon,
      required this.active,
      required this.onTap});

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: onTap,
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
        decoration: BoxDecoration(
          color: active ? AppColors.indigo : Colors.white.withOpacity(0.08),
          borderRadius: BorderRadius.circular(12),
        ),
        child: Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            Icon(icon, size: 13, color: Colors.white),
            const SizedBox(width: 4),
            Text(
              label,
              style: const TextStyle(
                  fontSize: 11,
                  fontWeight: FontWeight.bold,
                  color: Colors.white),
            ),
          ],
        ),
      ),
    );
  }
}
