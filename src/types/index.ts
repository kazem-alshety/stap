export type UserRole = 'student' | 'teacher' | 'parent' | 'principal' | 'programmer';

export type AccountStatus = 'approved' | 'pending' | 'rejected';

export interface User {
  id: string;
  role: UserRole;
  username?: string;
  phoneNumber: string;
  password?: string;
  status: AccountStatus;
  
  // 4-part name
  firstName: string;
  fatherName: string;
  grandfatherName: string;
  greatGrandfatherName: string;
  
  // Mother's 3-part name
  motherName: string;
  motherFatherName: string;
  motherGrandfatherName: string;
  
  // Guardian contact & birthdate
  guardianPhone: string;
  birthDate: string;
  
  avatarUrl: string;
  createdAt: string;

  // Specific to students
  stageId?: string;
  classId?: string;
  section?: string; // 'أ' | 'ب' | 'ج' | 'د'
  parentId?: string;

  // Specific to teachers
  specialization?: string;
  subjectIds?: string[];
  classIds?: string[];
  rosesCount?: number;

  // Specific to parents
  childrenIds?: string[];

  // Favorited contacts in chats
  favoriteContactIds?: string[];

  // Users who gave a rose to this profile (for 1 rose limit toggle)
  roseGivers?: string[];

  // Blocked users
  blockedUserIds?: string[];
}

export interface SchoolStage {
  id: string;
  name: string; // e.g. "المرحلة الابتدائية", "المرحلة المتوسطة", "المرحلة الإعدادية", "المرحلة الجامعية"
}

export interface SchoolClass {
  id: string;
  stageId: string;
  name: string; // e.g. "الصف الأول", "الصف الثاني", "الصف الثالث"
  sections: string[]; // ['أ', 'ب', 'ج', 'د']
}

export interface Subject {
  id: string;
  name: string;
  code: string;
  color: string;
  iconName?: string;
}

export interface AttendanceRecord {
  id: string;
  studentId: string;
  date: string;
  subjectId?: string;
  classId: string;
  section: string;
  status: 'present' | 'absent' | 'excused'; // حاضر | غائب | مجاز
  teacherId: string;
  note?: string;
  isOfficialLeave?: boolean; // Approved by principal
}

export interface LeaveRequest {
  id: string;
  studentId: string;
  studentName: string;
  parentId: string;
  parentName: string;
  parentPhone: string;
  startDate: string;
  endDate: string;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  biometricConfirmed: boolean;
  biometricTimestamp: string;
  reviewedByPrincipalId?: string;
  reviewDate?: string;
}

export interface GradeRecord {
  id: string;
  studentId: string;
  subjectId: string;
  dailyScore: number; // Max 20 or 100
  monthlyScore: number;
  finalScore: number;
  participationsScore: number;
  teacherId: string;
  updatedAt: string;
}

export interface Homework {
  id: string;
  teacherId: string;
  teacherName: string;
  subjectId: string;
  subjectName: string;
  classId: string;
  className: string;
  section: string;
  title: string;
  description: string;
  imageUrl?: string;
  dueDate: string;
  createdAt: string;
  completedStudentIds?: string[]; // IDs of students who completed it
}

export interface LessonPeriod {
  id: string;
  dayOfWeek: number; // 0 = Sunday, 1 = Monday, ..., 4 = Thursday
  periodNumber: number; // 1 to 6
  time: string; // "08:00 - 08:45"
  classId: string;
  section: string;
  subjectId: string;
  teacherId: string;
}

export interface Announcement {
  id: string;
  authorId: string;
  authorName: string;
  authorRole: UserRole;
  targetAudience: 'all' | 'parents' | 'teachers' | 'students';
  title: string;
  content: string;
  isUrgent: boolean;
  createdAt: string;
}

export interface ExamScheduleItem {
  id: string;
  type: 'monthly' | 'final';
  stageId: string;
  classId: string;
  subjectId: string;
  date: string;
  time: string;
  hallName: string;
  notes?: string;
}

export interface VideoLesson {
  id: string;
  teacherId: string;
  teacherName: string;
  subjectId: string;
  subjectName: string;
  classId: string;
  section: string;
  title: string;
  youtubeUrl: string;
  youtubeVideoId: string;
  description: string;
  duration?: string;
  createdAt: string;
}

export interface PastExam {
  id: string;
  teacherId: string;
  teacherName: string;
  subjectId: string;
  subjectName: string;
  classId: string;
  year: string; // e.g. "2023 - 2024"
  round: 'الدور الأول' | 'الدور الثاني' | 'تمهيدي';
  title: string;
  questionText?: string;
  imageUrl?: string;
  createdAt: string;
}

export interface SocialPost {
  id: string;
  authorId: string;
  authorName: string;
  authorRole: UserRole;
  authorAvatar: string;
  audience: 'general' | 'staff_and_parents'; // General (students can see) or Staff & Parents only
  caption: string;
  imageUrl?: string;
  likes: string[]; // User IDs who liked
  comments: {
    id: string;
    authorId: string;
    authorName: string;
    text: string;
    createdAt: string;
  }[];
  createdAt: string;
}

export interface StoryItem {
  id: string;
  authorId: string;
  authorName: string;
  authorAvatar: string;
  mediaUrl: string;
  caption?: string;
  hasSeen?: boolean;
  likes?: string[]; // IDs of users who liked the story
  createdAt?: string;
  expiresAt?: string;
  durationLabel?: string;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  receiverId: string;
  text: string;
  timestamp: string;
  date?: string; // Formatted date e.g. "17/10/2024" or "17 تشرين الأول"
  isRead: boolean;
  status?: 'delivered' | 'pending'; // 'pending' = لم تصل بعد ويمكن حذفها
  mediaType?: 'text' | 'image' | 'voice' | 'file' | 'post';
  mediaUrl?: string;
  fileName?: string;
  voiceDuration?: string;
  sharedPost?: SocialPost;
}

export interface SocialNotification {
  id: string;
  recipientId: string;
  actorId: string;
  actorName: string;
  actorAvatar: string;
  type: 'like_post' | 'comment_post' | 'like_story';
  targetId: string;
  targetPreview?: string;
  createdAt: string;
  isRead: boolean;
}

export interface StudentBehaviorRecord {
  id: string;
  studentId: string;
  date: string;
  type: 'positive' | 'warning' | 'disciplinary';
  title: string;
  description: string;
  recordedByTeacherName: string;
}

export interface SchoolSettings {
  schoolName: string;
  logoUrl?: string;
  academicYear: string;
  generalPlanNotes: string;
}

export interface CustomInspirationImage {
  id: string;
  url: string;
  name: string;
  addedAt?: string;
}

export interface InspirationCenterpieceConfig {
  enabled: boolean;
  imageUrl: string;
  title: string;
  subtitle: string;
  quoteAuthor: string;
  opacity: number;
  animationType: string;
  glowColor: string;
  vignetteEffect: boolean;
  customUploadedImages: CustomInspirationImage[];
}
