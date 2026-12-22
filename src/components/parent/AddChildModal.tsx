import React, { useState } from 'react';
import { Search, Plus, UserPlus, X } from 'lucide-react';
import confetti from 'canvas-confetti';
import { useApp } from '../../context/AppContext';
import { db } from '../../services/mockDatabase';

interface AddChildModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AddChildModal: React.FC<AddChildModalProps> = ({ isOpen, onClose }) => {
  const { currentUser, setSelectedChildId } = useApp();
  const [childSearchQuery, setChildSearchQuery] = useState('');

  if (!isOpen) return null;

  const smartFoundChildren = currentUser
    ? db.searchChildrenForParent(currentUser).filter((c) => {
        if (!childSearchQuery.trim()) return true;
        const fullName = `${c.firstName} ${c.fatherName} ${c.grandfatherName}`.toLowerCase();
        return fullName.includes(childSearchQuery.toLowerCase());
      })
    : [];

  const handleAddChild = (childId: string) => {
    if (currentUser) {
      db.addChildToParent(currentUser.id, childId);
      setSelectedChildId(childId);
      onClose();
      confetti({ particleCount: 60, spread: 70 });
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-in fade-in duration-150">
      <div className="relative w-full max-w-lg rounded-3xl border border-white/20 bg-slate-900/95 p-6 text-white shadow-2xl backdrop-blur-2xl">
        <div className="flex items-center justify-between pb-2 mb-3 border-b border-white/10">
          <div>
            <h3 className="text-base sm:text-lg font-black text-white flex items-center gap-2">
              <UserPlus className="w-5 h-5 text-emerald-400" />
              <span>إضافة ابن/ابنة بالبحث الذكي والمطابقة التلقائية</span>
            </h3>
            <p className="text-xs text-indigo-200 mt-0.5">
              مطابقة تلقائية لاسم الأب، اسم الجد، واسم العائلة، ورقم الهاتف
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-white/10 text-slate-400 hover:text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="relative mb-4">
          <input
            type="text"
            value={childSearchQuery}
            onChange={(e) => setChildSearchQuery(e.target.value)}
            placeholder="ابحث بالاسم أو اترك فارغاً لعرض الطلاب المطابقين للعائلة..."
            className="w-full py-2.5 px-4 pr-10 rounded-xl bg-white/10 border border-white/20 text-white text-xs placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-400"
          />
          <Search className="w-4 h-4 absolute right-3.5 top-3 text-slate-400" />
        </div>

        <div className="max-h-64 overflow-y-auto space-y-2 mb-4 pr-1">
          {smartFoundChildren.length === 0 ? (
            <div className="p-8 rounded-2xl bg-white/5 border border-white/10 text-center text-xs text-slate-400">
              لم يتم العثور على طلاب غير مرتبطين مطابقين للبيانات حالياً.
            </div>
          ) : (
            smartFoundChildren.map((ch) => (
              <div
                key={ch.id}
                className="flex items-center justify-between p-3 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 transition"
              >
                <div className="flex items-center gap-3">
                  <img
                    src={ch.avatarUrl}
                    alt={ch.firstName}
                    className="w-10 h-10 rounded-full object-cover border border-emerald-400"
                  />
                  <div>
                    <h4 className="font-bold text-sm text-white">
                      {ch.firstName} {ch.fatherName} {ch.grandfatherName} {ch.greatGrandfatherName}
                    </h4>
                    <p className="text-xs text-emerald-300">
                      مطابقة العائلة • هاتف ولي الأمر: {ch.guardianPhone}
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => handleAddChild(ch.id)}
                  className="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs shadow-md transition flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>ربط بالحساب</span>
                </button>
              </div>
            ))
          )}
        </div>

        <div className="flex justify-end pt-2 border-t border-white/10">
          <button
            onClick={onClose}
            className="py-2 px-5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition"
          >
            إغلاق
          </button>
        </div>
      </div>
    </div>
  );
};
