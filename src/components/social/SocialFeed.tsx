import React, { useState } from 'react';
import {
  Heart,
  MessageCircle,
  Share2,
  Send,
  Plus,
  Image as ImageIcon,
  Sparkles,
  Lock,
  Globe,
  MoreHorizontal,
  X,
  Bell,
  Clock,
  Calendar,
  CheckCheck,
  Check,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { useApp } from '../../context/AppContext';
import { db } from '../../services/mockDatabase';
import { SocialPost, StoryItem, SocialNotification } from '../../types';

export const SocialFeed: React.FC = () => {
  const {
    currentUser,
    users,
    setActiveTab,
    posts,
    stories,
    socialNotifications,
    refreshSocialNotifications,
    openUserProfile,
    activeStoryModalId,
    setActiveStoryModalId,
  } = useApp();

  const isStudent = currentUser?.role === 'student';

  // Feed Tab: 'general' | 'staff_and_parents'
  const [activeFeedTab, setActiveFeedTab] = useState<'general' | 'staff_and_parents'>('general');

  // Share Post in Chat State
  const [shareModalPost, setShareModalPost] = useState<SocialPost | null>(null);
  const [shareRecipientId, setShareRecipientId] = useState<string>('');
  const [shareNoteText, setShareNoteText] = useState<string>('');
  const [shareSuccessToast, setShareSuccessToast] = useState<{ recipientName: string } | null>(null);

  const handleSharePostToChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !shareModalPost || !shareRecipientId) return;

    const recipient = users.find((u) => u.id === shareRecipientId);
    const recipientName = recipient ? `${recipient.firstName} ${recipient.fatherName}` : 'المستخدم';

    db.sendChatMessage(
      currentUser.id,
      shareRecipientId,
      shareNoteText.trim() || 'شارك منشوراً معك من شبكة مدرستي 📢',
      {
        mediaType: 'post',
        sharedPost: shareModalPost,
      }
    );

    confetti({ particleCount: 50, spread: 60 });
    setShareSuccessToast({ recipientName });
    setShareModalPost(null);
    setShareNoteText('');

    setTimeout(() => {
      setShareSuccessToast(null);
    }, 4500);
  };

  // New Post Modal State
  const [isNewPostModalOpen, setIsNewPostModalOpen] = useState(false);
  const [postCaption, setPostCaption] = useState('');
  const [postImageUrl, setPostImageUrl] = useState('');
  const [postAudience, setPostAudience] = useState<'general' | 'staff_and_parents'>('general');

  // New Story Modal State (Publish mechanism with custom expiration)
  const [isNewStoryModalOpen, setIsNewStoryModalOpen] = useState(false);
  const [storyCaption, setStoryCaption] = useState('');
  const [storyMediaUrl, setStoryMediaUrl] = useState('https://images.unsplash.com/photo-1580582932707-520aed937b7b?w=700');
  const [storyDurationType, setStoryDurationType] = useState<string>('24h');
  const [customExpiryDate, setCustomExpiryDate] = useState<string>('');

  // Social Notifications Tray State
  const [isSocialNotifsOpen, setIsSocialNotifsOpen] = useState(false);

  // Comment input per post
  const [commentInputs, setCommentInputs] = useState<Record<string, string>>({});
  const [activeCommentsPostId, setActiveCommentsPostId] = useState<string | null>(null);

  // Active Story Viewer
  const [activeStory, setActiveStory] = useState<StoryItem | null>(() => {
    if (activeStoryModalId) {
      return stories.find((s) => s.id === activeStoryModalId) || null;
    }
    return null;
  });

  // Sync external activeStoryModalId
  React.useEffect(() => {
    if (activeStoryModalId) {
      const found = stories.find((s) => s.id === activeStoryModalId);
      if (found) setActiveStory(found);
    }
  }, [activeStoryModalId, stories]);

  // Filter posts based on user role and tab
  const displayedPosts = posts.filter((p) => {
    if (isStudent) return p.audience === 'general';
    return p.audience === activeFeedTab;
  });

  const unreadSocialCount = socialNotifications.filter((n) => !n.isRead).length;

  const handleToggleLike = (postId: string) => {
    if (!currentUser) return;
    db.toggleLikePost(postId, currentUser.id);
    refreshSocialNotifications();
    confetti({
      particleCount: 25,
      spread: 40,
      colors: ['#f43f5e', '#ec4899'],
    });
  };

  const handleAddComment = (postId: string, e: React.FormEvent) => {
    e.preventDefault();
    const text = commentInputs[postId]?.trim();
    if (!text || !currentUser) return;

    db.addCommentToPost(
      postId,
      currentUser.id,
      `${currentUser.firstName} ${currentUser.fatherName}`,
      text
    );
    refreshSocialNotifications();
    setCommentInputs((prev) => ({ ...prev, [postId]: '' }));
  };

  const handleCreatePost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!postCaption.trim() || !currentUser) return;

    db.addPost({
      authorId: currentUser.id,
      authorName: `${currentUser.firstName} ${currentUser.fatherName}`,
      authorRole: currentUser.role,
      authorAvatar: currentUser.avatarUrl,
      caption: postCaption.trim(),
      imageUrl: postImageUrl.trim() || undefined,
      audience: isStudent ? 'general' : postAudience,
    });

    setIsNewPostModalOpen(false);
    setPostCaption('');
    setPostImageUrl('');
    confetti({ particleCount: 60, spread: 70 });
  };

  // Publish Story Handler with Custom Expiration Duration
  const handlePublishStory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !storyMediaUrl.trim()) return;

    let durationLabel = '24 ساعة';
    let expiresAt = new Date(Date.now() + 24 * 3600 * 1000).toISOString();

    if (storyDurationType === '3h') {
      durationLabel = '3 ساعات';
      expiresAt = new Date(Date.now() + 3 * 3600 * 1000).toISOString();
    } else if (storyDurationType === '6h') {
      durationLabel = '6 ساعات';
      expiresAt = new Date(Date.now() + 6 * 3600 * 1000).toISOString();
    } else if (storyDurationType === '12h') {
      durationLabel = '12 ساعة';
      expiresAt = new Date(Date.now() + 12 * 3600 * 1000).toISOString();
    } else if (storyDurationType === '2d') {
      durationLabel = 'يومان';
      expiresAt = new Date(Date.now() + 48 * 3600 * 1000).toISOString();
    } else if (storyDurationType === '3d') {
      durationLabel = '3 أيام';
      expiresAt = new Date(Date.now() + 72 * 3600 * 1000).toISOString();
    } else if (storyDurationType === '7d') {
      durationLabel = 'أسبوع';
      expiresAt = new Date(Date.now() + 7 * 24 * 3600 * 1000).toISOString();
    } else if (storyDurationType === 'custom' && customExpiryDate) {
      durationLabel = `مخصصة حتى ${customExpiryDate}`;
      expiresAt = new Date(customExpiryDate).toISOString();
    }

    db.addStory({
      authorId: currentUser.id,
      authorName: `${currentUser.firstName} ${currentUser.fatherName}`,
      authorAvatar: currentUser.avatarUrl,
      mediaUrl: storyMediaUrl.trim(),
      caption: storyCaption.trim() || undefined,
      durationLabel,
      expiresAt,
    });

    setIsNewStoryModalOpen(false);
    setStoryCaption('');
    confetti({ particleCount: 70, spread: 70 });
  };

  // Like Story Handler
  const handleLikeStory = (storyId: string) => {
    if (!currentUser) return;
    const updatedLikes = db.likeStory(storyId, currentUser.id);
    refreshSocialNotifications();
    if (activeStory && activeStory.id === storyId) {
      setActiveStory({ ...activeStory, likes: updatedLikes });
    }
    confetti({
      particleCount: 30,
      spread: 50,
      colors: ['#f43f5e', '#ec4899'],
    });
  };

  const handleMarkNotifsRead = () => {
    if (currentUser) {
      db.markSocialNotificationsRead(currentUser.id);
      refreshSocialNotifications();
    }
  };

  return (
    <div className="space-y-2.5 pb-20 max-w-xl mx-auto">
      {/* ================= 1. STORIES CAROUSEL (ULTRA-COMPACT REDUCED HEIGHT) ================= */}
      <div className="rounded-2xl border border-white/20 bg-slate-900/90 p-1.5 sm:p-2 text-white shadow-xl backdrop-blur-xl">
        <div className="flex items-start gap-1.5 sm:gap-2.5 overflow-x-auto scrollbar-none py-0.5 px-0.5 min-h-0">
          {/* Add Story Button for current user */}
          <div
            onClick={() => setIsNewStoryModalOpen(true)}
            className="flex flex-col items-center flex-shrink-0 cursor-pointer group w-[54px] sm:w-[62px]"
            title="نشر قصة جديدة وتحديد مدتها"
          >
            <div className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-full p-0.5 border-2 border-dashed border-indigo-400 flex items-center justify-center group-hover:scale-105 transition flex-shrink-0">
              <img
                src={currentUser?.avatarUrl}
                alt="My Story"
                className="w-full h-full rounded-full object-cover"
              />
              <span className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-indigo-600 text-white flex items-center justify-center text-[9px] font-bold border border-slate-900 shadow">
                +
              </span>
            </div>
            <span className="text-[9px] sm:text-[10px] text-indigo-300 font-bold mt-0.5 text-center truncate w-full block">
              قصتك
            </span>
          </div>

          {/* Stories List with Glowing Animated Rings */}
          {stories.map((st) => (
            <div
              key={st.id}
              onClick={() => {
                setActiveStory(st);
                setActiveStoryModalId(st.id);
              }}
              className="flex flex-col items-center flex-shrink-0 cursor-pointer group w-[54px] sm:w-[62px]"
              title={`قصة ${st.authorName}`}
            >
              <div className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-full p-0.5 bg-gradient-to-tr from-amber-400 via-rose-500 to-indigo-500 shadow-md group-hover:scale-105 transition flex-shrink-0">
                <img
                  src={st.authorAvatar}
                  alt={st.authorName}
                  className="w-full h-full rounded-full object-cover border border-slate-900"
                />
              </div>
              <span className="text-[9px] sm:text-[10px] text-white font-bold mt-0.5 text-center truncate w-full block px-0.5 drop-shadow-sm">
                {st.authorName}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* ================= 2. COMPACT TABS & ACTIONS BAR (REDUCED HEIGHT) ================= */}
      <div className="rounded-2xl border border-white/20 bg-slate-900/85 p-2 sm:p-2.5 text-white shadow-xl backdrop-blur-xl flex items-center justify-between gap-1.5">
        {/* Audience Filter Tabs */}
        {!isStudent ? (
          <div className="flex items-center gap-1 p-0.5 rounded-xl bg-white/10 text-xs">
            <button
              onClick={() => setActiveFeedTab('general')}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition flex items-center gap-1 ${
                activeFeedTab === 'general'
                  ? 'bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-sm'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Globe className="w-3 h-3" />
              <span>عام</span>
            </button>

            <button
              onClick={() => setActiveFeedTab('staff_and_parents')}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition flex items-center gap-1 ${
                activeFeedTab === 'staff_and_parents'
                  ? 'bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-sm'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Lock className="w-3 h-3" />
              <span>خاص</span>
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-1 text-xs text-indigo-300 font-bold px-1">
            <Globe className="w-3.5 h-3.5" />
            <span className="text-[11px]">مجتمع المدرسة</span>
          </div>
        )}

        {/* Action Buttons: Dedicated Social Notifications + Create Post */}
        <div className="flex items-center gap-1.5">
          {/* Dedicated Social Notifications Button */}
          <button
            onClick={() => setIsSocialNotifsOpen(!isSocialNotifsOpen)}
            className={`relative p-1.5 rounded-xl border transition ${
              isSocialNotifsOpen
                ? 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                : 'bg-white/5 hover:bg-white/10 text-slate-300 border-white/10'
            }`}
            title="إشعارات السوشيال (الإعجابات والتعليقات والقصص)"
          >
            <Bell className="w-4 h-4 text-rose-400" />
            {unreadSocialCount > 0 && (
              <span className="absolute -top-1 -left-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-rose-500 text-[8px] font-black text-white shadow">
                {unreadSocialCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setIsNewPostModalOpen(true)}
            className="px-3 py-1 rounded-xl bg-gradient-to-r from-indigo-500 to-indigo-600 hover:brightness-110 text-white font-bold text-xs flex items-center gap-1 shadow-sm transition"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>منشور</span>
          </button>
        </div>
      </div>

      {/* ================= DEDICATED SOCIAL NOTIFICATIONS PANEL ================= */}
      {isSocialNotifsOpen && (
        <div className="rounded-2xl border border-rose-500/30 bg-slate-900/95 p-3 text-white shadow-2xl backdrop-blur-2xl space-y-2 animate-in slide-in-from-top-2 duration-150">
          <div className="flex items-center justify-between border-b border-white/10 pb-1.5">
            <div className="flex items-center gap-1.5 text-xs font-bold text-white">
              <Bell className="w-3.5 h-3.5 text-rose-400" />
              <span>إشعارات السوشيال (تفاعلات القصص والمنشورات)</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={handleMarkNotifsRead}
                className="text-[10px] text-indigo-300 hover:text-white flex items-center gap-1"
              >
                <CheckCheck className="w-3 h-3" /> تم القراءة
              </button>
              <button
                onClick={() => setIsSocialNotifsOpen(false)}
                className="p-1 rounded-full hover:bg-white/10 text-slate-400 hover:text-white"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="max-h-56 overflow-y-auto space-y-1.5">
            {socialNotifications.length === 0 ? (
              <div className="text-center py-4 text-xs text-slate-400">لا توجد إشعارات سوشيال جديدة</div>
            ) : (
              socialNotifications.map((notif) => (
                <div
                  key={notif.id}
                  className={`flex items-center justify-between p-2 rounded-xl text-xs transition ${
                    !notif.isRead ? 'bg-rose-500/10 border border-rose-500/20' : 'bg-white/5'
                  }`}
                >
                  <div className="flex items-center gap-2 overflow-hidden">
                    <img
                      src={notif.actorAvatar}
                      alt={notif.actorName}
                      className="w-7 h-7 rounded-full object-cover flex-shrink-0"
                    />
                    <div className="truncate">
                      <span className="font-bold text-white text-[11px] block truncate">
                        {notif.actorName}{' '}
                        {notif.type === 'like_story' && 'أعجب بقصتك ❤️'}
                        {notif.type === 'like_post' && 'أعجب بمنشورك 🌟'}
                        {notif.type === 'comment_post' && 'علّق على منشورك 💬'}
                      </span>
                      {notif.targetPreview && (
                        <span className="text-[10px] text-slate-400 truncate block">
                          "{notif.targetPreview}"
                        </span>
                      )}
                    </div>
                  </div>
                  <span className="text-[9px] text-slate-400 font-mono flex-shrink-0 mr-1">
                    {notif.createdAt}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* ================= POSTS FEED ================= */}
      <div className="space-y-3">
        {displayedPosts.length === 0 ? (
          <div className="p-8 rounded-3xl bg-slate-900/80 border border-white/20 text-center text-xs text-slate-400">
            لا توجد منشورات في هذا القسم حالياً.
          </div>
        ) : (
          displayedPosts.map((post) => {
            const hasLiked = currentUser && post.likes.includes(currentUser.id);
            const isCommentsOpen = activeCommentsPostId === post.id;
            const authorStory = stories.find((s) => s.authorId === post.authorId);
            const hasAuthorStory = !!authorStory;

            return (
              <article
                key={post.id}
                className="rounded-3xl border border-white/20 bg-slate-900/85 overflow-hidden text-white shadow-xl backdrop-blur-xl"
              >
                {/* Post Header with glowing ring on avatar if story exists */}
                <div className="p-3 flex items-center justify-between border-b border-white/10">
                  <div className="flex items-center gap-2.5">
                    <div
                      onClick={() => {
                        if (hasAuthorStory && authorStory) {
                          setActiveStory(authorStory);
                        } else {
                          openUserProfile(post.authorId);
                        }
                      }}
                      className="relative cursor-pointer group flex-shrink-0"
                      title={hasAuthorStory ? 'اضغط لمشاهدة القصة' : 'عرض الملف الشخصي'}
                    >
                      {hasAuthorStory && (
                        <div className="absolute -inset-0.5 rounded-full bg-gradient-to-tr from-amber-400 via-rose-500 to-indigo-500 animate-pulse blur-2xs" />
                      )}
                      <img
                        src={post.authorAvatar}
                        alt={post.authorName}
                        className={`relative w-9 h-9 rounded-full object-cover border-2 ${
                          hasAuthorStory ? 'border-rose-400 ring-1 ring-rose-400' : 'border-white/20'
                        }`}
                      />
                    </div>

                    <div>
                      {/* Clicking on User Name opens Profile Modal */}
                      <h4
                        onClick={() => openUserProfile(post.authorId)}
                        className="font-bold text-xs text-white hover:underline cursor-pointer"
                      >
                        {post.authorName}
                      </h4>
                      <div className="flex items-center gap-1.5 text-[10px] text-slate-400">
                        <span>{post.createdAt}</span>
                        <span>•</span>
                        <span className="text-indigo-300">
                          {post.audience === 'general' ? 'عام' : 'خاص بالكادر وأولياء الأمور'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => openUserProfile(post.authorId)}
                    className="p-1 text-slate-400 hover:text-white transition"
                    title="خيارات الحساب"
                  >
                    <MoreHorizontal className="w-4 h-4" />
                  </button>
                </div>

                {/* Post Caption */}
                <div className="p-3.5 text-xs text-slate-200 leading-relaxed whitespace-pre-line">
                  {post.caption}
                </div>

                {/* Post Media */}
                {post.imageUrl && (
                  <div className="relative w-full max-h-96 overflow-hidden bg-black/40">
                    <img src={post.imageUrl} alt="Post" className="w-full h-auto object-cover max-h-96" />
                  </div>
                )}

                {/* Post Action Buttons */}
                <div className="p-3 flex items-center justify-between border-t border-white/10 text-xs">
                  <div className="flex items-center gap-3.5 sm:gap-4">
                    {/* Like button */}
                    <button
                      onClick={() => handleToggleLike(post.id)}
                      className={`flex items-center gap-1.5 font-bold transition active:scale-125 ${
                        hasLiked ? 'text-rose-500' : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      <Heart className={`w-4 h-4 ${hasLiked ? 'fill-rose-500' : ''}`} />
                      <span>{post.likes.length}</span>
                    </button>

                    {/* Comments count */}
                    <button
                      onClick={() =>
                        setActiveCommentsPostId(isCommentsOpen ? null : post.id)
                      }
                      className="flex items-center gap-1.5 text-slate-300 hover:text-white font-bold transition"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>{post.comments.length}</span>
                    </button>

                    {/* Share Post into Private Messages */}
                    <button
                      onClick={() => {
                        setShareModalPost(post);
                        const other = users.find((u) => u.id !== currentUser?.id);
                        setShareRecipientId(other?.id || '');
                        setShareNoteText('');
                      }}
                      className="flex items-center gap-1.5 text-slate-300 hover:text-indigo-400 font-bold transition group"
                      title="مشاركة هذا المنشور في الرسائل الخاصة"
                    >
                      <Share2 className="w-4 h-4 group-hover:scale-110 transition-transform text-indigo-400" />
                      <span>مشاركة</span>
                    </button>
                  </div>

                  <span className="text-[10px] text-slate-400">شبكة مدرستي</span>
                </div>

                {/* Comments Section */}
                {isCommentsOpen && (
                  <div className="p-3 bg-black/20 border-t border-white/10 space-y-2">
                    <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                      {post.comments.length === 0 ? (
                        <p className="text-[11px] text-slate-400 text-center py-2">لا توجد تعليقات بعد. كن أول من يعلق!</p>
                      ) : (
                        post.comments.map((c) => (
                          <div key={c.id} className="p-2 rounded-xl bg-white/5 text-xs space-y-0.5">
                            <div className="flex items-center justify-between">
                              <span
                                onClick={() => openUserProfile(c.authorId)}
                                className="font-bold text-indigo-300 cursor-pointer hover:underline text-[11px]"
                              >
                                {c.authorName}
                              </span>
                              <span className="text-[9px] text-slate-500">{c.createdAt}</span>
                            </div>
                            <p className="text-slate-200 text-[11px]">{c.text}</p>
                          </div>
                        ))
                      )}
                    </div>

                    {/* Add Comment Input */}
                    <form onSubmit={(e) => handleAddComment(post.id, e)} className="flex items-center gap-2 pt-1">
                      <input
                        type="text"
                        value={commentInputs[post.id] || ''}
                        onChange={(e) =>
                          setCommentInputs((prev) => ({ ...prev, [post.id]: e.target.value }))
                        }
                        placeholder="اكتب تعليقاً..."
                        className="flex-1 py-1.5 px-3 rounded-xl bg-white/10 border border-white/15 text-white text-xs placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-indigo-400"
                      />
                      <button
                        type="submit"
                        className="p-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white"
                      >
                        <Send className="w-3.5 h-3.5" />
                      </button>
                    </form>
                  </div>
                )}
              </article>
            );
          })
        )}
      </div>

      {/* ================= MODAL: CREATE NEW POST ================= */}
      {isNewPostModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
          <div className="relative w-full max-w-md rounded-3xl border border-white/20 bg-slate-900/95 p-5 text-white shadow-2xl backdrop-blur-2xl">
            <h3 className="text-base font-bold text-white mb-3">إضافة منشور جديد</h3>
            <form onSubmit={handleCreatePost} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-300 mb-1">نص المنشور:</label>
                <textarea
                  rows={3}
                  value={postCaption}
                  onChange={(e) => setPostCaption(e.target.value)}
                  placeholder="شارك فعالياتك المدرسية وأنشطتك مع الزملاء..."
                  className="w-full p-2.5 rounded-xl bg-white/10 border border-white/20 text-white"
                  required
                />
              </div>

              <div>
                <label className="block text-slate-300 mb-1">رابط صورة (اختياري):</label>
                <input
                  type="url"
                  value={postImageUrl}
                  onChange={(e) => setPostImageUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full p-2.5 rounded-xl bg-white/10 border border-white/20 text-white"
                />
              </div>

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold"
                >
                  نشر المنشور
                </button>
                <button
                  type="button"
                  onClick={() => setIsNewPostModalOpen(false)}
                  className="py-2.5 px-4 rounded-xl bg-white/10 hover:bg-white/20 text-slate-300"
                >
                  إلغاء
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL: PUBLISH NEW STORY (WITH CUSTOM DURATION) ================= */}
      {isNewStoryModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
          <div className="relative w-full max-w-md rounded-3xl border border-white/20 bg-slate-900/95 p-5 text-white shadow-2xl backdrop-blur-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-2 mb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-amber-400" />
                <span>نشر قصة جديدة في سوشيال</span>
              </h3>
              <button
                onClick={() => setIsNewStoryModalOpen(false)}
                className="p-1 rounded-full bg-white/10 text-slate-300 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handlePublishStory} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-300 mb-1">وصف أو نص القصة:</label>
                <input
                  type="text"
                  value={storyCaption}
                  onChange={(e) => setStoryCaption(e.target.value)}
                  placeholder="مثال: تكريم المتفوقين أو لحظات الطابور الصباحي..."
                  className="w-full p-2.5 rounded-xl bg-white/10 border border-white/20 text-white"
                />
              </div>

              <div>
                <label className="block text-slate-300 mb-1">رابط صورة القصة:</label>
                <input
                  type="url"
                  value={storyMediaUrl}
                  onChange={(e) => setStoryMediaUrl(e.target.value)}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full p-2.5 rounded-xl bg-white/10 border border-white/20 text-white"
                  required
                />
              </div>

              {/* Story Duration Selection: "تحديد مدتها وليس فقط 24 ساعه كان تكون ساعات او ايام او تحديد وقت اختفائها" */}
              <div className="p-3 rounded-2xl bg-white/5 border border-white/10 space-y-2">
                <label className="block text-amber-300 font-bold mb-1 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  <span>تحديد مدة بقاء القصة قبل الاختفاء:</span>
                </label>
                <select
                  value={storyDurationType}
                  onChange={(e) => setStoryDurationType(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-slate-800 border border-white/20 text-white font-medium"
                >
                  <option value="3h">3 ساعات فقط</option>
                  <option value="6h">6 ساعات</option>
                  <option value="12h">12 ساعة</option>
                  <option value="24h">24 ساعة (يوم كامل)</option>
                  <option value="2d">يومان (48 ساعة)</option>
                  <option value="3d">3 أيام</option>
                  <option value="7d">أسبوع كامل (7 أيام)</option>
                  <option value="custom">تحديد وقت وتاريخ اختفاء مخصص...</option>
                </select>

                {storyDurationType === 'custom' && (
                  <div className="pt-1">
                    <label className="block text-[11px] text-slate-300 mb-1">اختر موعد الاختفاء الدقيق:</label>
                    <input
                      type="datetime-local"
                      value={customExpiryDate}
                      onChange={(e) => setCustomExpiryDate(e.target.value)}
                      className="w-full p-2 rounded-xl bg-white/10 border border-white/20 text-white text-xs"
                      required
                    />
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="submit"
                  className="flex-1 py-3 rounded-xl bg-gradient-to-r from-rose-500 to-purple-600 hover:brightness-110 text-white font-bold shadow-md shadow-rose-500/20"
                >
                  نشر القصة الآن 📸
                </button>
                <button
                  type="button"
                  onClick={() => setIsNewStoryModalOpen(false)}
                  className="py-3 px-4 rounded-xl bg-white/10 hover:bg-white/20 text-slate-300"
                >
                  إلغاء
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL: STORY VIEWER WITH LIKE BUTTON ================= */}
      {activeStory && (
        <div
          onClick={() => {
            setActiveStory(null);
            setActiveStoryModalId(null);
          }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md animate-in zoom-in-95 duration-150"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-sm aspect-[9/16] rounded-3xl overflow-hidden shadow-2xl border border-white/20 bg-black flex flex-col justify-between p-4"
          >
            {/* Background Media */}
            <img
              src={activeStory.mediaUrl}
              alt="Story"
              className="absolute inset-0 w-full h-full object-cover"
            />

            {/* Story Header */}
            <div className="relative z-10 flex items-center justify-between text-white bg-black/40 backdrop-blur-md p-2 rounded-2xl border border-white/10">
              <div
                onClick={() => {
                  setActiveStory(null);
                  setActiveStoryModalId(null);
                  openUserProfile(activeStory.authorId);
                }}
                className="flex items-center gap-2 cursor-pointer hover:underline"
              >
                <img
                  src={activeStory.authorAvatar}
                  alt={activeStory.authorName}
                  className="w-8 h-8 rounded-full object-cover ring-2 ring-rose-400"
                />
                <div>
                  <span className="font-bold text-xs block">{activeStory.authorName}</span>
                  <span className="text-[9px] text-slate-300 block">
                    {activeStory.durationLabel ? `مدة القصة: ${activeStory.durationLabel}` : 'قصة نشطة'}
                  </span>
                </div>
              </div>
              <button
                onClick={() => {
                  setActiveStory(null);
                  setActiveStoryModalId(null);
                }}
                className="p-1 rounded-full bg-black/50 text-white hover:bg-black/80"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Bottom Caption and Heart Like Button */}
            <div className="relative z-10 space-y-2">
              {activeStory.caption && (
                <div className="p-3 rounded-2xl bg-black/60 backdrop-blur-md text-white text-xs text-center font-bold border border-white/10">
                  {activeStory.caption}
                </div>
              )}

              {/* Heart/Like Button on Story with Counter & Notification generation */}
              <div className="flex items-center justify-between p-2 rounded-2xl bg-black/60 backdrop-blur-md border border-white/10 text-white">
                <span className="text-xs text-slate-300">تفاعل مع هذه القصة:</span>
                <button
                  onClick={() => handleLikeStory(activeStory.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-bold text-xs transition active:scale-125 ${
                    activeStory.likes?.includes(currentUser?.id || '')
                      ? 'bg-rose-600 text-white'
                      : 'bg-white/10 text-white hover:bg-white/20'
                  }`}
                  title="إعجاب بالقصة"
                >
                  <Heart
                    className={`w-4 h-4 ${
                      activeStory.likes?.includes(currentUser?.id || '') ? 'fill-white text-white' : 'text-rose-400'
                    }`}
                  />
                  <span>{activeStory.likes?.length || 0}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      {/* ================= MODAL: SHARE POST IN CHAT ================= */}
      {shareModalPost && (
        <div
          onClick={() => setShareModalPost(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-in fade-in"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl border border-white/20 bg-slate-900/95 p-4 sm:p-5 text-white shadow-2xl backdrop-blur-2xl space-y-3.5"
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-2 border-b border-white/10">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-xl bg-indigo-600/30 text-indigo-400 border border-indigo-500/30">
                  <Share2 className="w-4 h-4" />
                </div>
                <h3 className="font-bold text-sm text-white">مشاركة المنشور في الرسائل</h3>
              </div>
              <button
                onClick={() => setShareModalPost(null)}
                className="p-1 rounded-xl bg-white/10 text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Post Preview Card */}
            <div className="rounded-2xl border border-white/10 bg-white/5 p-3 space-y-2">
              <div className="flex items-center gap-2">
                <img
                  src={shareModalPost.authorAvatar}
                  alt={shareModalPost.authorName}
                  className="w-7 h-7 rounded-full object-cover border border-white/20"
                />
                <span className="font-bold text-xs text-indigo-300">{shareModalPost.authorName}</span>
                <span className="text-[10px] text-slate-400">• {shareModalPost.createdAt}</span>
              </div>
              <p className="text-xs text-slate-200 line-clamp-2 leading-relaxed">
                {shareModalPost.caption}
              </p>
              {shareModalPost.imageUrl && (
                <div className="rounded-xl overflow-hidden max-h-28 bg-black/40">
                  <img
                    src={shareModalPost.imageUrl}
                    alt="Post media preview"
                    className="w-full h-28 object-cover"
                  />
                </div>
              )}
            </div>

            {/* Form to Select Contact & Send */}
            <form onSubmit={handleSharePostToChat} className="space-y-3">
              <div>
                <label className="block text-xs text-slate-300 font-bold mb-1.5">
                  اختر المستخدم المستلم:
                </label>
                <div className="max-h-36 overflow-y-auto space-y-1.5 pr-1">
                  {users
                    .filter((u) => u.id !== currentUser?.id)
                    .map((targetUser) => {
                      const isSelected = shareRecipientId === targetUser.id;
                      return (
                        <div
                          key={targetUser.id}
                          onClick={() => setShareRecipientId(targetUser.id)}
                          className={`flex items-center justify-between p-2 rounded-xl cursor-pointer transition border text-xs ${
                            isSelected
                              ? 'bg-indigo-600/40 border-indigo-400 text-white shadow-xs'
                              : 'bg-white/5 border-white/5 text-slate-300 hover:bg-white/10'
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <img
                              src={targetUser.avatarUrl}
                              alt={targetUser.firstName}
                              className="w-7 h-7 rounded-full object-cover border border-white/20"
                            />
                            <div>
                              <span className="font-bold block">
                                {targetUser.firstName} {targetUser.fatherName}
                              </span>
                              <span className="text-[10px] text-indigo-300">
                                {targetUser.role === 'principal' && 'مدير المدرسة'}
                                {targetUser.role === 'teacher' && `${targetUser.specialization || 'أستاذ المادة'}`}
                                {targetUser.role === 'parent' && 'ولي أمر'}
                                {targetUser.role === 'student' && 'طالب'}
                                {targetUser.role === 'programmer' && 'المبرمج'}
                              </span>
                            </div>
                          </div>
                          {isSelected && (
                            <span className="w-2 h-2 rounded-full bg-emerald-400" />
                          )}
                        </div>
                      );
                    })}
                </div>
              </div>

              <div>
                <label className="block text-xs text-slate-300 font-bold mb-1">
                  إضافة ملاحظة مع المنشور (اختياري):
                </label>
                <input
                  type="text"
                  value={shareNoteText}
                  onChange={(e) => setShareNoteText(e.target.value)}
                  placeholder="انظر إلى هذا المنشور من مدرستنا..."
                  className="w-full p-2.5 rounded-xl bg-white/10 border border-white/15 text-white text-xs placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-indigo-400"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-1 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setShareModalPost(null)}
                  className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 text-slate-300 text-xs font-bold transition"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  disabled={!shareRecipientId}
                  className="px-4 py-1.5 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white text-xs font-bold shadow-lg transition flex items-center gap-1.5 disabled:opacity-50"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>إرسال إلى المحادثة</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= SUCCESS SHARE TOAST ================= */}
      {shareSuccessToast && (
        <div className="fixed bottom-20 inset-x-4 z-50 max-w-md mx-auto p-3 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-700 text-white shadow-2xl border border-emerald-400 flex items-center justify-between gap-3 animate-in fade-in slide-in-from-bottom-3 duration-300">
          <div className="flex items-center gap-2 text-xs font-bold">
            <Check className="w-4 h-4 text-white" />
            <span>تمت مشاركة المنشور بنجاح مع {shareSuccessToast.recipientName}!</span>
          </div>
          <button
            onClick={() => setActiveTab('messages')}
            className="px-2.5 py-1 rounded-xl bg-white text-emerald-800 text-[11px] font-black hover:bg-slate-100 transition whitespace-nowrap"
          >
            الانتقال للمحادثة 💬
          </button>
        </div>
      )}
    </div>
  );
};
