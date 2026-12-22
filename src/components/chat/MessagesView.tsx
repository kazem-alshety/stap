import React, { useState, useRef, useEffect } from 'react';
import {
  MessageCircle,
  Send,
  Search,
  CheckCheck,
  Check,
  ArrowRight,
  Clock,
  Sparkles,
  ArrowUpDown,
  Star,
  Phone,
  Video,
  Mic,
  Paperclip,
  Image as ImageIcon,
  FileText,
  Trash2,
  Info,
  X,
  Play,
  Pause,
  PhoneOff,
  Volume2,
  MicOff,
  User as UserIcon,
  MoreVertical,
  Ban,
  ShieldAlert,
  Calendar,
  Share2,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { useApp } from '../../context/AppContext';
import { db } from '../../services/mockDatabase';
import { ChatMessage, User as UserType } from '../../types';

export const MessagesView: React.FC = () => {
  const {
    currentUser,
    users,
    chats,
    stories,
    openUserProfile,
    setActiveStoryModalId,
    setActiveTab,
  } = useApp();

  const [activePartnerId, setActivePartnerId] = useState<string>(() => {
    const other = users.find((u) => u.id !== currentUser?.id);
    return other?.id || 'user-teacher-sarah';
  });

  const [showChatOnMobile, setShowChatOnMobile] = useState<boolean>(false);
  const [newMessageText, setNewMessageText] = useState('');
  const [searchContact, setSearchContact] = useState('');
  const [sortBy, setSortBy] = useState<'favorites' | 'date' | 'name'>('date');

  // Selected message for details & possible deletion
  const [selectedMessage, setSelectedMessage] = useState<ChatMessage | null>(null);

  // Long-press Context Menu for a conversation
  const [contextMenuContact, setContextMenuContact] = useState<UserType | null>(null);
  const longPressTimerRef = useRef<NodeJS.Timeout | null>(null);
  const isLongPressTriggered = useRef<boolean>(false);

  // Attachment Modal
  const [isAttachModalOpen, setIsAttachModalOpen] = useState(false);
  const [attachmentPreview, setAttachmentPreview] = useState<{
    type: 'image' | 'file';
    url: string;
    name?: string;
  } | null>(null);

  // Voice Note Recording Simulation
  const [isRecordingVoice, setIsRecordingVoice] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [playingVoiceId, setPlayingVoiceId] = useState<string | null>(null);

  // WhatsApp-style Call Simulation Modal
  const [activeCallType, setActiveCallType] = useState<'voice' | 'video' | null>(null);
  const [callDurationSeconds, setCallDurationSeconds] = useState(0);
  const [isCallMuted, setIsCallMuted] = useState(false);
  const [isSpeakerOn, setIsSpeakerOn] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const activePartner = users.find((u) => u.id === activePartnerId);
  const userStory = stories.find((s) => s.authorId === activePartnerId);
  const isBlockedByMe = currentUser?.blockedUserIds?.includes(activePartnerId) || false;
  const isFavorite = currentUser?.favoriteContactIds?.includes(activePartnerId) || false;

  // Voice Recording Timer
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isRecordingVoice) {
      timer = setInterval(() => {
        setRecordingSeconds((prev) => prev + 1);
      }, 1000);
    } else {
      setRecordingSeconds(0);
    }
    return () => clearInterval(timer);
  }, [isRecordingVoice]);

  // Call duration timer
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (activeCallType) {
      timer = setInterval(() => {
        setCallDurationSeconds((prev) => prev + 1);
      }, 1000);
    } else {
      setCallDurationSeconds(0);
    }
    return () => clearInterval(timer);
  }, [activeCallType]);

  // Helper: get the last message between currentUser and a contact
  const getLastMessage = (partnerId: string) => {
    const msgs = chats.filter(
      (c) =>
        (c.senderId === currentUser?.id && c.receiverId === partnerId) ||
        (c.senderId === partnerId && c.receiverId === currentUser?.id)
    );
    return msgs.length > 0 ? msgs[msgs.length - 1] : null;
  };

  // Filter messages between current user and active partner
  const conversation = chats.filter(
    (c) =>
      (c.senderId === currentUser?.id && c.receiverId === activePartnerId) ||
      (c.senderId === activePartnerId && c.receiverId === currentUser?.id)
  );

  // Auto-scroll to bottom of messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [conversation.length]);

  // Toggle favorite
  const handleToggleFavorite = (partnerId: string) => {
    if (currentUser) {
      db.toggleFavoriteContact(currentUser.id, partnerId);
    }
  };

  // Toggle block user
  const handleToggleBlock = (targetId: string) => {
    if (currentUser) {
      db.toggleBlockUser(currentUser.id, targetId);
      setContextMenuContact(null);
    }
  };

  // Delete entire conversation
  const handleDeleteConversation = (targetId: string) => {
    if (currentUser) {
      db.deleteConversation(currentUser.id, targetId);
      setContextMenuContact(null);
    }
  };

  // Open contact's story reliably (creates one if not present)
  const handleOpenContactStory = (targetUser: UserType) => {
    let st = stories.find((s) => s.authorId === targetUser.id);
    if (!st) {
      st = db.addStory({
        authorId: targetUser.id,
        authorName: `${targetUser.firstName} ${targetUser.fatherName}`,
        authorAvatar: targetUser.avatarUrl,
        mediaUrl:
          targetUser.role === 'teacher'
            ? 'https://images.unsplash.com/photo-1509062522246-3755977927d7?w=700'
            : 'https://images.unsplash.com/photo-1577896851231-70ef18881754?w=700',
        caption: `نشاط تعليمي متميز ولقطات من اليوم المدرسي 🌟📚`,
        durationLabel: '24 ساعة',
      });
    }
    setActiveStoryModalId(st.id);
  };

  // Long press event handlers for contact items
  const startLongPress = (contact: UserType) => {
    isLongPressTriggered.current = false;
    longPressTimerRef.current = setTimeout(() => {
      isLongPressTriggered.current = true;
      setContextMenuContact(contact);
    }, 500);
  };

  const cancelLongPress = () => {
    if (longPressTimerRef.current) {
      clearTimeout(longPressTimerRef.current);
    }
  };

  // Contacts list filtered & sorted
  const contactList = users
    .filter((u) => {
      if (u.id === currentUser?.id) return false;
      if (sortBy === 'favorites') {
        const isFav = currentUser?.favoriteContactIds?.includes(u.id);
        if (!isFav) return false;
      }
      if (!searchContact.trim()) return true;
      const fullName = `${u.firstName} ${u.fatherName} ${u.grandfatherName}`.toLowerCase();
      return fullName.includes(searchContact.toLowerCase());
    })
    .sort((a, b) => {
      if (sortBy === 'name') {
        const nameA = `${a.firstName} ${a.fatherName}`;
        const nameB = `${b.firstName} ${b.fatherName}`;
        return nameA.localeCompare(nameB, 'ar');
      }

      // Sort by date of last message (most recent first)
      const lastA = getLastMessage(a.id);
      const lastB = getLastMessage(b.id);

      if (lastA && lastB) {
        return lastB.id.localeCompare(lastA.id);
      }
      if (lastA && !lastB) return -1;
      if (!lastA && lastB) return 1;

      return a.firstName.localeCompare(b.firstName, 'ar');
    });

  const handleSelectContact = (partnerId: string) => {
    setActivePartnerId(partnerId);
    setShowChatOnMobile(true);
    if (currentUser) {
      db.markConversationAsRead(partnerId, currentUser.id);
    }
  };

  useEffect(() => {
    if (currentUser && activePartnerId) {
      db.markConversationAsRead(activePartnerId, currentUser.id);
    }
  }, [activePartnerId, currentUser]);

  const handleSendMessage = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!currentUser) return;

    if (attachmentPreview) {
      db.sendChatMessage(
        currentUser.id,
        activePartnerId,
        newMessageText.trim() ||
          (attachmentPreview.type === 'image' ? 'صورة مرفقة' : 'ملف مرفق'),
        {
          mediaType: attachmentPreview.type,
          mediaUrl: attachmentPreview.url,
          fileName: attachmentPreview.name,
          status: 'delivered',
        }
      );
      setAttachmentPreview(null);
      setIsAttachModalOpen(false);
      setNewMessageText('');
      return;
    }

    if (!newMessageText.trim()) return;

    // Simulate sending message
    db.sendChatMessage(currentUser.id, activePartnerId, newMessageText.trim(), {
      status: 'pending', // Can be deleted before reaching other party
    });
    setNewMessageText('');

    // After 6 seconds, simulate that it got delivered
    setTimeout(() => {
      const allChats = db.getChats();
      const last = allChats[allChats.length - 1];
      if (last && last.status === 'pending') {
        last.status = 'delivered';
      }
    }, 6000);
  };

  const handleSendVoiceNote = () => {
    if (!currentUser) return;
    setIsRecordingVoice(false);
    const duration = `${Math.floor(recordingSeconds / 60)}:${
      recordingSeconds % 60 < 10 ? '0' : ''
    }${recordingSeconds % 60}`;
    db.sendChatMessage(currentUser.id, activePartnerId, 'رسالة صوتية 🎙️', {
      mediaType: 'voice',
      voiceDuration: duration || '0:05',
      status: 'pending', // Pending so user can test delete if not delivered!
    });
  };

  const handleDeleteMessage = (msgId: string) => {
    db.deleteChatMessage(msgId);
    setSelectedMessage(null);
  };

  const formatSeconds = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const s = sec % 60;
    return `${mins}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <div className="space-y-3 pb-16 max-w-5xl mx-auto">
      {/* Main Chat Interface Grid with fixed viewport fitting so scrolling never pushes window */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-0 rounded-3xl border border-white/20 bg-slate-900/90 text-white shadow-2xl backdrop-blur-2xl overflow-hidden h-[calc(100dvh-150px)] sm:h-[650px] max-h-[750px]">
        {/* Right column in RTL: Contact List */}
        <div
          className={`border-b md:border-b-0 md:border-l border-white/10 p-3 sm:p-4 space-y-3 flex flex-col h-full min-h-0 overflow-hidden ${
            showChatOnMobile ? 'hidden md:flex' : 'flex'
          }`}
        >
          {/* Top Search & 3-way Sorting: [المفضلة | آخر محادثة | حسب الاسم] */}
          <div className="space-y-2 flex-shrink-0">
            <div className="relative">
              <input
                type="text"
                value={searchContact}
                onChange={(e) => setSearchContact(e.target.value)}
                placeholder="البحث في جهات الاتصال..."
                className="w-full py-2 px-3 pr-8 rounded-xl bg-white/10 border border-white/15 text-white text-xs placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-indigo-400"
              />
              <Search className="w-3.5 h-3.5 absolute right-2.5 top-2.5 text-slate-400" />
            </div>

            {/* 3-tab Sorting Filter */}
            <div className="flex items-center justify-between text-[11px] px-1 text-slate-300">
              <div className="grid grid-cols-3 gap-1 w-full bg-white/5 p-1 rounded-xl border border-white/10 text-center">
                <button
                  onClick={() => setSortBy('favorites')}
                  className={`py-1 rounded-lg text-[10px] font-bold flex items-center justify-center gap-1 transition ${
                    sortBy === 'favorites'
                      ? 'bg-amber-500 text-slate-950 font-black shadow-xs'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                  title="عرض جهات الاتصال المفضلة"
                >
                  <Star className="w-2.5 h-2.5" />
                  <span>المفضلة</span>
                </button>
                <button
                  onClick={() => setSortBy('date')}
                  className={`py-1 rounded-lg text-[10px] font-bold transition ${
                    sortBy === 'date'
                      ? 'bg-indigo-600 text-white font-black shadow-xs'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                  title="ترتيب حسب آخر محادثة وتاريخها"
                >
                  آخر محادثة
                </button>
                <button
                  onClick={() => setSortBy('name')}
                  className={`py-1 rounded-lg text-[10px] font-bold transition ${
                    sortBy === 'name'
                      ? 'bg-indigo-600 text-white font-black shadow-xs'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                  title="ترتيب أبجدي حسب الاسم"
                >
                  الاسم
                </button>
              </div>
            </div>
          </div>

          {/* Scrollable Contacts List - strictly bounded with min-h-0 and internal scrollbar */}
          <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain space-y-1.5 pr-1 pb-2">
            {contactList.length === 0 ? (
              <div className="text-center py-12 text-xs text-slate-400">
                {sortBy === 'favorites'
                  ? 'لا توجد جهات اتصال مفضلة حالياً. اضغط على علامة النجمة ⭐ لتفضيل جهة اتصال.'
                  : 'لا توجد نتائج بحث'}
              </div>
            ) : (
              contactList.map((contact) => {
                const isSelected = contact.id === activePartnerId;
                const lastMsg = getLastMessage(contact.id);
                const isContactFav = currentUser?.favoriteContactIds?.includes(contact.id);
                const isContactBlocked = currentUser?.blockedUserIds?.includes(contact.id);

                // Unread messages calculation
                const unreadCount = chats.filter(
                  (c) => c.senderId === contact.id && c.receiverId === currentUser?.id && !c.isRead
                ).length;
                const isUnread = unreadCount > 0;

                // Message date and time for ALL contacts (guaranteed date and time on every row)
                const messageDate = lastMsg?.date || contact.createdAt || '2024-10-17';
                const messageTime = lastMsg?.timestamp || '10:00 ص';

                return (
                  <div
                    key={contact.id}
                    onTouchStart={() => startLongPress(contact)}
                    onTouchEnd={cancelLongPress}
                    onTouchMove={cancelLongPress}
                    onMouseDown={() => startLongPress(contact)}
                    onMouseUp={cancelLongPress}
                    onMouseLeave={cancelLongPress}
                    onContextMenu={(e) => {
                      e.preventDefault();
                      setContextMenuContact(contact);
                    }}
                    onClick={() => {
                      if (isLongPressTriggered.current) {
                        isLongPressTriggered.current = false;
                        return;
                      }
                      handleSelectContact(contact.id);
                    }}
                    className={`flex items-center gap-2.5 p-2.5 rounded-2xl cursor-pointer transition select-none group relative ${
                      isUnread
                        ? isSelected
                          ? 'bg-gradient-to-r from-emerald-700 via-teal-700 to-indigo-700 text-white shadow-xl ring-2 ring-emerald-300 border-2 border-emerald-300'
                          : 'bg-gradient-to-r from-emerald-950/90 via-slate-900 to-teal-950/90 text-white border-2 border-emerald-400/90 shadow-lg shadow-emerald-500/20 ring-1 ring-emerald-400/50 hover:border-emerald-300'
                        : isSelected
                        ? 'bg-indigo-600 text-white shadow-md ring-1 ring-indigo-400/50 border border-indigo-400/40'
                        : 'bg-white/5 hover:bg-white/10 text-slate-200 border border-white/5'
                    }`}
                  >
                    {/* Avatar with glowing ring - Clicking opens story immediately! */}
                    <div
                      className="relative flex-shrink-0 cursor-pointer"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleOpenContactStory(contact);
                      }}
                      title="اضغط لمشاهدة قصة هذا المستخدم 📸"
                    >
                      <div className="absolute -inset-0.5 rounded-full bg-gradient-to-tr from-amber-400 to-rose-500 animate-pulse blur-2xs opacity-80" />
                      <img
                        src={contact.avatarUrl}
                        alt={contact.firstName}
                        className={`relative w-10 h-10 rounded-full object-cover border-2 ring-1 shadow-sm ${
                          isUnread ? 'border-emerald-400 ring-emerald-400' : 'border-rose-400 ring-rose-400'
                        }`}
                      />
                      <span className="absolute bottom-0 left-0 w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-slate-900" />
                    </div>

                    <div className="overflow-hidden flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <h4
                            onClick={(e) => {
                              e.stopPropagation();
                              openUserProfile(contact.id);
                            }}
                            className={`font-bold text-xs truncate hover:underline ${
                              isUnread ? 'text-emerald-300 font-black' : 'text-white'
                            }`}
                          >
                            {contact.firstName} {contact.fatherName}
                          </h4>
                          {isUnread && (
                            <span className="px-1.5 py-0.2 rounded-full bg-emerald-500 text-slate-950 font-black text-[8px] animate-pulse flex items-center gap-0.5 shadow-xs flex-shrink-0">
                              <span className="w-1 h-1 rounded-full bg-white animate-ping" />
                              <span>{unreadCount} جديدة</span>
                            </span>
                          )}
                        </div>

                        {/* Date and time of last message on ALL contacts with date */}
                        <div className="flex items-center gap-1 text-[9px] font-mono flex-shrink-0">
                          {isContactBlocked && (
                            <span className="px-1 py-0.2 rounded bg-rose-500/20 text-rose-300 text-[8px] font-bold border border-rose-500/30">
                              محظور
                            </span>
                          )}
                          {isContactFav && (
                            <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                          )}
                          <span className="text-[9px] text-slate-300 bg-white/10 px-1.5 py-0.5 rounded flex items-center gap-1 border border-white/5">
                            <Calendar className="w-2.5 h-2.5 text-indigo-300" />
                            <span>{messageDate}</span>
                            <span>•</span>
                            <span>{messageTime}</span>
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-1 mt-0.5">
                        <span className="text-[10px] text-indigo-200/90 truncate block max-w-[130px]">
                          {contact.role === 'principal' && 'مدير المدرسة'}
                          {contact.role === 'teacher' && `${contact.specialization || 'أستاذ المادة'}`}
                          {contact.role === 'parent' && 'ولي أمر'}
                          {contact.role === 'student' && 'طالب'}
                          {contact.role === 'programmer' && 'المبرمج'}
                        </span>
                      </div>

                      <p className={`text-[10px] truncate mt-0.5 ${
                        isUnread ? 'text-white font-bold' : 'text-slate-300/80'
                      }`}>
                        {lastMsg ? lastMsg.text : 'انقر لبدء المحادثة والتواصل المباشر 💬'}
                      </p>
                    </div>

                    {/* Quick 3-dots Context Menu Button */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setContextMenuContact(contact);
                      }}
                      className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 opacity-70 group-hover:opacity-100 transition flex-shrink-0"
                      title="خيارات المحادثة (المفضلة، الحذف، الحظر)"
                    >
                      <MoreVertical className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Left column in RTL: Active Conversation Pane */}
        {/* Strictly Pinned Header + Scrollable Middle + Pinned Bottom Input Bar */}
        <div
          className={`md:col-span-2 flex flex-col h-full min-h-0 bg-slate-950/40 relative overflow-hidden ${
            !showChatOnMobile ? 'hidden md:flex' : 'flex'
          }`}
        >
          {/* ================= 1. PINNED CHAT HEADER (STAYS FIXED AT TOP) ================= */}
          <div className="sticky top-0 z-30 flex-shrink-0 flex items-center justify-between p-3 border-b border-white/10 bg-slate-900/95 backdrop-blur-2xl shadow-md">
            <div className="flex items-center gap-2.5 min-w-0">
              {/* Back to contacts list on mobile */}
              <button
                onClick={() => setShowChatOnMobile(false)}
                className="md:hidden p-1.5 rounded-xl bg-white/10 text-white hover:bg-white/20 transition flex-shrink-0"
                title="العودة لجهات الاتصال"
              >
                <ArrowRight className="w-4 h-4" />
              </button>

              {activePartner ? (
                <>
                  {/* Clicking avatar opens story directly! */}
                  <div
                    onClick={() => handleOpenContactStory(activePartner)}
                    className="relative cursor-pointer flex-shrink-0 group"
                    title="اضغط لمشاهدة قصة هذا المستخدم 📸"
                  >
                    <div className="absolute -inset-0.5 rounded-full bg-gradient-to-tr from-amber-400 via-rose-500 to-indigo-500 animate-pulse blur-2xs" />
                    <img
                      src={activePartner.avatarUrl}
                      alt={activePartner.firstName}
                      className="relative w-10 h-10 rounded-full object-cover border-2 border-rose-400 ring-1 ring-rose-400 shadow-md"
                    />
                    <span className="absolute bottom-0 left-0 w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-slate-900" />
                  </div>

                  <div className="min-w-0">
                    <h4
                      onClick={() => openUserProfile(activePartner.id)}
                      className="font-bold text-sm text-white truncate cursor-pointer hover:underline"
                    >
                      {activePartner.firstName} {activePartner.fatherName} {activePartner.grandfatherName}
                    </h4>
                    <span className="text-[11px] text-emerald-400 flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      متصل الآن
                    </span>
                  </div>
                </>
              ) : (
                <span className="text-xs text-slate-400">اختر جهة اتصال للبدء</span>
              )}
            </div>

            {/* Pinned WhatsApp Actions: Star Favorite + Voice Call + Video Call + More */}
            {activePartner && (
              <div className="flex items-center gap-1 flex-shrink-0">
                {/* Star Favorite Toggle */}
                <button
                  onClick={() => handleToggleFavorite(activePartner.id)}
                  className={`p-2 rounded-xl transition ${
                    isFavorite
                      ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                      : 'bg-white/5 hover:bg-white/10 text-slate-300'
                  }`}
                  title={isFavorite ? 'إزالة من المفضلة' : 'إضافة إلى المفضلة'}
                >
                  <Star className={`w-4 h-4 ${isFavorite ? 'fill-amber-400 text-amber-400' : ''}`} />
                </button>

                {/* Voice Call (WhatsApp style) */}
                <button
                  onClick={() => setActiveCallType('voice')}
                  className="p-2 rounded-xl bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30 border border-emerald-500/30 transition"
                  title="مكالمة صوتية واتساب"
                >
                  <Phone className="w-4 h-4" />
                </button>

                {/* Video Call (WhatsApp style) */}
                <button
                  onClick={() => setActiveCallType('video')}
                  className="p-2 rounded-xl bg-cyan-500/20 text-cyan-300 hover:bg-cyan-500/30 border border-cyan-500/30 transition"
                  title="مكالمة فيديو واتساب"
                >
                  <Video className="w-4 h-4" />
                </button>

                {/* More / Context Menu */}
                <button
                  onClick={() => setContextMenuContact(activePartner)}
                  className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 transition"
                  title="خيارات المحادثة (المفضلة، الحذف، الحظر)"
                >
                  <MoreVertical className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>

          {/* ================= 2. SCROLLABLE MESSAGES CONTAINER ================= */}
          <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-3 sm:p-4 space-y-3">
            {isBlockedByMe && (
              <div className="p-2.5 rounded-2xl bg-rose-500/20 border border-rose-500/30 text-rose-200 text-xs text-center flex items-center justify-center gap-2">
                <Ban className="w-4 h-4 text-rose-400" />
                <span>لقد قمت بحظر هذا المستخدم. لن تتمكن من استقبال رسائل جديدة منه.</span>
              </div>
            )}

            {conversation.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-xs text-slate-400 gap-2 py-10">
                <div className="p-3 rounded-full bg-white/5 text-slate-400">
                  <MessageCircle className="w-8 h-8" />
                </div>
                <span>لا توجد رسائل سابقة مع {activePartner?.firstName}.</span>
                <span className="text-[11px] text-indigo-300">ابدأ المحادثة المباشرة الآن!</span>
              </div>
            ) : (
              conversation.map((msg) => {
                const isMine = msg.senderId === currentUser?.id;
                const isPending = msg.status === 'pending';

                return (
                  <div
                    key={msg.id}
                    onClick={() => setSelectedMessage(msg)}
                    className={`flex flex-col cursor-pointer transition transform hover:scale-[1.01] ${
                      isMine ? 'items-end' : 'items-start'
                    }`}
                  >
                    <div
                      className={`max-w-[85%] sm:max-w-[70%] p-3 rounded-2xl text-xs leading-relaxed shadow-sm select-none ${
                        isMine
                          ? 'bg-gradient-to-r from-indigo-500 to-indigo-600 text-white rounded-br-none shadow-indigo-500/20'
                          : 'bg-white/10 border border-white/15 text-slate-100 rounded-bl-none'
                      }`}
                    >
                      {/* Image Message */}
                      {msg.mediaType === 'image' && msg.mediaUrl && (
                        <div className="mb-2 rounded-xl overflow-hidden border border-white/15">
                          <img
                            src={msg.mediaUrl}
                            alt="Attached"
                            className="max-h-48 w-full object-cover"
                          />
                        </div>
                      )}

                      {/* File Message */}
                      {msg.mediaType === 'file' && (
                        <div className="mb-2 flex items-center gap-2 p-2 rounded-xl bg-black/20 border border-white/10">
                          <FileText className="w-5 h-5 text-indigo-300 flex-shrink-0" />
                          <div className="truncate flex-1">
                            <span className="block font-bold text-[11px] truncate">
                              {msg.fileName || 'ملف مرفق.pdf'}
                            </span>
                            <span className="block text-[9px] text-slate-300">مستند تعليمي</span>
                          </div>
                        </div>
                      )}

                      {/* Voice Note Message */}
                      {msg.mediaType === 'voice' && (
                        <div className="flex items-center gap-2 mb-1">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setPlayingVoiceId(playingVoiceId === msg.id ? null : msg.id);
                            }}
                            className="p-2 rounded-full bg-white/20 hover:bg-white/30 text-white transition flex-shrink-0"
                          >
                            {playingVoiceId === msg.id ? (
                              <Pause className="w-3.5 h-3.5" />
                            ) : (
                              <Play className="w-3.5 h-3.5 fill-white" />
                            )}
                          </button>
                          <div className="flex-1">
                            {/* Animated waveform simulation */}
                            <div className="flex items-center gap-0.5 h-4">
                              {[8, 14, 6, 18, 12, 16, 10, 20, 14, 8, 12].map((h, i) => (
                                <div
                                  key={i}
                                  className={`w-1 rounded-full transition-all duration-200 ${
                                    playingVoiceId === msg.id
                                      ? 'bg-emerald-400 animate-pulse'
                                      : 'bg-white/40'
                                  }`}
                                  style={{ height: `${h}px` }}
                                />
                              ))}
                            </div>
                            <span className="text-[9px] font-mono opacity-80 block mt-0.5">
                              {msg.voiceDuration || '0:05'}
                            </span>
                          </div>
                        </div>
                      )}

                      {/* Shared Social Post in Message */}
                      {(msg.mediaType === 'post' || msg.sharedPost) && (
                        <div className="mb-2 p-2.5 rounded-xl bg-black/30 border border-white/20 backdrop-blur-md space-y-2">
                          <div className="flex items-center justify-between border-b border-white/10 pb-1.5">
                            <div className="flex items-center gap-1.5">
                              <Share2 className="w-3.5 h-3.5 text-indigo-400" />
                              <span className="text-[10px] font-bold text-indigo-300">
                                منشور مشارك من سوشيال مدرستي
                              </span>
                            </div>
                            <span className="text-[9px] text-slate-400">
                              {msg.sharedPost?.createdAt || 'اليوم'}
                            </span>
                          </div>

                          {msg.sharedPost && (
                            <>
                              <div className="flex items-center gap-2">
                                <img
                                  src={msg.sharedPost.authorAvatar}
                                  alt={msg.sharedPost.authorName}
                                  className="w-6 h-6 rounded-full object-cover border border-white/20"
                                />
                                <span className="font-extrabold text-[11px] text-white">
                                  {msg.sharedPost.authorName}
                                </span>
                              </div>

                              <p className="text-[11px] text-slate-200 line-clamp-3 leading-relaxed">
                                {msg.sharedPost.caption}
                              </p>

                              {msg.sharedPost.imageUrl && (
                                <div className="rounded-lg overflow-hidden max-h-36 bg-black/40">
                                  <img
                                    src={msg.sharedPost.imageUrl}
                                    alt="Shared post visual"
                                    className="w-full h-36 object-cover"
                                  />
                                </div>
                              )}

                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setActiveTab('social');
                                }}
                                className="w-full py-1.5 px-2 rounded-lg bg-indigo-600/60 hover:bg-indigo-600 text-white font-bold text-[10px] text-center transition flex items-center justify-center gap-1 border border-indigo-400/40 cursor-pointer"
                              >
                                <span>عرض المنشور في السوشيال</span>
                                <ArrowRight className="w-3 h-3 rotate-180" />
                              </button>
                            </>
                          )}
                        </div>
                      )}

                      {/* Message Text */}
                      <p>{msg.text}</p>

                      {/* Timestamp & Delivery Indicators */}
                      <div className="flex items-center justify-end gap-1 mt-1 text-[9px] opacity-80">
                        <span>{msg.timestamp}</span>
                        {isMine && (
                          <span>
                            {isPending ? (
                              <Clock className="w-2.5 h-2.5 text-amber-300 animate-pulse" />
                            ) : (
                              <CheckCheck className="w-3 h-3 text-cyan-300" />
                            )}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* ================= 3. PINNED BOTTOM INPUT BAR (WHATSAPP MULTIMEDIA) ================= */}
          <div className="sticky bottom-0 z-20 flex-shrink-0 p-2.5 sm:p-3 border-t border-white/10 bg-slate-900/95 backdrop-blur-2xl">
            {/* Attachment Preview Box */}
            {attachmentPreview && (
              <div className="mb-2 p-2 rounded-xl bg-white/10 border border-white/20 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {attachmentPreview.type === 'image' ? (
                    <ImageIcon className="w-4 h-4 text-rose-400" />
                  ) : (
                    <FileText className="w-4 h-4 text-cyan-400" />
                  )}
                  <span className="text-xs text-white truncate max-w-[200px]">
                    {attachmentPreview.name || 'ملف مرفق'}
                  </span>
                </div>
                <button
                  onClick={() => setAttachmentPreview(null)}
                  className="p-1 rounded-full bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            )}

            {/* Voice Recording Bar */}
            {isRecordingVoice ? (
              <div className="flex items-center justify-between bg-rose-500/20 border border-rose-500/40 p-2 rounded-2xl animate-pulse">
                <div className="flex items-center gap-2 text-rose-300 text-xs font-bold">
                  <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
                  <span>جارٍ تسجيل رسالة صوتية...</span>
                  <span className="font-mono">{formatSeconds(recordingSeconds)}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => setIsRecordingVoice(false)}
                    className="p-1.5 rounded-xl bg-white/10 text-slate-300 hover:text-white text-xs"
                  >
                    إلغاء
                  </button>
                  <button
                    onClick={handleSendVoiceNote}
                    className="p-1.5 px-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold flex items-center gap-1"
                  >
                    <Send className="w-3 h-3" />
                    <span>إرسال</span>
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSendMessage} className="flex items-center gap-2">
                {/* Paperclip / Attachments */}
                <button
                  type="button"
                  onClick={() => setIsAttachModalOpen(true)}
                  className="p-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-slate-300 hover:text-white transition flex-shrink-0"
                  title="إرفاق صورة أو ملف PDF"
                >
                  <Paperclip className="w-4 h-4" />
                </button>

                {/* Text Input */}
                <input
                  type="text"
                  value={newMessageText}
                  onChange={(e) => setNewMessageText(e.target.value)}
                  placeholder={`اكتب رسالة مباشرة إلى ${activePartner?.firstName || 'الطرف الآخر'}...`}
                  className="flex-1 py-2.5 px-3 rounded-xl bg-white/10 border border-white/15 text-white text-xs placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-indigo-400"
                />

                {/* Voice Note Button or Send Button */}
                {newMessageText.trim() || attachmentPreview ? (
                  <button
                    type="submit"
                    className="p-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white transition flex-shrink-0 shadow-md shadow-indigo-600/30"
                    title="إرسال الرسالة"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setIsRecordingVoice(true)}
                    className="p-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white transition flex-shrink-0 shadow-md shadow-emerald-600/30"
                    title="تسجيل رسالة صوتية (واتساب)"
                  >
                    <Mic className="w-4 h-4" />
                  </button>
                )}
              </form>
            )}
          </div>
        </div>
      </div>

      {/* ================= MODAL 1: CONVERSATION LONG-PRESS CONTEXT MENU ================= */}
      {contextMenuContact && (
        <div
          onClick={() => setContextMenuContact(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-in fade-in duration-150"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-sm rounded-3xl border border-white/20 bg-slate-900/95 p-5 text-white shadow-2xl backdrop-blur-2xl space-y-4"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2.5">
                <img
                  src={contextMenuContact.avatarUrl}
                  alt={contextMenuContact.firstName}
                  className="w-10 h-10 rounded-full object-cover ring-2 ring-indigo-400"
                />
                <div>
                  <h4 className="font-bold text-sm text-white">
                    {contextMenuContact.firstName} {contextMenuContact.fatherName}
                  </h4>
                  <span className="text-[11px] text-slate-300">خيارات المحادثة السريعة</span>
                </div>
              </div>
              <button
                onClick={() => setContextMenuContact(null)}
                className="p-1 rounded-full bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2">
              {/* 1. Toggle Favorite */}
              <button
                onClick={() => {
                  handleToggleFavorite(contextMenuContact.id);
                  setContextMenuContact(null);
                }}
                className="w-full flex items-center justify-between p-3 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 transition text-right"
              >
                <div className="flex items-center gap-2.5">
                  <Star
                    className={`w-4 h-4 ${
                      currentUser?.favoriteContactIds?.includes(contextMenuContact.id)
                        ? 'fill-amber-400 text-amber-400'
                        : 'text-amber-300'
                    }`}
                  />
                  <div>
                    <span className="block text-xs font-bold text-white">
                      {currentUser?.favoriteContactIds?.includes(contextMenuContact.id)
                        ? 'إزالة من المحادثات المفضلة'
                        : 'تمييز كمحادثة مفضلة'}
                    </span>
                    <span className="block text-[10px] text-slate-400">
                      تظهر في قسم المفضلة السريعة
                    </span>
                  </div>
                </div>
                <span className="text-xs text-amber-400">⭐</span>
              </button>

              {/* 2. Delete Entire Conversation */}
              <button
                onClick={() => handleDeleteConversation(contextMenuContact.id)}
                className="w-full flex items-center justify-between p-3 rounded-2xl bg-white/5 hover:bg-rose-500/15 border border-white/10 hover:border-rose-500/30 transition text-right group"
              >
                <div className="flex items-center gap-2.5">
                  <Trash2 className="w-4 h-4 text-rose-400" />
                  <div>
                    <span className="block text-xs font-bold text-white group-hover:text-rose-200">
                      حذف المحادثة
                    </span>
                    <span className="block text-[10px] text-slate-400">
                      حذف كافة الرسائل المتبادلة مع هذا المستخدم
                    </span>
                  </div>
                </div>
                <span className="text-xs text-rose-400">🗑️</span>
              </button>

              {/* 3. Block / Unblock User */}
              <button
                onClick={() => handleToggleBlock(contextMenuContact.id)}
                className={`w-full flex items-center justify-between p-3 rounded-2xl border transition text-right ${
                  currentUser?.blockedUserIds?.includes(contextMenuContact.id)
                    ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-200 hover:bg-emerald-500/25'
                    : 'bg-rose-500/15 border-rose-500/30 text-rose-200 hover:bg-rose-500/25'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Ban className="w-4 h-4" />
                  <div>
                    <span className="block text-xs font-bold text-white">
                      {currentUser?.blockedUserIds?.includes(contextMenuContact.id)
                        ? 'إلغاء حظر المستخدم'
                        : 'حظر المستخدم'}
                    </span>
                    <span className="block text-[10px] opacity-80">
                      {currentUser?.blockedUserIds?.includes(contextMenuContact.id)
                        ? 'السماح باستقبال الرسائل مجدداً'
                        : 'منع وصول واستقبال أي رسائل مستقبلية'}
                    </span>
                  </div>
                </div>
                <span className="text-xs">🚫</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL 2: MESSAGE DETAILS & DELETE BEFORE DELIVERY ================= */}
      {selectedMessage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md">
          <div className="relative w-full max-w-sm rounded-3xl border border-white/20 bg-slate-900/95 p-5 text-white shadow-2xl backdrop-blur-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-2">
              <div className="flex items-center gap-2">
                <Info className="w-4 h-4 text-indigo-400" />
                <h4 className="font-bold text-sm text-white">تفاصيل الرسالة</h4>
              </div>
              <button
                onClick={() => setSelectedMessage(null)}
                className="p-1 rounded-full bg-white/10 text-slate-300 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3 rounded-2xl bg-white/5 border border-white/10 space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-400">نص الرسالة:</span>
                <span className="font-bold text-white">{selectedMessage.text}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">وقت الإرسال:</span>
                <span className="font-mono text-indigo-300">{selectedMessage.timestamp}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-400">حالة التوصيل:</span>
                {selectedMessage.status === 'pending' ? (
                  <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-bold border border-amber-500/30 flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    قيد التوصيل (يمكن الحذف الآن)
                  </span>
                ) : (
                  <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold border border-emerald-500/30 flex items-center gap-1">
                    <CheckCheck className="w-3 h-3" />
                    تم التوصيل بنجاح للطرف الآخر
                  </span>
                )}
              </div>
            </div>

            {/* Delete Option: Available if sender is current user and status is pending */}
            {selectedMessage.senderId === currentUser?.id ? (
              selectedMessage.status === 'pending' ? (
                <button
                  onClick={() => handleDeleteMessage(selectedMessage.id)}
                  className="w-full py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-md shadow-rose-600/30 transition"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>حذف الرسالة للطرفين قبل وصولها (تراجع)</span>
                </button>
              ) : (
                <div className="text-[11px] text-slate-400 text-center p-2 rounded-xl bg-white/5">
                  وصلت الرسالة بالفعل إلى الطرف الآخر.
                </div>
              )
            ) : null}
          </div>
        </div>
      )}

      {/* ================= MODAL 3: WHATSAPP-STYLE CALL ================= */}
      {activeCallType && activePartner && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/95 backdrop-blur-2xl animate-in zoom-in-95 duration-200">
          <div className="relative w-full max-w-sm flex flex-col items-center justify-between h-[520px] p-6 text-white text-center">
            {/* Top Call Info */}
            <div className="space-y-1">
              <span className="text-xs text-indigo-300 font-bold uppercase tracking-wider block">
                {activeCallType === 'video' ? 'مكالمة فيديو مشفرة' : 'مكالمة صوتية واتساب'}
              </span>
              <h3 className="text-lg font-black">
                {activePartner.firstName} {activePartner.fatherName}
              </h3>
              <span className="text-xs text-emerald-400 font-mono block">
                {formatSeconds(callDurationSeconds)}
              </span>
            </div>

            {/* Center Avatar or Video Simulation */}
            <div className="relative">
              <div className="w-32 h-32 rounded-full p-1 bg-gradient-to-tr from-emerald-400 via-indigo-500 to-rose-500 animate-pulse">
                <img
                  src={activePartner.avatarUrl}
                  alt={activePartner.firstName}
                  className="w-full h-full rounded-full object-cover"
                />
              </div>
              <span className="absolute bottom-1 right-2 w-4 h-4 rounded-full bg-emerald-500 ring-4 ring-slate-950" />
            </div>

            {/* Bottom Controls */}
            <div className="flex items-center justify-center gap-4 w-full">
              <button
                onClick={() => setIsCallMuted(!isCallMuted)}
                className={`p-3.5 rounded-full transition ${
                  isCallMuted ? 'bg-rose-500 text-white' : 'bg-white/10 text-white hover:bg-white/20'
                }`}
                title="كتم الميكروفون"
              >
                {isCallMuted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
              </button>

              <button
                onClick={() => setActiveCallType(null)}
                className="p-4 rounded-full bg-rose-600 hover:bg-rose-700 text-white shadow-xl shadow-rose-600/40 hover:scale-105 active:scale-95 transition"
                title="إنهاء المكالمة"
              >
                <PhoneOff className="w-6 h-6" />
              </button>

              <button
                onClick={() => setIsSpeakerOn(!isSpeakerOn)}
                className={`p-3.5 rounded-full transition ${
                  isSpeakerOn ? 'bg-cyan-500 text-white' : 'bg-white/10 text-white hover:bg-white/20'
                }`}
                title="مكبر الصوت"
              >
                <Volume2 className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL 4: ATTACH PHOTO OR FILE ================= */}
      {isAttachModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md">
          <div className="relative w-full max-w-sm rounded-3xl border border-white/20 bg-slate-900/95 p-5 text-white shadow-2xl backdrop-blur-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-2">
              <h4 className="font-bold text-sm text-white">إرفاق وسائط وملفات</h4>
              <button
                onClick={() => setIsAttachModalOpen(false)}
                className="p-1 rounded-full bg-white/10 text-slate-300 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-center">
              <button
                onClick={() => {
                  setAttachmentPreview({
                    type: 'image',
                    url: 'https://images.unsplash.com/photo-1577896851231-70ef18881754?w=800',
                    name: 'صورة_مدرسية.jpg',
                  });
                  setIsAttachModalOpen(false);
                }}
                className="p-4 rounded-2xl bg-indigo-500/20 hover:bg-indigo-500/30 border border-indigo-500/30 text-indigo-300 flex flex-col items-center gap-2 transition"
              >
                <ImageIcon className="w-6 h-6" />
                <span className="text-xs font-bold">إرفاق صورة</span>
              </button>

              <button
                onClick={() => {
                  setAttachmentPreview({
                    type: 'file',
                    url: '#',
                    name: 'ملخص_الامتحان_الشهري.pdf',
                  });
                  setIsAttachModalOpen(false);
                }}
                className="p-4 rounded-2xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-500/30 text-cyan-300 flex flex-col items-center gap-2 transition"
              >
                <FileText className="w-6 h-6" />
                <span className="text-xs font-bold">إرفاق مستند PDF</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
