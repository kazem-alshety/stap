import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import {
  User,
  SchoolSettings,
  SchoolStage,
  SchoolClass,
  Subject,
  Announcement,
  AttendanceRecord,
  LeaveRequest,
  GradeRecord,
  Homework,
  LessonPeriod,
  ExamScheduleItem,
  VideoLesson,
  PastExam,
  SocialPost,
  StoryItem,
  ChatMessage,
  SocialNotification,
  StudentBehaviorRecord,
  UserRole,
  InspirationCenterpieceConfig,
} from '../types';
import { db } from '../services/mockDatabase';

export type AppTab = 'home' | 'messages' | 'social' | 'role_dashboard' | 'student_study' | 'student_games';

interface AppContextType {
  currentUser: User | null;
  setCurrentUser: (user: User | null) => void;
  selectedChildId: string | null;
  setSelectedChildId: (id: string | null) => void;
  selectedChild: User | null;
  activeTab: AppTab;
  setActiveTab: (tab: AppTab) => void;
  
  // Theme & Layout
  theme: 'dark' | 'light';
  toggleTheme: () => void;
  isDrawerOpen: boolean;
  setIsDrawerOpen: (open: boolean) => void;
  isNotificationsOpen: boolean;
  setIsNotificationsOpen: (open: boolean) => void;
  globalStacked: boolean;
  setGlobalStacked: (stacked: boolean) => void;
  toggleGlobalStacked: () => void;

  // Profile Modal
  activeProfileUserId: string | null;
  setActiveProfileUserId: (id: string | null) => void;
  openUserProfile: (id: string) => void;
  closeUserProfile: () => void;

  // Story Viewer Modal
  activeStoryModalId: string | null;
  setActiveStoryModalId: (id: string | null) => void;

  // Biometrics
  isBiometricModalOpen: boolean;
  biometricPromptTitle: string;
  triggerBiometricAuth: (promptTitle: string, onSuccess: () => void) => void;
  closeBiometricModal: () => void;
  confirmBiometricSuccess: () => void;

  // Auth Modals
  isAuthModalOpen: boolean;
  authModalMode: 'login' | 'register';
  openAuthModal: (mode: 'login' | 'register') => void;
  closeAuthModal: () => void;
  loginUser: (user: User) => void;
  logout: () => void;
  switchDemoRole: (role: UserRole) => void;

  // Add Child Modal
  isAddChildModalOpen: boolean;
  setIsAddChildModalOpen: (open: boolean) => void;

  // Database State
  settings: SchoolSettings;
  stages: SchoolStage[];
  classes: SchoolClass[];
  subjects: Subject[];
  users: User[];
  announcements: Announcement[];
  attendance: AttendanceRecord[];
  leaves: LeaveRequest[];
  grades: GradeRecord[];
  homework: Homework[];
  timetable: LessonPeriod[];
  exams: ExamScheduleItem[];
  videos: VideoLesson[];
  pastExams: PastExam[];
  posts: SocialPost[];
  stories: StoryItem[];
  chats: ChatMessage[];
  behaviors: StudentBehaviorRecord[];
  socialNotifications: SocialNotification[];
  refreshSocialNotifications: () => void;

  // Inspiration Centerpiece Config
  inspirationConfig: InspirationCenterpieceConfig;
  updateInspirationConfig: (config: Partial<InspirationCenterpieceConfig>) => void;
  addCustomInspirationImage: (item: { url: string; name: string }) => void;
  deleteCustomInspirationImage: (id: string) => void;

  // Helpers
  unreadNotificationsCount: number;
  readNotificationIds: string[];
  markNotificationAsRead: (id: string) => void;
  markAllNotificationsAsRead: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // Theme state
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    return (localStorage.getItem('app_theme') as 'dark' | 'light') || 'dark';
  });

  useEffect(() => {
    localStorage.setItem('app_theme', theme);
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  // Reactive DB states
  const [settings, setSettings] = useState<SchoolSettings>(() => db.getSettings());
  const [stages, setStages] = useState<SchoolStage[]>(() => db.getStages());
  const [classes, setClasses] = useState<SchoolClass[]>(() => db.getClasses());
  const [subjects, setSubjects] = useState<Subject[]>(() => db.getSubjects());
  const [users, setUsers] = useState<User[]>(() => db.getUsers());
  const [announcements, setAnnouncements] = useState<Announcement[]>(() => db.getAnnouncements());
  const [attendance, setAttendance] = useState<AttendanceRecord[]>(() => db.getAttendance());
  const [leaves, setLeaves] = useState<LeaveRequest[]>(() => db.getLeaves());
  const [grades, setGrades] = useState<GradeRecord[]>(() => db.getGrades());
  const [homework, setHomework] = useState<Homework[]>(() => db.getHomework());
  const [timetable, setTimetable] = useState<LessonPeriod[]>(() => db.getTimetable());
  const [exams, setExams] = useState<ExamScheduleItem[]>(() => db.getExams());
  const [videos, setVideos] = useState<VideoLesson[]>(() => db.getVideos());
  const [pastExams, setPastExams] = useState<PastExam[]>(() => db.getPastExams());
  const [posts, setPosts] = useState<SocialPost[]>(() => db.getPosts());
  const [stories, setStories] = useState<StoryItem[]>(() => db.getStories());
  const [chats, setChats] = useState<ChatMessage[]>(() => db.getChats());
  const [behaviors, setBehaviors] = useState<StudentBehaviorRecord[]>(() => db.getBehaviors());
  const [inspirationConfig, setInspirationConfig] = useState<InspirationCenterpieceConfig>(() =>
    db.getInspirationConfig()
  );

  // Listen to DB updates
  useEffect(() => {
    const unsubscribe = db.subscribe(() => {
      setSettings(db.getSettings());
      setStages(db.getStages());
      setClasses(db.getClasses());
      setSubjects(db.getSubjects());
      setUsers(db.getUsers());
      setAnnouncements(db.getAnnouncements());
      setAttendance(db.getAttendance());
      setLeaves(db.getLeaves());
      setGrades(db.getGrades());
      setHomework(db.getHomework());
      setTimetable(db.getTimetable());
      setExams(db.getExams());
      setVideos(db.getVideos());
      setPastExams(db.getPastExams());
      setPosts(db.getPosts());
      setStories(db.getStories());
      setChats(db.getChats());
      setBehaviors(db.getBehaviors());
      setInspirationConfig(db.getInspirationConfig());
    });
    return unsubscribe;
  }, []);

  // Current logged in user (defaults to Parent Abu Ali for instant richness, or remembers last user)
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const savedUserId = localStorage.getItem('logged_in_user_id');
    if (savedUserId) {
      const found = db.getUserById(savedUserId);
      if (found) return found;
    }
    // Default to Father Abu Ali so parent dashboard is immediately visible
    return db.getUserById('user-parent-abuali') || null;
  });

  // Track parent's selected child
  const [selectedChildId, setSelectedChildId] = useState<string | null>(() => {
    if (currentUser && currentUser.role === 'parent' && currentUser.childrenIds?.length) {
      return currentUser.childrenIds[0];
    }
    return 'user-student-ali';
  });

  // Whenever currentUser changes, align selected child and save user id
  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('logged_in_user_id', currentUser.id);
      if (currentUser.role === 'parent') {
        const children = db.getChildrenForParent(currentUser.id);
        if (children.length > 0) {
          if (!selectedChildId || !children.some((c) => c.id === selectedChildId)) {
            setSelectedChildId(children[0].id);
          }
        } else {
          setSelectedChildId(null);
        }
      }
    } else {
      localStorage.removeItem('logged_in_user_id');
    }
  }, [currentUser]);

  const selectedChild = selectedChildId ? users.find((u) => u.id === selectedChildId) || null : null;

  // Tabs & Navigation
  const [activeTab, setActiveTab] = useState<AppTab>('home');
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [globalStacked, setGlobalStacked] = useState(false);

  const toggleGlobalStacked = () => {
    setGlobalStacked((prev) => !prev);
  };

  // User Profile Modal State
  const [activeProfileUserId, setActiveProfileUserId] = useState<string | null>(null);
  const openUserProfile = (id: string) => setActiveProfileUserId(id);
  const closeUserProfile = () => setActiveProfileUserId(null);

  // Story Viewer Modal
  const [activeStoryModalId, setActiveStoryModalId] = useState<string | null>(null);

  // Social Notifications State
  const [socialNotifications, setSocialNotifications] = useState<SocialNotification[]>(() => {
    return currentUser ? db.getSocialNotifications(currentUser.id) : [];
  });

  const refreshSocialNotifications = () => {
    if (currentUser) {
      setSocialNotifications(db.getSocialNotifications(currentUser.id));
    }
  };

  useEffect(() => {
    if (currentUser) {
      setSocialNotifications(db.getSocialNotifications(currentUser.id));
    }
  }, [currentUser]);

  // Biometrics simulation modal
  const [isBiometricModalOpen, setIsBiometricModalOpen] = useState(false);
  const [biometricPromptTitle, setBiometricPromptTitle] = useState('التحقق بالبصمة');
  const [biometricCallback, setBiometricCallback] = useState<(() => void) | null>(null);

  const triggerBiometricAuth = (promptTitle: string, onSuccess: () => void) => {
    setBiometricPromptTitle(promptTitle);
    setBiometricCallback(() => onSuccess);
    setIsBiometricModalOpen(true);
  };

  const closeBiometricModal = () => {
    setIsBiometricModalOpen(false);
    setBiometricCallback(null);
  };

  const confirmBiometricSuccess = () => {
    if (biometricCallback) {
      biometricCallback();
    }
    closeBiometricModal();
  };

  // Auth Modals
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'register'>('login');
  const [isAddChildModalOpen, setIsAddChildModalOpen] = useState(false);

  const openAuthModal = (mode: 'login' | 'register') => {
    setAuthModalMode(mode);
    setIsAuthModalOpen(true);
  };

  const closeAuthModal = () => {
    setIsAuthModalOpen(false);
  };

  const loginUser = (user: User) => {
    setCurrentUser(user);
    setActiveTab('home');
    closeAuthModal();
  };

  const logout = () => {
    setCurrentUser(null);
    openAuthModal('login');
  };

  // Quick switch role helper for demonstration
  const switchDemoRole = (role: UserRole) => {
    let targetUser: User | undefined;
    switch (role) {
      case 'programmer':
        targetUser = users.find((u) => u.id === 'user-kaz');
        break;
      case 'principal':
        targetUser = users.find((u) => u.id === 'user-principal-ahmed');
        break;
      case 'teacher':
        targetUser = users.find((u) => u.id === 'user-teacher-sarah');
        break;
      case 'parent':
        targetUser = users.find((u) => u.id === 'user-parent-abuali');
        break;
      case 'student':
        targetUser = users.find((u) => u.id === 'user-student-ali');
        break;
    }

    if (targetUser) {
      setCurrentUser(targetUser);
      setActiveTab('home');
    }
  };

  // Notifications read tracking
  const [readNotificationIds, setReadNotificationIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('read_notification_ids');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const markNotificationAsRead = (id: string) => {
    setReadNotificationIds((prev) => {
      if (prev.includes(id)) return prev;
      const updated = [...prev, id];
      localStorage.setItem('read_notification_ids', JSON.stringify(updated));
      return updated;
    });
  };

  const markAllNotificationsAsRead = () => {
    const allIds = [
      ...announcements.map((a) => a.id),
      ...homework.map((h) => h.id),
      ...exams.map((e) => e.id),
      'all_urgent_read_marker',
    ];
    setReadNotificationIds(allIds);
    localStorage.setItem('read_notification_ids', JSON.stringify(allIds));
  };

  const unreadNotificationsCount = readNotificationIds.includes('all_urgent_read_marker')
    ? 0
    : announcements.filter(
        (a) => a.isUrgent && !readNotificationIds.includes(a.id)
      ).length;

  // Inspiration Centerpiece Handlers
  const updateInspirationConfig = (config: Partial<InspirationCenterpieceConfig>) => {
    const updated = db.updateInspirationConfig(config);
    setInspirationConfig(updated);
  };

  const addCustomInspirationImage = (item: { url: string; name: string }) => {
    const updated = db.addCustomInspirationImage(item);
    setInspirationConfig(updated);
  };

  const deleteCustomInspirationImage = (id: string) => {
    const updated = db.deleteCustomInspirationImage(id);
    setInspirationConfig(updated);
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        setCurrentUser,
        selectedChildId,
        setSelectedChildId,
        selectedChild,
        activeTab,
        setActiveTab,
        theme,
        toggleTheme,
        isDrawerOpen,
        setIsDrawerOpen,
        isNotificationsOpen,
        setIsNotificationsOpen,
        globalStacked,
        setGlobalStacked,
        toggleGlobalStacked,
        activeProfileUserId,
        setActiveProfileUserId,
        openUserProfile,
        closeUserProfile,
        activeStoryModalId,
        setActiveStoryModalId,
        isBiometricModalOpen,
        biometricPromptTitle,
        triggerBiometricAuth,
        closeBiometricModal,
        confirmBiometricSuccess,
        isAuthModalOpen,
        authModalMode,
        openAuthModal,
        closeAuthModal,
        loginUser,
        logout,
        switchDemoRole,
        isAddChildModalOpen,
        setIsAddChildModalOpen,
        settings,
        stages,
        classes,
        subjects,
        users,
        announcements,
        attendance,
        leaves,
        grades,
        homework,
        timetable,
        exams,
        videos,
        pastExams,
        posts,
        stories,
        chats,
        behaviors,
        socialNotifications,
        refreshSocialNotifications,
        inspirationConfig,
        updateInspirationConfig,
        addCustomInspirationImage,
        deleteCustomInspirationImage,
        unreadNotificationsCount,
        readNotificationIds,
        markNotificationAsRead,
        markAllNotificationsAsRead,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
