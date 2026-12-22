import React from 'react';
import {
  Home,
  MessageCircle,
  Globe,
  Users,
  BookOpen,
  Gamepad2,
  HeartHandshake,
  Briefcase,
  Shield,
  Cpu,
} from 'lucide-react';
import { useApp, AppTab } from '../../context/AppContext';

export const BottomBar: React.FC = () => {
  const { activeTab, setActiveTab, currentUser } = useApp();

  const isStudent = currentUser?.role === 'student';
  const role = currentUser?.role || 'parent';

  // Role tab details
  const getRoleTabConfig = () => {
    switch (role) {
      case 'parent':
        return {
          id: 'role_dashboard' as AppTab,
          label: 'متابعة الابن',
          icon: HeartHandshake,
        };
      case 'teacher':
        return {
          id: 'role_dashboard' as AppTab,
          label: 'إدارة الطلاب',
          icon: Briefcase,
        };
      case 'principal':
        return {
          id: 'role_dashboard' as AppTab,
          label: 'إدارة المدرسة',
          icon: Shield,
        };
      case 'programmer':
        return {
          id: 'role_dashboard' as AppTab,
          label: 'لوحة السيادة',
          icon: Cpu,
        };
      default:
        return null;
    }
  };

  const roleTab = getRoleTabConfig();

  return (
    <nav className="fixed bottom-0 inset-x-0 z-40 px-2 sm:px-4 pointer-events-auto">
      {/* Sleek Ultra-Compact Bottom Bar touching the bottom edge with rounded-t corners */}
      <div className="mx-auto max-w-xl rounded-t-2xl sm:rounded-t-3xl border-t border-x border-white/20 bg-slate-900/95 px-2 py-1 shadow-[0_-8px_30px_rgba(0,0,0,0.5)] backdrop-blur-2xl transition-all">
        <div className="flex items-center justify-around gap-1">
          {/* 1. Home Button */}
          <button
            onClick={() => setActiveTab('home')}
            className={`flex flex-col items-center py-0.5 px-2 rounded-xl transition-all duration-150 ${
              activeTab === 'home'
                ? 'bg-indigo-500/25 text-indigo-400 font-bold scale-105 border border-indigo-500/30'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Home className="w-4 h-4 mb-0.5" />
            <span className="text-[9px]">الرئيسية</span>
          </button>

          {/* 2. Messages Button */}
          <button
            onClick={() => setActiveTab('messages')}
            className={`flex flex-col items-center py-0.5 px-2 rounded-xl transition-all duration-150 ${
              activeTab === 'messages'
                ? 'bg-indigo-500/25 text-indigo-400 font-bold scale-105 border border-indigo-500/30'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <MessageCircle className="w-4 h-4 mb-0.5" />
            <span className="text-[9px]">الرسائل</span>
          </button>

          {/* 3. Social Media Button (Globe only with app theme color) */}
          <button
            onClick={() => setActiveTab('social')}
            className={`flex flex-col items-center py-0.5 px-2 rounded-xl transition-all duration-150 ${
              activeTab === 'social'
                ? 'bg-cyan-500/25 text-cyan-400 font-bold scale-105 border border-cyan-500/30'
                : 'text-slate-400 hover:text-slate-200'
            }`}
            title="السوشيال والمجتمع المدرسي"
          >
            <Globe className="w-4 h-4 mb-0.5" />
            <span className="text-[9px]">السوشيال</span>
          </button>

          {/* 4. For Student: TWO Dedicated Buttons */}
          {isStudent ? (
            <>
              {/* Student Button 1: Study Hub */}
              <button
                onClick={() => setActiveTab('student_study')}
                className={`flex flex-col items-center py-0.5 px-2 rounded-xl transition-all duration-150 ${
                  activeTab === 'student_study'
                    ? 'bg-cyan-500/25 text-cyan-400 font-bold scale-105 border border-cyan-500/30'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <BookOpen className="w-4 h-4 mb-0.5" />
                <span className="text-[9px]">الشروحات</span>
              </button>

              {/* Student Button 2: Mind Refreshing Games */}
              <button
                onClick={() => setActiveTab('student_games')}
                className={`flex flex-col items-center py-0.5 px-2 rounded-xl transition-all duration-150 ${
                  activeTab === 'student_games'
                    ? 'bg-amber-500/25 text-amber-400 font-bold scale-105 border border-amber-500/30'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Gamepad2 className="w-4 h-4 mb-0.5" />
                <span className="text-[9px]">ألعاب العقل</span>
              </button>
            </>
          ) : (
            /* Other Roles: Dedicated Button */
            roleTab && (
              <button
                onClick={() => setActiveTab(roleTab.id)}
                className={`flex flex-col items-center py-0.5 px-2 rounded-xl transition-all duration-150 ${
                  activeTab === roleTab.id
                    ? 'bg-emerald-500/25 text-emerald-400 font-bold scale-105 border border-emerald-500/30'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <roleTab.icon className="w-4 h-4 mb-0.5" />
                <span className="text-[9px] whitespace-nowrap">{roleTab.label}</span>
              </button>
            )
          )}
        </div>
      </div>
    </nav>
  );
};
