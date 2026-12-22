import {
  User,
  SchoolStage,
  SchoolClass,
  Subject,
  AttendanceRecord,
  LeaveRequest,
  GradeRecord,
  Homework,
  LessonPeriod,
  Announcement,
  ExamScheduleItem,
  VideoLesson,
  PastExam,
  SocialPost,
  StoryItem,
  ChatMessage,
  SocialNotification,
  StudentBehaviorRecord,
  SchoolSettings,
  InspirationCenterpieceConfig,
  CustomInspirationImage,
} from '../types';

const STORAGE_KEYS = {
  SETTINGS: 'school_settings',
  USERS: 'school_users',
  STAGES: 'school_stages',
  CLASSES: 'school_classes',
  SUBJECTS: 'school_subjects',
  ATTENDANCE: 'school_attendance',
  LEAVES: 'school_leaves',
  GRADES: 'school_grades',
  HOMEWORK: 'school_homework',
  TIMETABLE: 'school_timetable',
  ANNOUNCEMENTS: 'school_announcements',
  EXAMS: 'school_exams',
  VIDEOS: 'school_videos',
  PAST_EXAMS: 'school_past_exams',
  POSTS: 'school_posts',
  STORIES: 'school_stories',
  CHATS: 'school_chats',
  BEHAVIORS: 'school_behaviors',
  SOCIAL_NOTIFICATIONS: 'school_social_notifications',
  INSPIRATION_CONFIG: 'school_inspiration_config',
};

const initialInspirationConfig: InspirationCenterpieceConfig = {
  enabled: true,
  imageUrl: 'https://images.unsplash.com/photo-1577896851231-70ef18881754?w=800&auto=format&fit=crop&q=80',
  title: '«اطلبوا العلم ولو في الصين، فإن طلب العلم فريضة»',
  subtitle: 'كل حرف ومعادلة تدونها اليوم، تبني بها مجداً وحضارة للغد.. انطلق نحو قمم التفوق!',
  quoteAuthor: 'الحكمة وبصيرة العلماء',
  opacity: 0.85,
  animationType: 'floating',
  glowColor: 'amber',
  vignetteEffect: true,
  customUploadedImages: [
    {
      id: 'preset-1',
      url: 'https://images.unsplash.com/photo-1577896851231-70ef18881754?w=800&auto=format&fit=crop&q=80',
      name: 'معلم وطلاب في الفصل المشرق',
      addedAt: '2024-10-01',
    },
    {
      id: 'preset-2',
      url: 'https://images.unsplash.com/photo-1509062522246-3755977927d7?w=800&auto=format&fit=crop&q=80',
      name: 'قراءة واكتشاف في رحاب المعرفة',
      addedAt: '2024-10-01',
    },
    {
      id: 'preset-3',
      url: 'https://images.unsplash.com/photo-1580582932707-520aed937b7b?w=800&auto=format&fit=crop&q=80',
      name: 'صرح المدرسة وطابور الصباح',
      addedAt: '2024-10-01',
    },
  ],
};

// Initial Seed Data
const initialSettings: SchoolSettings = {
  schoolName: 'ثانوية النخبة النموذجية الأهلية',
  academicYear: '2024 - 2025',
  generalPlanNotes: 'الخطة السنوية تهدف لتطوير مهارات التفكير النقدي والتحصيل العلمي المتقدم مع ربط ولي الأمر بالعملية التعليمية إلكترونياً.',
};

const initialStages: SchoolStage[] = [
  { id: 'stage-primary', name: 'المرحلة الابتدائية' },
  { id: 'stage-middle', name: 'المرحلة المتوسطة' },
  { id: 'stage-high', name: 'المرحلة الإعدادية' },
  { id: 'stage-uni', name: 'المرحلة الجامعية' },
];

const initialClasses: SchoolClass[] = [
  { id: 'class-1', stageId: 'stage-middle', name: 'الصف الأول', sections: ['أ', 'ب', 'ج', 'د'] },
  { id: 'class-2', stageId: 'stage-middle', name: 'الصف الثاني', sections: ['أ', 'ب', 'ج'] },
  { id: 'class-3', stageId: 'stage-middle', name: 'الصف الثالث', sections: ['أ', 'ب'] },
  { id: 'class-4', stageId: 'stage-high', name: 'الرابع العلمي', sections: ['أ', 'ب'] },
  { id: 'class-5', stageId: 'stage-high', name: 'الخامس العلمي', sections: ['أ', 'ب'] },
  { id: 'class-6', stageId: 'stage-high', name: 'السادس العلمي', sections: ['أ', 'ب'] },
];

const initialSubjects: Subject[] = [
  { id: 'sub-math', name: 'الرياضيات', code: 'MATH', color: 'from-amber-500 to-orange-600' },
  { id: 'sub-physics', name: 'الفيزياء', code: 'PHYS', color: 'from-blue-600 to-cyan-500' },
  { id: 'sub-chem', name: 'الكيمياء', code: 'CHEM', color: 'from-emerald-500 to-teal-600' },
  { id: 'sub-bio', name: 'الأحياء', code: 'BIO', color: 'from-green-600 to-lime-600' },
  { id: 'sub-arabic', name: 'اللغة العربية', code: 'ARAB', color: 'from-indigo-600 to-purple-600' },
  { id: 'sub-english', name: 'اللغة الإنجليزية', code: 'ENG', color: 'from-rose-500 to-pink-600' },
  { id: 'sub-islamic', name: 'التربية الإسلامية', code: 'ISLM', color: 'from-teal-600 to-emerald-700' },
  { id: 'sub-computer', name: 'الحاسوب والذكاء الاصطناعي', code: 'COMP', color: 'from-violet-600 to-fuchsia-600' },
];

const initialUsers: User[] = [
  // 1. Super Programmer / Master Admin: Kaz
  {
    id: 'user-kaz',
    role: 'programmer',
    username: 'kaz',
    password: 'kaz665102',
    phoneNumber: '07700000000',
    status: 'approved',
    firstName: 'prog',
    fatherName: 'مبرمج',
    grandfatherName: 'النظام',
    greatGrandfatherName: 'الرئيسي',
    motherName: 'مريم',
    motherFatherName: 'حسن',
    motherGrandfatherName: 'عمر',
    guardianPhone: '07700000000',
    birthDate: '1998-05-15',
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    createdAt: '2024-01-01',
  },
  // 2. Principal: Dr. Ahmed
  {
    id: 'user-principal-ahmed',
    role: 'principal',
    username: 'principal',
    password: '123',
    phoneNumber: '07701112233',
    status: 'approved',
    firstName: 'أحمد',
    fatherName: 'عبدالرحيم',
    grandfatherName: 'الخالد',
    greatGrandfatherName: 'الحسني',
    motherName: 'فاطمة',
    motherFatherName: 'سلمان',
    motherGrandfatherName: 'الداود',
    guardianPhone: '07701112233',
    birthDate: '1975-03-20',
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    createdAt: '2024-01-10',
  },
  // 3. Teachers:
  {
    id: 'user-teacher-sarah',
    role: 'teacher',
    username: 'sarah',
    password: '123',
    phoneNumber: '07702223344',
    status: 'approved',
    firstName: 'سارة',
    fatherName: 'محمود',
    grandfatherName: 'حسن',
    greatGrandfatherName: 'السامرائي',
    motherName: 'سعاد',
    motherFatherName: 'خليل',
    motherGrandfatherName: 'العاني',
    guardianPhone: '07702223344',
    birthDate: '1989-08-14',
    avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
    specialization: 'أستاذة الرياضيات',
    subjectIds: ['sub-math'],
    classIds: ['class-1', 'class-2'],
    rosesCount: 148,
    createdAt: '2024-01-15',
  },
  {
    id: 'user-teacher-mustafa',
    role: 'teacher',
    username: 'mustafa',
    password: '123',
    phoneNumber: '07703334455',
    status: 'approved',
    firstName: 'مصطفى',
    fatherName: 'كمال الدين',
    grandfatherName: 'الهاشمي',
    greatGrandfatherName: 'الجعفري',
    motherName: 'زينب',
    motherFatherName: 'هادي',
    motherGrandfatherName: 'الباقر',
    guardianPhone: '07703334455',
    birthDate: '1984-11-03',
    avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
    specialization: 'أستاذ الفيزياء والكيمياء',
    subjectIds: ['sub-physics', 'sub-chem'],
    classIds: ['class-1', 'class-3'],
    rosesCount: 96,
    createdAt: '2024-01-18',
  },
  // 4. Parents:
  {
    id: 'user-parent-abuali',
    role: 'parent',
    username: 'abuali',
    password: '123',
    phoneNumber: '07704445566',
    status: 'approved',
    firstName: 'محمد',
    fatherName: 'كاظم',
    grandfatherName: 'الربيعي',
    greatGrandfatherName: 'اللامي',
    motherName: 'خديجة',
    motherFatherName: 'حميد',
    motherGrandfatherName: 'الزبيدي',
    guardianPhone: '07704445566',
    birthDate: '1980-04-12',
    avatarUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80',
    childrenIds: ['user-student-ali', 'user-student-zainab', 'user-student-hussein'],
    createdAt: '2024-02-01',
  },
  {
    id: 'user-parent-hassan',
    role: 'parent',
    username: 'hassan',
    password: '123',
    phoneNumber: '07705556677',
    status: 'approved',
    firstName: 'حسن',
    fatherName: 'جاسم',
    grandfatherName: 'العبيدي',
    greatGrandfatherName: 'التميمي',
    motherName: 'نوال',
    motherFatherName: 'عبدالأمير',
    motherGrandfatherName: 'الصالح',
    guardianPhone: '07705556677',
    birthDate: '1982-09-25',
    avatarUrl: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&auto=format&fit=crop&q=80',
    childrenIds: ['user-student-noor'],
    createdAt: '2024-02-05',
  },
  // 5. Students:
  {
    id: 'user-student-ali',
    role: 'student',
    username: 'ali',
    password: '123',
    phoneNumber: '07707778899',
    status: 'approved',
    firstName: 'علي',
    fatherName: 'محمد',
    grandfatherName: 'كاظم',
    greatGrandfatherName: 'الربيعي',
    motherName: 'مروة',
    motherFatherName: 'عدنان',
    motherGrandfatherName: 'العزاوي',
    guardianPhone: '07704445566',
    birthDate: '2010-06-18',
    avatarUrl: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80',
    stageId: 'stage-middle',
    classId: 'class-1',
    section: 'أ',
    parentId: 'user-parent-abuali',
    createdAt: '2024-02-02',
  },
  {
    id: 'user-student-zainab',
    role: 'student',
    username: 'zainab',
    password: '123',
    phoneNumber: '07708889900',
    status: 'approved',
    firstName: 'زينب',
    fatherName: 'محمد',
    grandfatherName: 'كاظم',
    greatGrandfatherName: 'الربيعي',
    motherName: 'مروة',
    motherFatherName: 'عدنان',
    motherGrandfatherName: 'العزاوي',
    guardianPhone: '07704445566',
    birthDate: '2009-02-10',
    avatarUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80',
    stageId: 'stage-middle',
    classId: 'class-2',
    section: 'ب',
    parentId: 'user-parent-abuali',
    createdAt: '2024-02-02',
  },
  {
    id: 'user-student-hussein',
    role: 'student',
    username: 'hussein',
    password: '123',
    phoneNumber: '07706665544',
    status: 'approved',
    firstName: 'حسين',
    fatherName: 'محمد',
    grandfatherName: 'كاظم',
    greatGrandfatherName: 'الربيعي',
    motherName: 'مروة',
    motherFatherName: 'عدنان',
    motherGrandfatherName: 'العزاوي',
    guardianPhone: '07704445566',
    birthDate: '2012-11-20',
    avatarUrl: 'https://images.unsplash.com/photo-1543610892-0b1f7e6d8ac1?w=150&auto=format&fit=crop&q=80',
    stageId: 'stage-primary',
    classId: 'class-1',
    section: 'ج',
    parentId: 'user-parent-abuali',
    createdAt: '2024-02-02',
  },
  {
    id: 'user-student-noor',
    role: 'student',
    username: 'noor',
    password: '123',
    phoneNumber: '07709990011',
    status: 'approved',
    firstName: 'نور',
    fatherName: 'حسن',
    grandfatherName: 'جاسم',
    greatGrandfatherName: 'العبيدي',
    motherName: 'سناء',
    motherFatherName: 'فالح',
    motherGrandfatherName: 'الساعدي',
    guardianPhone: '07705556677',
    birthDate: '2010-09-04',
    avatarUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80',
    stageId: 'stage-middle',
    classId: 'class-1',
    section: 'أ',
    parentId: 'user-parent-hassan',
    createdAt: '2024-02-06',
  },
  // Pending accounts awaiting approval
  {
    id: 'user-pending-teacher',
    role: 'teacher',
    username: 'prof_kareem',
    phoneNumber: '07706667788',
    status: 'pending',
    firstName: 'كريم',
    fatherName: 'صباح',
    grandfatherName: 'الجابري',
    greatGrandfatherName: 'المنصوري',
    motherName: 'منى',
    motherFatherName: 'شريف',
    motherGrandfatherName: 'الفتلاوي',
    guardianPhone: '07706667788',
    birthDate: '1987-01-20',
    avatarUrl: 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=150&auto=format&fit=crop&q=80',
    specialization: 'أستاذ اللغة الإنجليزية',
    subjectIds: ['sub-english'],
    classIds: ['class-1'],
    createdAt: '2024-03-01',
  },
  {
    id: 'user-pending-principal',
    role: 'principal',
    username: 'principal_bassim',
    phoneNumber: '07701234999',
    status: 'pending',
    firstName: 'باسم',
    fatherName: 'ناظم',
    grandfatherName: 'الموسوي',
    greatGrandfatherName: 'العلوي',
    motherName: 'بتول',
    motherFatherName: 'صادق',
    motherGrandfatherName: 'المرعشي',
    guardianPhone: '07701234999',
    birthDate: '1972-07-11',
    avatarUrl: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=150&auto=format&fit=crop&q=80',
    createdAt: '2024-03-02',
  },
];

const initialGrades: GradeRecord[] = [
  {
    id: 'gr-1',
    studentId: 'user-student-ali',
    subjectId: 'sub-math',
    dailyScore: 19,
    monthlyScore: 94,
    finalScore: 96,
    participationsScore: 98,
    teacherId: 'user-teacher-sarah',
    updatedAt: '2024-03-15',
  },
  {
    id: 'gr-2',
    studentId: 'user-student-ali',
    subjectId: 'sub-physics',
    dailyScore: 18,
    monthlyScore: 91,
    finalScore: 92,
    participationsScore: 90,
    teacherId: 'user-teacher-mustafa',
    updatedAt: '2024-03-14',
  },
  {
    id: 'gr-3',
    studentId: 'user-student-ali',
    subjectId: 'sub-chem',
    dailyScore: 17,
    monthlyScore: 88,
    finalScore: 89,
    participationsScore: 85,
    teacherId: 'user-teacher-mustafa',
    updatedAt: '2024-03-14',
  },
  {
    id: 'gr-4',
    studentId: 'user-student-ali',
    subjectId: 'sub-arabic',
    dailyScore: 20,
    monthlyScore: 97,
    finalScore: 98,
    participationsScore: 100,
    teacherId: 'user-teacher-sarah',
    updatedAt: '2024-03-12',
  },
  // Zainab
  {
    id: 'gr-5',
    studentId: 'user-student-zainab',
    subjectId: 'sub-math',
    dailyScore: 20,
    monthlyScore: 98,
    finalScore: 99,
    participationsScore: 100,
    teacherId: 'user-teacher-sarah',
    updatedAt: '2024-03-15',
  },
];

const initialLeaves: LeaveRequest[] = [
  {
    id: 'leave-1',
    studentId: 'user-student-ali',
    studentName: 'علي محمد كاظم الربيعي',
    parentId: 'user-parent-abuali',
    parentName: 'محمد كاظم الربيعي',
    parentPhone: '07704445566',
    startDate: '2024-10-06',
    endDate: '2024-10-07',
    reason: 'إجازة مرضية - مراجعة طبيب الأسنان وإجراء فحص طبي',
    status: 'approved',
    biometricConfirmed: true,
    biometricTimestamp: '2024-10-05 10:14:32',
    reviewedByPrincipalId: 'user-principal-ahmed',
    reviewDate: '2024-10-05 11:00:00',
  },
];

const initialAttendance: AttendanceRecord[] = [
  {
    id: 'att-1',
    studentId: 'user-student-ali',
    date: '2024-10-05',
    classId: 'class-1',
    section: 'أ',
    status: 'present',
    teacherId: 'user-teacher-sarah',
    note: 'حضور مبكر ومشاركة ممتازة في حصة الرياضيات',
  },
  {
    id: 'att-2',
    studentId: 'user-student-noor',
    date: '2024-10-05',
    classId: 'class-1',
    section: 'أ',
    status: 'present',
    teacherId: 'user-teacher-sarah',
    note: 'حاضر',
  },
  {
    id: 'att-3',
    studentId: 'user-student-ali',
    date: '2024-10-06',
    classId: 'class-1',
    section: 'أ',
    status: 'excused',
    teacherId: 'user-teacher-sarah',
    note: 'إجازة رسمية مؤكدة بالبصمة ومصادق عليها من المدير',
    isOfficialLeave: true,
  },
];

const initialBehaviors: StudentBehaviorRecord[] = [
  {
    id: 'beh-1',
    studentId: 'user-student-ali',
    date: '2024-10-04',
    type: 'positive',
    title: 'مبادرة تعاون وتفوق علمي',
    description: 'قام بمساعدة زملائه في فهم معادلات التفاضل وتقديم حلول نموذجية على السبورة الذكية.',
    recordedByTeacherName: 'أ. سارة محمود',
  },
  {
    id: 'beh-2',
    studentId: 'user-student-ali',
    date: '2024-09-28',
    type: 'positive',
    title: 'انضباط والتزام يومي',
    description: 'حضور في الوقت المحدد والالتزام بالزي المدرسي الكامل.',
    recordedByTeacherName: 'أ. مصطفى كمال الدين',
  },
];

const initialHomework: Homework[] = [
  {
    id: 'hw-1',
    teacherId: 'user-teacher-sarah',
    teacherName: 'أ. سارة محمود',
    subjectId: 'sub-math',
    subjectName: 'الرياضيات',
    classId: 'class-1',
    className: 'الصف الأول',
    section: 'أ',
    title: 'تمارين المعادلات الخطية وتمثيلها البياني',
    description: 'حل التمارين من رقم 1 إلى رقم 12 في الصفحة 48 من كتاب الجبر، مع رسم المستوى الإحداثي.',
    imageUrl: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=600&auto=format&fit=crop&q=80',
    dueDate: '2024-10-08',
    createdAt: '2024-10-05',
    completedStudentIds: ['user-student-noor'],
  },
  {
    id: 'hw-2',
    teacherId: 'user-teacher-mustafa',
    teacherName: 'أ. مصطفى كمال الدين',
    subjectId: 'sub-physics',
    subjectName: 'الفيزياء',
    classId: 'class-1',
    className: 'الصف الأول',
    section: 'أ',
    title: 'تقرير عن قوانين نيوتن للحركة وتطبيقاتها العملية',
    description: 'كتابة تقرير مختصر من صفحتين مع رسم توضيحي يمثل القانون الثاني لنيوتن مع ذكر مثال من الحياة اليومية.',
    imageUrl: 'https://images.unsplash.com/photo-1516339901601-2e1b62dc0c45?w=600&auto=format&fit=crop&q=80',
    dueDate: '2024-10-09',
    createdAt: '2024-10-04',
    completedStudentIds: [],
  },
];

const initialTimetable: LessonPeriod[] = [
  // Sunday (0)
  { id: 'tt-1', dayOfWeek: 0, periodNumber: 1, time: '08:00 - 08:45', classId: 'class-1', section: 'أ', subjectId: 'sub-math', teacherId: 'user-teacher-sarah' },
  { id: 'tt-2', dayOfWeek: 0, periodNumber: 2, time: '08:50 - 09:35', classId: 'class-1', section: 'أ', subjectId: 'sub-physics', teacherId: 'user-teacher-mustafa' },
  { id: 'tt-3', dayOfWeek: 0, periodNumber: 3, time: '09:50 - 10:35', classId: 'class-1', section: 'أ', subjectId: 'sub-arabic', teacherId: 'user-teacher-sarah' },
  { id: 'tt-4', dayOfWeek: 0, periodNumber: 4, time: '10:40 - 11:25', classId: 'class-1', section: 'أ', subjectId: 'sub-chem', teacherId: 'user-teacher-mustafa' },
  { id: 'tt-5', dayOfWeek: 0, periodNumber: 5, time: '11:40 - 12:25', classId: 'class-1', section: 'أ', subjectId: 'sub-english', teacherId: 'user-teacher-sarah' },

  // Monday (1)
  { id: 'tt-6', dayOfWeek: 1, periodNumber: 1, time: '08:00 - 08:45', classId: 'class-1', section: 'أ', subjectId: 'sub-chem', teacherId: 'user-teacher-mustafa' },
  { id: 'tt-7', dayOfWeek: 1, periodNumber: 2, time: '08:50 - 09:35', classId: 'class-1', section: 'أ', subjectId: 'sub-math', teacherId: 'user-teacher-sarah' },
  { id: 'tt-8', dayOfWeek: 1, periodNumber: 3, time: '09:50 - 10:35', classId: 'class-1', section: 'أ', subjectId: 'sub-computer', teacherId: 'user-teacher-sarah' },
  { id: 'tt-9', dayOfWeek: 1, periodNumber: 4, time: '10:40 - 11:25', classId: 'class-1', section: 'أ', subjectId: 'sub-islamic', teacherId: 'user-teacher-mustafa' },

  // Tuesday (2)
  { id: 'tt-10', dayOfWeek: 2, periodNumber: 1, time: '08:00 - 08:45', classId: 'class-1', section: 'أ', subjectId: 'sub-physics', teacherId: 'user-teacher-mustafa' },
  { id: 'tt-11', dayOfWeek: 2, periodNumber: 2, time: '08:50 - 09:35', classId: 'class-1', section: 'أ', subjectId: 'sub-arabic', teacherId: 'user-teacher-sarah' },
  { id: 'tt-12', dayOfWeek: 2, periodNumber: 3, time: '09:50 - 10:35', classId: 'class-1', section: 'أ', subjectId: 'sub-math', teacherId: 'user-teacher-sarah' },
  { id: 'tt-13', dayOfWeek: 2, periodNumber: 4, time: '10:40 - 11:25', classId: 'class-1', section: 'أ', subjectId: 'sub-bio', teacherId: 'user-teacher-mustafa' },

  // Wednesday (3)
  { id: 'tt-14', dayOfWeek: 3, periodNumber: 1, time: '08:00 - 08:45', classId: 'class-1', section: 'أ', subjectId: 'sub-english', teacherId: 'user-teacher-sarah' },
  { id: 'tt-15', dayOfWeek: 3, periodNumber: 2, time: '08:50 - 09:35', classId: 'class-1', section: 'أ', subjectId: 'sub-math', teacherId: 'user-teacher-sarah' },
  { id: 'tt-16', dayOfWeek: 3, periodNumber: 3, time: '09:50 - 10:35', classId: 'class-1', section: 'أ', subjectId: 'sub-chem', teacherId: 'user-teacher-mustafa' },

  // Thursday (4)
  { id: 'tt-17', dayOfWeek: 4, periodNumber: 1, time: '08:00 - 08:45', classId: 'class-1', section: 'أ', subjectId: 'sub-arabic', teacherId: 'user-teacher-sarah' },
  { id: 'tt-18', dayOfWeek: 4, periodNumber: 2, time: '08:50 - 09:35', classId: 'class-1', section: 'أ', subjectId: 'sub-physics', teacherId: 'user-teacher-mustafa' },
  { id: 'tt-19', dayOfWeek: 4, periodNumber: 3, time: '09:50 - 10:35', classId: 'class-1', section: 'أ', subjectId: 'sub-computer', teacherId: 'user-teacher-sarah' },
];

const initialAnnouncements: Announcement[] = [
  {
    id: 'ann-1',
    authorId: 'user-principal-ahmed',
    authorName: 'د. أحمد عبدالرحيم (المدير)',
    authorRole: 'principal',
    targetAudience: 'all',
    title: 'إعمام عام: موعد انطلاق الامتحانات الشهرية الأولى وتفاصيل الدوام',
    content: 'تحية طيبة لأعزائنا الطلبة وأولياء الأمور والكادر التدريسي، نود إعلامكم بأن الامتحانات الشهرية تبدأ يوم الأحد القادم وفق الجداول المنشورة في التطبيق، نرجو الالتزام والمتابعة المستمرة.',
    isUrgent: true,
    createdAt: '2024-10-05 08:30',
  },
  {
    id: 'ann-2',
    authorId: 'user-teacher-sarah',
    authorName: 'أ. سارة محمود (الرياضيات)',
    authorRole: 'teacher',
    targetAudience: 'students',
    title: 'تبليغ مهم لطلبة الصف الأول (أ وب): مراجعة الفصل الثاني',
    content: 'يرجى مراجعة الفيديو التوضيحي المرفق في قسم الشروحات حول الدوال الخطية قبل الحصة القادمة.',
    isUrgent: false,
    createdAt: '2024-10-04 14:15',
  },
];

const initialExams: ExamScheduleItem[] = [
  {
    id: 'ex-1',
    type: 'monthly',
    stageId: 'stage-middle',
    classId: 'class-1',
    subjectId: 'sub-math',
    date: '2024-10-13',
    time: '08:30 صباحاً',
    hallName: 'القاعة الكبرى رقم 1',
    notes: 'المادة المطلوبة من ص 1 إلى 55 مع التمارين العامة.',
  },
  {
    id: 'ex-2',
    type: 'monthly',
    stageId: 'stage-middle',
    classId: 'class-1',
    subjectId: 'sub-physics',
    date: '2024-10-15',
    time: '08:30 صباحاً',
    hallName: 'قاعة ابن الهيثم',
    notes: 'قوانين الحركة والسرعة والتعجيل.',
  },
  {
    id: 'ex-3',
    type: 'final',
    stageId: 'stage-middle',
    classId: 'class-1',
    subjectId: 'sub-chem',
    date: '2025-01-12',
    time: '09:00 صباحاً',
    hallName: 'مختبر العلوم والقاعة أ',
    notes: 'الامتحان النهائي للفصل الدراسي الأول.',
  },
];

const initialVideos: VideoLesson[] = [
  {
    id: 'vid-1',
    teacherId: 'user-teacher-sarah',
    teacherName: 'أ. سارة محمود',
    subjectId: 'sub-math',
    subjectName: 'الرياضيات',
    classId: 'class-1',
    section: 'أ',
    title: 'شرح مبسط: حل المعادلات من الدرجة الأولى بمتغير واحد',
    youtubeUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    youtubeVideoId: 'dQw4w9WgXcQ',
    description: 'شرح تفصيلي مع حل 5 نماذج وزارية وأمثلة تطبيقية خطوة بخطوة لطلبة الصف الأول شعبة أ.',
    duration: '18 دقيقة',
    createdAt: '2024-10-03',
  },
  {
    id: 'vid-2',
    teacherId: 'user-teacher-mustafa',
    teacherName: 'أ. مصطفى كمال الدين',
    subjectId: 'sub-physics',
    subjectName: 'الفيزياء',
    classId: 'class-1',
    section: 'أ',
    title: 'تجربة عملية: إثبات قانون نيوتن الثاني في الحركة والتسارع',
    youtubeUrl: 'https://www.youtube.com/watch?v=kXYiU_JCYtU',
    youtubeVideoId: 'kXYiU_JCYtU',
    description: 'تجربة محاكاة ثلاثية الأبعاد توضح تأثير القوة والكتلة على التسارع في بيئات مختلفة.',
    duration: '14 دقيقة',
    createdAt: '2024-10-02',
  },
];

const initialPastExams: PastExam[] = [
  {
    id: 'pex-1',
    teacherId: 'user-teacher-sarah',
    teacherName: 'أ. سارة محمود',
    subjectId: 'sub-math',
    subjectName: 'الرياضيات',
    classId: 'class-1',
    year: '2023 - 2024',
    round: 'الدور الأول',
    title: 'أسئلة الامتحان النهائي - الدور الأول مع سلم الدرجات',
    questionText: 'س1: جد مجموعة حل المعادلة 3x + 9 = 24. \nس2: مثل المعادلة بيانيا في المستوي الاحداثي. \nس3: حل المسألة الهندسية لإيجاد محيط ومساحة المثلث القائم.',
    imageUrl: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=700&auto=format&fit=crop&q=80',
    createdAt: '2024-09-20',
  },
  {
    id: 'pex-2',
    teacherId: 'user-teacher-mustafa',
    teacherName: 'أ. مصطفى كمال الدين',
    subjectId: 'sub-physics',
    subjectName: 'الفيزياء',
    classId: 'class-1',
    year: '2022 - 2023',
    round: 'الدور الثاني',
    title: 'نماذج أسئلة الامتحان الوزاري الشامل في الفيزياء',
    questionText: 'س1: عرف ما يأتي: القوة، السرعة الآنية، الجاذبية الأرضية. \nس2: علل: نقصان وزن الجسم عند الصعود في منطاد هوائي. \nس3: مسألة تطبيقية على الشغل والقدرة.',
    imageUrl: 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=700&auto=format&fit=crop&q=80',
    createdAt: '2024-09-18',
  },
];

const initialPosts: SocialPost[] = [
  {
    id: 'post-1',
    authorId: 'user-principal-ahmed',
    authorName: 'د. أحمد عبدالرحيم (المدير)',
    authorRole: 'principal',
    authorAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    audience: 'general',
    caption: 'جانب من المعرض العلمي والتكنولوجي السنوي لطلبتنا المبدعين. فخورون بابتكاراتكم ومشروعات الذكاء الاصطناعي الرائدة! ✨🏫🔬',
    imageUrl: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=800&auto=format&fit=crop&q=80',
    likes: ['user-teacher-sarah', 'user-parent-abuali', 'user-student-ali', 'user-kaz'],
    comments: [
      {
        id: 'c-1',
        authorId: 'user-parent-abuali',
        authorName: 'محمد كاظم (ولي أمر)',
        text: 'بارك الله في جهود الإدارة والكادر التدريسي المتميز، خطوة مباركة!',
        createdAt: 'منذ ساعتين',
      },
      {
        id: 'c-2',
        authorId: 'user-student-ali',
        authorName: 'علي محمد',
        text: 'كانت تجربة ممتعة جداً ومفيدة في تقديم روبوت فرز النفايات الذكي!',
        createdAt: 'منذ ساعة',
      },
    ],
    createdAt: 'اليوم، 11:30 صباحاً',
  },
  {
    id: 'post-2',
    authorId: 'user-teacher-sarah',
    authorName: 'أ. سارة محمود',
    authorRole: 'teacher',
    authorAvatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
    audience: 'staff_and_parents',
    caption: 'تقرير اجتماع الكادر التعليمي مع مجلس أولياء الأمور لمناقشة خطة رفع التحصيل العلمي والأنشطة اللاصفية للفصل القادم. شكراً لكل من حضر وشارك. 🤝📚',
    imageUrl: 'https://images.unsplash.com/photo-1577896851231-70ef18881754?w=800&auto=format&fit=crop&q=80',
    likes: ['user-principal-ahmed', 'user-parent-hassan'],
    comments: [
      {
        id: 'c-3',
        authorId: 'user-parent-hassan',
        authorName: 'حسن جاسم (ولي أمر)',
        text: 'نتائج التنسيق واضحة ومثمرة في مستوى أبنائنا، جزاكم الله خيراً.',
        createdAt: 'منذ 3 ساعات',
      },
    ],
    createdAt: 'أمس، 05:20 مساءً',
  },
];

const initialStories: StoryItem[] = [
  {
    id: 'st-1',
    authorId: 'user-principal-ahmed',
    authorName: 'د. أحمد عبدالرحيم',
    authorAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    mediaUrl: 'https://images.unsplash.com/photo-1580582932707-520aed937b7b?w=600&auto=format&fit=crop&q=80',
    caption: 'طابور الصباح المدرسي ورفع العلم العراقي 🇮🇶',
  },
  {
    id: 'st-2',
    authorId: 'user-teacher-sarah',
    authorName: 'أ. سارة محمود',
    authorAvatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
    mediaUrl: 'https://images.unsplash.com/photo-1509062522246-3755977927d7?w=600&auto=format&fit=crop&q=80',
    caption: 'تكريم المتفوقين في مادة الرياضيات 🏅📐',
  },
  {
    id: 'st-3',
    authorId: 'user-teacher-mustafa',
    authorName: 'أ. مصطفى كمال الدين',
    authorAvatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
    mediaUrl: 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=600&auto=format&fit=crop&q=80',
    caption: 'تجارب كيميائية ممتعة داخل المختبر ⚗️',
  },
];

const initialChats: ChatMessage[] = [
  {
    id: 'chat-1',
    senderId: 'user-teacher-sarah',
    receiverId: 'user-parent-abuali',
    text: 'السلام عليكم أبا علي، نود إعلامكم بتفوق علي في اختبار الرياضيات اليوم وحصوله على الدرجة الكاملة.',
    timestamp: '11:20 ص',
    date: '2024-10-17',
    isRead: true,
  },
  {
    id: 'chat-2',
    senderId: 'user-parent-abuali',
    receiverId: 'user-teacher-sarah',
    text: 'وعليكم السلام ورحمة الله، شكراً جزيلاً لجهودك القيمة ومتابعتك الدائمة أستاذة سارة.',
    timestamp: '11:25 ص',
    date: '2024-10-17',
    isRead: true,
  },
  {
    id: 'chat-3',
    senderId: 'user-principal-ahmed',
    receiverId: 'user-parent-abuali',
    text: 'مرحباً أخي محمد، نرجو التكرم بحضور الاجتماع الدوري لمجلس أولياء الأمور يوم الخميس القادم لمناقشة الخطة التعليمية.',
    timestamp: '09:15 ص',
    date: '2024-10-17',
    isRead: false, // Unread message showcasing distinctive highlight color!
  },
  {
    id: 'chat-4',
    senderId: 'user-teacher-fatima',
    receiverId: 'user-parent-abuali',
    text: 'أهلاً بك أبا علي، تم رفع جدول قراءة نصوص الأدب والقواعد للمتابعة المنزلية.',
    timestamp: '01:45 م',
    date: '2024-10-17',
    isRead: false, // Another unread message showcasing distinctive highlight color!
  },
  {
    id: 'chat-5',
    senderId: 'user-student-ali',
    receiverId: 'user-parent-abuali',
    text: 'أبي الحبيب، لقد أكملت جميع واجبات اليوم واستعديت لاختبار الغد.',
    timestamp: '06:10 م',
    date: '2024-10-16',
    isRead: true,
  },
  {
    id: 'chat-6',
    senderId: 'user-student-zainab',
    receiverId: 'user-parent-abuali',
    text: 'بابا، لقد أخذت درجة كاملة في النشاط الفني والمعلمة أشادت باللوحة 🎨',
    timestamp: '12:30 م',
    date: '2024-10-16',
    isRead: true,
  },
  {
    id: 'chat-7',
    senderId: 'user-student-hussein',
    receiverId: 'user-parent-abuali',
    text: 'شكراً يا أبي الحبيب، المعلم أثنى على مشاركتي في الإذاعة المدرسية الصباحية اليوم.',
    timestamp: '08:45 ص',
    date: '2024-10-16',
    isRead: true,
  },
  {
    id: 'chat-8',
    senderId: 'user-teacher-mustafa',
    receiverId: 'user-parent-abuali',
    text: 'حياك الله أبا علي، تم نشر تجارب المختبر العلمي ويمكنكم متابعة تحصيل علي فيها.',
    timestamp: '02:40 م',
    date: '2024-10-15',
    isRead: true,
  },
  {
    id: 'chat-9',
    senderId: 'user-student-noor',
    receiverId: 'user-parent-abuali',
    text: 'السلام عليكم عمو، هل تم تحديد موعد درس التقوية لمادة الكيمياء؟',
    timestamp: '04:10 م',
    date: '2024-10-15',
    isRead: true,
  },
  {
    id: 'chat-10',
    senderId: 'user-kaz',
    receiverId: 'user-parent-abuali',
    text: 'تم تفعيل التحديث الأمني لنظام البصمة والمتابعة السحابية بنجاح.',
    timestamp: '10:00 ص',
    date: '2024-10-14',
    isRead: true,
  },
  {
    id: 'chat-11',
    senderId: 'user-parent-hassan',
    receiverId: 'user-parent-abuali',
    text: 'أهلاً أخي أبا علي، هل ستشارك في تكريم المتفوقين الأسبوع القادم؟',
    timestamp: '03:15 م',
    date: '2024-10-14',
    isRead: true,
  },
];

// Reactive Database Engine
class MockDatabase {
  private listeners: (() => void)[] = [];

  constructor() {
    this.ensureInitialized();
  }

  private ensureInitialized() {
    if (!localStorage.getItem(STORAGE_KEYS.USERS)) {
      this.resetToDefaults();
    }
  }

  public resetToDefaults() {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(initialSettings));
    localStorage.setItem(STORAGE_KEYS.STAGES, JSON.stringify(initialStages));
    localStorage.setItem(STORAGE_KEYS.CLASSES, JSON.stringify(initialClasses));
    localStorage.setItem(STORAGE_KEYS.SUBJECTS, JSON.stringify(initialSubjects));
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(initialUsers));
    localStorage.setItem(STORAGE_KEYS.GRADES, JSON.stringify(initialGrades));
    localStorage.setItem(STORAGE_KEYS.LEAVES, JSON.stringify(initialLeaves));
    localStorage.setItem(STORAGE_KEYS.ATTENDANCE, JSON.stringify(initialAttendance));
    localStorage.setItem(STORAGE_KEYS.BEHAVIORS, JSON.stringify(initialBehaviors));
    localStorage.setItem(STORAGE_KEYS.HOMEWORK, JSON.stringify(initialHomework));
    localStorage.setItem(STORAGE_KEYS.TIMETABLE, JSON.stringify(initialTimetable));
    localStorage.setItem(STORAGE_KEYS.ANNOUNCEMENTS, JSON.stringify(initialAnnouncements));
    localStorage.setItem(STORAGE_KEYS.EXAMS, JSON.stringify(initialExams));
    localStorage.setItem(STORAGE_KEYS.VIDEOS, JSON.stringify(initialVideos));
    localStorage.setItem(STORAGE_KEYS.PAST_EXAMS, JSON.stringify(initialPastExams));
    localStorage.setItem(STORAGE_KEYS.POSTS, JSON.stringify(initialPosts));
    localStorage.setItem(STORAGE_KEYS.STORIES, JSON.stringify(initialStories));
    localStorage.setItem(STORAGE_KEYS.CHATS, JSON.stringify(initialChats));
    localStorage.setItem(STORAGE_KEYS.INSPIRATION_CONFIG, JSON.stringify(initialInspirationConfig));
    this.notify();
  }

  public subscribe(callback: () => void) {
    this.listeners.push(callback);
    return () => {
      this.listeners = this.listeners.filter((cb) => cb !== callback);
    };
  }

  private notify() {
    this.listeners.forEach((cb) => cb());
  }

  private getItem<T>(key: string, defaultValue: T): T {
    try {
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data) : defaultValue;
    } catch {
      return defaultValue;
    }
  }

  private setItem<T>(key: string, value: T): void {
    localStorage.setItem(key, JSON.stringify(value));
    this.notify();
  }

  // --- Settings ---
  public getSettings(): SchoolSettings {
    return this.getItem(STORAGE_KEYS.SETTINGS, initialSettings);
  }

  public updateSettings(settings: Partial<SchoolSettings>) {
    const current = this.getSettings();
    this.setItem(STORAGE_KEYS.SETTINGS, { ...current, ...settings });
  }

  // --- Stages, Classes, Subjects ---
  public getStages(): SchoolStage[] {
    return this.getItem(STORAGE_KEYS.STAGES, initialStages);
  }

  public getClasses(): SchoolClass[] {
    return this.getItem(STORAGE_KEYS.CLASSES, initialClasses);
  }

  public addClass(classData: Omit<SchoolClass, 'id'>) {
    const classes = this.getClasses();
    const newClass: SchoolClass = {
      ...classData,
      id: 'class-' + Date.now(),
    };
    this.setItem(STORAGE_KEYS.CLASSES, [...classes, newClass]);
    return newClass;
  }

  public getSubjects(): Subject[] {
    return this.getItem(STORAGE_KEYS.SUBJECTS, initialSubjects);
  }

  public addSubject(subjectData: Omit<Subject, 'id'>) {
    const subs = this.getSubjects();
    const newSub: Subject = {
      ...subjectData,
      id: 'sub-' + Date.now(),
    };
    this.setItem(STORAGE_KEYS.SUBJECTS, [...subs, newSub]);
    return newSub;
  }

  // --- Users & Auth ---
  public getUsers(): User[] {
    return this.getItem(STORAGE_KEYS.USERS, initialUsers);
  }

  public getUserById(id: string): User | undefined {
    return this.getUsers().find((u) => u.id === id);
  }

  public findUserByPhone(phone: string): User | undefined {
    const cleanPhone = phone.trim();
    return this.getUsers().find((u) => u.phoneNumber.trim() === cleanPhone);
  }

  public createUser(userData: Omit<User, 'id' | 'createdAt'>): User {
    const users = this.getUsers();
    const newUser: User = {
      ...userData,
      id: 'user-' + Date.now(),
      createdAt: new Date().toISOString(),
    };
    this.setItem(STORAGE_KEYS.USERS, [newUser, ...users]);
    return newUser;
  }

  public updateUser(id: string, updates: Partial<User>) {
    const users = this.getUsers();
    const index = users.findIndex((u) => u.id === id);
    if (index !== -1) {
      users[index] = { ...users[index], ...updates };
      this.setItem(STORAGE_KEYS.USERS, users);
    }
  }

  public setAccountStatus(id: string, status: 'approved' | 'rejected') {
    this.updateUser(id, { status });
  }

  public toggleRoseToUser(targetUserId: string, giverUserId: string) {
    const user = this.getUserById(targetUserId);
    if (!user) return { rosesCount: 0, hasGiven: false };

    const givers = user.roseGivers || [];
    const hasGiven = givers.includes(giverUserId);
    const updatedGivers = hasGiven
      ? givers.filter((id) => id !== giverUserId)
      : [...givers, giverUserId];

    const updatedCount = updatedGivers.length;
    this.updateUser(targetUserId, {
      roseGivers: updatedGivers,
      rosesCount: updatedCount,
    });
    return { rosesCount: updatedCount, hasGiven: !hasGiven };
  }

  public sendRoseToUser(userId: string, giverUserId?: string) {
    if (giverUserId) {
      return this.toggleRoseToUser(userId, giverUserId).rosesCount;
    }
    const user = this.getUserById(userId);
    if (user) {
      const current = user.rosesCount || 0;
      this.updateUser(userId, { rosesCount: current + 1 });
      return current + 1;
    }
    return 0;
  }

  public sendRoseToTeacher(teacherId: string, giverUserId?: string) {
    return this.sendRoseToUser(teacherId, giverUserId);
  }

  public toggleBlockUser(userId: string, targetUserId: string) {
    const user = this.getUserById(userId);
    if (user) {
      const current = user.blockedUserIds || [];
      const updated = current.includes(targetUserId)
        ? current.filter((id) => id !== targetUserId)
        : [...current, targetUserId];
      this.updateUser(userId, { blockedUserIds: updated });
      return updated;
    }
    return [];
  }

  public toggleFavoriteContact(userId: string, contactId: string) {
    const user = this.getUserById(userId);
    if (user) {
      const current = user.favoriteContactIds || [];
      const updated = current.includes(contactId)
        ? current.filter((id) => id !== contactId)
        : [...current, contactId];
      this.updateUser(userId, { favoriteContactIds: updated });
      return updated;
    }
    return [];
  }

  // --- Parent & Children Matching ---
  public getChildrenForParent(parentId: string): User[] {
    const users = this.getUsers();
    const parent = users.find((u) => u.id === parentId);
    if (!parent) return [];
    
    // Explicitly linked
    const linkedIds = parent.childrenIds || [];
    const directChildren = users.filter((u) => linkedIds.includes(u.id) || u.parentId === parentId);
    
    return directChildren;
  }

  public searchChildrenForParent(parent: User): User[] {
    const users = this.getUsers();
    const parentFullName = `${parent.firstName} ${parent.fatherName} ${parent.grandfatherName}`.trim();
    const parentPhone = parent.phoneNumber.trim();

    return users.filter((u) => {
      if (u.role !== 'student') return false;
      if (parent.childrenIds?.includes(u.id)) return false; // Already added
      
      // Smart matching by:
      // 1. Father & grandfather name matches parent's first & father name
      const nameMatch = 
        u.fatherName.trim() === parent.firstName.trim() &&
        u.grandfatherName.trim() === parent.fatherName.trim();
      
      // 2. Guardian phone matches
      const phoneMatch = u.guardianPhone.trim() === parentPhone;

      return nameMatch || phoneMatch;
    });
  }

  public addChildToParent(parentId: string, studentId: string) {
    const parent = this.getUserById(parentId);
    if (parent) {
      const currentChildren = parent.childrenIds || [];
      if (!currentChildren.includes(studentId)) {
        this.updateUser(parentId, { childrenIds: [...currentChildren, studentId] });
      }
    }
    // Update student's parentId
    this.updateUser(studentId, { parentId });
  }

  // --- Leaves & Attendance Sync ---
  public getLeaves(): LeaveRequest[] {
    return this.getItem(STORAGE_KEYS.LEAVES, initialLeaves);
  }

  public createLeaveRequest(leaveData: Omit<LeaveRequest, 'id' | 'status' | 'biometricConfirmed' | 'biometricTimestamp'>) {
    const leaves = this.getLeaves();
    const newLeave: LeaveRequest = {
      ...leaveData,
      id: 'leave-' + Date.now(),
      status: 'pending',
      biometricConfirmed: true,
      biometricTimestamp: new Date().toLocaleString('ar-IQ'),
    };
    this.setItem(STORAGE_KEYS.LEAVES, [newLeave, ...leaves]);
    return newLeave;
  }

  public updateLeaveStatus(leaveId: string, status: 'approved' | 'rejected', reviewerId: string) {
    const leaves = this.getLeaves();
    const index = leaves.findIndex((l) => l.id === leaveId);
    if (index !== -1) {
      leaves[index].status = status;
      leaves[index].reviewedByPrincipalId = reviewerId;
      leaves[index].reviewDate = new Date().toISOString();
      this.setItem(STORAGE_KEYS.LEAVES, leaves);

      // If approved, automatically register attendance as "excused" (مجاز) for the date range
      if (status === 'approved') {
        const leave = leaves[index];
        const student = this.getUserById(leave.studentId);
        if (student && student.classId) {
          this.recordAttendance({
            studentId: student.id,
            date: leave.startDate,
            classId: student.classId,
            section: student.section || 'أ',
            status: 'excused',
            teacherId: reviewerId,
            note: `إجازة مؤكدة بالبصمة من ولي الأمر: ${leave.reason}`,
            isOfficialLeave: true,
          });
        }
      }
    }
  }

  // --- Attendance ---
  public getAttendance(): AttendanceRecord[] {
    return this.getItem(STORAGE_KEYS.ATTENDANCE, initialAttendance);
  }

  public recordAttendance(record: Omit<AttendanceRecord, 'id'>) {
    const records = this.getAttendance();
    // Check if record exists for same student, date, and class
    const existingIndex = records.findIndex(
      (r) => r.studentId === record.studentId && r.date === record.date && r.classId === record.classId
    );

    if (existingIndex !== -1) {
      records[existingIndex] = { ...records[existingIndex], ...record };
      this.setItem(STORAGE_KEYS.ATTENDANCE, records);
    } else {
      const newRecord: AttendanceRecord = {
        ...record,
        id: 'att-' + Date.now() + Math.random().toString().slice(2, 6),
      };
      this.setItem(STORAGE_KEYS.ATTENDANCE, [newRecord, ...records]);
    }
  }

  // --- Grades & Behaviors ---
  public getGrades(): GradeRecord[] {
    return this.getItem(STORAGE_KEYS.GRADES, initialGrades);
  }

  public saveGrade(gradeData: Omit<GradeRecord, 'id' | 'updatedAt'>) {
    const grades = this.getGrades();
    const index = grades.findIndex(
      (g) => g.studentId === gradeData.studentId && g.subjectId === gradeData.subjectId
    );

    if (index !== -1) {
      grades[index] = {
        ...grades[index],
        ...gradeData,
        updatedAt: new Date().toISOString(),
      };
      this.setItem(STORAGE_KEYS.GRADES, grades);
    } else {
      const newGrade: GradeRecord = {
        ...gradeData,
        id: 'gr-' + Date.now(),
        updatedAt: new Date().toISOString(),
      };
      this.setItem(STORAGE_KEYS.GRADES, [newGrade, ...grades]);
    }
  }

  public getBehaviors(): StudentBehaviorRecord[] {
    return this.getItem(STORAGE_KEYS.BEHAVIORS, initialBehaviors);
  }

  public addBehavior(data: Omit<StudentBehaviorRecord, 'id' | 'date'>) {
    const items = this.getBehaviors();
    const newItem: StudentBehaviorRecord = {
      ...data,
      id: 'beh-' + Date.now(),
      date: new Date().toISOString().split('T')[0],
    };
    this.setItem(STORAGE_KEYS.BEHAVIORS, [newItem, ...items]);
  }

  // --- Homework ---
  public getHomework(): Homework[] {
    return this.getItem(STORAGE_KEYS.HOMEWORK, initialHomework);
  }

  public addHomework(data: Omit<Homework, 'id' | 'createdAt' | 'completedStudentIds'>) {
    const hwList = this.getHomework();
    const newHw: Homework = {
      ...data,
      id: 'hw-' + Date.now(),
      createdAt: new Date().toISOString().split('T')[0],
      completedStudentIds: [],
    };
    this.setItem(STORAGE_KEYS.HOMEWORK, [newHw, ...hwList]);
    return newHw;
  }

  public toggleHomeworkCompletion(homeworkId: string, studentId: string) {
    const list = this.getHomework();
    const item = list.find((h) => h.id === homeworkId);
    if (item) {
      const completed = item.completedStudentIds || [];
      if (completed.includes(studentId)) {
        item.completedStudentIds = completed.filter((id) => id !== studentId);
      } else {
        item.completedStudentIds = [...completed, studentId];
      }
      this.setItem(STORAGE_KEYS.HOMEWORK, list);
    }
  }

  // --- Timetable ---
  public getTimetable(): LessonPeriod[] {
    return this.getItem(STORAGE_KEYS.TIMETABLE, initialTimetable);
  }

  public saveTimetable(periods: LessonPeriod[]) {
    this.setItem(STORAGE_KEYS.TIMETABLE, periods);
  }

  public autoGenerateTimetable(classId: string, section: string): LessonPeriod[] {
    const subjects = this.getSubjects();
    const teachers = this.getUsers().filter((u) => u.role === 'teacher' && u.status === 'approved');
    const existing = this.getTimetable().filter(
      (p) => !(p.classId === classId && p.section === section)
    );

    const periodTimes = [
      '08:00 - 08:45',
      '08:50 - 09:35',
      '09:50 - 10:35',
      '10:40 - 11:25',
      '11:40 - 12:25',
    ];

    const generated: LessonPeriod[] = [];
    let subjectIdx = 0;

    // 5 days: 0 (Sunday) to 4 (Thursday)
    for (let day = 0; day <= 4; day++) {
      for (let pNum = 1; pNum <= 4; pNum++) {
        const sub = subjects[subjectIdx % subjects.length];
        // Find teacher who teaches this subject or fallback
        const matchingTeacher =
          teachers.find((t) => t.subjectIds?.includes(sub.id)) || teachers[0];

        generated.push({
          id: `tt-auto-${day}-${pNum}-${Date.now().toString().slice(-4)}`,
          dayOfWeek: day,
          periodNumber: pNum,
          time: periodTimes[pNum - 1] || '12:00 - 12:45',
          classId,
          section,
          subjectId: sub.id,
          teacherId: matchingTeacher ? matchingTeacher.id : 'user-teacher-sarah',
        });
        subjectIdx++;
      }
    }

    const updated = [...existing, ...generated];
    this.saveTimetable(updated);
    return generated;
  }

  // --- Announcements & Circulars ---
  public getAnnouncements(): Announcement[] {
    return this.getItem(STORAGE_KEYS.ANNOUNCEMENTS, initialAnnouncements);
  }

  public addAnnouncement(data: Omit<Announcement, 'id' | 'createdAt'>) {
    const list = this.getAnnouncements();
    const newAnn: Announcement = {
      ...data,
      id: 'ann-' + Date.now(),
      createdAt: new Date().toLocaleString('ar-IQ'),
    };
    this.setItem(STORAGE_KEYS.ANNOUNCEMENTS, [newAnn, ...list]);
    return newAnn;
  }

  // --- Exam Schedules ---
  public getExams(): ExamScheduleItem[] {
    return this.getItem(STORAGE_KEYS.EXAMS, initialExams);
  }

  public addExam(data: Omit<ExamScheduleItem, 'id'>) {
    const exams = this.getExams();
    const newExam: ExamScheduleItem = {
      ...data,
      id: 'ex-' + Date.now(),
    };
    this.setItem(STORAGE_KEYS.EXAMS, [...exams, newExam]);
    return newExam;
  }

  // --- Video Explanations ---
  public getVideos(): VideoLesson[] {
    return this.getItem(STORAGE_KEYS.VIDEOS, initialVideos);
  }

  public addVideo(data: Omit<VideoLesson, 'id' | 'createdAt'>) {
    const list = this.getVideos();
    const newVid: VideoLesson = {
      ...data,
      id: 'vid-' + Date.now(),
      createdAt: new Date().toISOString().split('T')[0],
    };
    this.setItem(STORAGE_KEYS.VIDEOS, [newVid, ...list]);
    return newVid;
  }

  // --- Past Exams ---
  public getPastExams(): PastExam[] {
    return this.getItem(STORAGE_KEYS.PAST_EXAMS, initialPastExams);
  }

  public addPastExam(data: Omit<PastExam, 'id' | 'createdAt'>) {
    const list = this.getPastExams();
    const newExam: PastExam = {
      ...data,
      id: 'pex-' + Date.now(),
      createdAt: new Date().toISOString().split('T')[0],
    };
    this.setItem(STORAGE_KEYS.PAST_EXAMS, [newExam, ...list]);
    return newExam;
  }

  // --- Social Media & Stories ---
  public getPosts(): SocialPost[] {
    return this.getItem(STORAGE_KEYS.POSTS, initialPosts);
  }

  public addPost(data: Omit<SocialPost, 'id' | 'createdAt' | 'likes' | 'comments'>) {
    const posts = this.getPosts();
    const newPost: SocialPost = {
      ...data,
      id: 'post-' + Date.now(),
      likes: [],
      comments: [],
      createdAt: 'الآن',
    };
    this.setItem(STORAGE_KEYS.POSTS, [newPost, ...posts]);
    return newPost;
  }

  public toggleLikePost(postId: string, userId: string) {
    const posts = this.getPosts();
    const post = posts.find((p) => p.id === postId);
    if (post) {
      const user = this.getUserById(userId);
      const isAlreadyLiked = post.likes.includes(userId);
      if (isAlreadyLiked) {
        post.likes = post.likes.filter((id) => id !== userId);
      } else {
        post.likes.push(userId);
        if (post.authorId !== userId && user) {
          this.addSocialNotification({
            recipientId: post.authorId,
            actorId: userId,
            actorName: `${user.firstName} ${user.fatherName}`,
            actorAvatar: user.avatarUrl,
            type: 'like_post',
            targetId: postId,
            targetPreview: post.caption.slice(0, 35) + '...',
          });
        }
      }
      this.setItem(STORAGE_KEYS.POSTS, posts);
    }
  }

  public addCommentToPost(postId: string, authorId: string, authorName: string, text: string) {
    const posts = this.getPosts();
    const post = posts.find((p) => p.id === postId);
    if (post) {
      post.comments.push({
        id: 'c-' + Date.now(),
        authorId,
        authorName,
        text,
        createdAt: 'الآن',
      });
      const author = this.getUserById(authorId);
      if (post.authorId !== authorId && author) {
        this.addSocialNotification({
          recipientId: post.authorId,
          actorId: authorId,
          actorName: authorName,
          actorAvatar: author.avatarUrl,
          type: 'comment_post',
          targetId: postId,
          targetPreview: text.slice(0, 30) + '...',
        });
      }
      this.setItem(STORAGE_KEYS.POSTS, posts);
    }
  }

  // --- Stories ---
  public getStories(): StoryItem[] {
    return this.getItem(STORAGE_KEYS.STORIES, initialStories);
  }

  public addStory(data: Omit<StoryItem, 'id'>) {
    const stories = this.getStories();
    const newStory: StoryItem = {
      ...data,
      id: 'st-' + Date.now(),
      likes: [],
      createdAt: data.createdAt || 'الآن',
    };
    this.setItem(STORAGE_KEYS.STORIES, [newStory, ...stories]);
    return newStory;
  }

  public likeStory(storyId: string, userId: string) {
    const stories = this.getStories();
    const story = stories.find((s) => s.id === storyId);
    if (story) {
      const likes = story.likes || [];
      const user = this.getUserById(userId);
      if (likes.includes(userId)) {
        story.likes = likes.filter((id) => id !== userId);
      } else {
        story.likes = [...likes, userId];
        if (story.authorId !== userId && user) {
          this.addSocialNotification({
            recipientId: story.authorId,
            actorId: userId,
            actorName: `${user.firstName} ${user.fatherName}`,
            actorAvatar: user.avatarUrl,
            type: 'like_story',
            targetId: storyId,
            targetPreview: story.caption || 'قصة مصورة',
          });
        }
      }
      this.setItem(STORAGE_KEYS.STORIES, stories);
      return story.likes;
    }
    return [];
  }

  // --- Dedicated Social Notifications ---
  public getSocialNotifications(userId: string): SocialNotification[] {
    const list: SocialNotification[] = this.getItem(STORAGE_KEYS.SOCIAL_NOTIFICATIONS, [
      {
        id: 'snotif-1',
        recipientId: userId,
        actorId: 'user-teacher-sarah',
        actorName: 'أ. سارة محمود',
        actorAvatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150',
        type: 'like_story',
        targetId: 'st-1',
        targetPreview: 'قصة اليوم الدراسي',
        createdAt: 'منذ 15 دقيقة',
        isRead: false,
      },
      {
        id: 'snotif-2',
        recipientId: userId,
        actorId: 'user-student-ali',
        actorName: 'علي محمد',
        actorAvatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150',
        type: 'like_post',
        targetId: 'post-1',
        targetPreview: 'المعرض التكنولوجي',
        createdAt: 'منذ ساعتين',
        isRead: false,
      },
    ]);
    return list.filter((n) => n.recipientId === userId);
  }

  public addSocialNotification(data: Omit<SocialNotification, 'id' | 'createdAt' | 'isRead'>) {
    const all = this.getItem<SocialNotification[]>(STORAGE_KEYS.SOCIAL_NOTIFICATIONS, []);
    const newNotif: SocialNotification = {
      ...data,
      id: 'snotif-' + Date.now(),
      createdAt: 'الآن',
      isRead: false,
    };
    this.setItem(STORAGE_KEYS.SOCIAL_NOTIFICATIONS, [newNotif, ...all]);
    return newNotif;
  }

  public markSocialNotificationsRead(userId: string) {
    const all = this.getItem<SocialNotification[]>(STORAGE_KEYS.SOCIAL_NOTIFICATIONS, []);
    const updated = all.map((n) => (n.recipientId === userId ? { ...n, isRead: true } : n));
    this.setItem(STORAGE_KEYS.SOCIAL_NOTIFICATIONS, updated);
  }

  // --- Chat Messages ---
  public getChats(): ChatMessage[] {
    const list = this.getItem<ChatMessage[]>(STORAGE_KEYS.CHATS, initialChats);
    if (!list || list.length < 10) {
      this.setItem(STORAGE_KEYS.CHATS, initialChats);
      return initialChats;
    }
    return list;
  }

  public sendChatMessage(
    senderId: string,
    receiverId: string,
    text: string,
    options?: {
      mediaType?: 'text' | 'image' | 'voice' | 'file' | 'post';
      mediaUrl?: string;
      fileName?: string;
      voiceDuration?: string;
      status?: 'delivered' | 'pending';
      date?: string;
      sharedPost?: SocialPost;
    }
  ) {
    const chats = this.getChats();
    const today = new Date();
    const formattedDate = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
    const newMsg: ChatMessage = {
      id: 'chat-' + Date.now(),
      senderId,
      receiverId,
      text,
      timestamp: new Date().toLocaleTimeString('ar-IQ', { hour: '2-digit', minute: '2-digit' }),
      date: options?.date || formattedDate,
      isRead: false,
      status: options?.status || 'delivered',
      mediaType: options?.mediaType || (options?.sharedPost ? 'post' : 'text'),
      mediaUrl: options?.mediaUrl,
      fileName: options?.fileName,
      voiceDuration: options?.voiceDuration,
      sharedPost: options?.sharedPost,
    };
    this.setItem(STORAGE_KEYS.CHATS, [...chats, newMsg]);
    return newMsg;
  }

  public markConversationAsRead(senderId: string, receiverId: string) {
    const chats = this.getChats();
    let changed = false;
    const updated = chats.map((c) => {
      if (c.senderId === senderId && c.receiverId === receiverId && !c.isRead) {
        changed = true;
        return { ...c, isRead: true };
      }
      return c;
    });
    if (changed) {
      this.setItem(STORAGE_KEYS.CHATS, updated);
    }
  }

  public deleteChatMessage(messageId: string) {
    const chats = this.getChats();
    const updated = chats.filter((c) => c.id !== messageId);
    this.setItem(STORAGE_KEYS.CHATS, updated);
  }

  public deleteConversation(userId1: string, userId2: string) {
    const chats = this.getChats();
    const updated = chats.filter(
      (c) =>
        !(
          (c.senderId === userId1 && c.receiverId === userId2) ||
          (c.senderId === userId2 && c.receiverId === userId1)
        )
    );
    this.setItem(STORAGE_KEYS.CHATS, updated);
    return updated;
  }

  // --- Inspiration Centerpiece ---
  public getInspirationConfig(): InspirationCenterpieceConfig {
    return this.getItem(STORAGE_KEYS.INSPIRATION_CONFIG, initialInspirationConfig);
  }

  public updateInspirationConfig(config: Partial<InspirationCenterpieceConfig>): InspirationCenterpieceConfig {
    const current = this.getInspirationConfig();
    const updated = { ...current, ...config };
    this.setItem(STORAGE_KEYS.INSPIRATION_CONFIG, updated);
    return updated;
  }

  public addCustomInspirationImage(item: { url: string; name: string }): InspirationCenterpieceConfig {
    const current = this.getInspirationConfig();
    const newImage: CustomInspirationImage = {
      id: 'custom-' + Date.now(),
      url: item.url,
      name: item.name,
      addedAt: new Date().toISOString().split('T')[0],
    };
    const updatedImages = [newImage, ...(current.customUploadedImages || [])];
    const updated: InspirationCenterpieceConfig = {
      ...current,
      imageUrl: item.url,
      customUploadedImages: updatedImages,
    };
    this.setItem(STORAGE_KEYS.INSPIRATION_CONFIG, updated);
    return updated;
  }

  public deleteCustomInspirationImage(id: string): InspirationCenterpieceConfig {
    const current = this.getInspirationConfig();
    const filtered = (current.customUploadedImages || []).filter((img) => img.id !== id);
    const updated: InspirationCenterpieceConfig = {
      ...current,
      customUploadedImages: filtered,
      imageUrl: current.imageUrl === id ? (filtered[0]?.url || initialInspirationConfig.imageUrl) : current.imageUrl,
    };
    this.setItem(STORAGE_KEYS.INSPIRATION_CONFIG, updated);
    return updated;
  }
}

export const db = new MockDatabase();
