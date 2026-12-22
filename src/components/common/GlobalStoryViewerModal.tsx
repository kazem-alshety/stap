import React from 'react';
import { X, Heart } from 'lucide-react';
import confetti from 'canvas-confetti';
import { useApp } from '../../context/AppContext';
import { db } from '../../services/mockDatabase';

export const GlobalStoryViewerModal: React.FC = () => {
  const {
    activeStoryModalId,
    setActiveStoryModalId,
    stories,
    currentUser,
    openUserProfile,
    refreshSocialNotifications,
  } = useApp();

  if (!activeStoryModalId) return null;

  const activeStory = stories.find((s) => s.id === activeStoryModalId);
  if (!activeStory) return null;

  const handleLikeStory = (storyId: string) => {
    if (!currentUser) return;
    db.likeStory(storyId, currentUser.id);
    refreshSocialNotifications();
    confetti({
      particleCount: 30,
      spread: 50,
      colors: ['#f43f5e', '#ec4899', '#fb7185'],
    });
  };

  const handleClose = () => {
    setActiveStoryModalId(null);
  };

  const isLiked = activeStory.likes?.includes(currentUser?.id || '') || false;

  return (
    <div
      onClick={handleClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/90 backdrop-blur-md animate-in zoom-in-95 duration-150"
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
        <div className="relative z-10 flex items-center justify-between text-white bg-black/50 backdrop-blur-md p-2 rounded-2xl border border-white/10">
          <div
            onClick={() => {
              handleClose();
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
            onClick={handleClose}
            className="p-1 rounded-full bg-black/50 text-white hover:bg-black/80 transition"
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
                isLiked
                  ? 'bg-rose-600 text-white shadow-lg shadow-rose-600/40'
                  : 'bg-white/10 text-white hover:bg-white/20'
              }`}
              title="إعجاب بالقصة"
            >
              <Heart
                className={`w-4 h-4 ${
                  isLiked ? 'fill-white text-white' : 'text-rose-400'
                }`}
              />
              <span>{activeStory.likes?.length || 0}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
