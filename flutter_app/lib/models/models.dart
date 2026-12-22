enum UserRole {
  programmer,
  principal,
  teacher,
  parent,
  student;

  String get arabicLabel {
    switch (this) {
      case UserRole.programmer:
        return 'المبرمج (المشرف الأعلى)';
      case UserRole.principal:
        return 'مدير المدرسة';
      case UserRole.teacher:
        return 'أستاذ المادة';
      case UserRole.parent:
        return 'ولي أمر';
      case UserRole.student:
        return 'طالب';
    }
  }

  static UserRole fromString(String value) {
    return UserRole.values.firstWhere(
      (e) => e.name == value,
      orElse: () => UserRole.student,
    );
  }
}

enum AccountStatus {
  pending,
  approved,
  rejected;

  static AccountStatus fromString(String value) {
    return AccountStatus.values.firstWhere(
      (e) => e.name == value,
      orElse: () => AccountStatus.approved,
    );
  }
}

enum AppTab {
  home,
  messages,
  social,
  studentStudy,
  studentGames,
  dashboard,
}

class User {
  final String id;
  final String firstName;
  final String fatherName;
  final String grandfatherName;
  final String familyName;
  final String motherFullName;
  final String phone;
  final String? username;
  final String? password;
  final UserRole role;
  final AccountStatus status;
  final String avatarUrl;
  final String? stageId;
  final String? classId;
  final String? section;
  final String? specialization;
  final String? subjectId;
  final String? parentId;
  final int rosesCount;
  final List<String> roseGiverIds;
  final int? curriculumProgress;
  final List<String> favoriteContactIds;
  final List<String> blockedUserIds;
  final String? createdAt;

  const User({
    required this.id,
    required this.firstName,
    required this.fatherName,
    required this.grandfatherName,
    required this.familyName,
    required this.motherFullName,
    required this.phone,
    this.username,
    this.password,
    required this.role,
    required this.status,
    required this.avatarUrl,
    this.stageId,
    this.classId,
    this.section,
    this.specialization,
    this.subjectId,
    this.parentId,
    this.rosesCount = 0,
    this.roseGiverIds = const [],
    this.curriculumProgress,
    this.favoriteContactIds = const [],
    this.blockedUserIds = const [],
    this.createdAt,
  });

  String get shortName => '$firstName $fatherName';
  String get fullName => '$firstName $fatherName $grandfatherName $familyName';

  User copyWith({
    String? id,
    String? firstName,
    String? fatherName,
    String? grandfatherName,
    String? familyName,
    String? motherFullName,
    String? phone,
    String? username,
    String? password,
    UserRole? role,
    AccountStatus? status,
    String? avatarUrl,
    String? stageId,
    String? classId,
    String? section,
    String? specialization,
    String? subjectId,
    String? parentId,
    int? rosesCount,
    List<String>? roseGiverIds,
    int? curriculumProgress,
    List<String>? favoriteContactIds,
    List<String>? blockedUserIds,
    String? createdAt,
  }) {
    return User(
      id: id ?? this.id,
      firstName: firstName ?? this.firstName,
      fatherName: fatherName ?? this.fatherName,
      grandfatherName: grandfatherName ?? this.grandfatherName,
      familyName: familyName ?? this.familyName,
      motherFullName: motherFullName ?? this.motherFullName,
      phone: phone ?? this.phone,
      username: username ?? this.username,
      password: password ?? this.password,
      role: role ?? this.role,
      status: status ?? this.status,
      avatarUrl: avatarUrl ?? this.avatarUrl,
      stageId: stageId ?? this.stageId,
      classId: classId ?? this.classId,
      section: section ?? this.section,
      specialization: specialization ?? this.specialization,
      subjectId: subjectId ?? this.subjectId,
      parentId: parentId ?? this.parentId,
      rosesCount: rosesCount ?? this.rosesCount,
      roseGiverIds: roseGiverIds ?? this.roseGiverIds,
      curriculumProgress: curriculumProgress ?? this.curriculumProgress,
      favoriteContactIds: favoriteContactIds ?? this.favoriteContactIds,
      blockedUserIds: blockedUserIds ?? this.blockedUserIds,
      createdAt: createdAt ?? this.createdAt,
    );
  }

  Map<String, dynamic> toJson() => {
        'id': id,
        'firstName': firstName,
        'fatherName': fatherName,
        'grandfatherName': grandfatherName,
        'familyName': familyName,
        'motherFullName': motherFullName,
        'phone': phone,
        'username': username,
        'password': password,
        'role': role.name,
        'status': status.name,
        'avatarUrl': avatarUrl,
        'stageId': stageId,
        'classId': classId,
        'section': section,
        'specialization': specialization,
        'subjectId': subjectId,
        'parentId': parentId,
        'rosesCount': rosesCount,
        'roseGiverIds': roseGiverIds,
        'curriculumProgress': curriculumProgress,
        'favoriteContactIds': favoriteContactIds,
        'blockedUserIds': blockedUserIds,
        'createdAt': createdAt,
      };

  factory User.fromJson(Map<String, dynamic> json) => User(
        id: json['id'] as String,
        firstName: json['firstName'] as String? ?? '',
        fatherName: json['fatherName'] as String? ?? '',
        grandfatherName: json['grandfatherName'] as String? ?? '',
        familyName: json['familyName'] as String? ?? '',
        motherFullName: json['motherFullName'] as String? ?? '',
        phone: json['phone'] as String? ?? '',
        username: json['username'] as String?,
        password: json['password'] as String?,
        role: UserRole.fromString(json['role'] as String? ?? 'student'),
        status: AccountStatus.fromString(json['status'] as String? ?? 'approved'),
        avatarUrl: json['avatarUrl'] as String? ?? '',
        stageId: json['stageId'] as String?,
        classId: json['classId'] as String?,
        section: json['section'] as String?,
        specialization: json['specialization'] as String?,
        subjectId: json['subjectId'] as String?,
        parentId: json['parentId'] as String?,
        rosesCount: (json['rosesCount'] as num?)?.toInt() ?? 0,
        roseGiverIds: List<String>.from(json['roseGiverIds'] ?? const []),
        curriculumProgress: (json['curriculumProgress'] as num?)?.toInt(),
        favoriteContactIds:
            List<String>.from(json['favoriteContactIds'] ?? const []),
        blockedUserIds: List<String>.from(json['blockedUserIds'] ?? const []),
        createdAt: json['createdAt'] as String?,
      );
}

class SchoolStage {
  final String id;
  final String name;
  const SchoolStage({required this.id, required this.name});

  Map<String, dynamic> toJson() => {'id': id, 'name': name};
  factory SchoolStage.fromJson(Map<String, dynamic> json) =>
      SchoolStage(id: json['id'] as String, name: json['name'] as String);
}

class SchoolClass {
  final String id;
  final String stageId;
  final String name;
  final List<String> sections;

  const SchoolClass({
    required this.id,
    required this.stageId,
    required this.name,
    required this.sections,
  });

  Map<String, dynamic> toJson() => {
        'id': id,
        'stageId': stageId,
        'name': name,
        'sections': sections,
      };

  factory SchoolClass.fromJson(Map<String, dynamic> json) => SchoolClass(
        id: json['id'] as String,
        stageId: json['stageId'] as String,
        name: json['name'] as String,
        sections: List<String>.from(json['sections'] ?? const []),
      );
}

class Subject {
  final String id;
  final String name;
  final String stageId;
  final String? teacherId;

  const Subject({
    required this.id,
    required this.name,
    required this.stageId,
    this.teacherId,
  });

  Map<String, dynamic> toJson() => {
        'id': id,
        'name': name,
        'stageId': stageId,
        'teacherId': teacherId,
      };

  factory Subject.fromJson(Map<String, dynamic> json) => Subject(
        id: json['id'] as String,
        name: json['name'] as String,
        stageId: json['stageId'] as String,
        teacherId: json['teacherId'] as String?,
      );
}

class AttendanceRecord {
  final String id;
  final String studentId;
  final String date;
  final String status; // 'present' | 'absent' | 'excused'
  final String? note;
  final String? recordedByTeacherId;

  const AttendanceRecord({
    required this.id,
    required this.studentId,
    required this.date,
    required this.status,
    this.note,
    this.recordedByTeacherId,
  });

  AttendanceRecord copyWith({
    String? id,
    String? studentId,
    String? date,
    String? status,
    String? note,
    String? recordedByTeacherId,
  }) =>
      AttendanceRecord(
        id: id ?? this.id,
        studentId: studentId ?? this.studentId,
        date: date ?? this.date,
        status: status ?? this.status,
        note: note ?? this.note,
        recordedByTeacherId: recordedByTeacherId ?? this.recordedByTeacherId,
      );

  Map<String, dynamic> toJson() => {
        'id': id,
        'studentId': studentId,
        'date': date,
        'status': status,
        'note': note,
        'recordedByTeacherId': recordedByTeacherId,
      };

  factory AttendanceRecord.fromJson(Map<String, dynamic> json) =>
      AttendanceRecord(
        id: json['id'] as String,
        studentId: json['studentId'] as String,
        date: json['date'] as String,
        status: json['status'] as String,
        note: json['note'] as String?,
        recordedByTeacherId: json['recordedByTeacherId'] as String?,
      );
}

class LeaveRequest {
  final String id;
  final String studentId;
  final String parentId;
  final String startDate;
  final String endDate;
  final String reason;
  final String notes;
  final bool isBiometricConfirmed;
  final String status; // 'pending' | 'approved' | 'rejected'
  final String createdAt;

  const LeaveRequest({
    required this.id,
    required this.studentId,
    required this.parentId,
    required this.startDate,
    required this.endDate,
    required this.reason,
    required this.notes,
    required this.isBiometricConfirmed,
    required this.status,
    required this.createdAt,
  });

  LeaveRequest copyWith({String? status}) => LeaveRequest(
        id: id,
        studentId: studentId,
        parentId: parentId,
        startDate: startDate,
        endDate: endDate,
        reason: reason,
        notes: notes,
        isBiometricConfirmed: isBiometricConfirmed,
        status: status ?? this.status,
        createdAt: createdAt,
      );

  Map<String, dynamic> toJson() => {
        'id': id,
        'studentId': studentId,
        'parentId': parentId,
        'startDate': startDate,
        'endDate': endDate,
        'reason': reason,
        'notes': notes,
        'isBiometricConfirmed': isBiometricConfirmed,
        'status': status,
        'createdAt': createdAt,
      };

  factory LeaveRequest.fromJson(Map<String, dynamic> json) => LeaveRequest(
        id: json['id'] as String,
        studentId: json['studentId'] as String,
        parentId: json['parentId'] as String,
        startDate: json['startDate'] as String,
        endDate: json['endDate'] as String,
        reason: json['reason'] as String,
        notes: json['notes'] as String? ?? '',
        isBiometricConfirmed: json['isBiometricConfirmed'] as bool? ?? true,
        status: json['status'] as String? ?? 'pending',
        createdAt: json['createdAt'] as String? ?? '',
      );
}

class GradeRecord {
  final String id;
  final String studentId;
  final String subjectId;
  final int? monthly1;
  final int? midyear;
  final int? monthly2;
  final int? finalScore;
  final String? teacherNote;

  const GradeRecord({
    required this.id,
    required this.studentId,
    required this.subjectId,
    this.monthly1,
    this.midyear,
    this.monthly2,
    this.finalScore,
    this.teacherNote,
  });

  GradeRecord copyWith({
    int? monthly1,
    int? midyear,
    int? monthly2,
    int? finalScore,
    String? teacherNote,
  }) =>
      GradeRecord(
        id: id,
        studentId: studentId,
        subjectId: subjectId,
        monthly1: monthly1 ?? this.monthly1,
        midyear: midyear ?? this.midyear,
        monthly2: monthly2 ?? this.monthly2,
        finalScore: finalScore ?? this.finalScore,
        teacherNote: teacherNote ?? this.teacherNote,
      );

  Map<String, dynamic> toJson() => {
        'id': id,
        'studentId': studentId,
        'subjectId': subjectId,
        'monthly1': monthly1,
        'midyear': midyear,
        'monthly2': monthly2,
        'final': finalScore,
        'teacherNote': teacherNote,
      };

  factory GradeRecord.fromJson(Map<String, dynamic> json) => GradeRecord(
        id: json['id'] as String,
        studentId: json['studentId'] as String,
        subjectId: json['subjectId'] as String,
        monthly1: (json['monthly1'] as num?)?.toInt(),
        midyear: (json['midyear'] as num?)?.toInt(),
        monthly2: (json['monthly2'] as num?)?.toInt(),
        finalScore: (json['final'] as num?)?.toInt(),
        teacherNote: json['teacherNote'] as String?,
      );
}

class Homework {
  final String id;
  final String title;
  final String description;
  final String subjectId;
  final String subjectName;
  final String teacherId;
  final String teacherName;
  final String classId;
  final String section;
  final String dueDate;
  final String? imageUrl;
  final List<String> completedStudentIds;

  const Homework({
    required this.id,
    required this.title,
    required this.description,
    required this.subjectId,
    required this.subjectName,
    required this.teacherId,
    required this.teacherName,
    required this.classId,
    required this.section,
    required this.dueDate,
    this.imageUrl,
    this.completedStudentIds = const [],
  });

  Homework copyWith({List<String>? completedStudentIds}) => Homework(
        id: id,
        title: title,
        description: description,
        subjectId: subjectId,
        subjectName: subjectName,
        teacherId: teacherId,
        teacherName: teacherName,
        classId: classId,
        section: section,
        dueDate: dueDate,
        imageUrl: imageUrl,
        completedStudentIds: completedStudentIds ?? this.completedStudentIds,
      );

  Map<String, dynamic> toJson() => {
        'id': id,
        'title': title,
        'description': description,
        'subjectId': subjectId,
        'subjectName': subjectName,
        'teacherId': teacherId,
        'teacherName': teacherName,
        'classId': classId,
        'section': section,
        'dueDate': dueDate,
        'imageUrl': imageUrl,
        'completedStudentIds': completedStudentIds,
      };

  factory Homework.fromJson(Map<String, dynamic> json) => Homework(
        id: json['id'] as String,
        title: json['title'] as String,
        description: json['description'] as String,
        subjectId: json['subjectId'] as String,
        subjectName: json['subjectName'] as String,
        teacherId: json['teacherId'] as String,
        teacherName: json['teacherName'] as String,
        classId: json['classId'] as String,
        section: json['section'] as String,
        dueDate: json['dueDate'] as String,
        imageUrl: json['imageUrl'] as String?,
        completedStudentIds:
            List<String>.from(json['completedStudentIds'] ?? const []),
      );
}

class LessonPeriod {
  final String id;
  final String day;
  final int periodNumber;
  final String subjectId;
  final String subjectName;
  final String teacherName;
  final String classId;
  final String section;
  final String startTime;
  final String endTime;

  const LessonPeriod({
    required this.id,
    required this.day,
    required this.periodNumber,
    required this.subjectId,
    required this.subjectName,
    required this.teacherName,
    required this.classId,
    required this.section,
    required this.startTime,
    required this.endTime,
  });

  Map<String, dynamic> toJson() => {
        'id': id,
        'day': day,
        'periodNumber': periodNumber,
        'subjectId': subjectId,
        'subjectName': subjectName,
        'teacherName': teacherName,
        'classId': classId,
        'section': section,
        'startTime': startTime,
        'endTime': endTime,
      };

  factory LessonPeriod.fromJson(Map<String, dynamic> json) => LessonPeriod(
        id: json['id'] as String,
        day: json['day'] as String,
        periodNumber: (json['periodNumber'] as num).toInt(),
        subjectId: json['subjectId'] as String,
        subjectName: json['subjectName'] as String,
        teacherName: json['teacherName'] as String,
        classId: json['classId'] as String,
        section: json['section'] as String,
        startTime: json['startTime'] as String,
        endTime: json['endTime'] as String,
      );
}

class Announcement {
  final String id;
  final String title;
  final String content;
  final String authorId;
  final String authorName;
  final String authorRole;
  final String targetAudience;
  final bool isUrgent;
  final String createdAt;

  const Announcement({
    required this.id,
    required this.title,
    required this.content,
    required this.authorId,
    required this.authorName,
    required this.authorRole,
    required this.targetAudience,
    required this.isUrgent,
    required this.createdAt,
  });

  Map<String, dynamic> toJson() => {
        'id': id,
        'title': title,
        'content': content,
        'authorId': authorId,
        'authorName': authorName,
        'authorRole': authorRole,
        'targetAudience': targetAudience,
        'isUrgent': isUrgent,
        'createdAt': createdAt,
      };

  factory Announcement.fromJson(Map<String, dynamic> json) => Announcement(
        id: json['id'] as String,
        title: json['title'] as String,
        content: json['content'] as String,
        authorId: json['authorId'] as String,
        authorName: json['authorName'] as String,
        authorRole: json['authorRole'] as String,
        targetAudience: json['targetAudience'] as String,
        isUrgent: json['isUrgent'] as bool? ?? false,
        createdAt: json['createdAt'] as String,
      );
}

class ExamScheduleItem {
  final String id;
  final String subjectId;
  final String classId;
  final String type; // 'monthly' | 'final'
  final String date;
  final String time;
  final String hallName;
  final String notes;

  const ExamScheduleItem({
    required this.id,
    required this.subjectId,
    required this.classId,
    required this.type,
    required this.date,
    required this.time,
    required this.hallName,
    required this.notes,
  });

  Map<String, dynamic> toJson() => {
        'id': id,
        'subjectId': subjectId,
        'classId': classId,
        'type': type,
        'date': date,
        'time': time,
        'hallName': hallName,
        'notes': notes,
      };

  factory ExamScheduleItem.fromJson(Map<String, dynamic> json) =>
      ExamScheduleItem(
        id: json['id'] as String,
        subjectId: json['subjectId'] as String,
        classId: json['classId'] as String,
        type: json['type'] as String,
        date: json['date'] as String,
        time: json['time'] as String,
        hallName: json['hallName'] as String,
        notes: json['notes'] as String? ?? '',
      );
}

class VideoLesson {
  final String id;
  final String title;
  final String description;
  final String youtubeVideoId;
  final String subjectId;
  final String subjectName;
  final String teacherId;
  final String teacherName;
  final String classId;
  final String? section;
  final String? duration;
  final String createdAt;

  const VideoLesson({
    required this.id,
    required this.title,
    required this.description,
    required this.youtubeVideoId,
    required this.subjectId,
    required this.subjectName,
    required this.teacherId,
    required this.teacherName,
    required this.classId,
    this.section,
    this.duration,
    required this.createdAt,
  });

  Map<String, dynamic> toJson() => {
        'id': id,
        'title': title,
        'description': description,
        'youtubeVideoId': youtubeVideoId,
        'subjectId': subjectId,
        'subjectName': subjectName,
        'teacherId': teacherId,
        'teacherName': teacherName,
        'classId': classId,
        'section': section,
        'duration': duration,
        'createdAt': createdAt,
      };

  factory VideoLesson.fromJson(Map<String, dynamic> json) => VideoLesson(
        id: json['id'] as String,
        title: json['title'] as String,
        description: json['description'] as String,
        youtubeVideoId: json['youtubeVideoId'] as String,
        subjectId: json['subjectId'] as String,
        subjectName: json['subjectName'] as String,
        teacherId: json['teacherId'] as String,
        teacherName: json['teacherName'] as String,
        classId: json['classId'] as String,
        section: json['section'] as String?,
        duration: json['duration'] as String?,
        createdAt: json['createdAt'] as String,
      );
}

class PastExam {
  final String id;
  final String title;
  final String subjectId;
  final String subjectName;
  final String classId;
  final String year;
  final String round;
  final String? imageUrl;
  final String? questionText;
  final String teacherName;
  final String createdAt;

  const PastExam({
    required this.id,
    required this.title,
    required this.subjectId,
    required this.subjectName,
    required this.classId,
    required this.year,
    required this.round,
    this.imageUrl,
    this.questionText,
    required this.teacherName,
    required this.createdAt,
  });

  Map<String, dynamic> toJson() => {
        'id': id,
        'title': title,
        'subjectId': subjectId,
        'subjectName': subjectName,
        'classId': classId,
        'year': year,
        'round': round,
        'imageUrl': imageUrl,
        'questionText': questionText,
        'teacherName': teacherName,
        'createdAt': createdAt,
      };

  factory PastExam.fromJson(Map<String, dynamic> json) => PastExam(
        id: json['id'] as String,
        title: json['title'] as String,
        subjectId: json['subjectId'] as String,
        subjectName: json['subjectName'] as String,
        classId: json['classId'] as String,
        year: json['year'] as String,
        round: json['round'] as String,
        imageUrl: json['imageUrl'] as String?,
        questionText: json['questionText'] as String?,
        teacherName: json['teacherName'] as String,
        createdAt: json['createdAt'] as String,
      );
}

class SocialComment {
  final String id;
  final String authorId;
  final String authorName;
  final String text;
  final String createdAt;

  const SocialComment({
    required this.id,
    required this.authorId,
    required this.authorName,
    required this.text,
    required this.createdAt,
  });

  Map<String, dynamic> toJson() => {
        'id': id,
        'authorId': authorId,
        'authorName': authorName,
        'text': text,
        'createdAt': createdAt,
      };

  factory SocialComment.fromJson(Map<String, dynamic> json) => SocialComment(
        id: json['id'] as String,
        authorId: json['authorId'] as String,
        authorName: json['authorName'] as String,
        text: json['text'] as String,
        createdAt: json['createdAt'] as String,
      );
}

class SocialPost {
  final String id;
  final String authorId;
  final String authorName;
  final UserRole authorRole;
  final String authorAvatar;
  final String caption;
  final String? imageUrl;
  final String audience; // 'general' | 'staff_and_parents'
  final List<String> likes;
  final List<SocialComment> comments;
  final String createdAt;

  const SocialPost({
    required this.id,
    required this.authorId,
    required this.authorName,
    required this.authorRole,
    required this.authorAvatar,
    required this.caption,
    this.imageUrl,
    required this.audience,
    this.likes = const [],
    this.comments = const [],
    required this.createdAt,
  });

  SocialPost copyWith({
    List<String>? likes,
    List<SocialComment>? comments,
  }) =>
      SocialPost(
        id: id,
        authorId: authorId,
        authorName: authorName,
        authorRole: authorRole,
        authorAvatar: authorAvatar,
        caption: caption,
        imageUrl: imageUrl,
        audience: audience,
        likes: likes ?? this.likes,
        comments: comments ?? this.comments,
        createdAt: createdAt,
      );

  Map<String, dynamic> toJson() => {
        'id': id,
        'authorId': authorId,
        'authorName': authorName,
        'authorRole': authorRole.name,
        'authorAvatar': authorAvatar,
        'caption': caption,
        'imageUrl': imageUrl,
        'audience': audience,
        'likes': likes,
        'comments': comments.map((c) => c.toJson()).toList(),
        'createdAt': createdAt,
      };

  factory SocialPost.fromJson(Map<String, dynamic> json) => SocialPost(
        id: json['id'] as String,
        authorId: json['authorId'] as String,
        authorName: json['authorName'] as String,
        authorRole: UserRole.fromString(json['authorRole'] as String? ?? 'teacher'),
        authorAvatar: json['authorAvatar'] as String,
        caption: json['caption'] as String,
        imageUrl: json['imageUrl'] as String?,
        audience: json['audience'] as String? ?? 'general',
        likes: List<String>.from(json['likes'] ?? const []),
        comments: (json['comments'] as List<dynamic>? ?? [])
            .map((e) => SocialComment.fromJson(e as Map<String, dynamic>))
            .toList(),
        createdAt: json['createdAt'] as String,
      );
}

class StoryItem {
  final String id;
  final String authorId;
  final String authorName;
  final String authorAvatar;
  final String mediaUrl;
  final String? caption;
  final String createdAt;
  final String? durationLabel;
  final String? expiresAt;
  final List<String> likes;

  const StoryItem({
    required this.id,
    required this.authorId,
    required this.authorName,
    required this.authorAvatar,
    required this.mediaUrl,
    this.caption,
    required this.createdAt,
    this.durationLabel,
    this.expiresAt,
    this.likes = const [],
  });

  StoryItem copyWith({List<String>? likes}) => StoryItem(
        id: id,
        authorId: authorId,
        authorName: authorName,
        authorAvatar: authorAvatar,
        mediaUrl: mediaUrl,
        caption: caption,
        createdAt: createdAt,
        durationLabel: durationLabel,
        expiresAt: expiresAt,
        likes: likes ?? this.likes,
      );

  Map<String, dynamic> toJson() => {
        'id': id,
        'authorId': authorId,
        'authorName': authorName,
        'authorAvatar': authorAvatar,
        'mediaUrl': mediaUrl,
        'caption': caption,
        'createdAt': createdAt,
        'durationLabel': durationLabel,
        'expiresAt': expiresAt,
        'likes': likes,
      };

  factory StoryItem.fromJson(Map<String, dynamic> json) => StoryItem(
        id: json['id'] as String,
        authorId: json['authorId'] as String,
        authorName: json['authorName'] as String,
        authorAvatar: json['authorAvatar'] as String,
        mediaUrl: json['mediaUrl'] as String,
        caption: json['caption'] as String?,
        createdAt: json['createdAt'] as String,
        durationLabel: json['durationLabel'] as String?,
        expiresAt: json['expiresAt'] as String?,
        likes: List<String>.from(json['likes'] ?? const []),
      );
}

class ChatMessage {
  final String id;
  final String senderId;
  final String receiverId;
  final String text;
  final String timestamp;
  final String? date;
  final bool isRead;
  final String status; // 'pending' | 'delivered'
  final String? mediaType; // 'image' | 'file' | 'voice' | 'post'
  final String? mediaUrl;
  final String? fileName;
  final String? voiceDuration;
  final SocialPost? sharedPost;

  const ChatMessage({
    required this.id,
    required this.senderId,
    required this.receiverId,
    required this.text,
    required this.timestamp,
    this.date,
    required this.isRead,
    required this.status,
    this.mediaType,
    this.mediaUrl,
    this.fileName,
    this.voiceDuration,
    this.sharedPost,
  });

  ChatMessage copyWith({
    bool? isRead,
    String? status,
  }) =>
      ChatMessage(
        id: id,
        senderId: senderId,
        receiverId: receiverId,
        text: text,
        timestamp: timestamp,
        date: date,
        isRead: isRead ?? this.isRead,
        status: status ?? this.status,
        mediaType: mediaType,
        mediaUrl: mediaUrl,
        fileName: fileName,
        voiceDuration: voiceDuration,
        sharedPost: sharedPost,
      );

  Map<String, dynamic> toJson() => {
        'id': id,
        'senderId': senderId,
        'receiverId': receiverId,
        'text': text,
        'timestamp': timestamp,
        'date': date,
        'isRead': isRead,
        'status': status,
        'mediaType': mediaType,
        'mediaUrl': mediaUrl,
        'fileName': fileName,
        'voiceDuration': voiceDuration,
        'sharedPost': sharedPost?.toJson(),
      };

  factory ChatMessage.fromJson(Map<String, dynamic> json) => ChatMessage(
        id: json['id'] as String,
        senderId: json['senderId'] as String,
        receiverId: json['receiverId'] as String,
        text: json['text'] as String,
        timestamp: json['timestamp'] as String,
        date: json['date'] as String?,
        isRead: json['isRead'] as bool? ?? false,
        status: json['status'] as String? ?? 'delivered',
        mediaType: json['mediaType'] as String?,
        mediaUrl: json['mediaUrl'] as String?,
        fileName: json['fileName'] as String?,
        voiceDuration: json['voiceDuration'] as String?,
        sharedPost: json['sharedPost'] != null
            ? SocialPost.fromJson(json['sharedPost'] as Map<String, dynamic>)
            : null,
      );
}

class SocialNotification {
  final String id;
  final String recipientId;
  final String actorId;
  final String actorName;
  final String actorAvatar;
  final String type; // 'like_story' | 'like_post' | 'comment_post'
  final String targetId;
  final String? targetPreview;
  final bool isRead;
  final String createdAt;

  const SocialNotification({
    required this.id,
    required this.recipientId,
    required this.actorId,
    required this.actorName,
    required this.actorAvatar,
    required this.type,
    required this.targetId,
    this.targetPreview,
    required this.isRead,
    required this.createdAt,
  });

  SocialNotification copyWith({bool? isRead}) => SocialNotification(
        id: id,
        recipientId: recipientId,
        actorId: actorId,
        actorName: actorName,
        actorAvatar: actorAvatar,
        type: type,
        targetId: targetId,
        targetPreview: targetPreview,
        isRead: isRead ?? this.isRead,
        createdAt: createdAt,
      );

  Map<String, dynamic> toJson() => {
        'id': id,
        'recipientId': recipientId,
        'actorId': actorId,
        'actorName': actorName,
        'actorAvatar': actorAvatar,
        'type': type,
        'targetId': targetId,
        'targetPreview': targetPreview,
        'isRead': isRead,
        'createdAt': createdAt,
      };

  factory SocialNotification.fromJson(Map<String, dynamic> json) =>
      SocialNotification(
        id: json['id'] as String,
        recipientId: json['recipientId'] as String,
        actorId: json['actorId'] as String,
        actorName: json['actorName'] as String,
        actorAvatar: json['actorAvatar'] as String,
        type: json['type'] as String,
        targetId: json['targetId'] as String,
        targetPreview: json['targetPreview'] as String?,
        isRead: json['isRead'] as bool? ?? false,
        createdAt: json['createdAt'] as String,
      );
}

class StudentBehaviorRecord {
  final String id;
  final String studentId;
  final String type; // 'positive' | 'negative'
  final String title;
  final String description;
  final String date;
  final String recordedByTeacherName;

  const StudentBehaviorRecord({
    required this.id,
    required this.studentId,
    required this.type,
    required this.title,
    required this.description,
    required this.date,
    required this.recordedByTeacherName,
  });

  Map<String, dynamic> toJson() => {
        'id': id,
        'studentId': studentId,
        'type': type,
        'title': title,
        'description': description,
        'date': date,
        'recordedByTeacherName': recordedByTeacherName,
      };

  factory StudentBehaviorRecord.fromJson(Map<String, dynamic> json) =>
      StudentBehaviorRecord(
        id: json['id'] as String,
        studentId: json['studentId'] as String,
        type: json['type'] as String,
        title: json['title'] as String,
        description: json['description'] as String,
        date: json['date'] as String,
        recordedByTeacherName: json['recordedByTeacherName'] as String,
      );
}

class SchoolSettings {
  final String schoolName;
  final String logoUrl;
  final String motto;
  final String address;
  final String academicYear;
  final String principalName;

  const SchoolSettings({
    required this.schoolName,
    required this.logoUrl,
    required this.motto,
    required this.address,
    required this.academicYear,
    required this.principalName,
  });

  SchoolSettings copyWith({
    String? schoolName,
    String? logoUrl,
    String? motto,
    String? address,
    String? academicYear,
    String? principalName,
  }) =>
      SchoolSettings(
        schoolName: schoolName ?? this.schoolName,
        logoUrl: logoUrl ?? this.logoUrl,
        motto: motto ?? this.motto,
        address: address ?? this.address,
        academicYear: academicYear ?? this.academicYear,
        principalName: principalName ?? this.principalName,
      );

  Map<String, dynamic> toJson() => {
        'schoolName': schoolName,
        'logoUrl': logoUrl,
        'motto': motto,
        'address': address,
        'academicYear': academicYear,
        'principalName': principalName,
      };

  factory SchoolSettings.fromJson(Map<String, dynamic> json) => SchoolSettings(
        schoolName: json['schoolName'] as String,
        logoUrl: json['logoUrl'] as String,
        motto: json['motto'] as String,
        address: json['address'] as String,
        academicYear: json['academicYear'] as String,
        principalName: json['principalName'] as String,
      );
}

class CustomInspirationImage {
  final String id;
  final String title;
  final String imageUrl;
  final String quote;
  final double opacity;
  final bool vignette;
  final String animationType; // 'float' | 'pulse' | 'none'
  final String glowStyle; // 'cyan' | 'gold' | 'rose' | 'none'
  final String createdAt;

  const CustomInspirationImage({
    required this.id,
    required this.title,
    required this.imageUrl,
    required this.quote,
    required this.opacity,
    required this.vignette,
    required this.animationType,
    required this.glowStyle,
    required this.createdAt,
  });

  CustomInspirationImage copyWith({
    String? title,
    String? imageUrl,
    String? quote,
    double? opacity,
    bool? vignette,
    String? animationType,
    String? glowStyle,
  }) =>
      CustomInspirationImage(
        id: id,
        title: title ?? this.title,
        imageUrl: imageUrl ?? this.imageUrl,
        quote: quote ?? this.quote,
        opacity: opacity ?? this.opacity,
        vignette: vignette ?? this.vignette,
        animationType: animationType ?? this.animationType,
        glowStyle: glowStyle ?? this.glowStyle,
        createdAt: createdAt,
      );

  Map<String, dynamic> toJson() => {
        'id': id,
        'title': title,
        'imageUrl': imageUrl,
        'quote': quote,
        'opacity': opacity,
        'vignette': vignette,
        'animationType': animationType,
        'glowStyle': glowStyle,
        'createdAt': createdAt,
      };

  factory CustomInspirationImage.fromJson(Map<String, dynamic> json) =>
      CustomInspirationImage(
        id: json['id'] as String,
        title: json['title'] as String? ?? 'الصورة التحفيزية',
        imageUrl: json['imageUrl'] as String? ?? '',
        quote: json['quote'] as String? ?? '',
        opacity: (json['opacity'] as num?)?.toDouble() ?? 0.9,
        vignette: json['vignette'] as bool? ?? true,
        animationType: json['animationType'] as String? ?? 'float',
        glowStyle: json['glowStyle'] as String? ?? 'cyan',
        createdAt: json['createdAt'] as String? ?? '',
      );
}

class InspirationCenterpieceConfig {
  final bool enabled;
  final String activeImageId;
  final List<CustomInspirationImage> images;
  final String updatedAt;

  const InspirationCenterpieceConfig({
    required this.enabled,
    required this.activeImageId,
    required this.images,
    required this.updatedAt,
  });

  CustomInspirationImage get activeImage {
    if (images.isEmpty) {
      return const CustomInspirationImage(
        id: 'default',
        title: 'حكمة اليوم',
        imageUrl:
            'https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=600&q=80',
        quote: 'العلمُ نورٌ والنجاحُ ثمرةُ الاجتهادِ والمثابرة',
        opacity: 0.9,
        vignette: true,
        animationType: 'float',
        glowStyle: 'cyan',
        createdAt: '2025-02-24',
      );
    }
    return images.firstWhere(
      (i) => i.id == activeImageId,
      orElse: () => images.first,
    );
  }

  InspirationCenterpieceConfig copyWith({
    bool? enabled,
    String? activeImageId,
    List<CustomInspirationImage>? images,
    String? updatedAt,
  }) =>
      InspirationCenterpieceConfig(
        enabled: enabled ?? this.enabled,
        activeImageId: activeImageId ?? this.activeImageId,
        images: images ?? this.images,
        updatedAt: updatedAt ?? this.updatedAt,
      );

  Map<String, dynamic> toJson() => {
        'enabled': enabled,
        'activeImageId': activeImageId,
        'images': images.map((e) => e.toJson()).toList(),
        'updatedAt': updatedAt,
      };

  factory InspirationCenterpieceConfig.fromJson(Map<String, dynamic> json) =>
      InspirationCenterpieceConfig(
        enabled: json['enabled'] as bool? ?? true,
        activeImageId: json['activeImageId'] as String? ?? 'custom-default-1',
        images: (json['images'] as List<dynamic>? ?? [])
            .map((e) =>
                CustomInspirationImage.fromJson(e as Map<String, dynamic>))
            .toList(),
        updatedAt: json['updatedAt'] as String? ?? '',
      );
}
