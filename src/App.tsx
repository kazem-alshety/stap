import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { TopBar } from './components/common/TopBar';
import { BottomBar } from './components/common/BottomBar';
import { SubTopMarquee } from './components/common/SubTopMarquee';
import { DrawerMenu } from './components/common/DrawerMenu';
import { NotificationsModal } from './components/common/NotificationsModal';
import { BiometricModal } from './components/common/BiometricModal';
import { AuthModal } from './components/auth/AuthModal';
import { AddChildModal } from './components/parent/AddChildModal';
import { UserProfileModal } from './components/common/UserProfileModal';
import { GlobalStoryViewerModal } from './components/common/GlobalStoryViewerModal';
import { OfflineIndicator } from './components/common/OfflineIndicator';

// Role Dashboards & Tab Views
import { ParentDashboard } from './components/parent/ParentDashboard';
import { StudentHome } from './components/student/StudentHome';
import { StudentStudyHub } from './components/student/StudentStudyHub';
import { StudentMindGames } from './components/student/StudentMindGames';
import { TeacherDashboard } from './components/teacher/TeacherDashboard';
import { PrincipalDashboard } from './components/principal/PrincipalDashboard';
import { ProgrammerDashboard } from './components/programmer/ProgrammerDashboard';
import { SocialFeed } from './components/social/SocialFeed';
import { MessagesView } from './components/chat/MessagesView';

const AppContent: React.FC = () => {
  const { currentUser, activeTab, theme, isAddChildModalOpen, setIsAddChildModalOpen } = useApp();

  // Render content based on activeTab and currentUser role
  const renderMainView = () => {
    // 1. Messages Tab
    if (activeTab === 'messages') {
      return <MessagesView />;
    }

    // 2. Social Media Tab (Instagram style)
    if (activeTab === 'social') {
      return <SocialFeed />;
    }

    // 3. Student Dedicated Button 1: Study Hub (YouTube videos, Homework, Past Exams)
    if (activeTab === 'student_study') {
      return <StudentStudyHub />;
    }

    // 4. Student Dedicated Button 2: Mind Refreshing Games
    if (activeTab === 'student_games') {
      return <StudentMindGames />;
    }

    // 5. Dedicated Role Dashboard Tab (Father, Teacher, Principal, Programmer)
    if (activeTab === 'role_dashboard') {
      switch (currentUser?.role) {
        case 'parent':
          return <ParentDashboard />;
        case 'teacher':
          return <TeacherDashboard />;
        case 'principal':
          return <PrincipalDashboard />;
        case 'programmer':
          return <ProgrammerDashboard />;
        default:
          return <ParentDashboard />;
      }
    }

    // 6. Home Tab (default) - Role specific Home
    switch (currentUser?.role) {
      case 'student':
        return <StudentHome />;
      case 'parent':
        return <ParentDashboard />;
      case 'teacher':
        return <TeacherDashboard />;
      case 'principal':
        return <PrincipalDashboard />;
      case 'programmer':
        return <ProgrammerDashboard />;
      default:
        return <ParentDashboard />;
    }
  };

  return (
    <div
      className={`min-h-screen relative overflow-x-hidden transition-colors duration-300 ${
        theme === 'dark'
          ? 'bg-slate-950 text-slate-100'
          : 'bg-gradient-to-br from-slate-100 via-indigo-50/40 to-slate-100 text-slate-800'
      }`}
    >
      {/* Dynamic Saturated Ambient Glow Orbs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute -top-40 -right-40 w-96 h-96 rounded-full bg-indigo-600/20 blur-[120px]" />
        <div className="absolute top-1/3 -left-40 w-96 h-96 rounded-full bg-emerald-600/15 blur-[120px]" />
        <div className="absolute -bottom-40 right-1/4 w-96 h-96 rounded-full bg-pink-600/15 blur-[120px]" />
      </div>

      <div className="relative z-10 flex flex-col min-h-screen">
        {/* Sticky Top Bar */}
        <header className="sticky top-0 z-40 bg-slate-950/85 dark:bg-slate-950/90 backdrop-blur-xl border-b border-white/5 pointer-events-auto shadow-sm">
          <TopBar onOpenAddChildModal={() => setIsAddChildModalOpen(true)} />
        </header>

        {/* شريط الإعمام والتبليغات: يأخذ مساحته الخاصة بالكامل في تدفق الصفحة ولا يغطي أو يظهر أمام التطبيقات */}
        <div className="w-full">
          <SubTopMarquee />
        </div>

        {/* Main Content Area - naturally flows below the announcements bar with clean padding */}
        <main className="flex-1 max-w-5xl w-full mx-auto px-3 pt-2 sm:pt-3 pb-20">
          {renderMainView()}
        </main>

        {/* Floating Detached Semi-Rounded Bottom Bar */}
        <BottomBar />

        {/* Slide-over Drawer Menu */}
        <DrawerMenu />

        {/* Notifications Modal */}
        <NotificationsModal />

        {/* Biometric Fingerprint Scanner Simulation Modal */}
        <BiometricModal />

        {/* Authentication Modal (Login / Register) */}
        <AuthModal />

        {/* Add Child Modal */}
        <AddChildModal
          isOpen={isAddChildModalOpen}
          onClose={() => setIsAddChildModalOpen(false)}
        />

        {/* Universal User Profile & Anonymous Rose Gift Modal */}
        <UserProfileModal />

        {/* Universal Global Story Viewer Modal */}
        <GlobalStoryViewerModal />

        {/* PWA Offline Connectivity Indicator */}
        <OfflineIndicator />
      </div>
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
