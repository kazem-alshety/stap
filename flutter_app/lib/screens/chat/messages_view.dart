import 'dart:async';
import 'package:flutter/material.dart';
import 'package:image_picker/image_picker.dart';
import 'package:provider/provider.dart';
import '../../models/models.dart';
import '../../providers/app_provider.dart';
import '../../theme/app_theme.dart';

class MessagesView extends StatefulWidget {
  const MessagesView({super.key});

  @override
  State<MessagesView> createState() => _MessagesViewState();
}

class _MessagesViewState extends State<MessagesView> {
  String? _activePartnerId;
  bool _showChatOnMobile = false;
  String _searchQuery = '';
  String _sortBy = 'date'; // 'favorites' | 'date' | 'name'
  final _msgCtrl = TextEditingController();
  final _scrollCtrl = ScrollController();

  // Multimedia & Call simulations
  String? _attachType; // 'image' | 'file'
  String? _attachUrl;
  String? _attachName;
  bool _isRecordingVoice = false;
  int _recordingSeconds = 0;
  Timer? _voiceTimer;
  String? _playingVoiceId;

  @override
  void dispose() {
    _msgCtrl.dispose();
    _scrollCtrl.dispose();
    _voiceTimer?.cancel();
    super.dispose();
  }

  ChatMessage? _lastMsgWith(
      List<ChatMessage> chats, String myId, String partnerId) {
    final matching = chats
        .where((c) =>
            (c.senderId == myId && c.receiverId == partnerId) ||
            (c.senderId == partnerId && c.receiverId == myId))
        .toList();
    return matching.isEmpty ? null : matching.last;
  }

  void _startVoiceRecord() {
    _voiceTimer?.cancel();
    setState(() {
      _isRecordingVoice = true;
      _recordingSeconds = 0;
    });
    _voiceTimer = Timer.periodic(const Duration(seconds: 1), (_) {
      if (mounted) setState(() => _recordingSeconds++);
    });
  }

  void _sendVoiceNote(AppProvider app, String myId, String partnerId) {
    _voiceTimer?.cancel();
    final mins = _recordingSeconds ~/ 60;
    final secs = (_recordingSeconds % 60).toString().padLeft(2, '0');
    setState(() => _isRecordingVoice = false);
    app.db.sendChatMessage(
      myId,
      partnerId,
      'رسالة صوتية 🎙️',
      status: 'pending',
      mediaType: 'voice',
      voiceDuration: '$mins:$secs',
    );
  }

  void _openCallModal(BuildContext context, User partner, bool isVideo) {
    var seconds = 0;
    var muted = false;
    var speaker = false;
    Timer? callTimer;

    showDialog(
      context: context,
      barrierDismissible: false,
      builder: (ctx) => StatefulBuilder(
        builder: (ctx, setS) {
          callTimer ??= Timer.periodic(const Duration(seconds: 1), (_) {
            if (ctx.mounted) setS(() => seconds++);
          });
          final m = seconds ~/ 60;
          final s = (seconds % 60).toString().padLeft(2, '0');
          return Material(
            color: const Color(0xFF020617).withOpacity(0.95),
            child: SafeArea(
              child: Column(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Padding(
                    padding: const EdgeInsets.only(top: 32),
                    child: Column(
                      children: [
                        Text(
                          isVideo ? 'مكالمة فيديو مشفرة' : 'مكالمة صوتية واتساب',
                          style: const TextStyle(
                              fontSize: 12,
                              color: Color(0xFFA5B4FC),
                              fontWeight: FontWeight.bold),
                        ),
                        const SizedBox(height: 6),
                        Text(
                          partner.shortName,
                          style: const TextStyle(
                              fontSize: 20,
                              fontWeight: FontWeight.w900,
                              color: Colors.white),
                        ),
                        const SizedBox(height: 4),
                        Text('$m:$s',
                            style: const TextStyle(
                                fontSize: 13, color: Color(0xFF34D399))),
                      ],
                    ),
                  ),
                  GlowingStoryAvatar(
                    imageUrl: partner.avatarUrl,
                    size: 130,
                    hasStory: true,
                    showOnlineDot: true,
                  ),
                  Padding(
                    padding: const EdgeInsets.only(bottom: 36),
                    child: Row(
                      mainAxisAlignment: MainAxisAlignment.center,
                      children: [
                        IconButton.filled(
                          style: IconButton.styleFrom(
                            backgroundColor: muted
                                ? AppColors.rose
                                : Colors.white.withOpacity(0.15),
                            padding: const EdgeInsets.all(14),
                          ),
                          onPressed: () => setS(() => muted = !muted),
                          icon: Icon(muted ? Icons.mic_off : Icons.mic,
                              color: Colors.white),
                        ),
                        const SizedBox(width: 24),
                        IconButton.filled(
                          style: IconButton.styleFrom(
                            backgroundColor: AppColors.rose,
                            padding: const EdgeInsets.all(18),
                          ),
                          onPressed: () {
                            callTimer?.cancel();
                            Navigator.pop(ctx);
                          },
                          icon: const Icon(Icons.call_end,
                              color: Colors.white, size: 28),
                        ),
                        const SizedBox(width: 24),
                        IconButton.filled(
                          style: IconButton.styleFrom(
                            backgroundColor: speaker
                                ? AppColors.cyan
                                : Colors.white.withOpacity(0.15),
                            padding: const EdgeInsets.all(14),
                          ),
                          onPressed: () => setS(() => speaker = !speaker),
                          icon: const Icon(Icons.volume_up, color: Colors.white),
                        ),
                      ],
                    ),
                  ),
                ],
              ),
            ),
          );
        },
      ),
    ).then((_) => callTimer?.cancel());
  }

  @override
  Widget build(BuildContext context) {
    final app = context.watch<AppProvider>();
    final me = app.currentUser;
    if (me == null) return const SizedBox.shrink();

    final others = app.users.where((u) => u.id != me.id).toList();
    final partnerId =
        _activePartnerId ?? (others.isNotEmpty ? others.first.id : '');
    final activePartner =
        app.users.where((u) => u.id == partnerId).firstOrNull;

    final contacts = others.where((u) {
      if (_sortBy == 'favorites' && !me.favoriteContactIds.contains(u.id)) {
        return false;
      }
      if (_searchQuery.trim().isEmpty) return true;
      return u.fullName
          .toLowerCase()
          .contains(_searchQuery.trim().toLowerCase());
    }).toList()
      ..sort((a, b) {
        if (_sortBy == 'name') {
          return a.shortName.compareTo(b.shortName);
        }
        final lastA = _lastMsgWith(app.chats, me.id, a.id);
        final lastB = _lastMsgWith(app.chats, me.id, b.id);
        if (lastA != null && lastB != null) return lastB.id.compareTo(lastA.id);
        if (lastA != null) return -1;
        if (lastB != null) return 1;
        return a.firstName.compareTo(b.firstName);
      });

    final conversation = app.chats
        .where((c) =>
            (c.senderId == me.id && c.receiverId == partnerId) ||
            (c.senderId == partnerId && c.receiverId == me.id))
        .toList();

    final isWide = MediaQuery.of(context).size.width >= 720;

    if (isWide) {
      return Padding(
        padding: const EdgeInsets.fromLTRB(12, 4, 12, 85),
        child: GlassCard(
          padding: EdgeInsets.zero,
          child: Row(
            children: [
              SizedBox(
                width: 300,
                child: _buildContactsList(app, me, contacts, partnerId),
              ),
              Container(width: 1, color: Colors.white12),
              Expanded(
                child: _buildChatPane(
                    context, app, me, activePartner, conversation),
              ),
            ],
          ),
        ),
      );
    }

    return Padding(
      padding: const EdgeInsets.fromLTRB(12, 4, 12, 85),
      child: GlassCard(
        padding: EdgeInsets.zero,
        child: _showChatOnMobile
            ? _buildChatPane(context, app, me, activePartner, conversation)
            : _buildContactsList(app, me, contacts, partnerId),
      ),
    );
  }

  Widget _buildContactsList(
      AppProvider app, User me, List<User> contacts, String selectedId) {
    return Column(
      children: [
        Padding(
          padding: const EdgeInsets.all(10),
          child: Column(
            children: [
              TextField(
                onChanged: (v) => setState(() => _searchQuery = v),
                style: const TextStyle(color: Colors.white, fontSize: 12),
                decoration: InputDecoration(
                  hintText: 'البحث في جهات الاتصال...',
                  hintStyle:
                      const TextStyle(color: Colors.white38, fontSize: 11.5),
                  prefixIcon: const Icon(Icons.search,
                      color: Colors.white54, size: 18),
                  isDense: true,
                  filled: true,
                  fillColor: Colors.white.withOpacity(0.08),
                  border: OutlineInputBorder(
                    borderRadius: BorderRadius.circular(12),
                    borderSide: BorderSide.none,
                  ),
                ),
              ),
              const SizedBox(height: 8),
              Row(
                children: [
                  _SortTab(
                    label: '⭐ المفضلة',
                    active: _sortBy == 'favorites',
                    onTap: () => setState(() => _sortBy = 'favorites'),
                  ),
                  const SizedBox(width: 4),
                  _SortTab(
                    label: 'آخر محادثة',
                    active: _sortBy == 'date',
                    onTap: () => setState(() => _sortBy = 'date'),
                  ),
                  const SizedBox(width: 4),
                  _SortTab(
                    label: 'الاسم',
                    active: _sortBy == 'name',
                    onTap: () => setState(() => _sortBy = 'name'),
                  ),
                ],
              ),
            ],
          ),
        ),
        Expanded(
          child: contacts.isEmpty
              ? const Center(
                  child: Text(
                    'لا توجد جهات اتصال مطابقة.',
                    style: TextStyle(fontSize: 12, color: Colors.white54),
                  ),
                )
              : ListView.builder(
                  padding: const EdgeInsets.symmetric(horizontal: 8),
                  itemCount: contacts.length,
                  itemBuilder: (ctx, i) {
                    final contact = contacts[i];
                    final lastMsg = _lastMsgWith(app.chats, me.id, contact.id);
                    final unreadCount = app.chats
                        .where((c) =>
                            c.senderId == contact.id &&
                            c.receiverId == me.id &&
                            !c.isRead)
                        .length;
                    final isUnread = unreadCount > 0;
                    final isFav = me.favoriteContactIds.contains(contact.id);
                    final isBlocked = me.blockedUserIds.contains(contact.id);
                    final msgDate =
                        lastMsg?.date ?? contact.createdAt ?? '2024-10-17';
                    final msgTime = lastMsg?.timestamp ?? '10:00 ص';

                    return GestureDetector(
                      onLongPress: () =>
                          _showContactOptions(context, app, me, contact),
                      onTap: () {
                        setState(() {
                          _activePartnerId = contact.id;
                          _showChatOnMobile = true;
                        });
                        app.db.markConversationAsRead(contact.id, me.id);
                      },
                      child: Container(
                        margin: const EdgeInsets.only(bottom: 7),
                        padding: const EdgeInsets.all(10),
                        decoration: BoxDecoration(
                          borderRadius: BorderRadius.circular(16),
                          gradient: isUnread
                              ? LinearGradient(
                                  colors: [
                                    const Color(0xFF064E3B).withOpacity(0.95),
                                    const Color(0xFF0F172A),
                                  ],
                                )
                              : null,
                          color: isUnread
                              ? null
                              : contact.id == selectedId
                                  ? AppColors.indigo.withOpacity(0.35)
                                  : Colors.white.withOpacity(0.05),
                          border: Border.all(
                            color: isUnread
                                ? AppColors.emerald
                                : Colors.white.withOpacity(0.08),
                            width: isUnread ? 1.5 : 1,
                          ),
                        ),
                        child: Row(
                          children: [
                            GlowingStoryAvatar(
                              imageUrl: contact.avatarUrl,
                              size: 42,
                              isUnread: isUnread,
                              showOnlineDot: true,
                              onTap: () {
                                final st = app.stories
                                    .where((s) => s.authorId == contact.id)
                                    .firstOrNull;
                                if (st != null) {
                                  app.setActiveStoryModalId(st.id);
                                } else {
                                  app.openUserProfile(contact.id);
                                }
                              },
                            ),
                            const SizedBox(width: 10),
                            Expanded(
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Row(
                                    children: [
                                      Expanded(
                                        child: Text(
                                          contact.shortName,
                                          maxLines: 1,
                                          overflow: TextOverflow.ellipsis,
                                          style: TextStyle(
                                            fontSize: 12.5,
                                            fontWeight: isUnread
                                                ? FontWeight.w900
                                                : FontWeight.bold,
                                            color: isUnread
                                                ? const Color(0xFF6EE7B7)
                                                : Colors.white,
                                          ),
                                        ),
                                      ),
                                      if (isFav)
                                        const Icon(Icons.star,
                                            size: 13, color: Colors.amber),
                                      if (isBlocked)
                                        const Text(' محظور',
                                            style: TextStyle(
                                                fontSize: 9.5,
                                                color: Color(0xFFFDA4AF))),
                                    ],
                                  ),
                                  Text(
                                    contact.specialization ??
                                        contact.role.arabicLabel,
                                    style: const TextStyle(
                                        fontSize: 10, color: Color(0xFFA5B4FC)),
                                  ),
                                  Text(
                                    lastMsg?.text ??
                                        'انقر لبدء المحادثة المباشرة 💬',
                                    maxLines: 1,
                                    overflow: TextOverflow.ellipsis,
                                    style: TextStyle(
                                      fontSize: 10.5,
                                      color: isUnread
                                          ? Colors.white
                                          : Colors.white60,
                                    ),
                                  ),
                                ],
                              ),
                            ),
                            Column(
                              crossAxisAlignment: CrossAxisAlignment.end,
                              children: [
                                Text('$msgDate • $msgTime',
                                    style: const TextStyle(
                                        fontSize: 9, color: Colors.white54)),
                                if (isUnread)
                                  Container(
                                    margin: const EdgeInsets.only(top: 4),
                                    padding: const EdgeInsets.symmetric(
                                        horizontal: 6, vertical: 2),
                                    decoration: BoxDecoration(
                                      color: AppColors.emerald,
                                      borderRadius: BorderRadius.circular(999),
                                    ),
                                    child: Text(
                                      '$unreadCount جديدة',
                                      style: const TextStyle(
                                        fontSize: 9,
                                        fontWeight: FontWeight.w900,
                                        color: Color(0xFF020617),
                                      ),
                                    ),
                                  ),
                              ],
                            ),
                          ],
                        ),
                      ),
                    );
                  },
                ),
        ),
      ],
    );
  }

  Widget _buildChatPane(BuildContext context, AppProvider app, User me,
      User? partner, List<ChatMessage> conversation) {
    if (partner == null) {
      return const Center(
        child: Text('اختر جهة اتصال للبدء',
            style: TextStyle(color: Colors.white54)),
      );
    }

    final isBlocked = me.blockedUserIds.contains(partner.id);
    final isFav = me.favoriteContactIds.contains(partner.id);

    return Column(
      children: [
        // 1. Pinned Header
        Container(
          padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 8),
          decoration: const BoxDecoration(
            color: Color(0xFF0F172A),
            border: Border(bottom: BorderSide(color: Colors.white12)),
          ),
          child: Row(
            children: [
              if (!_isWideScreen(context))
                IconButton(
                  onPressed: () => setState(() => _showChatOnMobile = false),
                  icon: const Icon(Icons.arrow_forward_ios,
                      size: 17, color: Colors.white),
                ),
              GlowingStoryAvatar(
                imageUrl: partner.avatarUrl,
                size: 38,
                showOnlineDot: true,
                onTap: () => app.openUserProfile(partner.id),
              ),
              const SizedBox(width: 8),
              Expanded(
                child: GestureDetector(
                  onTap: () => app.openUserProfile(partner.id),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        partner.shortName,
                        style: const TextStyle(
                            fontSize: 13,
                            fontWeight: FontWeight.bold,
                            color: Colors.white),
                      ),
                      const Text(
                        'متصل الآن',
                        style:
                            TextStyle(fontSize: 10, color: Color(0xFF34D399)),
                      ),
                    ],
                  ),
                ),
              ),
              IconButton(
                onPressed: () =>
                    app.db.toggleFavoriteContact(me.id, partner.id),
                icon: Icon(
                  isFav ? Icons.star : Icons.star_border,
                  color: isFav ? Colors.amber : Colors.white60,
                  size: 20,
                ),
              ),
              IconButton(
                onPressed: () => _openCallModal(context, partner, false),
                icon: const Icon(Icons.call,
                    color: AppColors.emerald, size: 20),
              ),
              IconButton(
                onPressed: () => _openCallModal(context, partner, true),
                icon:
                    const Icon(Icons.videocam, color: AppColors.cyan, size: 21),
              ),
              IconButton(
                onPressed: () => _showContactOptions(context, app, me, partner),
                icon: const Icon(Icons.more_vert,
                    color: Colors.white70, size: 20),
              ),
            ],
          ),
        ),

        // 2. Messages list
        Expanded(
          child: ListView(
            controller: _scrollCtrl,
            padding: const EdgeInsets.all(12),
            children: [
              if (isBlocked)
                Container(
                  margin: const EdgeInsets.only(bottom: 10),
                  padding: const EdgeInsets.all(10),
                  decoration: BoxDecoration(
                    color: AppColors.rose.withOpacity(0.2),
                    borderRadius: BorderRadius.circular(12),
                    border: Border.all(color: AppColors.rose),
                  ),
                  child: const Text(
                    'لقد قمت بحظر هذا المستخدم. لن تستقبل رسائل جديدة منه.',
                    textAlign: TextAlign.center,
                    style: TextStyle(fontSize: 11, color: Color(0xFFFECDD3)),
                  ),
                ),
              if (conversation.isEmpty)
                Padding(
                  padding: const EdgeInsets.symmetric(vertical: 40),
                  child: Text(
                    'لا توجد رسائل سابقة مع ${partner.firstName}. ابدأ المحادثة الآن!',
                    textAlign: TextAlign.center,
                    style: const TextStyle(fontSize: 12, color: Colors.white54),
                  ),
                )
              else
                ...conversation.map((msg) {
                  final isMine = msg.senderId == me.id;
                  final isPending = msg.status == 'pending';
                  return Align(
                    alignment:
                        isMine ? Alignment.centerRight : Alignment.centerLeft,
                    child: GestureDetector(
                      onTap: () => _showMessageDetails(context, app, me, msg),
                      child: Container(
                        constraints: const BoxConstraints(maxWidth: 270),
                        margin: const EdgeInsets.only(bottom: 8),
                        padding: const EdgeInsets.all(10),
                        decoration: BoxDecoration(
                          gradient: isMine
                              ? const LinearGradient(
                                  colors: [AppColors.indigo, Color(0xFF4F46E5)])
                              : null,
                          color: isMine ? null : Colors.white.withOpacity(0.1),
                          borderRadius: BorderRadius.circular(16),
                          border: isMine
                              ? null
                              : Border.all(color: Colors.white12),
                        ),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            if (msg.mediaType == 'image' &&
                                msg.mediaUrl != null)
                              Padding(
                                padding: const EdgeInsets.only(bottom: 6),
                                child: SmartImage(
                                  source: msg.mediaUrl!,
                                  height: 150,
                                  width: 240,
                                  borderRadius: BorderRadius.circular(12),
                                ),
                              ),
                            if (msg.mediaType == 'file')
                              Container(
                                margin: const EdgeInsets.only(bottom: 6),
                                padding: const EdgeInsets.all(8),
                                decoration: BoxDecoration(
                                  color: Colors.black26,
                                  borderRadius: BorderRadius.circular(10),
                                ),
                                child: Row(
                                  children: [
                                    const Icon(Icons.picture_as_pdf,
                                        color: Color(0xFFA5B4FC), size: 20),
                                    const SizedBox(width: 6),
                                    Expanded(
                                      child: Text(
                                        msg.fileName ?? 'مستند.pdf',
                                        style: const TextStyle(
                                            fontSize: 11, color: Colors.white),
                                      ),
                                    ),
                                  ],
                                ),
                              ),
                            if (msg.mediaType == 'voice')
                              Row(
                                mainAxisSize: MainAxisSize.min,
                                children: [
                                  IconButton(
                                    onPressed: () => setState(() {
                                      _playingVoiceId =
                                          _playingVoiceId == msg.id
                                              ? null
                                              : msg.id;
                                    }),
                                    icon: Icon(
                                      _playingVoiceId == msg.id
                                          ? Icons.pause_circle_filled
                                          : Icons.play_circle_filled,
                                      color: Colors.white,
                                    ),
                                  ),
                                  Text(
                                    'مقطع صوتي • ${msg.voiceDuration ?? "0:05"}',
                                    style: const TextStyle(
                                        fontSize: 11, color: Colors.white),
                                  ),
                                ],
                              ),
                            if (msg.sharedPost != null)
                              Container(
                                margin: const EdgeInsets.only(bottom: 6),
                                padding: const EdgeInsets.all(8),
                                decoration: BoxDecoration(
                                  color: Colors.black26,
                                  borderRadius: BorderRadius.circular(12),
                                  border: Border.all(color: Colors.white12),
                                ),
                                child: Column(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  children: [
                                    Text(
                                      'منشور مشارك: ${msg.sharedPost!.authorName}',
                                      style: const TextStyle(
                                          fontSize: 10.5,
                                          fontWeight: FontWeight.bold,
                                          color: Color(0xFFA5B4FC)),
                                    ),
                                    Text(
                                      msg.sharedPost!.caption,
                                      maxLines: 2,
                                      overflow: TextOverflow.ellipsis,
                                      style: const TextStyle(
                                          fontSize: 10.5,
                                          color: Colors.white70),
                                    ),
                                    const SizedBox(height: 4),
                                    InkWell(
                                      onTap: () =>
                                          app.setActiveTab(AppTab.social),
                                      child: const Text(
                                        'عرض المنشور في السوشيال ←',
                                        style: TextStyle(
                                            fontSize: 10,
                                            fontWeight: FontWeight.bold,
                                            color: Color(0xFF67E8F9)),
                                      ),
                                    ),
                                  ],
                                ),
                              ),
                            Text(msg.text,
                                style: const TextStyle(
                                    fontSize: 12, color: Colors.white)),
                            const SizedBox(height: 3),
                            Row(
                              mainAxisSize: MainAxisSize.min,
                              children: [
                                Text(msg.timestamp,
                                    style: const TextStyle(
                                        fontSize: 9, color: Colors.white70)),
                                if (isMine) ...[
                                  const SizedBox(width: 4),
                                  Icon(
                                    isPending
                                        ? Icons.access_time
                                        : Icons.done_all,
                                    size: 13,
                                    color: isPending
                                        ? Colors.amberAccent
                                        : const Color(0xFF67E8F9),
                                  ),
                                ],
                              ],
                            ),
                          ],
                        ),
                      ),
                    ),
                  );
                }),
            ],
          ),
        ),

        // 3. Pinned Bottom Input Bar
        Container(
          padding: const EdgeInsets.all(8),
          decoration: const BoxDecoration(
            color: Color(0xFF0F172A),
            border: Border(top: BorderSide(color: Colors.white12)),
          ),
          child: Column(
            children: [
              if (_attachName != null)
                Container(
                  margin: const EdgeInsets.only(bottom: 6),
                  padding:
                      const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
                  decoration: BoxDecoration(
                    color: Colors.white.withOpacity(0.1),
                    borderRadius: BorderRadius.circular(10),
                  ),
                  child: Row(
                    children: [
                      const Icon(Icons.attachment,
                          size: 16, color: Color(0xFF67E8F9)),
                      const SizedBox(width: 6),
                      Expanded(
                        child: Text(_attachName!,
                            style: const TextStyle(
                                fontSize: 11, color: Colors.white)),
                      ),
                      IconButton(
                        padding: EdgeInsets.zero,
                        constraints: const BoxConstraints(),
                        onPressed: () => setState(() {
                          _attachType = null;
                          _attachUrl = null;
                          _attachName = null;
                        }),
                        icon: const Icon(Icons.close,
                            size: 16, color: Colors.white70),
                      ),
                    ],
                  ),
                ),
              if (_isRecordingVoice)
                Row(
                  children: [
                    const Icon(Icons.fiber_manual_record,
                        color: AppColors.rose, size: 16),
                    const SizedBox(width: 6),
                    Text('جارٍ التسجيل... $_recordingSeconds ث',
                        style: const TextStyle(
                            fontSize: 12, color: Color(0xFFFDA4AF))),
                    const Spacer(),
                    TextButton(
                      onPressed: () {
                        _voiceTimer?.cancel();
                        setState(() => _isRecordingVoice = false);
                      },
                      child: const Text('إلغاء'),
                    ),
                    ElevatedButton(
                      style: ElevatedButton.styleFrom(
                          backgroundColor: AppColors.rose),
                      onPressed: () =>
                          _sendVoiceNote(app, me.id, partner.id),
                      child: const Text('إرسال',
                          style: TextStyle(color: Colors.white)),
                    ),
                  ],
                )
              else
                Row(
                  children: [
                    IconButton(
                      onPressed: () => _openAttachSheet(context),
                      icon: const Icon(Icons.attach_file,
                          color: Colors.white70, size: 20),
                    ),
                    Expanded(
                      child: TextField(
                        controller: _msgCtrl,
                        onChanged: (_) => setState(() {}),
                        style:
                            const TextStyle(color: Colors.white, fontSize: 12),
                        decoration: InputDecoration(
                          hintText: 'اكتب رسالة إلى ${partner.firstName}...',
                          hintStyle: const TextStyle(
                              color: Colors.white38, fontSize: 11.5),
                          isDense: true,
                          filled: true,
                          fillColor: Colors.white.withOpacity(0.08),
                          border: OutlineInputBorder(
                            borderRadius: BorderRadius.circular(14),
                            borderSide: BorderSide.none,
                          ),
                        ),
                      ),
                    ),
                    const SizedBox(width: 6),
                    if (_msgCtrl.text.trim().isNotEmpty || _attachUrl != null)
                      IconButton.filled(
                        style: IconButton.styleFrom(
                            backgroundColor: AppColors.indigo),
                        onPressed: () {
                          app.db.sendChatMessage(
                            me.id,
                            partner.id,
                            _msgCtrl.text.trim().isEmpty
                                ? (_attachType == 'image'
                                    ? 'صورة مرفقة'
                                    : 'ملف مرفق')
                                : _msgCtrl.text.trim(),
                            status: _attachUrl != null ? 'delivered' : 'pending',
                            mediaType: _attachType,
                            mediaUrl: _attachUrl,
                            fileName: _attachName,
                          );
                          _msgCtrl.clear();
                          setState(() {
                            _attachType = null;
                            _attachUrl = null;
                            _attachName = null;
                          });
                        },
                        icon: const Icon(Icons.send,
                            size: 18, color: Colors.white),
                      )
                    else
                      IconButton.filled(
                        style: IconButton.styleFrom(
                            backgroundColor: AppColors.emerald),
                        onPressed: _startVoiceRecord,
                        icon: const Icon(Icons.mic,
                            size: 19, color: Color(0xFF020617)),
                      ),
                  ],
                ),
            ],
          ),
        ),
      ],
    );
  }

  bool _isWideScreen(BuildContext context) =>
      MediaQuery.of(context).size.width >= 720;

  void _openAttachSheet(BuildContext context) {
    showModalBottomSheet(
      context: context,
      backgroundColor: const Color(0xFF0F172A),
      builder: (ctx) => Padding(
        padding: const EdgeInsets.all(16),
        child: Row(
          children: [
            Expanded(
              child: ElevatedButton.icon(
                onPressed: () async {
                  Navigator.pop(ctx);
                  final picked = await ImagePicker()
                      .pickImage(source: ImageSource.gallery);
                  setState(() {
                    _attachType = 'image';
                    _attachUrl = picked?.path ??
                        'https://images.unsplash.com/photo-1577896851231-70ef18881754?w=800';
                    _attachName = picked?.name ?? 'صورة_مدرسية.jpg';
                  });
                },
                icon: const Icon(Icons.image),
                label: const Text('إرفاق صورة'),
              ),
            ),
            const SizedBox(width: 10),
            Expanded(
              child: ElevatedButton.icon(
                onPressed: () {
                  Navigator.pop(ctx);
                  setState(() {
                    _attachType = 'file';
                    _attachUrl = '#';
                    _attachName = 'ملخص_الامتحان_الشهري.pdf';
                  });
                },
                icon: const Icon(Icons.picture_as_pdf),
                label: const Text('مستند PDF'),
              ),
            ),
          ],
        ),
      ),
    );
  }

  void _showContactOptions(
      BuildContext context, AppProvider app, User me, User contact) {
    final isFav = me.favoriteContactIds.contains(contact.id);
    final isBlocked = me.blockedUserIds.contains(contact.id);

    showModalBottomSheet(
      context: context,
      backgroundColor: const Color(0xFF0F172A),
      builder: (ctx) => Padding(
        padding: const EdgeInsets.all(14),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            ListTile(
              leading: const Icon(Icons.star, color: Colors.amber),
              title: Text(
                isFav ? 'إزالة من المفضلة' : 'تمييز كمحادثة مفضلة',
                style: const TextStyle(color: Colors.white, fontSize: 13),
              ),
              onTap: () {
                app.db.toggleFavoriteContact(me.id, contact.id);
                Navigator.pop(ctx);
              },
            ),
            ListTile(
              leading: const Icon(Icons.delete_outline, color: AppColors.rose),
              title: const Text('حذف المحادثة بالكامل',
                  style: TextStyle(color: Colors.white, fontSize: 13)),
              onTap: () {
                app.db.deleteConversation(me.id, contact.id);
                Navigator.pop(ctx);
              },
            ),
            ListTile(
              leading: Icon(Icons.block,
                  color: isBlocked ? AppColors.emerald : AppColors.rose),
              title: Text(
                isBlocked ? 'إلغاء حظر المستخدم' : 'حظر المستخدم',
                style: const TextStyle(color: Colors.white, fontSize: 13),
              ),
              onTap: () {
                app.db.toggleBlockUser(me.id, contact.id);
                Navigator.pop(ctx);
              },
            ),
          ],
        ),
      ),
    );
  }

  void _showMessageDetails(
      BuildContext context, AppProvider app, User me, ChatMessage msg) {
    showDialog(
      context: context,
      builder: (ctx) => AlertDialog(
        backgroundColor: const Color(0xFF0F172A),
        title: const Text('تفاصيل الرسالة',
            style: TextStyle(color: Colors.white, fontSize: 14)),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text('النص: ${msg.text}',
                style: const TextStyle(color: Colors.white, fontSize: 12)),
            Text('الوقت: ${msg.timestamp}',
                style: const TextStyle(color: Colors.white70, fontSize: 11)),
            Text(
              'الحالة: ${msg.status == "pending" ? "قيد التوصيل (يمكن التراجع)" : "تم التوصيل"}',
              style: const TextStyle(color: Color(0xFF6EE7B7), fontSize: 11),
            ),
          ],
        ),
        actions: [
          if (msg.senderId == me.id && msg.status == 'pending')
            ElevatedButton(
              style: ElevatedButton.styleFrom(backgroundColor: AppColors.rose),
              onPressed: () {
                app.db.deleteChatMessage(msg.id);
                Navigator.pop(ctx);
              },
              child: const Text('حذف قبل الوصول',
                  style: TextStyle(color: Colors.white)),
            ),
          TextButton(
              onPressed: () => Navigator.pop(ctx), child: const Text('إغلاق')),
        ],
      ),
    );
  }
}

class _SortTab extends StatelessWidget {
  final String label;
  final bool active;
  final VoidCallback onTap;
  const _SortTab(
      {required this.label, required this.active, required this.onTap});

  @override
  Widget build(BuildContext context) {
    return Expanded(
      child: GestureDetector(
        onTap: onTap,
        child: Container(
          padding: const EdgeInsets.symmetric(vertical: 6),
          decoration: BoxDecoration(
            color: active ? AppColors.indigo : Colors.white.withOpacity(0.06),
            borderRadius: BorderRadius.circular(10),
          ),
          child: Text(
            label,
            textAlign: TextAlign.center,
            style: TextStyle(
              fontSize: 10,
              fontWeight: FontWeight.bold,
              color: active ? Colors.white : Colors.white60,
            ),
          ),
        ),
      ),
    );
  }
}
