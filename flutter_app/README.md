# مدرستي الذكية — نسخة الهاتف الكاملة بلغة Dart / Flutter

تم تحويل التطبيق بالكامل وبجميع تفاصيله وشاشاته وبياناته إلى مشروع **Flutter (Dart 3 + Material 3 + RTL)** متكامل في المجلد `flutter_app/`.

## محتويات المشروع
- `lib/models/models.dart`: جميع نماذج البيانات الـ 20 (`User`, `SchoolStage`, `SchoolClass`, `Subject`, `AttendanceRecord`, `LeaveRequest`, `GradeRecord`, `Homework`, `LessonPeriod`, `Announcement`, `ExamScheduleItem`, `VideoLesson`, `PastExam`, `SocialPost`, `StoryItem`, `ChatMessage`, `SocialNotification`, `StudentBehaviorRecord`, `SchoolSettings`, `InspirationCenterpieceConfig`).
- `lib/services/mock_database.dart`: قاعدة بيانات محلية تفاعلية مع حفظ تلقائي عبر `SharedPreferences` وبنفس البيانات الابتدائية الكاملة.
- `lib/providers/app_provider.dart`: إدارة الحالة الكاملة لجميع الأدوار الخمسة، المظهر الليلي والنهاري، اختيار الأبناء، الإشعارات، والبصمة الحيوية الحقيقية (`local_auth`) مع بديل تفاعلي للمحاكي.
- `lib/screens/`:
  - **ولي الأمر** (`parent_dashboard.dart`, `add_child_modal.dart`): تبديل الأبناء، البحث الذكي لربط الأبناء، تطبيقات المتابعة الـ 5 بنظام فك التكديس (الدرجات، طلبات الإجازة بالبصمة، الامتحانات، الحضور، السلوك).
  - **الطالب** (`student_home.dart`, `student_study_hub.dart`, `student_mind_games.dart`): الواجبات وتكبير الصور، الجدول مع تمييز اليوم والغد، الدرجات، منصة الشروحات والأسئلة السابقة، إهداء الورد للأساتذة، والألعاب الذهنية الثلاث (الذاكرة، الحساب السريع، الألغاز).
  - **الأستاذ** (`teacher_dashboard.dart`): سجل الحضور المتزامن مع إجازات المدير، رصد الدرجات، البحث وتسجيل السلوك، نشر الواجبات، التبليغات، وفيديوهات الشرح.
  - **مدير المدرسة** (`principal_dashboard.dart`): تعديل اسم المدرسة، المصادقة بالبصمة على الإجازات، تفعيل الحسابات المعلقة، مولد الجدول التلقائي، هيكلية المدرسة، نسب تقدم الأساتذة، والتبليغات العاجلة.
  - **المبرمج** (`programmer_dashboard.dart`, `inspiration_image_studio.dart`): تفعيل المدراء والأساتذة، استوديو الإلهام البصري، التقمص السيادي، البث العام العاجل، وإحصائيات وتصفير قاعدة البيانات.
  - **التواصل والسوشيال** (`social_feed.dart`, `messages_view.dart`): القصص بمدد مخصصة، المنشورات العامة والخاصة، التعليقات والإعجابات، مشاركة المنشور في الدردشة، الدردشة المتكاملة مع البحث والفرز والمفضلة والحظر والمكالمات والرسائل الصوتية والمرفقات.

## خطوات بناء ملف APK وتشغيل التطبيق على هاتفك
1. تأكد من تثبيت **Flutter SDK** على جهازك.
2. انتقل إلى مجلد `flutter_app`:
   ```bash
   cd flutter_app
   flutter create . --platforms=android,ios
   flutter pub get
   ```
3. لتشغيل التطبيق مباشرة على هاتفك المتصل أو المحاكي:
   ```bash
   flutter run
   ```
4. لاستخراج ملف **APK** للتثبيت على أندرويد:
   ```bash
   flutter build apk --release
   ```
   سيتم إنشاء الملف في: `build/app/outputs/flutter-apk/app-release.apk`
