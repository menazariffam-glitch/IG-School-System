/* RCG - app (stage 1) */
(function () {
  "use strict";
  var D = window.SCHOOL_DATA;
  var app = document.getElementById("app");
  var API_URL = "https://script.google.com/macros/s/AKfycbzOzBYLjBLq6HnSvYUT5GLvy-UseoWKawJvSeJefHV9LoWbE9X00uliLCX0jtG-28vp/exec";
  var APP_VERSION = "v0.55";
  var TOKEN = "";
  var SCHOOL_CODE = "";   // subscription code entered once per device
  var SCHOOL = null;      // {id,nameEn,nameAr,expiry,status,contact}
  var LOCK = null;        // {reason, school}
  var OWNER = null;       // owner session {token, schools[]}          // set to the Apps Script /exec URL when live
  var LIVE = false;
  var LOADERR = false;
  var GATE_T0 = 0;
  var GOOGLE_CLIENT_ID = "282438866445-r5ib3171rh8d2jnsh9p1vp3vt0i6vkn4.apps.googleusercontent.com";

  /* ---------- language ---------- */
  var LANG_KEY = "igs.lang";
  function readStore(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function writeStore(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

  var lang = readStore(LANG_KEY) === "ar" ? "ar" : "en";
  function L(en, ar) { return lang === "ar" ? ar : en; }
  function nm(o) { return o ? (lang === "ar" ? o.ar : o.en) : ""; }
  function personName(p) { return p ? nm(p.first) + " " + nm(p.last) : ""; }
  function setLang(l) {
    lang = l; writeStore(LANG_KEY, l);
    document.documentElement.lang = l;
    document.documentElement.dir = l === "ar" ? "rtl" : "ltr";
    render();
  }

  var T = {
    appName: ["IG School System", "نظام مدارس IG"],
    byline: ["Mina Fam · School management", "مينا فام · إدارة مدرسة"],
    tagline: ["School management", "إدارة المدرسة"],
    signIn: ["Sign in", "دخول"],
    username: ["Username", "اسم المستخدم"],
    password: ["Password", "كلمة السر"],
    demoAccounts: ["Demo accounts - tap one to look around", "حسابات تجريبية - اضغط واحد للدخول"],
    admin: ["Admin", "إدارة"],
    teacher: ["Teacher", "مدرس"],
    student: ["Student", "طالب"],
    parent: ["Parent", "ولي أمر"],
    home: ["Home", "الرئيسية"],
    students: ["Students", "الطلبة"],
    classes: ["Classes", "الفصول"],
    staff: ["Staff", "الموظفين"],
    users: ["Users & accounts", "المستخدمين والحسابات"],
    timetable: ["Timetable", "الجدول"],
    settings: ["Settings", "الإعدادات"],
    menu: ["Menu", "القائمة"],
    signOut: ["Sign out", "خروج"],
    search: ["Search", "بحث"],
    allClasses: ["All classes", "كل الفصول"],
    overview: ["Overview", "بيانات الطالب"],
    attendance: ["Attendance", "الحضور"],
    marks: ["Marks", "الدرجات"],
    soon: ["Soon", "قريبًا"],
    comingSoon: ["Coming in the next stage", "هيتعمل في المرحلة الجاية"],
    back: ["Back", "رجوع"],
    studentsCount: ["Students", "طلبة"],
    staffCount: ["Staff", "موظفين"],
    classesCount: ["Classes", "فصول"],
    attendanceToday: ["Attendance today", "حضور النهاردة"],
    modules: ["Modules", "الأقسام"],
    learn: ["Learn", "التعليم"],
    people: ["People", "الأشخاص"],
    assess: ["Assess", "التقييم"],
    other: ["Other", "أخرى"],
    adminGroup: ["Admin", "الإدارة"],
    formGroup: ["Form group", "الفصل"],
    house: ["House", "البيت"],
    studentId: ["Student ID", "رقم الطالب"],
    gender: ["Gender", "النوع"],
    dob: ["Date of birth", "تاريخ الميلاد"],
    enrolled: ["Enrolled", "تاريخ الالتحاق"],
    guardian: ["Guardian", "ولي الأمر"],
    phone: ["Phone", "تليفون"],
    email: ["Email", "إيميل"],
    status: ["Status", "الحالة"],
    active: ["Active", "مفعّل"],
    inactive: ["Inactive", "موقوف"],
    male: ["Male", "ذكر"],
    female: ["Female", "أنثى"],
    medical: ["Medical note", "ملاحظة طبية"],
    sen: ["Learning support", "دعم تعلم"],
    subject: ["Subject", "المادة"],
    room: ["Room", "قاعة"],
    teacherCol: ["Teacher", "المدرس"],
    enrol: ["Students", "عدد الطلبة"],
    schedule: ["Weekly schedule", "الجدول الأسبوعي"],
    day: ["Day", "اليوم"],
    present: ["Present", "حاضر"],
    absent: ["Absent", "غائب"],
    late: ["Late", "متأخر"],
    attendanceRate: ["Attendance rate", "نسبة الحضور"],
    recentAbsences: ["Recent absences", "الغياب الأخير"],
    noAbsences: ["No absences in the last 20 school days", "مفيش غياب في آخر ٢٠ يوم دراسي"],
    term1: ["Term 1", "الفصل الأول"],
    term2: ["Term 2", "الفصل الثاني"],
    target: ["Target", "المستهدف"],
    noResults: ["Nothing matches that search", "مفيش نتائج للبحث ده"],
    myRecord: ["My record", "بياناتي"],
    myChildren: ["My children", "أولادي"],
    greeting: ["Welcome back", "أهلًا بيك"],
    role: ["Role", "الصلاحية"],
    lastLogin: ["Last login", "آخر دخول"],
    linkedTo: ["Linked to", "مرتبط بـ"],
    schoolInfo: ["School", "المدرسة"],
    academicYear: ["Academic year", "السنة الدراسية"],
    term: ["Term", "الفصل"],
    permissions: ["Module access by role", "صلاحيات الأقسام"],
    language: ["Language", "اللغة"],
    version: ["Version", "الإصدار"],
    dataNote: ["Showing a small demo set in the browser. Real school data loads from the Google Sheet once the app is switched to live.",
      "المرحلة الأولى بتشتغل على بيانات تجريبية صغيرة في المتصفح. شيت جوجل وسيرفر Apps Script بعد كده، وبعدهم بيانات المدرسة الحقيقية."],
    stage: ["Stage 1", "المرحلة ١"],
    viewProfile: ["Open profile", "افتح الملف"],
    myClasses: ["My classes", "فصولي"],
    nobody: ["No records", "مفيش سجلات"],
    since: ["Since", "من"],
    subjects: ["Subjects", "المواد"],
    groupBy: ["Filter", "تصفية"],
    today: ["Today", "النهاردة"],
    tomorrow: ["Tomorrow", "بكرة"]
  };
  function t(key) { var v = T[key]; return v ? (lang === "ar" ? v[1] : v[0]) : key; }

  /* ---------- modules (Gibbon structure) ---------- */
  var MODULES = [
    { id: "planner", group: "learn", en: "Planner", ar: "خطط الدروس", icon: "book",
      descEn: "Lesson plans with rich media, homework, outcomes and class attendance.",
      descAr: "خطط دروس بوسائط متعددة، واجبات، نواتج تعلم وحضور الحصة.", built: true },
    { id: "departments", group: "learn", en: "Departments", ar: "الأقسام", icon: "building", built: true,
      descEn: "Learning areas, scope and sequence, and department documents.",
      descAr: "مجالات التعلم وتسلسل المنهج وملفات الأقسام." },
    { id: "resources", group: "learn", en: "Resources", ar: "المصادر", icon: "folder",
      descEn: "A school-wide catalogue of resources shared by teachers.",
      descAr: "مكتبة مصادر على مستوى المدرسة يشترك فيها المدرسين." , built: true},
    { id: "timetable", group: "learn", en: "Timetable", ar: "الجدول", icon: "calendar", built: true,
      descEn: "Individual timetables for any student or teacher, room bookings.",
      descAr: "جدول أي طالب أو مدرس، وحجوزات القاعات." },
    { id: "activities", group: "learn", en: "Activities", ar: "الأنشطة", icon: "star",
      descEn: "Activities programme with online sign-up and attendee lists.",
      descAr: "برنامج أنشطة بتسجيل أونلاين وقوائم مشاركين." , built: true},
    { id: "needs", group: "learn", en: "Individual needs", ar: "احتياجات فردية", icon: "heart",
      descEn: "Individual education plans and learning support records.",
      descAr: "خطط تعليم فردية وسجلات دعم التعلم." , built: true},
    { id: "library", group: "learn", en: "Library", ar: "المكتبة", icon: "book",
      descEn: "Catalogue and loan any item: books, devices, cameras.",
      descAr: "فهرسة وإعارة أي حاجة: كتب، أجهزة، كاميرات." , built: true},

    { id: "students", group: "people", en: "Students", ar: "الطلبة", icon: "users", built: true,
      descEn: "Student profiles: personal, family, medical and academic data in one place.",
      descAr: "ملف الطالب: بيانات شخصية وعائلية وطبية ودراسية في مكان واحد." },
    { id: "apply", group: "people", en: "Application form", ar: "طلبات الالتحاق", icon: "clipboard",
      descEn: "Online applications, a priority queue, accept or reject.",
      descAr: "طلبات التحاق أونلاين، قائمة أولويات، قبول أو رفض." , built: true},
    { id: "attendance", group: "people", en: "Attendance", ar: "الحضور", icon: "check",
      descEn: "Take attendance for form groups, set future absences, report patterns.",
      descAr: "تسجيل حضور الفصول، تسجيل غياب مسبق، تقارير الغياب.", built: true },
    { id: "behaviour", group: "people", en: "Behaviour", ar: "السلوك", icon: "flag",
      descEn: "Positive and negative behaviour notes with follow-up.",
      descAr: "ملاحظات سلوك إيجابي وسلبي مع متابعة." , built: true},
    { id: "dataupdater", group: "people", en: "Data updater", ar: "تحديث البيانات", icon: "edit",
      descEn: "Staff and parents submit changes to personal and medical data.",
      descAr: "الموظفين وأولياء الأمور يعدّلوا البيانات الشخصية والطبية.", built: true },
    { id: "staff", group: "people", en: "Staff", ar: "الموظفين", icon: "badge", built: true,
      descEn: "Staff directory, contracts and job applications.",
      descAr: "دليل الموظفين والعقود وطلبات التوظيف." },
    { id: "bus", group: "people", en: "Transport", ar: "الأتوبيس", icon: "bus", built: true,
      descEn: "Bus routes with stops and times, the driver and vehicle, and which students ride each route.",
      descAr: "خطوط الأتوبيس بالمواقف والمواعيد والسواق والعربية، ومين راكب كل خط." },
    { id: "formgroups", group: "people", en: "Form groups", ar: "الفصول", icon: "grid", built: true,
      descEn: "Form groups, tutors and tutees, and where they are.",
      descAr: "الفصول والمشرفين والطلبة وأماكنهم." },

    { id: "markbook", group: "assess", en: "Markbook", ar: "سجل الدرجات", icon: "chart",
      descEn: "Continuous academic records, visible to students and parents.",
      descAr: "تسجيل مستمر للدرجات، ظاهر للطلبة وأولياء الأمور.", built: true },
    { id: "reports", group: "assess", en: "Reports", ar: "التقارير", icon: "file", built: true,
      descEn: "Attendance, marks and student reports - export to PDF or Excel.",
      descAr: "تقارير الحضور والدرجات والطالب - تصدير PDF أو Excel." },
    { id: "rubrics", group: "assess", en: "Rubrics", ar: "معايير التقييم", icon: "list", built: true,
      descEn: "Clickable rubrics and progress tracking over time.",
      descAr: "معايير تقييم تفاعلية ومتابعة التقدم." },
    { id: "tracking", group: "assess", en: "Tracking", ar: "المتابعة", icon: "trend", built: true,
      descEn: "Graphs of progress by student, class or cohort.",
      descAr: "رسوم بيانية للتقدم حسب الطالب أو الفصل أو الدفعة." },
    { id: "formal", group: "assess", en: "Formal assessment", ar: "الامتحانات", icon: "file", built: true,
      descEn: "Internal and external assessments with value-added scores.",
      descAr: "امتحانات داخلية وخارجية مع حساب القيمة المضافة." },
    { id: "crowd", group: "assess", en: "Crowd assessment", ar: "تقييم جماعي", icon: "users", built: true,
      descEn: "Share work with a group for peer assessment.",
      descAr: "مشاركة الأعمال مع مجموعة للتقييم المتبادل." },

    { id: "choices", group: "assess", en: "Subject choices", ar: "اختيار المواد", icon: "check", built: true,
      descEn: "Students pick their subjects; each subject carries its board exam entry and statement.",
      descAr: "الطلاب يختاروا المواد، وكل مادة لها بيانات امتحان البورد والبيان." },

    { id: "alerts", group: "people", en: "Guardian alerts", ar: "تنبيهات أولياء الأمور", icon: "flag", built: true,
      descEn: "Automatic alerts to the guardian when a student is absent or scores below 50 in a subject.",
      descAr: "تنبيهات تلقائية لولي الأمر لما الطالب يغيب أو يجيب أقل من 50 في مادة." },
    { id: "backup", group: "admin", en: "Backup and export", ar: "نسخة احتياطية", icon: "download", built: true,
      descEn: "Download everything the school has saved, as a JSON backup or as an Excel workbook with one sheet per table.",
      descAr: "نزّل كل اللي المدرسة حفظته، نسخة JSON أو ملف إكسل فيه شيت لكل جدول." },
    { id: "studentcard", group: "people", en: "Student card", ar: "كارت الطالب", icon: "badge", built: true,
      descEn: "A printable card for every student with a QR code carrying the student ID, for marking attendance.",
      descAr: "كارت لكل طالب يتطبع وفيه كود QR برقم الطالب، لتسجيل الحضور." },
    { id: "cover", group: "people", en: "Teacher cover", ar: "تغطية الغياب", icon: "calendar", built: true,
      descEn: "When a teacher is out, see their lessons for the day and give each one to a teacher who is free at that period.",
      descAr: "لما مدرس يغيب، شوف حصصه في اليوم ووزّع كل حصة على مدرس فاضي في نفس الحصة." },
    { id: "meetings", group: "people", en: "Guardian meetings", ar: "مقابلات أولياء الأمور", icon: "calendar", built: true,
      descEn: "Staff open a meeting with a teacher and set the times; guardians book one free slot each.",
      descAr: "المدرسين يعملوا مقابلة مع مدرس ويحددوا المواعيد، وولي الأمر يحجز ميعاد فاضي واحد." },
    { id: "monthly", group: "assess", en: "Monthly report", ar: "التقرير الشهري", icon: "chart", built: true,
      descEn: "One month of a pupil's grades, attendance and behaviour on a printable page for the guardian.",
      descAr: "شهر واحد من درجات الطالب وحضوره وسلوكه في صفحة تتطبع لولي الأمر." },
    { id: "exits", group: "people", en: "Exit permits", ar: "تصاريح الخروج", icon: "flag", built: true,
      descEn: "Issue and print a permit when a pupil leaves before the end of the day.",
      descAr: "اصدر واطبع تصريح لما الطالب يمشي قبل آخر اليوم." },
    { id: "results", group: "assess", en: "Results and certificates", ar: "النتائج والشهادات", icon: "file", built: true,
      descEn: "Final grades per subject with a letter grade, a printable statement of results, and a printable certificate.",
      descAr: "الدرجات النهائية لكل مادة مع التقدير، وبيان نتائج يتطبع، وشهادة تتطبع." },
    { id: "scan", group: "people", en: "QR attendance", ar: "حضور بالكود", icon: "badge", built: true,
      descEn: "Scan a student card with the phone camera to mark that student present, for the open lesson or the daily register.",
      descAr: "اقرأ كارت الطالب بكاميرا التليفون عشان تسجله حاضر، لحضور الحصة أو حضور اليوم." },
    { id: "lessonatt", group: "learn", en: "Lesson attendance", ar: "حضور الحصص", icon: "check", built: true,
      descEn: "Take the register lesson by lesson: who is present, absent or late in each period, saved as you tap.",
      descAr: "سجّل الحضور حصة حصة: مين حاضر وغايب ومتأخر في كل حصة، وبيتحفظ أول ما تدوس." },
    { id: "homework", group: "learn", en: "Homework", ar: "الواجب", icon: "book", built: true,
      descEn: "Homework per lesson: set it, see who handed in, follow up the ones who did not, and mark it.",
      descAr: "واجب لكل حصة: تكتبه، تشوف مين سلّم، تتابع اللي ما سلّمش، وتديه درجة." },
    { id: "examtimetable", group: "assess", en: "Exam timetable", ar: "جدول الامتحانات", icon: "calendar", built: true,
      descEn: "Exam sittings with date, room, committee and invigilators, and a seat number for every student.",
      descAr: "جلسات الامتحان بالتاريخ والقاعة واللجنة والمراقبين، ورقم جلوس لكل طالب." },
    { id: "remarks", group: "assess", en: "Re-mark requests", ar: "إعادة التصحيح", icon: "edit", built: true,
      descEn: "A student asks for a re-mark, the exams officer approves, the parent approves, then it goes to Cambridge or Edexcel.",
      descAr: "الطالب يطلب إعادة تصحيح، مسؤول الامتحانات يوافق، ولي الأمر يوافق، وبعدين تروح لكامبريدج أو إيدكسل." },
    { id: "termreports", group: "assess", en: "Term reports", ar: "تقارير الترم", icon: "file", built: true,
      descEn: "Report card per student: marks, attendance, effort, teacher comment and signatures.",
      descAr: "تقرير لكل طالب: الدرجات والحضور والاجتهاد وتعليق المدرس والتوقيعات." },

    { id: "messenger", group: "other", en: "Messenger", ar: "الرسائل", icon: "message",
      descEn: "Message groups of staff, students and parents by email, SMS or wall.",
      descAr: "رسائل لمجموعات من الموظفين والطلبة وأولياء الأمور.", built: true },
    { id: "finance", group: "other", en: "Finance", ar: "المالية", icon: "wallet",
      descEn: "Fees, invoices, receipts, payments and expenses.",
      descAr: "المصاريف والفواتير والإيصالات والمدفوعات." , built: true},

    { id: "schooladmin", group: "admin", en: "School admin", ar: "إدارة المدرسة", icon: "building",
      descEn: "School years, year groups, form groups, houses, terms and school days.",
      descAr: "السنوات الدراسية والصفوف والفصول والبيوت والفترات وأيام الدراسة.", built: true, adminOnly: true },
    { id: "users", group: "admin", en: "Users & accounts", ar: "المستخدمين", icon: "key", built: true, adminOnly: true,
      descEn: "Users, families, enrolment, medical data and updates.",
      descAr: "المستخدمين والعائلات والقبول والبيانات الطبية." },
    { id: "timetableadmin", group: "admin", en: "Timetable admin", ar: "إدارة الجدول", icon: "calendar",
      descEn: "Courses, classes, enrolment and timetable framework.",
      descAr: "المواد والفصول والتسجيل وإطار الجدول.", built: true },
    { id: "audit", group: "admin", en: "Audit log", ar: "سجل التغييرات", icon: "history", built: true, adminOnly: true,
      descEn: "Who changed what, and when. Admin only.",
      descAr: "مين غيّر إيه وامتى. للإدارة بس." },
    { id: "system", group: "admin", en: "System admin", ar: "إدارة النظام", icon: "settings", built: true, adminOnly: true,
      descEn: "Settings, modules, themes and updates.",
      descAr: "الإعدادات والأقسام والمظهر والتحديثات." }
  ];
  var GROUPS = [
    { id: "learn", key: "learn" },
    { id: "people", key: "people" },
    { id: "assess", key: "assess" },
    { id: "other", key: "other" },
    { id: "admin", key: "adminGroup" }
  ];

  var ICONS = {
    eye: "M12 5c-5 0-9 4.5-9 7s4 7 9 7 9-4.5 9-7-4-7-9-7zm0 11a4 4 0 110-8 4 4 0 010 8z",
    plus: "M12 5v14M5 12h14",
    download: "M12 3v12M7 11l5 5 5-5M5 21h14",
    book: "M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5V5.5zM20 18v3H6.5",
    building: "M4 21V6l7-3v18M11 21h9V9h-9M7 8v0M7 12v0M7 16v0M15 12v0M15 16v0",
    folder: "M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z",
    calendar: "M4 6h16v15H4zM4 10h16M8 3v4M16 3v4",
    star: "M12 3.5l2.6 5.6 6 .8-4.4 4.2 1.1 6-5.3-3-5.3 3 1.1-6L3.4 9.9l6-.8z",
    heart: "M12 20s-7-4.4-7-9a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 4.6-7 9-7 9z",
    users: "M8 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2 20c0-3.3 2.7-6 6-6s6 2.7 6 6M17 4.5a3 3 0 0 1 0 6M18 14c2.3.6 4 2.6 4 6",
    clipboard: "M8 4h8v3H8zM6 5H5v16h14V5h-1M9 11h6M9 15h4",
    bus: "M4 16V7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v9M4 16h16M4 16v2h3v-2M17 16v2h3v-2M6 9h12M7 12h.01M17 12h.01",
    history: "M12 8v5l4 2M3 12a9 9 0 1 0 3-6.7M3 4v5h5",
    check: "M4 12.5l5 5L20 6.5",
    flag: "M5 21V4h13l-2.5 4.5L18 13H5",
    edit: "M4 20h4L20 8l-4-4L4 16zM14 6l4 4",
    badge: "M12 3l7 3v6c0 4-3 7-7 9-4-2-7-5-7-9V6z",
    grid: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
    chart: "M4 20V9M10 20V4M16 20v-7M22 20H2",
    list: "M8 6h13M8 12h13M8 18h13M3 6v0M3 12v0M3 18v0",
    trend: "M3 17l6-6 4 4 8-8M15 7h6v6",
    file: "M6 3h8l4 4v14H6zM14 3v5h5",
    message: "M4 5h16v11H9l-5 4z",
    wallet: "M3 7h18v12H3zM3 7l3-3h12l3 3M16 13v0",
    key: "M14 4a5 5 0 1 1-4.6 7L4 16.5V20h3.5l1-1v-2h2v-2h2l1.5-1.5A5 5 0 0 0 14 4z",
    settings: "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-2.9 1.2 2 2 0 1 1-4 0 1.7 1.7 0 0 0-2.9-1.2l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.7 1.7 0 0 0 3 15a2 2 0 1 1 0-4 1.7 1.7 0 0 0 1.4-2.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1A1.7 1.7 0 0 0 10 4.6a2 2 0 1 1 4 0 1.7 1.7 0 0 0 2.9 1.2l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1A1.7 1.7 0 0 0 21 11a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z",
    home: "M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z",
    menu: "M4 7h16M4 12h16M4 17h16",
    close: "M6 6l12 12M18 6L6 18",
    chevron: "M9 6l6 6-6 6",
    search: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4",
    clock: "M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM12 8v4.5l3 1.8",
    logout: "M10 4H5v16h5M15 8l4 4-4 4M19 12H9",
    phone: "M6 3h3l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v3a2 2 0 0 1-2 2A16 16 0 0 1 4 5a2 2 0 0 1 2-2z"
  };
  function icon(name, cls) {
    var d = ICONS[name] || ICONS.grid;
    return '<svg class="ic ' + (cls || "") + '" viewBox="0 0 24 24" aria-hidden="true"><path d="' + d + '"/></svg>';
  }

  /* ---------- session ---------- */
  var session = null;

  function accountByLogin(u, p) {
    u = (u || "").trim().toLowerCase();
    for (var i = 0; i < D.accounts.length; i++) {
      var a = D.accounts[i];
      if (a.username.toLowerCase() === u && a.password === p) return a;
    }
    return null;
  }
  function kidList() {
    if (!session) return [];
    if (session.kids && session.kids.length) return session.kids;
    var raw = String(session.personId || "");
    return raw.split(",").map(function (x) { return x.trim(); }).filter(Boolean);
  }
  function isMyChild(sid) {
    if (!isPupilRole()) return false;
    return kidList().indexOf(String(sid)) >= 0 || String(session.personId) === String(sid);
  }
  function normSession() {
    if (!session) return;
    var ids = String(session.personId || "").split(",").map(function (x) { return x.trim(); }).filter(Boolean);
    var stored = (session.kids || []).map(String);
    if (session.role === "parent") {
      stored = stored.filter(function (id) { return ids.indexOf(id) >= 0; });
    } else {
      for (var si = 0; si < stored.length; si++) { if (stored[si] && ids.indexOf(stored[si]) < 0) ids.push(stored[si]); }
    }
    session.kids = ids;
    if (session.role === "parent" && ids.length > 1) {
      var want = ui.activeKid && ids.indexOf(ui.activeKid) >= 0 ? ui.activeKid : ids[0];
      session.personId = want;
    }
  }
  function signIn(acc) {
    session = acc;
    normSession();
    try { writeStore("igs.session", JSON.stringify(acc)); } catch (e) {}
    go("#/home");
  }
  function signOut() {
    if (API_URL && TOKEN) apiPost({ action: "logout" });
    clearToken();
    go("#/login");
  }

  /* ---------- helpers ---------- */
  function fgById(id) { return D.formGroups.filter(function (f) { return f.id === id; })[0]; }
  function houseById(id) { return D.houses.filter(function (h) { return h.id === id; })[0]; }
  function staffById(id) { return D.staff.filter(function (s) { return s.id === id; })[0]; }
  function studentById(id) { return D.students.filter(function (s) { return s.id === id; })[0]; }
  function classById(id) { return D.classes.filter(function (c) { return c.id === id; })[0]; }
  function subjectById(id) { return D.subjects.filter(function (s) { return s.id === id; })[0]; }
  function initials(person) {
    return (person.first.en.charAt(0) + person.last.en.charAt(0)).toUpperCase();
  }
  function studentsIn(fgId) { return D.students.filter(function (s) { return s.formGroup === fgId; }); }
  function studentsOfClass(c) { return studentsIn(c.formGroup); }
  function attendanceStats(studentId) {
    var rows = D.attendance[studentId] || [];
    var p = 0, a = 0, l = 0;
    rows.forEach(function (r) { if (r.state === "P") p++; else if (r.state === "A") a++; else l++; });
    var total = rows.length || 1;
    return { present: p, absent: a, late: l, rate: Math.round((p / total) * 100), rows: rows };
  }
  function averageMark(studentId) {
    var m = D.marks[studentId] || {};
    var sum = 0, n = 0;
    D.subjects.forEach(function (s) { if (m[s.id]) { sum += m[s.id].term2; n++; } });
    return n ? Math.round(sum / n) : 0;
  }
  function fmtDate(iso) {
    if (!iso) return "";
    var p = iso.split("-");
    if (lang === "ar") return p[2] + "/" + p[1] + "/" + p[0];
    var months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    return Number(p[2]) + " " + months[Number(p[1]) - 1] + " " + p[0];
  }
  function isPupilRole() { return session && (session.role === "student" || session.role === "parent"); }
  function permTable() { return D.permissions || {}; }
  var DEFAULT_PERMS = (function () {
    var pupil = ["timetable","planner","homework","attendance","markbook","termreports","examtimetable","remarks","choices","results","monthly","messenger","library","resources","activities","behaviour","meetings"];
    var guardian = pupil.concat(["alerts","bus","finance","studentdocs"]);
    var adminOnly = ["users","schooladmin","system","audit","backup"];
    var mods = ["home","students","classes","timetable","staff","formgroups","attendance","markbook","planner","messenger","timetableadmin","reports","departments","resources","activities","needs","library","apply","behaviour","dataupdater","rubrics","tracking","formal","crowd","choices","termreports","finance","remarks","examtimetable","alerts","bus","audit","users","schooladmin","system","homework","cover","studentdocs","backup","lessonatt","scan","results","monthly","meetings","exits"];
    var out = {};
    mods.forEach(function (m) {
      var ao = adminOnly.indexOf(m) >= 0;
      out[m] = { admin: true, teacher: !ao, student: pupil.indexOf(m) >= 0, parent: guardian.indexOf(m) >= 0 };
    });
    return out;
  })();
  function permAllowed(role, modId) {
    if (!role) return false;
    if (role === "admin") return true;
    if (modId === "users" || modId === "schooladmin" || modId === "system") return false;
    var p = permTable()[modId] || DEFAULT_PERMS[modId];
    if (!p) return role !== "student" && role !== "parent";
    return !!p[role];
  }
  function canSee(mod) { return session ? permAllowed(session.role, mod.id) : false; }
  function modulesFor(role) { return MODULES.filter(function (m) { return permAllowed(role, m.id); }); }

  /* ---------- router ---------- */
  function route() {
    var h = (location.hash || "#/home").replace(/^#/, "");
    var parts = h.split("/").filter(Boolean);
    return { path: parts[0] || "home", id: parts[1] || null };
  }
  function go(hash) {
    if (location.hash === hash) { render(); return; }
    location.hash = hash;
  }
  window.addEventListener("hashchange", function () { ui.userEdit = null; ui.userPw = null; render(); window.scrollTo(0, 0); });
  document.addEventListener("click", function (e) {
    var navLink = e.target.closest ? e.target.closest('a[href^="#/"]') : null;
    if (navLink) { ui.userEdit = null; ui.userPw = null; }
  }, true);

  /* ---------- shell ---------- */
  function currentTitle(r) {
    if (r.path === "student") return t("students");
    if (r.path === "class") return t("classes");
    if (r.path === "soon") return moduleTitle(r.id);
    if (["attendance", "markbook", "planner", "messenger", "timetableadmin", "reports", "departments", "resources", "activities", "needs", "library", "apply", "behaviour", "dataupdater", "rubrics", "tracking", "formal", "crowd", "finance", "receipt", "choices", "termreports", "remarks", "examtimetable", "alerts", "bus", "audit", "homework", "cover", "studentcard", "backup", "lessonatt", "scan", "results", "meetings", "exits", "monthly"].indexOf(r.path) >= 0) return moduleTitle(r.path);
    if (r.path === "account") return L("Student account", "كشف حساب الطالب");
    if (r.path === "report") return L("Report card", "تقرير الطالب");
    if (r.path === "statement") return L("Subject statement", "بيان المواد");
    if (r.path === "results") return L("Results and certificates", "النتائج والشهادات");
    if (r.path === "cert") return L("Certificate", "شهادة");
    if (r.path === "meetings") return L("Guardian meetings", "مقابلات أولياء الأمور");
    if (r.path === "exits") return L("Exit permits", "تصاريح الخروج");
    if (r.path === "monthly") return L("Monthly report", "التقرير الشهري");
    var map = { home: "home", students: "students", classes: "classes", timetable: "timetable", staff: "staff", users: "users", settings: "settings" };
    return t(map[r.path] || "home");
  }
  var ROUTE_FOR = {
    students: "students", staff: "staff", timetable: "timetable", formgroups: "classes", users: "users",
    attendance: "attendance", markbook: "markbook", planner: "planner", messenger: "messenger",
    timetableadmin: "timetableadmin", schooladmin: "schooladmin", system: "settings", reports: "reports"
  };
  function routeFor(m) { return m.built ? "#/" + (ROUTE_FOR[m.id] || m.id) : "#/soon/" + m.id; }
  function moduleTitle(id) {
    if (id === "receipt") return L("Receipt", "إيصال");
    var m = MODULES.filter(function (x) { return x.id === id; })[0];
    return m ? L(m.en, m.ar) : id;
  }
  function drawerHtml() {
    var groups = GROUPS.map(function (g) {
      var mods = MODULES.filter(function (m) {
        if (m.group !== g.id) return false;
        return permAllowed(session.role, m.id);
      });
      if (!mods.length) return "";
      return '<div class="nav-group"><div class="nav-label">' + t(g.key) + "</div>" +
        mods.map(function (m) {
          var href = routeFor(m);
          return '<a class="nav-item" href="' + href + '">' + icon(m.icon) +
            "<span>" + L(m.en, m.ar) + "</span>" +
            (m.built ? "" : '<em class="chip chip-quiet">' + t("soon") + "</em>") + "</a>";
        }).join("") + "</div>";
    }).join("");
    return '<div class="drawer-head">' +
      '<div class="crest crest-sm">IG</div>' +
      "<div><strong>" + t("appName") + "</strong>" +
      '<span class="muted small">' + L(D.school.shortEn, D.school.shortAr) + " · " + nm(D.school.term) + "</span></div>" +
      '<button class="icon-btn drawer-close" data-action="close-drawer" aria-label="close">' + icon("close") + "</button>" +
      "</div>" +
      '<nav class="drawer-nav">' + groups + "</nav>" +
      '<div class="drawer-foot">' +
      '<div class="who"><span class="avatar">' + initials({ first: { en: session.name.en.split(" ")[0] }, last: { en: session.name.en.split(" ")[1] || "" } }) + "</span>" +
      "<div><strong>" + nm(session.name) + "</strong>" +
      '<span class="muted small">' + t(session.role) + "</span></div></div>" +
      '<button class="btn ghost full" data-action="signout">' + icon("logout") + t("signOut") + "</button>" +
      "</div>";
  }
  function accountRow() {
    if (!session) return null;
    var rows = (D && D.accounts) || [];
    for (var i = 0; i < rows.length; i++) { if (String(rows[i].username) === String(session.username)) return rows[i]; }
    return null;
  }
  function linkedKidIds() {
    if (!session) return [];
    var me = accountRow();
    var ids = me ? String(me.personId || "").split(",").map(function (x) { return x.trim(); }).filter(Boolean) : [];
    if (ids.length) return ids;
    if (LIVE) return [];
    return [];
  }
  function kidOptions() {
    if (!session || session.role !== "parent") return [];
    var out = [];
    linkedKidIds().forEach(function (id) { id = String(id || "").trim(); if (id && out.indexOf(id) < 0) out.push(id); });
    return out;
  }
  function userStrip() {
    if (!session || !session.name) return "";
    var nmv = nm(session.name) || String(session.username || "");
    return '<div class="user-strip">' +
      '<span class="us-name">' + esc(nmv) + "</span>" +
      '<span class="us-role">' + esc(t(session.role)) + "</span></div>";
  }
  function shell(inner) {
    var r = route();
    return userStrip() + '<header class="appbar">' +
      '<button class="icon-btn" data-action="open-drawer" aria-label="menu">' + icon("menu") + "</button>" +
      '<div class="appbar-title"><strong>' + currentTitle(r) + "</strong>" +
      '<span class="muted small">' + t("appName") + " · " + L(D.school.shortEn, D.school.shortAr) + ' · <span class="ver">' + APP_VERSION + "</span></span></div>" +
      '<button class="lang-btn" data-action="lang">' + (lang === "ar" ? "EN" : "ع") + "</button>" +
      "</header>" +
      (session && session.role === "parent" && kidOptions().length > 1
        ? ((ui.renderPath || route().path) === "home"
          ? '<div class="kid-bar"><label for="kidSwitch">' + L("Child", "الابن") + '</label><select id="kidSwitch" class="select kid-select" data-kid-switch>' +
            kidOptions().map(function (k) {
              var st0 = studentById(k);
              return '<option value="' + esc(k) + '"' + (String(k) === String(session.personId) ? " selected" : "") + ">" + esc(st0 ? personName(st0) : k) + "</option>";
            }).join("") + "</select></div>"
          : '<div class="kid-line"><span class="kid-line-label">' + L("Child", "الابن") + "</span><strong>" +
            esc((function () { var st1 = studentById(session.personId); return st1 ? personName(st1) : String(session.personId || ""); })()) + "</strong></div>")
        : "") +
      '<main class="view">' + inner + "</main>" +
      '<nav class="tabbar">' +
      tabItem("home", "home", "#/home") +
      tabItem("students", "users", session.role === "student" || session.role === "parent" ? "#/student/" + session.personId : "#/students") +
      tabItem("classes", "grid", "#/classes") +
      tabItem("timetable", "calendar", "#/timetable") +
      '<button class="tab" data-action="open-drawer">' + icon("menu") + "<span>" + t("menu") + "</span></button>" +
      "</nav>" +
      '<div class="scrim" data-action="close-drawer"></div>' +
      '<aside class="drawer" id="drawer">' + drawerHtml() + "</aside>";
  }
  function tabItem(key, ic, href) {
    var r = route();
    var active = (key === "home" && r.path === "home") ||
      (key === "students" && (r.path === "students" || r.path === "student")) ||
      (key === "classes" && (r.path === "classes" || r.path === "class")) ||
      (key === "timetable" && r.path === "timetable");
    return '<a class="tab' + (active ? " is-active" : "") + '" href="' + href + '">' + icon(ic) + "<span>" + t(key) + "</span></a>";
  }

  /* ---------- login ---------- */
  function loginScreen() {
    return '<div class="login">' +
      '<div class="login-card">' +
      '<div class="crest">IG</div>' +
      "<h1>" + t("appName") + "</h1>" +
      '<p class="muted">' + t("byline") + "</p>" +
      '<p class="school-line">' + L(D.school.nameEn, D.school.nameAr) + " · " + nm(D.school.term) + " " + D.school.year + "</p>" +
      '<form class="login-form" data-form="login">' +
      '<label>' + t("username") + '<input name="username" autocomplete="username" autocapitalize="none" spellcheck="false"></label>' +
      '<label>' + t("password") + '<span class="pw-wrap"><button type="button" class="pw-eye" data-action="pw-eye" aria-label="' + esc(L("Show password", "وري الباسورد")) + '">' + icon("eye") + '</button><input name="password" type="password" autocomplete="current-password" autocapitalize="none" autocorrect="off" spellcheck="false"></span></label>' +
      '<p class="form-err" id="loginErr"></p>' +
      '<button class="btn primary full" type="submit">' + t("signIn") + "</button>" +
      "</form>" +
      '<div class="or-sep"><span>' + L("or", "أو") + "</span></div>" +
      '<div class="gsi-host" id="gsiHost"></div>' +
      '<p class="form-err" id="gsiErr"></p>' +
      '<a class="btn ghost full apply-link" href="apply.html">' + L("Apply for a place · تقديم طلب التحاق", "تقديم طلب التحاق · Apply for a place") + "</a>" +
      '<p class="foot-note" style="text-align:center;margin-top:6px">' +
      L("Signed in to another school? ", "مسجل على مدرسة تانية؟ ") +
      '<button class="link-btn" data-action="change-code">' + L("Enter the school code again", "اكتب كود المدرسة تاني") + "</button></p>" +
      (SCHOOL_CODE ? "" :
      '<div class="demo-block"><div class="muted small">' + t("demoAccounts") + "</div>" +
      '<div class="demo-row">' +
      '<button class="btn ghost sm" data-demo="admin">' + t("admin") + "</button>" +
      '<button class="btn ghost sm" data-demo="youssef">' + t("teacher") + "</button>" +
      '<button class="btn ghost sm" data-demo="sara">' + t("student") + "</button>" +
      '<button class="btn ghost sm" data-demo="parent">' + t("parent") + "</button>" +
      "</div></div>") +
      '<div class="login-foot"><button class="link-btn" data-action="lang">' + (lang === "ar" ? "English" : "العربية") + "</button>" +
      "<span>" + APP_VERSION + " · " + (LIVE ? L("Live", "مباشر") : t("stage")) + "</span></div>" +
      "</div></div>";
  }


  /* ---------- subscription + owner ---------- */
  function activateScreen(msg) {
    return '<div class="login"><div class="login-card">' +
      '<div class="crest">IG</div>' +
      "<h1>" + L("School code", "كود المدرسة") + "</h1>" +
      '<p class="muted">' + L("Enter the subscription code your school received. You do this once on this device.", "اكتب كود الاشتراك اللي المدرسة استلمته. بتعمله مرة واحدة على الجهاز ده.") + "</p>" +
      '<form class="login-form" data-form="activate">' +
      '<label>' + L("Code", "الكود") + '<input name="code" autocapitalize="characters" spellcheck="false" autocomplete="off"></label>' +
      '<p class="form-err" id="actErr">' + (msg || "") + "</p>" +
      '<button class="btn primary full" type="submit">' + L("Activate", "تفعيل") + "</button></form>" +
      '<div class="login-foot"><button class="link-btn" data-action="lang">' + (lang === "ar" ? "English" : "العربية") + "</button><span>" + APP_VERSION + "</span></div>" +
      "</div></div>";
  }
  function lockScreen() {
    var sc = (LOCK && LOCK.school) || SCHOOL || {};
    var why = LOCK ? LOCK.reason : "expired";
    var msg = why === "suspended" ? L("This school's subscription is suspended.", "اشتراك المدرسة موقوف.")
      : why === "activation" ? L("That code does not match this school.", "الكود ده مش بتاع المدرسة دي.")
      : L("This school's subscription has ended.", "اشتراك المدرسة خلص.");
    return '<div class="login"><div class="login-card">' +
      '<div class="crest">IG</div>' +
      "<h1>" + L("Subscription", "الاشتراك") + "</h1>" +
      '<p class="school-line">' + L(sc.nameEn || "", sc.nameAr || "") + "</p>" +
      "<p>" + msg + "</p>" +
      '<p class="muted small">' + L("Expiry", "ينتهي") + ": " + (sc.expiry || "-") + "</p>" +
      '<p class="muted small">' + L("To renew, contact", "للتجديد تواصل") + ": " + (sc.contact || "-") + "</p>" +
      '<button class="btn ghost full" data-action="change-code">' + L("Enter a different code", "ادخل كود تاني") + "</button>" +
      "</div></div>";
  }
  function ownerScreen() {
    if (!OWNER) {
      return '<div class="login"><div class="login-card">' +
        '<div class="crest">IG</div>' +
        "<h1>" + L("Owner", "المالك") + "</h1>" +
        '<p class="muted">' + L("Manage school subscriptions.", "إدارة اشتراكات المدارس.") + "</p>" +
        '<form class="login-form" data-form="owner">' +
        '<label>' + L("Owner password", "كلمة سر المالك") + '<input name="password" type="password" autocomplete="off"></label>' +
        '<p class="form-err" id="ownErr"></p>' +
        '<button class="btn primary full" type="submit">' + L("Open", "فتح") + "</button></form>" +
        '<div class="login-foot"><button class="link-btn" data-action="lang">' + (lang === "ar" ? "English" : "العربية") + "</button></div>" +
        "</div></div>";
    }
    var rows = OWNER.schools.map(function (s) {
      var act = s.status === "active";
      return "<tr><td>" + L(s.nameEn || s.id, s.nameAr || s.nameEn || s.id) + "</td><td>" + s.expiry + "</td><td>" +
        '<span class="chip chip-quiet">' + s.status + "</span></td><td>" +
        '<button class="btn ghost sm" data-owner="extend" data-id="' + s.id + '">+1y</button> ' +
        '<button class="btn ghost sm" data-owner="' + (act ? "suspend" : "activate") + '" data-id="' + s.id + '">' +
        (act ? L("Suspend", "إيقاف") : L("Activate", "تفعيل")) + "</button></td></tr>";
    }).join("");
    return '<div class="page"><h2>' + L("Schools", "المدارس") + "</h2>" +
      '<section class="card"><table class="marks"><thead><tr><th>' + L("School", "المدرسة") + "</th><th>" +
      L("Expiry", "ينتهي") + "</th><th>" + L("Status", "الحالة") + "</th><th></th></tr></thead><tbody>" + rows + "</tbody></table></section>" +
      '<p class="foot-note">' + L("+1y adds a year to the expiry date.", "+1y بيضيف سنة على تاريخ الانتهاء.") + "</p></div>";
  }

  /* ---------- home ---------- */
  function homeScreen() {
    var r = route();
    var isOwn = session.role === "student" || session.role === "parent";
    var list = session.role === "teacher"
      ? D.students.filter(function (s) { return D.classes.some(function (c) { return c.teacher === session.personId && c.formGroup === s.formGroup; }); })
      : D.students;
    var active = list.filter(function (s) { return s.status === "active"; });
    var rate = 0;
    var today = todayISO();
    var savedAny = false;
    D.formGroups.forEach(function (f) {
      var reg = DB.attendance[f.id] && DB.attendance[f.id][today];
      if (!reg) return;
      savedAny = true;
      var kids = studentsIn(f.id), p = 0;
      kids.forEach(function (s) { if (reg[s.id] === "P") p++; });
      rate += (p / kids.length) * 100;
    });
    if (savedAny) rate = Math.round(rate / D.formGroups.length);
    else { D.students.forEach(function (s) { rate += attendanceStats(s.id).rate; }); rate = Math.round(rate / D.students.length); }

    var stats = isOwn
      ? statCard("attendance", t("attendanceRate"), attendanceStats(session.personId).rate + "%", "#/attendance")
      : statCard("users", t("studentsCount"), String(active.length), "#/students") +
        statCard("badge", t("staffCount"), String(D.staff.length), "#/staff") +
        statCard("grid", t("classesCount"), String(D.classes.length), "#/classes") +
        statCard("check", t("attendanceToday"), rate + "%", "");

    var groupsHtml = GROUPS.map(function (g) {
      var mods = MODULES.filter(function (m) {
        if (m.group !== g.id) return false;
        if (m.adminOnly && session.role !== "admin") return false;
        if (isOwn) return ["timetable", "planner", "homework", "attendance", "markbook", "termreports", "examtimetable", "remarks", "choices", "results", "monthly", "messenger", "library", "behaviour"].indexOf(m.id) >= 0;
        return true;
      });
      if (!mods.length) return "";
      return '<section class="mod-group"><h2 class="group-label">' + t(g.key) + "</h2>" +
        '<div class="mod-grid">' + mods.map(modTile).join("") + "</div></section>";
    }).join("");

    var ownCard = "";
    if (isOwn) {
      var st = studentById(session.personId);
      if (st) {
        ownCard = '<a class="own-card" href="#/student/' + st.id + '">' +
          '<span class="avatar lg">' + initials(st) + "</span>" +
          "<div><strong>" + personName(st) + "</strong>" +
          '<span class="muted small">' + L(nm(fgById(st.formGroup)), "") + " · " + t("studentId") + " " + st.id + "</span></div>" +
          icon("chevron") + "</a>";
      }
    }

    return '<div class="page">' +
      '<section class="hello">' +
      '<div class="hello-text"><span class="muted small">' + t("greeting") + "</span>" +
      "<h1>" + nm(session.name) + "</h1>" +
      '<span class="chip">' + t(session.role) + "</span> " +
      '<span class="chip chip-quiet">' + L(D.school.year, D.school.year) + " · " + nm(D.school.term) + "</span></div>" +
      '<span class="avatar xl">' + initials({ first: { en: session.name.en.split(" ")[0] }, last: { en: session.name.en.split(" ")[1] || "" } }) + "</span>" +
      "</section>" +
      ownCard +
      '<section class="stats">' + stats + "</section>" +
      '<h2 class="group-label">' + t("modules") + "</h2>" +
      groupsHtml +
      '<p class="foot-note">' + (LIVE ? L("Data is read from and saved to the school Google Sheet.", "البيانات بتتقرأ وتتحفظ في شيت جوجل بتاع المدرسة.") : t("dataNote")) + "</p>" +
      '<p class="foot-note muted small">' + APP_VERSION + "</p>" +
      "</div>";
  }
  function statCard(ic, label, value, href) {
    var tag = href ? "a" : "div";
    return "<" + tag + ' class="stat"' + (href ? ' href="' + href + '"' : "") + ">" +
      icon(ic) + '<span class="stat-value">' + value + "</span>" +
      '<span class="stat-label">' + label + "</span></" + tag + ">";
  }
  function modTile(m) {
    var href = routeFor(m);
    return '<a class="mod' + (m.built ? "" : " is-soon") + '" href="' + href + '">' +
      '<span class="mod-ic">' + icon(m.icon) + "</span>" +
      '<span class="mod-name">' + L(m.en, m.ar) + "</span>" +
      (m.built ? "" : '<span class="chip chip-quiet">' + t("soon") + "</span>") +
      "</a>";
  }

  /* ---------- students ---------- */
  function studentsScreen() {
    if (isPupilRole()) {
      var own = studentById(session.personId);
      var ownList = own ? [own] : [];
      return '<div class="page"><h3 class="sub-label">' + L("My record", "بياناتي") + "</h3>" +
        '<div class="list">' + ownList.map(function (s) {
          var f = fgById(s.formGroup);
          return '<a class="row" href="#/student/' + esc(s.id) + '"><span class="avatar">' + initials(s) + "</span>" +
            '<span class="row-main"><strong>' + esc(personName(s)) + "</strong>" +
            '<span class="muted small">' + esc(f ? nm(f) : "") + " · " + esc(s.id) + "</span></span>" + icon("chevron", "chev") + "</a>";
        }).join("") + "</div></div>";
    }
    var list = session.role === "teacher"
      ? D.students.filter(function (s) {
          return D.classes.some(function (c) { return c.teacher === session.personId && c.formGroup === s.formGroup; });
        })
      : D.students;
    var fgs = D.formGroups.filter(function (f) { return list.some(function (s) { return s.formGroup === f.id; }); });
    var rows = list.map(function (s) {
      var fg = fgById(s.formGroup);
      var h = houseById(s.house);
      return '<a class="row" data-row data-name="' + (s.first.en + " " + s.last.en + " " + s.first.ar + " " + s.last.ar + " " + s.id).toLowerCase() + '" data-fg="' + s.formGroup + '" href="#/student/' + s.id + '">' +
        '<span class="avatar">' + initials(s) + "</span>" +
        '<span class="row-main"><strong>' + personName(s) + "</strong>" +
        '<span class="muted small">' + nm(fg) + " · " + t("studentId") + " " + s.id + "</span></span>" +
        '<span class="house-dot" style="background:' + h.color + '" title="' + nm(h) + '"></span>' +
        icon("chevron", "chev") + "</a>";
    }).join("");

    return '<div class="page">' +
      '<div class="tools">' +
      '<label class="search">' + icon("search") + '<input type="search" placeholder="' + t("search") + '" data-filter-text></label>' +
      '<select class="select" data-filter-fg>' + '<option value="">' + t("allClasses") + "</option>" +
      fgs.map(function (f) { return '<option value="' + f.id + '">' + nm(f) + "</option>"; }).join("") + "</select>" +
      "</div>" +
      '<div class="count muted small" data-count>' + list.length + " " + t("studentsCount") + "</div>" +
      '<div class="list">' + (rows || '<p class="empty">' + t("nobody") + "</p>") + "</div>" +
      '<p class="empty" data-empty hidden>' + t("noResults") + "</p>" +
      "</div>";
  }

  /* ---------- student profile ---------- */
  var ui = { tab: "overview" };
  function studentScreen(id) {
    var s = studentById(id);
    if (!s) return '<div class="page"><p class="empty">' + t("nobody") + "</p></div>";
    var fg = fgById(s.formGroup), h = houseById(s.house);
    var tabs = ["overview", "attendance", "marks"].map(function (k) {
      return '<button class="seg' + (ui.tab === k ? " is-active" : "") + '" data-tab="' + k + '">' + t(k) + "</button>";
    }).join("");
    return '<div class="page">' +
      '<a class="back" href="#/students">' + icon("chevron", "back-ic") + t("back") + "</a>" +
      '<section class="profile-head">' +
      '<div class="ph-top"><span class="avatar xl">' + initials(s) + "</span>" +
      '<div class="ph-id"><h1>' + personName(s) + "</h1>" +
      '<span class="muted small">' + nm(fg) + " · " + t("house") + ": " + nm(h) + "</span></div></div>" +
      '<div class="chips"><span class="chip">' + t("studentId") + " " + s.id + "</span>" +
      '<span class="chip ' + (s.status === "active" ? "chip-ok" : "chip-warn") + '">' + t(s.status) + "</span>" +
      '<span class="chip chip-quiet">' + t("attendanceRate") + " " + attendanceStats(s.id).rate + "%</span></div>" +
      "</section>" +
      '<div class="seg-bar">' + tabs + "</div>" +
      '<div class="tab-body">' + studentTab(s, fg, h) + "</div>" +
      "</div>";
  }
  function studentTab(s, fg, h) {
    if (ui.tab === "attendance") {
      var st = attendanceStats(s.id);
      var abs = st.rows.filter(function (r) { return r.state !== "P"; }).slice(-8).reverse();
      return '<section class="card">' +
        '<div class="ring-row"><div class="ring" style="--pct:' + st.rate + '"><span>' + st.rate + "%</span></div>" +
        '<div class="ring-legend">' +
        legend("present", st.present, "ok") + legend("late", st.late, "warn") + legend("absent", st.absent, "bad") +
        "</div></div></section>" +
        '<h3 class="sub-label">' + t("recentAbsences") + "</h3>" +
        (abs.length ? '<div class="list">' + abs.map(function (r) {
          return '<div class="row plain"><span class="row-main"><strong>' + fmtDate(r.date) + "</strong>" +
            '<span class="muted small">' + t(r.state === "A" ? "absent" : "late") + "</span></span>" +
            '<span class="chip ' + (r.state === "A" ? "chip-bad" : "chip-warn") + '">' + t(r.state === "A" ? "absent" : "late") + "</span></div>";
        }).join("") + "</div>" : '<p class="empty">' + t("noAbsences") + "</p>");
    }
    if (ui.tab === "marks") {
      var m = D.marks[s.id] || {};
      return '<section class="card"><table class="marks"><thead><tr><th>' + t("subject") + "</th><th>" + t("term1") + "</th><th>" + t("term2") + "</th><th>" + t("target") + "</th></tr></thead><tbody>" +
        D.subjects.map(function (sub) {
          var r = m[sub.id] || { term1: 0, term2: 0, target: 0 };
          return "<tr><td>" + nm(sub) + "</td><td>" + r.term1 + "</td>" +
            '<td><div class="bar"><span style="width:' + r.term2 + '%"></span></div><b>' + r.term2 + "</b></td>" +
            "<td>" + r.target + "</td></tr>";
        }).join("") + "</tbody></table></section>" +
        '<p class="foot-note">' + t("marks") + " · " + t("stage") + "</p>";
    }
    var guardian = s.guardian;
    return '<section class="card">' +
      '<div class="facts">' +
      fact(t("studentId"), s.id) +
      fact(t("formGroup"), nm(fg)) +
      fact(t("house"), nm(h)) +
      fact(t("gender"), t(s.gender === "F" ? "female" : "male")) +
      fact(t("dob"), fmtDate(s.dob)) +
      fact(t("enrolled"), fmtDate(s.enrolled)) +
      fact(t("status"), t(s.status)) +
      fact(t("guardian"), nm(guardian.name) + " (" + L(guardian.relation === "mother" ? "mother" : "father", guardian.relation === "mother" ? "الأم" : "الأب") + ")") +
      "</div></section>" +
      '<section class="card"><h3 class="sub-label">' + t("guardian") + "</h3>" +
      '<div class="contact">' +
      '<a class="contact-row" href="tel:' + guardian.phone.replace(/\s/g, "") + '">' + icon("phone") + "<span>" + guardian.phone + "</span></a>" +
      '<div class="contact-row">' + icon("edit") + "<span>" + guardian.email + "</span></div>" +
      "</div></section>" +
      (s.medical ? '<section class="card note-card">' + icon("heart") + "<div><strong>" + t("medical") + "</strong><p>" + nm(s.medical) + "</p></div></section>" : "") +
      (s.sen ? '<section class="card note-card">' + icon("book") + "<div><strong>" + t("sen") + "</strong><p>" + nm(s.sen) + "</p></div></section>" : "");
  }
  function fact(label, value) {
    return '<div class="fact"><span class="muted small">' + label + "</span><strong>" + value + "</strong></div>";
  }
  function legend(label, n, tone) {
    return '<div class="legend-item"><span class="dot dot-' + tone + '"></span>' + t(label) + " <b>" + n + "</b></div>";
  }

  /* ---------- classes ---------- */
  function classesScreen() {
    var list = D.classes;
    if (session.role === "teacher") list = list.filter(function (c) { return c.teacher === session.personId; });
    if (session.role === "student" || session.role === "parent") {
      var st = studentById(session.personId);
      list = list.filter(function (c) { return c.formGroup === st.formGroup; });
    }
    var byFg = {};
    list.forEach(function (c) { (byFg[c.formGroup] = byFg[c.formGroup] || []).push(c); });
    var body = Object.keys(byFg).sort().map(function (fgId) {
      var fg = fgById(fgId);
      return '<section class="mod-group"><h2 class="group-label">' + nm(fg) + "</h2>" +
        '<div class="list">' + byFg[fgId].map(function (c) {
          var sub = subjectById(c.subject), tr = staffById(c.teacher);
          return '<a class="row" href="#/class/' + c.id + '">' +
            '<span class="subj-badge">' + sub.short + "</span>" +
            '<span class="row-main"><strong>' + nm(sub) + "</strong>" +
            '<span class="muted small">' + personName(tr) + " · " + t("room") + " " + c.room + " · " + studentsOfClass(c).length + " " + t("studentsCount") + "</span></span>" +
            icon("chevron", "chev") + "</a>";
        }).join("") + "</div></section>";
    }).join("");
    return '<div class="page">' + (body || '<p class="empty">' + t("nobody") + "</p>") + "</div>";
  }
  function classScreen(id) {
    var c = classById(id);
    if (!c) return '<div class="page"><p class="empty">' + t("nobody") + "</p></div>";
    var sub = subjectById(c.subject), tr = staffById(c.teacher), fg = fgById(c.formGroup);
    var grid = D.timetable[fg.id];
    var slots = [];
    D.weekdays.forEach(function (wd, di) {
      D.periods.forEach(function (p, pi) {
        if (grid[di][pi].subject === c.subject) slots.push({ day: wd, p: p, room: grid[di][pi].room });
      });
    });
    var kids = studentsOfClass(c);
    return '<div class="page">' +
      '<a class="back" href="#/classes">' + icon("chevron", "back-ic") + t("back") + "</a>" +
      '<section class="profile-head">' +
      '<div class="ph-top"><span class="subj-badge lg">' + sub.short + "</span>" +
      '<div class="ph-id"><h1>' + nm(sub) + "</h1>" +
      '<span class="muted small">' + nm(fg) + " · " + t("room") + " " + c.room + "</span></div></div>" +
      '<div class="chips"><span class="chip">' + personName(tr) + "</span>" +
      '<span class="chip chip-quiet">' + kids.length + " " + t("studentsCount") + "</span></div></section>" +
      '<h3 class="sub-label">' + t("schedule") + "</h3>" +
      '<section class="card"><div class="slots">' + slots.map(function (s) {
        return '<div class="slot"><span class="slot-day">' + nm(s.day) + "</span>" +
          '<span class="slot-time">' + s.p.start + " – " + s.p.end + "</span>" +
          '<span class="muted small">' + t("room") + " " + s.room + "</span></div>";
      }).join("") + "</div></section>" +
      '<h3 class="sub-label">' + t("studentsCount") + "</h3>" +
      '<div class="list">' + kids.map(function (s) {
        return '<a class="row" href="#/student/' + s.id + '">' +
          '<span class="avatar">' + initials(s) + "</span>" +
          '<span class="row-main"><strong>' + personName(s) + "</strong>" +
          '<span class="muted small">' + t("studentId") + " " + s.id + "</span></span>" + icon("chevron", "chev") + "</a>";
      }).join("") + "</div></div>";
  }

  /* ---------- timetable ---------- */
  function timetableScreen() {
    var role = session.role;
    var fgId = ui.fg;
    if (role === "teacher") {
      return teacherTimetable();
    }
    if (role === "student" || role === "parent") fgId = (studentById(session.personId) || {}).formGroup;
    fgId = fgId || D.formGroups[0].id;
    var grid = D.timetable[fgId];
    var picker = role === "admin"
      ? '<div class="tools"><select class="select" data-fg-pick>' + D.formGroups.map(function (f) {
          return '<option value="' + f.id + '"' + (f.id === fgId ? " selected" : "") + ">" + nm(f) + "</option>";
        }).join("") + "</select></div>"
      : "";
    var days = D.weekdays.map(function (wd, di) {
      return '<section class="card day-card"><h3 class="day-head">' + nm(wd) + "</h3>" +
        D.periods.map(function (p, pi) {
          var cell = grid[di][pi], sub = subjectById(cell.subject);
          return '<div class="tt-row"><span class="tt-period">' + p.n + "</span>" +
            '<span class="tt-sub">' + nm(sub) + '<em class="muted small">' + (function () { var tt = staffById(cell.teacher); return (tt ? personName(tt) : "") + (tt ? " · " : ""); })() + cell.room + "</em></span>" +
            '<span class="tt-time muted small">' + p.start + "–" + p.end + "</span></div>";
        }).join("") + "</section>";
    }).join("");
    return '<div class="page">' + picker + days + "</div>";
  }
  function teacherTimetable() {
    var mine = D.classes.filter(function (c) { return c.teacher === session.personId; });
    var days = D.weekdays.map(function (wd, di) {
      var rows = [];
      mine.forEach(function (c) {
        var grid = D.timetable[c.formGroup];
        D.periods.forEach(function (p, pi) {
          if (grid[di][pi].subject === c.subject) {
            rows.push({ p: p, c: c, room: grid[di][pi].room });
          }
        });
      });
      rows.sort(function (a, b) { return a.p.n - b.p.n; });
      return '<section class="card day-card"><h3 class="day-head">' + nm(wd) + "</h3>" +
        (rows.length ? rows.map(function (r) {
          return '<div class="tt-row"><span class="tt-period">' + r.p.n + "</span>" +
            '<span class="tt-sub">' + nm(subjectById(r.c.subject)) + '<em class="muted small">' + nm(fgById(r.c.formGroup)) + " · " + r.room + "</em></span>" +
            '<span class="tt-time muted small">' + r.p.start + "</span></div>";
        }).join("") : '<p class="empty sm">' + t("nobody") + "</p>") + "</section>";
    }).join("");
    return '<div class="page"><p class="foot-note">' + t("myClasses") + " · " + mine.length + " " + t("classesCount") + "</p>" + days + "</div>";
  }

  /* ---------- staff ---------- */
  function staffScreen() {
    var list = D.staff;
    var rows = list.map(function (p) {
      return '<div class="row plain">' +
        '<span class="avatar">' + initials(p) + "</span>" +
        '<span class="row-main"><strong>' + personName(p) + "</strong>" +
        '<span class="muted small">' + nm(p.job) + " · " + nm(p.dept) + "</span>" +
        '<span class="muted small">' + p.email + " · " + p.phone + "</span></span>" +
        '<span class="chip ' + (p.role === "admin" ? "chip-brand" : "chip-quiet") + '">' + t(p.role) + "</span></div>";
    }).join("");
    return '<div class="page"><div class="count muted small">' + list.length + " " + t("staffCount") + "</div>" +
      '<div class="list">' + rows + "</div></div>";
  }

  /* ---------- departments ---------- */
  function deptKey(name) { return String(name || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "unassigned"; }
  function deptList() {
    var map = {};
    D.staff.forEach(function (sf) {
      var name = (sf.dept && sf.dept.en) ? sf.dept.en : "Unassigned";
      var k = deptKey(name);
      if (!map[k]) map[k] = { key: k, name: { en: name, ar: (sf.dept && sf.dept.ar) || name }, staff: [] };
      map[k].staff.push(sf);
    });
    return Object.keys(map).sort().map(function (k) { return map[k]; });
  }
  function deptInfo(d) {
    var ids = d.staff.map(function (sf) { return sf.id; });
    var classes = D.classes.filter(function (c) { return ids.indexOf(c.teacher) >= 0; });
    var subs = {}, fgs = {};
    classes.forEach(function (c) { subs[c.subject] = (subs[c.subject] || 0) + 1; if (c.formGroup) fgs[c.formGroup] = 1; });
    var students = 0;
    Object.keys(fgs).forEach(function (f) { students += studentsIn(f).length; });
    var sum = 0, n = 0;
    classes.forEach(function (c) {
      studentsIn(c.formGroup).forEach(function (st) {
        var m = (marksFor(st.id) || {})[c.subject];
        if (m && Number(m.term2) > 0) { sum += Number(m.term2); n++; }
      });
    });
    return { classes: classes, subjects: Object.keys(subs), students: students, avg: n ? Math.round(sum / n) : null, marks: n, fgs: Object.keys(fgs) };
  }
  function deptCard(d) {
    var info = deptInfo(d);
    return '<a class="dept-card" href="#/departments/' + d.key + '">' +
      '<div class="dept-head"><strong>' + esc(nm(d.name)) + "</strong>" +
      '<span class="muted small">' + d.staff.length + " " + L("staff", "موظف") + "</span></div>" +
      '<div class="dept-chips">' + (info.subjects.length ? info.subjects.map(function (s) {
        return '<span class="chip chip-quiet">' + esc(nm(subjectById(s) || { en: s, ar: s })) + "</span>";
      }).join("") : '<span class="muted small">' + L("No subjects yet", "مفيش مواد") + "</span>") + "</div>" +
      '<div class="dept-stats"><span><b>' + info.classes.length + "</b> " + L("classes", "حصة") + "</span>" +
      "<span><b>" + info.students + "</b> " + L("students", "طالب") + "</span>" +
      "<span><b>" + (info.avg === null ? "-" : info.avg) + "</b> " + L("avg result", "متوسط") + "</span></div></a>";
  }
  function departmentsScreen(key) {
    var list = deptList();
    if (key) {
      var d = list.filter(function (x) { return x.key === key; })[0];
      if (!d) return '<div class="page"><p class="empty">' + L("Department not found.", "القسم مش موجود.") + "</p></div>";
      var info = deptInfo(d);
      var staffRows = d.staff.map(function (sf) {
        return '<div class="row plain"><span class="avatar">' + initials(sf) + "</span>" +
          '<span class="row-main"><strong>' + esc(personName(sf)) + "</strong>" +
          '<span class="muted small">' + esc(nm(sf.job)) + (sf.email ? " · " + esc(sf.email) : "") + "</span></span>" +
          '<span class="chip chip-quiet">' + esc(sf.role || "") + "</span></div>";
      }).join("");
      var classRows = info.classes.map(function (c) {
        var sts = studentsIn(c.formGroup);
        var sum = 0, n = 0;
        sts.forEach(function (st) {
          var m = (marksFor(st.id) || {})[c.subject];
          if (m && Number(m.term2) > 0) { sum += Number(m.term2); n++; }
        });
        var avg = n ? Math.round(sum / n) : "-";
        return '<tr><td>' + esc(nm(subjectById(c.subject) || { en: c.subject, ar: c.subject })) + "</td>" +
          "<td>" + esc(nm(fgById(c.formGroup) || { en: c.formGroup, ar: c.formGroup })) + "</td>" +
          "<td>" + esc(personName(staffById(c.teacher)) || "-") + "</td>" +
          "<td>" + sts.length + "</td><td>" + avg + "</td></tr>";
      }).join("");
      return '<div class="page"><a class="back" href="#/departments">' + icon("chevron", "back-ic") + L("Departments", "الأقسام") + "</a>" +
        '<section class="card"><h2>' + esc(nm(d.name)) + "</h2>" +
        '<p class="muted small">' + d.staff.length + " " + L("staff", "موظف") + " · " + info.classes.length + " " + L("classes", "حصة") +
        " · " + info.students + " " + L("students", "طالب") + " · " + L("average result", "متوسط النتائج") + " " + (info.avg === null ? "-" : info.avg) + "</p></section>" +
        '<h3 class="sub-label">' + L("Staff", "الموظفين") + "</h3>" +
        '<div class="list">' + staffRows + "</div>" +
        '<h3 class="sub-label">' + L("Classes and results", "الحصص والنتائج") + "</h3>" +
        '<section class="card"><table class="marks"><thead><tr><th>' + L("Subject", "المادة") + "</th><th>" + L("Class", "الفصل") +
        "</th><th>" + L("Teacher", "المدرس") + "</th><th>" + L("Students", "طلبة") + "</th><th>" + L("Avg term 2", "متوسط الترم 2") +
        "</th></tr></thead><tbody>" + (classRows || '<tr><td colspan="5" class="muted">' + L("No classes yet.", "مفيش حصص.") + "</td></tr>") + "</tbody></table></section></div>";
    }
    return '<div class="page"><div class="count muted small">' + list.length + " " + L("departments", "قسم") + "</div>" +
      '<div class="dept-grid">' + list.map(deptCard).join("") + "</div></div>";
  }

  /* ---------- tracking ---------- */
  function trkBar(v, cls) {
    var w = Math.max(0, Math.min(100, Number(v) || 0));
    return '<span class="trk-bar ' + (cls || "") + '"><i style="width:' + w + '%"></i></span>';
  }
  function trkDelta(a, b) {
    var d = Math.round(((Number(b) || 0) - (Number(a) || 0)) * 10) / 10;
    var cls = d > 0 ? "up" : d < 0 ? "down" : "flat";
    return '<span class="trk-d ' + cls + '">' + (d > 0 ? "+" : "") + d + "</span>";
  }
  function trackingScreen() {
    var fgs = myFormGroups();
    if (!ui.trackFg || !fgs.some(function (f) { return f.id === ui.trackFg; })) ui.trackFg = fgs[0] ? fgs[0].id : (D.formGroups[0] || {}).id;
    var kids = studentsIn(ui.trackFg);
    if (!ui.trackStudent || !kids.some(function (k) { return k.id === ui.trackStudent; })) ui.trackStudent = kids[0] ? kids[0].id : null;
    if (!ui.trackMode) ui.trackMode = "student";

    var modeBtns = [["student", L("Student", "طالب")], ["class", L("Class", "فصل")]].map(function (m) {
      return '<button class="btn ' + (ui.trackMode === m[0] ? "primary" : "ghost") + ' sm" data-track="' + m[0] + '">' + m[1] + "</button>";
    }).join(" ");
    var fgSel = '<select class="select wide" data-track-fg>' + fgs.map(function (f) {
      return '<option value="' + f.id + '"' + (f.id === ui.trackFg ? " selected" : "") + ">" + esc(nm(f)) + "</option>";
    }).join("") + "</select>";
    var stSel = "";
    if (ui.trackMode === "student") {
      stSel = '<select class="select wide" data-track-student>' + kids.map(function (k) {
        return '<option value="' + k.id + '"' + (k.id === ui.trackStudent ? " selected" : "") + ">" + esc(personName(k)) + "</option>";
      }).join("") + "</select>";
    }
    var head = '<div class="page"><div class="tools">' + modeBtns + "</div>" +
      '<div class="tools">' + fgSel + stSel + "</div>";

    if (ui.trackMode === "class") {
      var subs = D.subjects.map(function (sub) {
        var t1 = 0, t2 = 0, n = 0;
        kids.forEach(function (k) {
          var m = (marksFor(k.id) || {})[sub.id];
          if (m) { t1 += Number(m.term1); t2 += Number(m.term2); n++; }
        });
        if (!n) return null;
        return { id: sub.id, name: nm(sub), t1: Math.round(t1 / n), t2: Math.round(t2 / n), n: n };
      }).filter(Boolean);
      var rows = subs.map(function (x) {
        return "<tr><td>" + esc(x.name) + "</td><td>" + x.t1 + "</td><td>" + x.t2 + "</td><td>" + trkDelta(x.t1, x.t2) + "</td></tr>";
      }).join("");
      var movers = kids.map(function (k) {
        var m = marksFor(k.id) || {};
        var a1 = 0, a2 = 0, nn = 0;
        D.subjects.forEach(function (sub) { if (m[sub.id]) { a1 += Number(m[sub.id].term1); a2 += Number(m[sub.id].term2); nn++; } });
        return { name: personName(k), id: k.id, d: nn ? Math.round((a2 - a1) / nn) : 0 };
      }).sort(function (x, y) { return y.d - x.d; });
      var up = movers.slice(0, 3), down = movers.slice(-3).reverse();
      var moverRow = function (m) {
        return '<div class="row plain"><span class="row-main"><strong>' + esc(m.name) + "</strong></span>" + trkDelta(0, m.d) + "</div>";
      };
      return head +
        '<section class="card"><h3 class="sub-label">' + L("Subject averages", "متوسطات المواد") + "</h3>" +
        '<table class="marks"><thead><tr><th>' + L("Subject", "المادة") + "</th><th>" + L("Term 1", "الترم 1") + "</th><th>" + L("Term 2", "الترم 2") + "</th><th>" + L("Change", "الفرق") + "</th></tr></thead><tbody>" + rows + "</tbody></table></section>" +
        '<h3 class="sub-label">' + L("Biggest gains", "أكتر تقدم") + "</h3><section class=\"card\">" + up.map(moverRow).join("") + "</section>" +
        '<h3 class="sub-label">' + L("Needs attention", "محتاج متابعة") + '</h3><section class="card">' + down.map(moverRow).join("") + "</section></div>";
    }

    var st = studentById(ui.trackStudent);
    if (!st) return head + '<p class="empty">' + L("No students in this class.", "مفيش طلبة في الفصل ده.") + "</p></div>";
    var att = attendanceStats(st.id);
    var mk = marksFor(st.id) || {};
    var t1 = 0, t2 = 0, n = 0;
    D.subjects.forEach(function (sub) { if (mk[sub.id]) { t1 += Number(mk[sub.id].term1); t2 += Number(mk[sub.id].term2); n++; } });
    var avg1 = n ? Math.round(t1 / n) : 0, avg2 = n ? Math.round(t2 / n) : 0;
    var cards = '<div class="summary">' +
      '<div class="card"><div class="k">' + L("Average term 1", "متوسط الترم 1") + '</div><div class="v">' + avg1 + ' <small>/ 100</small></div></div>' +
      '<div class="card"><div class="k">' + L("Average term 2", "متوسط الترم 2") + '</div><div class="v">' + avg2 + " " + trkDelta(avg1, avg2) + "</div></div>" +
      '<div class="card"><div class="k">' + L("Attendance", "الحضور") + '</div><div class="v">' + att.rate + '% <small>' + att.present + "/" + (att.rows.length || 0) + " " + L("days", "يوم") + "</small></div></div>" +
      "</div>";
    var subRows = D.subjects.map(function (sub) {
      var m = mk[sub.id];
      if (!m) return "";
      return '<div class="trk-row"><div class="trk-name">' + esc(nm(sub)) + "</div>" +
        '<div class="trk-bars">' + trkBar(m.term1, "t1") + trkBar(m.term2, "t2") + "</div>" +
        '<div class="trk-nums">' + m.term1 + " → " + m.term2 + " " + trkDelta(m.term1, m.term2) + "</div></div>";
    }).join("");
    var days = (att.rows || []).slice(-10).map(function (r) {
      var cls = r.state === "P" ? "p" : r.state === "L" ? "l" : "a";
      return '<span class="trk-day ' + cls + '" title="' + esc(r.date) + '">' + (r.state === "P" ? L("P", "ح") : r.state === "L" ? L("L", "م") : L("A", "غ")) + "</span>";
    }).join("");
    return head +
      '<section class="card"><h2>' + esc(personName(st)) + '</h2><p class="muted small">' + esc(nm(fgById(st.formGroup) || { en: "", ar: "" })) + "</p>" + cards + "</section>" +
      '<h3 class="sub-label">' + L("Term 1 vs term 2", "الترم 1 مقابل الترم 2") + "</h3>" +
      '<section class="card"><div class="trk-legend"><span><i class="lg t1"></i>' + L("Term 1", "الترم 1") + '</span><span><i class="lg t2"></i>' + L("Term 2", "الترم 2") + "</span></div>" +
      (subRows || '<p class="muted small">' + L("No marks yet.", "مفيش درجات.") + "</p>") + "</section>" +
      '<h3 class="sub-label">' + L("Recent attendance", "آخر أيام الحضور") + "</h3>" +
      '<section class="card"><div class="trk-days">' + (days || '<span class="muted small">' + L("No records.", "مفيش سجلات.") + "</span>") + "</div></section></div>";
  }

  /* ---------- formal assessment ---------- */
  function assessList() { return (D.assessments || []).slice().sort(function (a, b) { return a.date < b.date ? 1 : -1; }); }
  function assessMarksFor(aid) {
    var out = {};
    (D.assessmentMarks || []).forEach(function (m) { if (String(m.assessmentId) === String(aid)) out[m.studentId] = Number(m.mark); });
    return out;
  }
  function assessStats(a) {
    var mk = assessMarksFor(a.id);
    var cls = classById(a.classId);
    var kids = studentsIn(cls ? cls.formGroup : null);
    var vals = [], sum = 0;
    kids.forEach(function (k) { if (mk[k.id] !== undefined && !isNaN(mk[k.id])) { vals.push({ id: k.id, name: personName(k), mark: mk[k.id] }); sum += mk[k.id]; } });
    vals.sort(function (x, y) { return y.mark - x.mark; });
    var outOf = Number(a.outOf) || 100;
    return { vals: vals, avg: vals.length ? Math.round((sum / vals.length / outOf) * 100) : null, top: vals[0] || null, n: vals.length };
  }
  function formalScreen(id) {
    var classes = myClassList();
    var pupil = isPupilRole();
    if (!ui.faClass || !classes.some(function (c) { return c.id === ui.faClass; })) ui.faClass = classes[0] ? classes[0].id : null;
    if (id) {
      var a = assessList().filter(function (x) { return x.id === id; })[0];
      if (!a) return '<div class="page"><p class="empty">' + L("Assessment not found.", "التقييم مش موجود.") + "</p></div>";
      var cls = classById(a.classId), kids = pupil ? [studentById(session.personId)] : studentsIn(cls ? cls.formGroup : null), mk = assessMarksFor(a.id), st = assessStats(a);
      var rows = kids.map(function (k) {
        if (!k) return "";
        var v = mk[k.id];
        return '<div class="row plain"><span class="avatar sm">' + initials(k) + "</span>" +
          '<span class="row-main"><strong>' + esc(personName(k)) + "</strong></span>" +
          (pupil ? '<span class="chip chip-quiet">' + (v === undefined ? L("not marked", "مش مسجل") : esc(v + " / " + (Number(a.outOf) || 100))) + "</span>"
                 : '<input class="fa-mark" type="number" min="0" max="' + (Number(a.outOf) || 100) + '" value="' + (v === undefined ? "" : v) + '" data-fa-mark="' + a.id + ':' + k.id + '">') + "</div>";
      }).join("");
      return '<div class="page"><a class="back" href="#/formal">' + icon("chevron", "back-ic") + L("Formal assessment", "الامتحانات") + "</a>" +
        '<section class="card"><h2>' + esc(a.name) + '</h2><p class="muted small">' + esc(nm(subjectById((cls || {}).subject) || { en: "", ar: "" })) + " · " +
        esc(nm(fgById((cls || {}).formGroup) || { en: "", ar: "" })) + " · " + esc(a.date) + " · " + (a.type === "external" ? L("External", "خارجي") : L("Internal", "داخلي")) +
        " · " + L("out of", "من") + " " + (Number(a.outOf) || 100) + "</p>" +
        (pupil ? "" : '<div class="summary"><div class="card"><div class="k">' + L("Entered", "مسجل") + '</div><div class="v">' + st.n + "/" + kids.length + '</div></div>' +
        '<div class="card"><div class="k">' + L("Average", "المتوسط") + '</div><div class="v">' + (st.avg === null ? "-" : st.avg + "%") + '</div></div>' +
        '<div class="card"><div class="k">' + L("Top", "الأعلى") + '</div><div class="v">' + (st.top ? st.top.mark : "-") + ' <small>' + esc(st.top ? st.top.name : "") + "</small></div></div></div>") +
        (pupil ? "" : '<div class="tools"><button class="btn ghost sm" data-fa-del="' + a.id + '">' + L("Delete assessment", "حذف التقييم") + "</button></div>") + "</section>" +
        '<h3 class="sub-label">' + L("Marks", "الدرجات") + "</h3>" +
        '<div class="list">' + (rows || '<p class="muted small">' + L("No students.", "مفيش طلبة.") + "</p>") + "</div></div>";
    }
    var list = assessList().filter(function (x) { return x.classId === ui.faClass; });
    var rowsL = list.map(function (a) {
      var st = assessStats(a);
      return '<a class="dept-card" href="#/formal/' + a.id + '"><div class="dept-head"><strong>' + esc(a.name) + "</strong>" +
        '<span class="muted small">' + esc(a.date) + "</span></div>" +
        '<div class="dept-chips"><span class="chip chip-quiet">' + (a.type === "external" ? L("External", "خارجي") : L("Internal", "داخلي")) + "</span>" +
        '<span class="chip chip-quiet">' + L("out of", "من") + " " + (Number(a.outOf) || 100) + "</span></div>" +
        '<div class="dept-stats"><span><b>' + st.n + "</b> " + L("marked", "مسجل") + "</span><span><b>" + (st.avg === null ? "-" : st.avg + "%") + "</b> " + L("average", "متوسط") + "</span></div></a>";
    }).join("");
    var clsSel = '<select class="select wide" data-fa-class>' + classes.map(function (c) {
      return '<option value="' + c.id + '"' + (c.id === ui.faClass ? " selected" : "") + ">" + esc(nm(subjectById(c.subject) || { en: c.subject, ar: c.subject })) + " · " + esc(nm(fgById(c.formGroup) || { en: "", ar: "" })) + "</option>";
    }).join("") + "</select>";
    var form = '<section class="card"><h3 class="sub-label">' + L("New assessment", "تقييم جديد") + "</h3>" +
      '<form class="user-form" data-form="assess"><div class="uf-grid">' +
      '<label>' + L("Name", "الاسم") + '<input data-fa="name" placeholder="' + esc(L("Mid-term exam", "امتحان منتصف الترم")) + '"></label>' +
      '<label>' + L("Date", "التاريخ") + '<input data-fa="date" type="date" value="' + todayISO() + '"></label>' +
      '<label>' + L("Type", "النوع") + '<select class="select" data-fa="type"><option value="internal">' + L("Internal", "داخلي") + '</option><option value="external">' + L("External", "خارجي") + "</option></select></label>" +
      '<label>' + L("Out of", "من") + '<input data-fa="outOf" type="number" min="1" max="1000" value="100"></label>' +
      '</div><p class="form-err" id="faErr"></p><div class="tools"><button class="btn primary" type="submit">' + L("Create", "إنشاء") + "</button></div></form></section>";
    return '<div class="page">' + (pupil ? "" : '<div class="tools">' + clsSel + "</div>") +
      (rowsL ? '<div class="dept-grid">' + rowsL + "</div>" : '<p class="foot-note">' + L("No assessments for this class yet.", "مفيش تقييمات للفصل ده لسه.") + "</p>") +
      (pupil ? "" : form) + "</div>";
  }
  function saveAssess(form) {
    var v = function (k) { var el = form.querySelector("[data-fa=" + k + "]"); return el ? el.value : ""; };
    var err = document.getElementById("faErr");
    var name = (v("name") || "").trim();
    if (!name) { if (err) err.textContent = L("Name is required.", "الاسم مطلوب."); return; }
    if (!ui.faClass) { if (err) err.textContent = L("Pick a class first.", "اختار فصل الأول."); return; }
    if (err) err.textContent = L("Saving...", "بيتحفظ...");
    apiPost({ action: "assessSave", classId: ui.faClass, name: name, date: v("date") || todayISO(), type: v("type") || "internal", outOf: Number(v("outOf")) || 100 })
      .then(function (res) {
        if (res && res.ok && res.result) refreshAssess(function () { toast(L("Assessment created.", "التقييم اتعمل.")); });
        else if (err) err.textContent = L("Could not save.", "مش قادر يحفظ.");
      }).catch(function () { if (err) err.textContent = L("Could not save.", "مش قادر يحفظ."); });
  }
  function refreshAssess(cb) {
    apiGet().then(function (snap) {
      D.assessments = (snap.assessments || []).map(function (a) { return { id: a.id, classId: a.classId, name: a.name, date: d2(a.date), type: a.type, outOf: Number(a.outOf) || 100 }; });
      D.assessmentMarks = (snap.assessmentMarks || []).map(function (m) { return { assessmentId: m.assessmentId, studentId: m.studentId, mark: Number(m.mark) }; });
      if (cb) cb();
      render();
    }).catch(function () { render(); });
  }

  /* ---------- rubrics ---------- */
  var RUB_LEVELS = ["1", "2", "3", "4"];
  function rubCriteria(r) { try { return JSON.parse(r.criteria || "[]"); } catch (e) { return []; } }
  function rubScoresFor(rid) {
    var out = {};
    (D.rubricScores || []).forEach(function (x) {
      if (String(x.rubricId) !== String(rid)) return;
      out[x.studentId] = out[x.studentId] || {};
      out[x.studentId][x.criterion] = Number(x.level);
    });
    return out;
  }
  function rubricsScreen(id) {
    var list = (D.rubrics || []).slice().sort(function (a, b) { return a.name < b.name ? -1 : 1; });
    if (id) {
      var r = list.filter(function (x) { return x.id === id; })[0];
      if (!r) return '<div class="page"><p class="empty">' + L("Rubric not found.", "الروبريك مش موجود.") + "</p></div>";
      var crit = rubCriteria(r);
      var classes = myClassList();
      if (!ui.rubClass || !classes.some(function (c) { return c.id === ui.rubClass; })) ui.rubClass = classes[0] ? classes[0].id : null;
      var pupil2 = isPupilRole();
      var cls = classById(ui.rubClass), kids = pupil2 ? [studentById(session.personId)] : studentsIn(cls ? cls.formGroup : null), sc = rubScoresFor(r.id);
      var clsSel = '<select class="select wide" data-rub-class>' + classes.map(function (c) {
        return '<option value="' + c.id + '"' + (c.id === ui.rubClass ? " selected" : "") + ">" + esc(nm(subjectById(c.subject) || { en: c.subject, ar: c.subject })) + " · " + esc(nm(fgById(c.formGroup) || { en: "", ar: "" })) + "</option>";
      }).join("") + "</select>";
      var rows = kids.map(function (k) {
        if (!k) return "";
        var own = sc[k.id] || {};
        var btns = crit.map(function (c, ci) {
          var lvl = own[ci] || 0;
          return '<div class="rub-line"><span class="rub-crit">' + esc(c.name) + "</span>" +
            '<span class="rub-btns">' + RUB_LEVELS.map(function (lv) {
              var n = Number(lv);
              return pupil2 ? '<span class="rub-btn' + (lvl === n ? " is-on" : "") + '">' + lv + "</span>"
                : '<button class="rub-btn' + (lvl === n ? " is-on" : "") + '" data-rub="' + r.id + ":" + k.id + ":" + ci + ":" + n + '">' + lv + "</button>";
            }).join("") + "</span></div>";
        }).join("");
        return '<div class="row plain rub-row"><div class="rub-head"><span class="avatar sm">' + initials(k) + "</span><strong>" + esc(personName(k)) + "</strong></div>" + btns + "</div>";
      }).join("");
      return '<div class="page"><a class="back" href="#/rubrics">' + icon("chevron", "back-ic") + L("Rubrics", "معايير التقييم") + "</a>" +
        '<section class="card"><h2>' + esc(r.name) + '</h2><p class="muted small">' + esc(nm(subjectById(r.subject) || { en: r.subject || "-", ar: r.subject || "-" })) + " · " + crit.length + " " + L("criteria", "معيار") + "</p>" +
        (pupil2 ? "" : '<div class="tools"><button class="btn ghost sm" data-rub-del="' + r.id + '">' + L("Delete rubric", "حذف الروبريك") + "</button></div>") + "</section>" +
        (pupil2 ? "" : '<div class="tools">' + clsSel + "</div>") +
        '<p class="foot-note">' + L("Tap 1-4 for each criterion. 1 is beginning, 4 is excellent.", "اضغط 1-4 لكل معيار. 1 مبتدئ و4 ممتاز.") + "</p>" +
        '<div class="list">' + (rows || '<p class="muted small">' + L("No students.", "مفيش طلبة.") + "</p>") + "</div></div>";
    }
    var cards = list.map(function (r) {
      var c = rubCriteria(r).length;
      return '<a class="dept-card" href="#/rubrics/' + r.id + '"><div class="dept-head"><strong>' + esc(r.name) + "</strong>" +
        '<span class="muted small">' + esc(nm(subjectById(r.subject) || { en: r.subject || "", ar: r.subject || "" })) + "</span></div>" +
        '<div class="dept-stats"><span><b>' + c + "</b> " + L("criteria", "معيار") + "</span></div></a>";
    }).join("");
    var form = isPupilRole() ? "" : '<section class="card"><h3 class="sub-label">' + L("New rubric", "روبريك جديد") + "</h3>" +
      '<form class="user-form" data-form="rubric"><div class="uf-grid">' +
      '<label>' + L("Name", "الاسم") + '<input data-rub-f="name" placeholder="' + esc(L("Writing rubric", "روبريك الكتابة")) + '"></label>' +
      '<label>' + L("Subject", "المادة") + '<select class="select" data-rub-f="subject">' + D.subjects.map(function (x) {
        return '<option value="' + x.id + '">' + esc(nm(x)) + "</option>";
      }).join("") + "</select></label></div>" +
      '<label style="display:block;margin-top:8px">' + L("Criteria (one per line)", "المعايير (كل معيار في سطر)") +
      '<textarea data-rub-f="criteria" rows="4" style="width:100%;font-size:15px;padding:10px;border:1px solid #dbe4e2;border-radius:10px"></textarea></label>' +
      '<p class="form-err" id="rubErr"></p><div class="tools"><button class="btn primary" type="submit">' + L("Create", "إنشاء") + "</button></div></form></section>";
    return '<div class="page">' + (cards ? '<div class="dept-grid">' + cards + "</div>" : '<p class="foot-note">' + L("No rubrics yet.", "مفيش روبريكات لسه.") + "</p>") + form + "</div>";
  }
  function saveRubric(form) {
    var g = function (k) { var el = form.querySelector("[data-rub-f=" + k + "]"); return el ? el.value : ""; };
    var err = document.getElementById("rubErr");
    var name = (g("name") || "").trim();
    var lines = (g("criteria") || "").split("\n").map(function (x) { return x.trim(); }).filter(Boolean);
    if (!name) { if (err) err.textContent = L("Name is required.", "الاسم مطلوب."); return; }
    if (!lines.length) { if (err) err.textContent = L("Add at least one criterion.", "ضيف معيار واحد على الأقل."); return; }
    if (err) err.textContent = L("Saving...", "بيتحفظ...");
    var crit = lines.map(function (n) { return { name: n }; });
    apiPost({ action: "rubricSave", name: name, subject: g("subject"), criteria: JSON.stringify(crit) }).then(function (res) {
      if (res && res.ok) refreshRubrics(function () { toast(L("Rubric created.", "الروبريك اتعمل.")); });
      else if (err) err.textContent = L("Could not save.", "مش قادر يحفظ.");
    }).catch(function () { if (err) err.textContent = L("Could not save.", "مش قادر يحفظ."); });
  }
  function refreshRubrics(cb) {
    apiGet().then(function (snap) {
      D.rubrics = (snap.rubrics || []).map(function (r) { return { id: r.id, name: r.name, subject: r.subject, criteria: r.criteria }; });
      D.rubricScores = (snap.rubricScores || []).map(function (x) { return { rubricId: x.rubricId, studentId: x.studentId, criterion: Number(x.criterion), level: Number(x.level) }; });
      if (cb) cb();
      render();
    }).catch(function () { render(); });
  }

  /* ---------- crowd assessment ---------- */
  var CROWD_MAX = 5;
  function crowdList() {
    return (D.crowdActivities || []).slice().sort(function (a, b) {
      var x = String(a.created || ""), y = String(b.created || "");
      return x < y ? 1 : x > y ? -1 : 0;
    });
  }
  function crowdRespFor(aid) {
    return (D.crowdResponses || []).filter(function (r) { return String(r.activityId) === String(aid); });
  }
  function crowdRatesFor(aid) {
    var out = {};
    (D.crowdRatings || []).forEach(function (r) {
      if (String(r.activityId) !== String(aid)) return;
      var o = out[r.responseId] || (out[r.responseId] = { sum: 0, n: 0, mine: null });
      o.sum += Number(r.rating) || 0; o.n++;
      if (session && String(r.raterId) === String(session.personId)) o.mine = Number(r.rating);
    });
    return out;
  }
  function crowdIsAnon(a) { return String(a.anonymous) === "1" || a.anonymous === true || String(a.anonymous) === "TRUE"; }
  function crowdStars(aid, rid, mine) {
    var out = "";
    for (var i = 1; i <= CROWD_MAX; i++) {
      out += '<button class="rub-btn' + (Number(mine) === i ? " is-on" : "") + '" data-cr="' + aid + ":" + rid + ":" + i + '">' + i + "</button>";
    }
    return out;
  }
  function crowdCards(list) {
    if (!list.length) return '<p class="foot-note">' + L("No activities yet.", "مفيش أنشطة لسه.") + "</p>";
    return '<div class="dept-grid">' + list.map(function (a) {
      var resp = crowdRespFor(a.id), cls = classById(a.classId), kids = studentsIn(cls ? cls.formGroup : null);
      return '<a class="dept-card" href="#/crowd/' + a.id + '"><div class="dept-head"><strong>' + esc(a.title) + "</strong>" +
        '<span class="muted small">' + esc(a.dueDate || "") + "</span></div>" +
        '<div class="dept-chips"><span class="chip chip-quiet">' + esc(nm(fgById((cls || {}).formGroup) || { en: "-", ar: "-" })) + "</span>" +
        (crowdIsAnon(a) ? '<span class="chip chip-quiet">' + L("Anonymous", "مجهول") + "</span>" : "") + "</div>" +
        '<div class="dept-stats"><span><b>' + resp.length + "</b> " + L("of", "من") + " " + kids.length + " " + L("submitted", "سلّموا") + "</span></div></a>";
    }).join("") + "</div>";
  }
  function crowdActivityScreen(id, isStaff, myKid) {
    var a = crowdList().filter(function (x) { return x.id === id; })[0];
    if (!a) return '<div class="page"><p class="empty">' + L("Activity not found.", "النشاط مش موجود.") + "</p></div>";
    var cls = classById(a.classId), kids = studentsIn(cls ? cls.formGroup : null);
    var resp = crowdRespFor(a.id), rates = crowdRatesFor(a.id), anon = crowdIsAnon(a);
    var mine = myKid ? resp.filter(function (r) { return String(r.studentId) === String(myKid.id); })[0] : null;
    var head = '<section class="card"><h2>' + esc(a.title) + "</h2>" +
      '<p class="muted small">' + esc(nm(subjectById((cls || {}).subject) || { en: "", ar: "" })) + " · " +
      esc(nm(fgById((cls || {}).formGroup) || { en: "", ar: "" })) +
      (a.dueDate ? " · " + L("due", "آخر ميعاد") + " " + esc(a.dueDate) : "") +
      " · " + (anon ? L("Anonymous peer review", "مراجعة مجهولة") : L("Named peer review", "مراجعة بالأسماء")) + "</p>" +
      (a.instructions ? '<p class="body-text">' + esc(a.instructions) + "</p>" : "") +
      (isStaff ? '<div class="tools"><button class="btn ghost sm" data-cr-del="' + a.id + '">' + L("Delete activity", "حذف النشاط") + "</button></div>" : "") + "</section>";
    var body;
    if (isStaff) {
      var rows = resp.map(function (r) {
        var st = studentById(r.studentId), rt = rates[r.id] || { sum: 0, n: 0 };
        var avg = rt.n ? (rt.sum / rt.n).toFixed(1) : "-";
        return '<div class="row plain rub-row"><div class="rub-head"><span class="avatar sm">' + (st ? initials(st) : "?") + "</span><strong>" +
          esc(st ? personName(st) : r.studentId) + '</strong><span class="muted small">' +
          (rt.n ? avg + " ★ · " + rt.n + " " + L("votes", "تصويت") : L("no votes yet", "مفيش تصويت لسه")) + "</span></div>" +
          '<p class="body-text">' + esc(r.text) + "</p></div>";
      }).join("");
      body = '<h3 class="sub-label">' + L("Submissions", "التسليمات") + " " + resp.length + "/" + kids.length + "</h3>" +
        (rows ? '<div class="list">' + rows + "</div>" : '<p class="foot-note">' + L("Nobody has submitted yet.", "محدش سلّم لسه.") + "</p>");
    } else {
      var form = "";
      if (session.role === "student") {
        form = '<section class="card"><h3 class="sub-label">' + (mine ? L("Your answer", "إجابتك") : L("Submit your answer", "سلّم إجابتك")) + "</h3>" +
          '<form data-form="crowd-resp" data-crowd-a="' + a.id + '">' +
          '<textarea data-cr-text rows="5" style="width:100%;font-size:15px;padding:10px;border:1px solid #dbe4e2;border-radius:10px">' + esc(mine ? mine.text : "") + "</textarea>" +
          '<p class="form-err" id="crErr"></p><div class="tools"><button class="btn primary" type="submit">' + L("Save", "حفظ") + "</button></div></form></section>";
      } else {
        form = '<section class="card"><h3 class="sub-label">' + L("Answer", "الإجابة") + "</h3>" +
          (mine ? '<p class="body-text">' + esc(mine.text) + "</p>" : '<p class="muted small">' + L("No answer submitted yet.", "لسه مفيش إجابة.") + "</p>") + "</section>";
      }
      var peers = resp.filter(function (r) { return !myKid || String(r.studentId) !== String(myKid.id); });
      var peerHtml = peers.map(function (r) {
        var st = studentById(r.studentId), rt = rates[r.id] || { sum: 0, n: 0, mine: null };
        var avg = rt.n ? (rt.sum / rt.n).toFixed(1) : "-";
        var label = anon ? L("Anonymous", "مجهول") : (st ? personName(st) : r.studentId);
        return '<div class="row plain rub-row"><div class="rub-head"><span class="avatar sm">' + (anon ? "?" : (st ? initials(st) : "?")) + "</span><strong>" + esc(label) +
          '</strong><span class="muted small">' + (rt.n ? avg + " ★ (" + rt.n + ")" : L("no votes yet", "مفيش تصويت لسه")) + "</span></div>" +
          '<p class="body-text">' + esc(r.text) + "</p>" +
          (session.role === "student" ? '<div class="rub-line"><span class="rub-crit">' + L("Rate", "قيّم") + '</span><span class="rub-btns">' + crowdStars(a.id, r.id, rt.mine) + "</span></div>" : "") + "</div>";
      }).join("");
      body = form + '<h3 class="sub-label">' + L("Peer answers", "إجابات الزملاء") + "</h3>" +
        (peerHtml ? '<div class="list">' + peerHtml + "</div>" : '<p class="foot-note">' + L("No other answers yet.", "مفيش إجابات تانية لسه.") + "</p>");
    }
    return '<div class="page"><a class="back" href="#/crowd">' + icon("chevron", "back-ic") + L("Crowd assessment", "تقييم جماعي") + "</a>" + head + body + "</div>";
  }
  function crowdScreen(id) {
    var isStaff = session.role === "admin" || session.role === "teacher";
    var myKid = (session.role === "student" || session.role === "parent") ? studentById(session.personId) : null;
    if (id) return crowdActivityScreen(id, isStaff, myKid);
    if (!isStaff) {
      var mineList = crowdList().filter(function (a) {
        var cls = classById(a.classId);
        return myKid && cls && String(cls.formGroup) === String(myKid.formGroup);
      });
      return '<div class="page">' + crowdCards(mineList) + "</div>";
    }
    var classes = myClassList();
    if (!ui.crClass || !classes.some(function (c) { return c.id === ui.crClass; })) ui.crClass = classes[0] ? classes[0].id : null;
    var list = crowdList().filter(function (a) { return a.classId === ui.crClass; });
    var clsSel = '<select class="select wide" data-cr-class>' + classes.map(function (c) {
      return '<option value="' + c.id + '"' + (c.id === ui.crClass ? " selected" : "") + ">" + esc(nm(subjectById(c.subject) || { en: c.subject, ar: c.subject })) + " · " + esc(nm(fgById(c.formGroup) || { en: "", ar: "" })) + "</option>";
    }).join("") + "</select>";
    var form = '<section class="card"><h3 class="sub-label">' + L("New activity", "نشاط جديد") + "</h3>" +
      '<form class="user-form" data-form="crowd"><div class="uf-grid">' +
      '<label>' + L("Title", "العنوان") + '<input data-cr-f="title" placeholder="' + esc(L("Peer review: essay draft", "مراجعة الزملاء: مسودة المقال")) + '"></label>' +
      '<label>' + L("Due date", "آخر ميعاد") + '<input data-cr-f="dueDate" type="date" value="' + todayISO() + '"></label>' +
      "</div>" +
      '<label style="display:block;margin-top:8px">' + L("Instructions", "التعليمات") +
      '<textarea data-cr-f="instructions" rows="3" style="width:100%;font-size:15px;padding:10px;border:1px solid #dbe4e2;border-radius:10px"></textarea></label>' +
      '<label style="display:block;margin-top:8px"><input type="checkbox" data-cr-f="anonymous" checked> ' + L("Hide names from peers", "إخفاء الأسماء عن الزملاء") + "</label>" +
      '<p class="form-err" id="crErr2"></p><div class="tools"><button class="btn primary" type="submit">' + L("Create", "إنشاء") + "</button></div></form></section>";
    return '<div class="page"><div class="tools">' + clsSel + "</div>" +
      (list.length ? crowdCards(list) : '<p class="foot-note">' + L("No activities for this class yet.", "مفيش أنشطة للفصل ده لسه.") + "</p>") + form + "</div>";
  }
  function saveCrowdActivity(form) {
    var v = function (k) { var el = form.querySelector("[data-cr-f=" + k + "]"); return el ? el.value : ""; };
    var err = document.getElementById("crErr2");
    var title = (v("title") || "").trim();
    if (!title) { if (err) err.textContent = L("Title is required.", "العنوان مطلوب."); return; }
    if (!ui.crClass) { if (err) err.textContent = L("Pick a class first.", "اختار فصل الأول."); return; }
    if (err) err.textContent = L("Saving...", "بيتحفظ...");
    var anon = form.querySelector("[data-cr-f=anonymous]");
    apiPost({ action: "crowdSave", classId: ui.crClass, title: title, instructions: v("instructions"), dueDate: v("dueDate") || todayISO(), anonymous: (anon && anon.checked) ? "1" : "0" })
      .then(function (res) {
        if (res && res.ok && res.result) refreshCrowd(function () { toast(L("Activity created.", "النشاط اتعمل.")); });
        else if (err) err.textContent = L("Could not save.", "مش قادر يحفظ.");
      }).catch(function () { if (err) err.textContent = L("Could not save.", "مش قادر يحفظ."); });
  }
  function saveCrowdResponse(form) {
    var aid = form.getAttribute("data-crowd-a");
    var ta = form.querySelector("[data-cr-text]");
    var err = document.getElementById("crErr");
    var text = ta ? String(ta.value || "").trim() : "";
    if (!text) { if (err) err.textContent = L("Write your answer first.", "اكتب إجابتك الأول."); return; }
    if (err) err.textContent = L("Saving...", "بيتحفظ...");
    apiPost({ action: "crowdRespond", activityId: aid, text: text }).then(function (res) {
      if (res && res.ok && res.result) refreshCrowd(function () { toast(L("Answer saved.", "الإجابة اتحفظت.")); });
      else if (err) err.textContent = L("Could not save.", "مش قادر يحفظ.");
    }).catch(function () { if (err) err.textContent = L("Could not save.", "مش قادر يحفظ."); });
  }
  function refreshCrowd(cb) {
    apiGet().then(function (snap) {
      var h = hydrate(snap);
      D.crowdActivities = h.crowdActivities; D.crowdResponses = h.crowdResponses; D.crowdRatings = h.crowdRatings;
      if (cb) cb();
      render();
    }).catch(function () { render(); });
  }

  /* ---------- behaviour ---------- */
  function behNotes() {
    return (D.behaviour || []).slice().sort(function (x, y) { return x.date < y.date ? 1 : x.date > y.date ? -1 : 0; });
  }
  function behPoints(sid) {
    var t = 0;
    behNotes().forEach(function (n) { if (String(n.studentId) === String(sid)) t += Number(n.points) || 0; });
    return t;
  }
  function behaviourScreen() {
    var pupil = isPupilRole();
    var me = pupil ? studentById(session.personId) : null;
    var fgs = myFormGroups();
    if (!ui.bhFg || !fgs.some(function (f) { return f.id === ui.bhFg; })) ui.bhFg = fgs[0] ? fgs[0].id : null;
    var kids = pupil ? [me] : studentsIn(ui.bhFg);
    var ids = {};
    kids.forEach(function (k) { if (k) ids[k.id] = 1; });
    var list = behNotes().filter(function (n) { return ids[n.studentId]; });
    var total = 0;
    kids.forEach(function (k) { if (k) total += behPoints(k.id); });
    var rows = list.map(function (n) {
      var st = studentById(n.studentId);
      var pos = n.type === "positive";
      return '<div class="row plain"><span class="avatar sm">' + (st ? initials(st) : "?") + "</span>" +
        '<span class="row-main"><strong>' + esc(st ? personName(st) : n.studentId) + "</strong>" +
        '<span class="muted small">' + esc(n.date) + " · " + esc(n.descriptor || "") + (n.comment ? " · " + esc(n.comment) : "") + "</span></span>" +
        '<span class="chip ' + (pos ? "chip-brand" : "chip-quiet") + '">' + (pos ? "+" : "") + n.points + "</span>" +
        (pupil ? "" : '<button class="btn ghost sm" data-bh-del="' + n.id + '">' + L("Delete", "حذف") + "</button>") + "</div>";
    }).join("");
    var fgSel = pupil ? "" : '<div class="tools"><select class="select wide" data-bh-fg>' + fgs.map(function (f) {
      return '<option value="' + f.id + '"' + (f.id === ui.bhFg ? " selected" : "") + ">" + esc(nm(f)) + "</option>";
    }).join("") + "</select></div>";
    var form = pupil ? "" : '<section class="card"><h3 class="sub-label">' + L("New note", "ملاحظة جديدة") + "</h3>" +
      '<form class="user-form" data-form="behaviour"><div class="uf-grid">' +
      '<label>' + L("Student", "الطالب") + '<select class="select" data-bh-f="studentId">' + kids.map(function (k) {
        return '<option value="' + k.id + '">' + esc(personName(k)) + "</option>";
      }).join("") + "</select></label>" +
      '<label>' + L("Type", "النوع") + '<select class="select" data-bh-f="type"><option value="positive">' + L("Positive", "إيجابي") + '</option><option value="negative">' + L("Negative", "سلبي") + "</option></select></label>" +
      '<label>' + L("Points", "نقاط") + '<input data-bh-f="points" type="number" min="1" max="50" value="1"></label>' +
      '<label>' + L("Date", "التاريخ") + '<input data-bh-f="date" type="date" value="' + todayISO() + '"></label></div>' +
      '<label style="display:block;margin-top:8px">' + L("Descriptor", "الوصف") + '<input data-bh-f="descriptor" placeholder="' + esc(L("Excellent effort in class", "مجهود ممتاز في الحصة")) + '"></label>' +
      '<label style="display:block;margin-top:8px">' + L("Comment", "تعليق") + '<input data-bh-f="comment"></label>' +
      '<p class="form-err" id="bhErr"></p><div class="tools"><button class="btn primary" type="submit">' + L("Save note", "حفظ الملاحظة") + "</button></div></form></section>";
    var head = '<section class="card"><h2>' + L("Behaviour", "السلوك") + "</h2>" +
      '<p class="muted small">' + (pupil ? esc(personName(me)) : esc(nm(fgById(ui.bhFg) || { en: "-", ar: "-" }))) + " · " +
      L("points", "نقاط") + ": <strong>" + total + "</strong></p></section>";
    return '<div class="page">' + head + fgSel +
      '<h3 class="sub-label">' + L("Recent notes", "أحدث الملاحظات") + "</h3>" +
      '<div class="list">' + (rows || '<p class="foot-note">' + L("No notes yet.", "مفيش ملاحظات لسه.") + "</p>") + "</div>" + form + "</div>";
  }
  function saveBehaviour(form) {
    var v = function (k) { var el = form.querySelector("[data-bh-f=" + k + "]"); return el ? el.value : ""; };
    var err = document.getElementById("bhErr");
    var sid = v("studentId");
    if (!sid) { if (err) err.textContent = L("Pick a student.", "اختار طالب."); return; }
    var pts = Math.abs(Number(v("points")) || 1);
    if (v("type") !== "positive") pts = -pts;
    if (err) err.textContent = L("Saving...", "بيتحفظ...");
    apiPost({ action: "behaviourSave", studentId: sid, date: v("date") || todayISO(), type: v("type") || "positive", points: pts, descriptor: v("descriptor"), comment: v("comment") })
      .then(function (res) {
        if (res && res.ok && res.result) refreshSimple(["behaviour"], function () { toast(L("Note saved.", "الملاحظة اتحفظت.")); });
        else if (err) err.textContent = L("Could not save.", "مش قادر يحفظ.");
      }).catch(function () { if (err) err.textContent = L("Could not save.", "مش قادر يحفظ."); });
  }

  /* ---------- individual needs ---------- */
  function needsList() { return (D.needs || []).slice(); }
  function needsScreen() {
    var pupil = isPupilRole();
    var me = pupil ? studentById(session.personId) : null;
    var fgs = myFormGroups();
    if (!ui.nnFg || !fgs.some(function (f) { return f.id === ui.nnFg; })) ui.nnFg = fgs[0] ? fgs[0].id : null;
    var kids = pupil ? [me] : studentsIn(ui.nnFg);
    var ids = {};
    kids.forEach(function (k) { if (k) ids[k.id] = 1; });
    var list = needsList().filter(function (n) { return ids[n.studentId]; });
    var rows = list.map(function (n) {
      var st = studentById(n.studentId);
      return '<div class="row plain"><span class="avatar sm">' + (st ? initials(st) : "?") + "</span>" +
        '<span class="row-main"><strong>' + esc(st ? personName(st) : n.studentId) + "</strong>" +
        '<span class="muted small">' + esc(n.category || "") + " · " + esc(n.summary || "") + (n.review ? " · " + L("review", "مراجعة") + " " + esc(n.review) : "") + "</span></span>" +
        '<span class="chip chip-quiet">' + esc(n.status || "open") + "</span>" +
        (pupil ? "" : '<button class="btn ghost sm" data-nn-del="' + n.id + '">' + L("Delete", "حذف") + "</button>") + "</div>";
    }).join("");
    var fgSel = pupil ? "" : '<div class="tools"><select class="select wide" data-nn-fg>' + fgs.map(function (f) {
      return '<option value="' + f.id + '"' + (f.id === ui.nnFg ? " selected" : "") + ">" + esc(nm(f)) + "</option>";
    }).join("") + "</select></div>";
    var CATS = ["Learning support", "EAL", "Medical", "Gifted and talented", "Other"];
    var form = pupil ? "" : '<section class="card"><h3 class="sub-label">' + L("New support plan", "خطة دعم جديدة") + "</h3>" +
      '<form class="user-form" data-form="need"><div class="uf-grid">' +
      '<label>' + L("Student", "الطالب") + '<select class="select" data-nn-f="studentId">' + kids.map(function (k) {
        return '<option value="' + k.id + '">' + esc(personName(k)) + "</option>";
      }).join("") + "</select></label>" +
      '<label>' + L("Category", "النوع") + '<select class="select" data-nn-f="category">' + CATS.map(function (c) {
        return '<option value="' + esc(c) + '">' + esc(c) + "</option>";
      }).join("") + "</select></label>" +
      '<label>' + L("Review date", "تاريخ المراجعة") + '<input data-nn-f="review" type="date" value="' + todayISO() + '"></label>' +
      '<label>' + L("Status", "الحالة") + '<select class="select" data-nn-f="status"><option value="open">' + L("Open", "مفتوح") + '</option><option value="review">' + L("Under review", "تحت المراجعة") + '</option><option value="closed">' + L("Closed", "مقفول") + "</option></select></label></div>" +
      '<label style="display:block;margin-top:8px">' + L("Summary", "الملخص") + '<input data-nn-f="summary" placeholder="' + esc(L("Needs extra time in written work", "محتاج وقت إضافي في العمل الكتابي")) + '"></label>' +
      '<label style="display:block;margin-top:8px">' + L("Strategies", "الاستراتيجيات") + '<textarea data-nn-f="strategies" rows="3" style="width:100%;font-size:15px;padding:10px;border:1px solid #dbe4e2;border-radius:10px"></textarea></label>' +
      '<p class="form-err" id="nnErr"></p><div class="tools"><button class="btn primary" type="submit">' + L("Save plan", "حفظ الخطة") + "</button></div></form></section>";
    return '<div class="page">' + fgSel +
      '<h3 class="sub-label">' + L("Support plans", "خطط الدعم") + "</h3>" +
      '<div class="list">' + (rows || '<p class="foot-note">' + L("No plans yet.", "مفيش خطط لسه.") + "</p>") + "</div>" + form + "</div>";
  }
  function saveNeed(form) {
    var v = function (k) { var el = form.querySelector("[data-nn-f=" + k + "]"); return el ? el.value : ""; };
    var err = document.getElementById("nnErr");
    if (!v("studentId")) { if (err) err.textContent = L("Pick a student.", "اختار طالب."); return; }
    if (!String(v("summary")).trim()) { if (err) err.textContent = L("Summary is required.", "الملخص مطلوب."); return; }
    if (err) err.textContent = L("Saving...", "بيتحفظ...");
    apiPost({ action: "needSave", studentId: v("studentId"), category: v("category"), summary: v("summary"), strategies: v("strategies"), review: v("review"), status: v("status") })
      .then(function (res) {
        if (res && res.ok && res.result) refreshSimple(["needs"], function () { toast(L("Plan saved.", "الخطة اتحفظت.")); });
        else if (err) err.textContent = L("Could not save.", "مش قادر يحفظ.");
      }).catch(function () { if (err) err.textContent = L("Could not save.", "مش قادر يحفظ."); });
  }

  /* ---------- library ---------- */
  function libItems() { return (D.libraryItems || []).slice().sort(function (x, y) { return x.title < y.title ? -1 : 1; }); }
  function libOpenLoans(itemId) {
    return (D.libraryLoans || []).filter(function (l) { return (!itemId || String(l.itemId) === String(itemId)) && !l.returned; });
  }
  function libAvailable(it) { return (Number(it.copies) || 1) - libOpenLoans(it.id).length; }
  function libraryScreen(id) {
    var pupil = isPupilRole();
    var me = pupil ? studentById(session.personId) : null;
    if (id) {
      var it = libItems().filter(function (x) { return x.id === id; })[0];
      if (!it) return '<div class="page"><p class="empty">' + L("Item not found.", "العنصر مش موجود.") + "</p></div>";
      var loans = (D.libraryLoans || []).filter(function (l) { return String(l.itemId) === String(id); })
        .filter(function (l) { return !pupil || String(l.studentId) === String(me.id); })
        .sort(function (x, y) { return x.due < y.due ? 1 : -1; });
      var rows = loans.map(function (l) {
        var st = studentById(l.studentId);
        var late = !l.returned && l.due && l.due < todayISO();
        return '<div class="row plain"><span class="avatar sm">' + (st ? initials(st) : "?") + "</span>" +
          '<span class="row-main"><strong>' + esc(st ? personName(st) : l.studentId) + "</strong>" +
          '<span class="muted small">' + L("due", "الاستحقاق") + " " + esc(l.due || "-") + (l.returned ? " · " + L("returned", "اترجّع") + " " + esc(l.returned) : "") + "</span></span>" +
          (l.returned ? '<span class="chip chip-quiet">' + L("Returned", "مرتجع") + "</span>"
            : (late ? '<span class="chip">' + L("Overdue", "متأخر") + "</span>" : '<span class="chip chip-brand">' + L("On loan", "مستعار") + "</span>") +
              (pupil ? "" : '<button class="btn ghost sm" data-lib-ret="' + l.id + '">' + L("Return", "إرجاع") + "</button>")) + "</div>";
      }).join("");
      var form = pupil ? "" : '<section class="card"><h3 class="sub-label">' + L("Loan to a student", "إعارة لطالب") + "</h3>" +
        '<form class="user-form" data-form="libloan" data-lib-item="' + it.id + '"><div class="uf-grid">' +
        '<label>' + L("Student", "الطالب") + '<select class="select" data-lib-f="studentId">' + D.students.map(function (k) {
          return '<option value="' + k.id + '">' + esc(personName(k)) + " · " + esc(nm(fgById(k.formGroup) || { en: "", ar: "" })) + "</option>";
        }).join("") + "</select></label>" +
        '<label>' + L("Due date", "تاريخ الاستحقاق") + '<input data-lib-f="due" type="date" value="' + todayISO() + '"></label></div>' +
        '<p class="form-err" id="lbErr"></p><div class="tools"><button class="btn primary" type="submit">' + L("Loan", "إعارة") + "</button></div></form></section>";
      return '<div class="page"><a class="back" href="#/library">' + icon("chevron", "back-ic") + L("Library", "المكتبة") + "</a>" +
        '<section class="card"><h2>' + esc(it.title) + '</h2><p class="muted small">' + esc(it.author || "") + " · " + esc(it.type || "book") + " · " +
        L("available", "متاح") + " " + libAvailable(it) + " / " + (Number(it.copies) || 1) + "</p>" +
        (pupil ? "" : '<div class="tools"><button class="btn ghost sm" data-lib-del="' + it.id + '">' + L("Delete item", "حذف العنصر") + "</button></div>") + "</section>" +
        '<h3 class="sub-label">' + L("Loans", "الإعارات") + "</h3>" +
        '<div class="list">' + (rows || '<p class="foot-note">' + L("No loans yet.", "مفيش إعارات لسه.") + "</p>") + "</div>" + form + "</div>";
    }
    var items = libItems();
    var cards = items.map(function (it) {
      var av = libAvailable(it);
      return '<a class="dept-card" href="#/library/' + it.id + '"><div class="dept-head"><strong>' + esc(it.title) + "</strong>" +
        '<span class="muted small">' + esc(it.author || "") + "</span></div>" +
        '<div class="dept-stats"><span><b>' + av + "</b> / " + (Number(it.copies) || 1) + " " + L("available", "متاح") + "</span></div></a>";
    }).join("");
    var form = pupil ? "" : '<section class="card"><h3 class="sub-label">' + L("New item", "عنصر جديد") + "</h3>" +
      '<form class="user-form" data-form="libitem"><div class="uf-grid">' +
      '<label>' + L("Title", "العنوان") + '<input data-lib-f="title"></label>' +
      '<label>' + L("Author", "المؤلف") + '<input data-lib-f="author"></label>' +
      '<label>' + L("Type", "النوع") + '<select class="select" data-lib-f="type"><option value="book">' + L("Book", "كتاب") + '</option><option value="equipment">' + L("Equipment", "جهاز") + '</option><option value="other">' + L("Other", "أخرى") + "</option></select></label>" +
      '<label>' + L("Copies", "عدد النسخ") + '<input data-lib-f="copies" type="number" min="1" max="99" value="1"></label></div>' +
      '<p class="form-err" id="liErr"></p><div class="tools"><button class="btn primary" type="submit">' + L("Add", "إضافة") + "</button></div></form></section>";
    return '<div class="page">' + (cards ? '<div class="dept-grid">' + cards + "</div>" : '<p class="foot-note">' + L("No items yet.", "مفيش عناصر لسه.") + "</p>") + form + "</div>";
  }
  function saveLibItem(form) {
    var v = function (k) { var el = form.querySelector("[data-lib-f=" + k + "]"); return el ? el.value : ""; };
    var err = document.getElementById("liErr");
    if (!String(v("title")).trim()) { if (err) err.textContent = L("Title is required.", "العنوان مطلوب."); return; }
    apiPost({ action: "libraryItemSave", title: v("title"), author: v("author"), type: v("type"), copies: Number(v("copies")) || 1 })
      .then(function (res) {
        if (res && res.ok && res.result) refreshSimple(["libraryItems"], function () { toast(L("Item added.", "العنصر اتضاف.")); });
        else if (err) err.textContent = L("Could not save.", "مش قادر يحفظ.");
      }).catch(function () { if (err) err.textContent = L("Could not save.", "مش قادر يحفظ."); });
  }
  function saveLibLoan(form) {
    var itemId = form.getAttribute("data-lib-item");
    var v = function (k) { var el = form.querySelector("[data-lib-f=" + k + "]"); return el ? el.value : ""; };
    var err = document.getElementById("lbErr");
    apiPost({ action: "libraryLoan", itemId: itemId, studentId: v("studentId"), due: v("due") })
      .then(function (res) {
        if (res && res.ok && res.result) refreshSimple(["libraryLoans"], function () { toast(L("Loaned.", "اتعملت إعارة.")); });
        else if (err) err.textContent = L("Could not loan.", "مش قادر يعير.");
      }).catch(function () { if (err) err.textContent = L("Could not loan.", "مش قادر يعير."); });
  }
  function refreshSimple(keys, cb) {
    apiGet().then(function (snap) {
      var h = hydrate(snap);
      keys.forEach(function (k) { D[k] = h[k]; });
      if (cb) cb();
      render();
    }).catch(function () { render(); });
  }

  /* ---------- resources ---------- */
  function resourcesScreen() {
    var pupil = isPupilRole();
    var list = (D.resources || []).slice().sort(function (x, y) { return x.title < y.title ? -1 : 1; });
    var rows = list.map(function (r) {
      var sub = subjectById(r.subject);
      return '<div class="row plain"><span class="subj-badge">' + esc((sub && sub.short) || "•") + "</span>" +
        '<span class="row-main"><strong>' + esc(r.title) + "</strong>" +
        '<span class="muted small">' + esc(nm(sub || { en: r.subject || "", ar: r.subject || "" })) + " · " + esc(r.type || "link") + (r.notes ? " · " + esc(r.notes) : "") + "</span></span>" +
        (r.url ? '<a class="btn ghost sm" href="' + esc(r.url) + '" target="_blank" rel="noopener">' + L("Open", "فتح") + "</a>" : "") +
        (pupil ? "" : '<button class="btn ghost sm" data-res-del="' + r.id + '">' + L("Delete", "حذف") + "</button>") + "</div>";
    }).join("");
    var form = pupil ? "" : '<section class="card"><h3 class="sub-label">' + L("New resource", "مصدر جديد") + "</h3>" +
      '<form class="user-form" data-form="resource"><div class="uf-grid">' +
      '<label>' + L("Title", "العنوان") + '<input data-res-f="title"></label>' +
      '<label>' + L("Subject", "المادة") + '<select class="select" data-res-f="subject"><option value="">' + L("Any", "أي مادة") + "</option>" + D.subjects.map(function (x) {
        return '<option value="' + x.id + '">' + esc(nm(x)) + "</option>";
      }).join("") + "</select></label>" +
      '<label>' + L("Type", "النوع") + '<select class="select" data-res-f="type"><option value="link">' + L("Link", "لينك") + '</option><option value="file">' + L("File", "ملف") + '</option><option value="note">' + L("Note", "ملاحظة") + "</option></select></label>" +
      '<label>' + L("Link", "اللينك") + '<input data-res-f="url" placeholder="https://"></label></div>' +
      '<label style="display:block;margin-top:8px">' + L("Notes", "ملاحظات") + '<input data-res-f="notes"></label>' +
      '<p class="form-err" id="resErr"></p><div class="tools"><button class="btn primary" type="submit">' + L("Add", "إضافة") + "</button></div></form></section>";
    return '<div class="page"><h3 class="sub-label">' + L("Shared resources", "المصادر المشتركة") + "</h3>" +
      '<div class="list">' + (rows || '<p class="foot-note">' + L("No resources yet.", "مفيش مصادر لسه.") + "</p>") + "</div>" + form + "</div>";
  }
  function saveResource(form) {
    var v = function (k) { var el = form.querySelector("[data-res-f=" + k + "]"); return el ? el.value : ""; };
    var err = document.getElementById("resErr");
    if (!String(v("title")).trim()) { if (err) err.textContent = L("Title is required.", "العنوان مطلوب."); return; }
    apiPost({ action: "resourceSave", title: v("title"), subject: v("subject"), type: v("type"), url: v("url"), notes: v("notes") })
      .then(function (res) {
        if (res && res.ok && res.result) refreshSimple(["resources"], function () { toast(L("Resource added.", "المصدر اتضاف.")); });
        else if (err) err.textContent = L("Could not save.", "مش قادر يحفظ.");
      }).catch(function () { if (err) err.textContent = L("Could not save.", "مش قادر يحفظ."); });
  }

  /* ---------- activities ---------- */
  function actList() { return (D.activities || []).slice().sort(function (x, y) { return x.name < y.name ? -1 : 1; }); }
  function actSignups(aid) { return (D.activitySignups || []).filter(function (x) { return String(x.activityId) === String(aid); }); }
  function activitiesScreen(id) {
    var pupil = isPupilRole();
    var me = pupil ? studentById(session.personId) : null;
    if (id) {
      var act = actList().filter(function (x) { return x.id === id; })[0];
      if (!act) return '<div class="page"><p class="empty">' + L("Activity not found.", "النشاط مش موجود.") + "</p></div>";
      var su = actSignups(act.id);
      var mine = me ? su.filter(function (x) { return String(x.studentId) === String(me.id); })[0] : null;
      var rows = su.map(function (x) {
        var st = studentById(x.studentId);
        return '<div class="row plain"><span class="avatar sm">' + (st ? initials(st) : "?") + "</span>" +
          '<span class="row-main"><strong>' + esc(st ? personName(st) : x.studentId) + "</strong>" +
          '<span class="muted small">' + esc(x.when || "") + "</span></span></div>";
      }).join("");
      var action = "";
      if (session.role === "student") {
        action = mine
          ? '<div class="tools"><button class="btn ghost sm" data-act-cancel="' + act.id + '">' + L("Cancel my place", "إلغاء اشتراكي") + "</button></div>"
          : '<div class="tools"><button class="btn primary" data-act-join="' + act.id + '">' + L("Sign up", "سجّل") + "</button></div>";
      }
      return '<div class="page"><a class="back" href="#/activities">' + icon("chevron", "back-ic") + L("Activities", "الأنشطة") + "</a>" +
        '<section class="card"><h2>' + esc(act.name) + "</h2><p class=\"muted small\">" + esc(act.day || "") + " " + esc(act.time || "") + " · " + esc(act.room || "") +
        " · " + L("places", "أماكن") + " " + su.length + " / " + (Number(act.capacity) || 0) + "</p>" +
        (act.description ? '<p class="body-text">' + esc(act.description) + "</p>" : "") +
        (pupil ? "" : '<div class="tools"><button class="btn ghost sm" data-act-del="' + act.id + '">' + L("Delete activity", "حذف النشاط") + "</button></div>") + action + "</section>" +
        '<h3 class="sub-label">' + L("Signed up", "المشاركون") + "</h3>" +
        '<div class="list">' + (rows || '<p class="foot-note">' + L("Nobody signed up yet.", "محدش سجل لسه.") + "</p>") + "</div></div>";
    }
    var cards = actList().map(function (act) {
      var n = actSignups(act.id).length;
      return '<a class="dept-card" href="#/activities/' + act.id + '"><div class="dept-head"><strong>' + esc(act.name) + "</strong>" +
        '<span class="muted small">' + esc(act.day || "") + " " + esc(act.time || "") + "</span></div>" +
        '<div class="dept-stats"><span><b>' + n + "</b> / " + (Number(act.capacity) || 0) + " " + L("signed up", "مسجل") + "</span></div></a>";
    }).join("");
    var form = pupil ? "" : '<section class="card"><h3 class="sub-label">' + L("New activity", "نشاط جديد") + "</h3>" +
      '<form class="user-form" data-form="activity"><div class="uf-grid">' +
      '<label>' + L("Name", "الاسم") + '<input data-act-f="name"></label>' +
      '<label>' + L("Day", "اليوم") + '<input data-act-f="day" placeholder="' + esc(L("Sunday", "الأحد")) + '"></label>' +
      '<label>' + L("Time", "الوقت") + '<input data-act-f="time" placeholder="15:00"></label>' +
      '<label>' + L("Room", "القاعة") + '<input data-act-f="room"></label>' +
      '<label>' + L("Places", "الأماكن") + '<input data-act-f="capacity" type="number" min="1" max="200" value="20"></label></div>' +
      '<label style="display:block;margin-top:8px">' + L("Description", "الوصف") + '<input data-act-f="description"></label>' +
      '<p class="form-err" id="actErr"></p><div class="tools"><button class="btn primary" type="submit">' + L("Create", "إنشاء") + "</button></div></form></section>";
    return '<div class="page">' + (cards ? '<div class="dept-grid">' + cards + "</div>" : '<p class="foot-note">' + L("No activities yet.", "مفيش أنشطة لسه.") + "</p>") + form + "</div>";
  }
  function saveActivity(form) {
    var v = function (k) { var el = form.querySelector("[data-act-f=" + k + "]"); return el ? el.value : ""; };
    var err = document.getElementById("actErr");
    if (!String(v("name")).trim()) { if (err) err.textContent = L("Name is required.", "الاسم مطلوب."); return; }
    apiPost({ action: "activitySave", name: v("name"), day: v("day"), time: v("time"), room: v("room"), capacity: Number(v("capacity")) || 20, description: v("description") })
      .then(function (res) {
        if (res && res.ok && res.result) refreshSimple(["activities"], function () { toast(L("Activity created.", "النشاط اتعمل.")); });
        else if (err) err.textContent = L("Could not save.", "مش قادر يحفظ.");
      }).catch(function () { if (err) err.textContent = L("Could not save.", "مش قادر يحفظ."); });
  }

  /* ---------- application form ---------- */
  function appList() {
    return (D.applications || []).slice().sort(function (x, y) { return String(y.created) < String(x.created) ? -1 : 1; });
  }
  function applyScreen() {
    var staff = session.role === "admin" || session.role === "teacher";
    var isAdmin = session.role === "admin";
    var list = appList();
    if (ui.appFilter) list = list.filter(function (x) { return String(x.status || "new") === String(ui.appFilter); });
    var rows = list.map(function (x) {
      return '<div class="row plain"><span class="avatar sm">' + esc((x.nameEn || "?").slice(0, 2).toUpperCase()) + "</span>" +
        '<span class="row-main"><a href="#/apply/' + x.id + '"><strong>' + esc(x.nameEn) + "</strong></a>" +
        '<span class="muted small">' + esc(x.yearGroup || "") + " · " + esc(x.guardian || "") + " · " + esc(x.phone || "") + "</span></span>" +
        '<span class="chip ' + (x.status === "accepted" ? "chip-brand" : "chip-quiet") + '">' + esc(x.status) + "</span>" +
        (isAdmin ? '<button class="btn ghost sm" data-app-ok="' + x.id + '">' + L("Accept", "قبول") + "</button>" +
          '<button class="btn ghost sm" data-app-no="' + x.id + '">' + L("Reject", "رفض") + "</button>" +
          '<button class="btn ghost sm" data-app-del="' + x.id + '">' + L("Delete", "حذف") + "</button>" : "") + "</div>";
    }).join("");
    var form = '<section class="card"><h3 class="sub-label">' + L("Apply for a place", "تقديم لطلب التحاق") + "</h3>" +
      '<form class="user-form" data-form="apply"><div class="uf-grid">' +
      '<label>' + L("Student name (English)", "اسم الطالب (إنجليزي)") + '<input data-app-f="nameEn"></label>' +
      '<label>' + L("Student name (Arabic)", "اسم الطالب (عربي)") + '<input data-app-f="nameAr"></label>' +
      '<label>' + L("Date of birth", "تاريخ الميلاد") + '<input data-app-f="dob" type="date"></label>' +
      '<label>' + L("Year group", "الصف") + '<select class="select" data-app-f="yearGroup">' + yearOptions("") + "</select></label>" +
      '<label>' + L("Parent name", "اسم ولي الأمر") + '<input data-app-f="guardian"></label>' +
      '<label>' + L("Phone", "التليفون") + '<input data-app-f="phone"></label>' +
      '<label>' + L("Email", "الإيميل") + '<input data-app-f="email"></label></div>' +
      '<label style="display:block;margin-top:8px">' + L("Notes", "ملاحظات") + '<input data-app-f="notes"></label>' +
      '<p class="form-err" id="appErr"></p><div class="tools"><button class="btn primary" type="submit">' + L("Submit application", "تقديم الطلب") + "</button></div></form></section>";
    var filters = [["", "All", "الكل"], ["new", "New", "جديد"], ["accepted", "Accepted", "مقبول"], ["rejected", "Rejected", "مرفوض"]];
    var fbar = '<div class="no-print tools">' + filters.map(function (f) {
      return '<button class="btn ' + (String(ui.appFilter || "") === f[0] ? "primary" : "ghost") + ' sm" data-appfilter="' + f[0] + '">' + L(f[1], f[2]) + "</button>";
    }).join("") + '<button class="btn ghost sm" data-print="1">' + L("Print list", "طباعة القائمة") + "</button></div>";
    return '<div class="page">' + (staff ? '<h3 class="sub-label">' + L("Applications", "الطلبات") + " (" + list.length + ")</h3>" + fbar +
      '<div class="list">' + (rows || '<p class="foot-note">' + L("No applications yet.", "مفيش طلبات لسه.") + "</p>") + "</div>" : "") + form + "</div>";
  }
  function saveApplication(form) {
    var v = function (k) { var el = form.querySelector("[data-app-f=" + k + "]"); return el ? el.value : ""; };
    var err = document.getElementById("appErr");
    if (!String(v("nameEn")).trim()) { if (err) err.textContent = L("Student name is required.", "اسم الطالب مطلوب."); return; }
    if (err) err.textContent = L("Sending...", "بيتبعت...");
    apiPost({ action: "applySave", nameEn: v("nameEn"), nameAr: v("nameAr"), dob: v("dob"), yearGroup: v("yearGroup"), guardian: v("guardian"), phone: v("phone"), email: v("email"), notes: v("notes") })
      .then(function (res) {
        if (res && res.ok && res.result) refreshSimple(["applications"], function () { toast(L("Application sent.", "الطلب اتبعت.")); });
        else if (err) err.textContent = L("Could not send.", "مش قادر يبعت.");
      }).catch(function () { if (err) err.textContent = L("Could not send.", "مش قادر يبعت."); });
  }


  /* ---------- application: public page + print ---------- */
  var YEAR_GROUPS = ["Grade 7", "Grade 8", "Grade 9", "Grade 10", "Grade 11", "Grade 12"];
  function yearOptions(sel) {
    return YEAR_GROUPS.map(function (y) {
      return '<option value="' + y + '"' + (String(sel) === y ? " selected" : "") + ">" + L(y, "الصف " + y.split(" ")[1]) + "</option>";
    }).join("");
  }
  function appStatusLabel(s) {
    if (s === "accepted") return L("Accepted", "مقبول");
    if (s === "rejected") return L("Rejected", "مرفوض");
    return L("New", "جديد");
  }
  function publicPost(payload) {
    if (!API_URL) return Promise.resolve({ ok: 1, result: { id: "demo" } });
    return fetch(API_URL, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(payload) })
      .then(function (r) { return r.json(); }).catch(function () { return null; });
  }
  function publicApplyScreen() {
    var head = '<div class="public-head"><div class="crest">IG</div>' +
      '<div class="public-title"><strong>' + esc(L(D.school.nameEn, D.school.nameAr)) + "</strong>" +
      '<span class="muted small">' + L("Application for a place", "طلب التحاق") + "</span></div>" +
      '<button class="btn ghost sm" data-action="lang">' + (lang === "ar" ? "EN" : "ع") + "</button></div>";
    if (ui.applyDone) {
      return '<div class="public-page">' + head +
        '<section class="card"><h2>' + L("Thank you", "شكرًا") + "</h2>" +
        '<p class="body-text">' + L("Your application was received. The school will contact you on the phone number you gave.", "طلبك وصل. المدرسة هتتواصل معاك على الرقم اللي كتبته.") + "</p>" +
        '<div class="tools"><button class="btn ghost" data-action="apply-again">' + L("Send another application", "تقديم طلب تاني") + "</button></div></section></div>";
    }
    return '<div class="public-page">' + head +
      '<section class="card"><h3 class="sub-label">' + L("Applicant", "بيانات المتقدم") + "</h3>" +
      '<form class="user-form" data-form="pubapply">' +
      '<div class="uf-grid">' +
      '<label>' + L("Student name (English)", "اسم الطالب (إنجليزي)") + '<input data-pub-f="nameEn" autocomplete="off"></label>' +
      '<label>' + L("Student name (Arabic)", "اسم الطالب (عربي)") + '<input data-pub-f="nameAr" autocomplete="off"></label>' +
      '<label>' + L("Date of birth", "تاريخ الميلاد") + '<input data-pub-f="dob" type="date"></label>' +
      '<label>' + L("Year group", "الصف") + '<select class="select" data-pub-f="yearGroup">' + yearOptions("") + "</select></label>" +
      '<label>' + L("Parent name", "اسم ولي الأمر") + '<input data-pub-f="guardian" autocomplete="off"></label>' +
      '<label>' + L("Phone", "التليفون") + '<input data-pub-f="phone" type="tel" inputmode="tel" autocomplete="off"></label>' +
      '<label>' + L("Email", "الإيميل") + '<input data-pub-f="email" type="email" autocomplete="off"></label></div>' +
      '<label style="display:block;margin-top:8px">' + L("Notes", "ملاحظات") + '<input data-pub-f="notes"></label>' +
      '<input data-pub-f="hp" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px;width:1px;height:1px;opacity:0">' +
      '<p class="form-err" id="pubErr"></p>' +
      '<div class="tools"><button class="btn primary full" type="submit">' + L("Send application", "ابعت الطلب") + "</button></div></form></section>" +
      '<p class="foot-note">' + L("This page only sends an application. It does not show any school data.", "الصفحة دي بتبعت طلب بس، ومش بتوري أي بيانات مدرسة.") + "</p></div>";
  }
  function savePublicApplication(form) {
    var g = function (k) { var el = form.querySelector("[data-pub-f=" + k + "]"); return el ? el.value : ""; };
    var err = document.getElementById("pubErr");
    if (!String(g("nameEn")).trim()) { if (err) err.textContent = L("Student name is required.", "اسم الطالب مطلوب."); return; }
    if (String(g("phone")).replace(/[^0-9]/g, "").length < 8) { if (err) err.textContent = L("Phone number is required.", "رقم التليفون مطلوب."); return; }
    if (err) err.textContent = L("Sending...", "بيتبعت...");
    publicPost({ action: "applySave", nameEn: g("nameEn"), nameAr: g("nameAr"), dob: g("dob"), yearGroup: g("yearGroup"), guardian: g("guardian"), phone: g("phone"), email: g("email"), notes: g("notes"), hp: g("hp") })
      .then(function (res) {
        if (res && res.ok) { ui.applyDone = 1; render(); return; }
        var msg = L("Could not send. Please try again.", "مش قادر يبعت. جرّب تاني.");
        if (res && res.error === "duplicate") msg = L("This phone number already has an application. The school will contact you.", "الرقم ده قدّم قبل كده. المدرسة هتتواصل معاك.");
        if (res && res.error === "busy") msg = L("Too many applications right now. Please try again later.", "فيه طلبات كتير دلوقتي. جرّب بعد شوية.");
        if (err) err.textContent = msg;
      }).catch(function () { if (err) err.textContent = L("Could not send. Please try again.", "مش قادر يبعت. جرّب تاني."); });
  }
  function applicationPrintScreen(id) {
    var a = (D.applications || []).filter(function (x) { return x.id === id; })[0];
    if (!a) return '<div class="page"><p class="empty">' + L("Application not found.", "الطلب مش موجود.") + "</p></div>";
    var creds = "";
    if (session && session.role === "admin" && a.studentId) {
      var info = (ui.admit || {})[a.id];
      if (!info) {
        if (!ui.admitPending) {
          ui.admitPending = a.id;
          apiPost({ action: "admitInfo", id: a.id }).then(function (res) {
            ui.admitPending = null;
            if (res && res.ok && res.result) { ui.admit = ui.admit || {}; ui.admit[a.id] = res.result; render(); }
          });
        }
        creds = '<div class="no-print"><p class="muted small">' + L("Loading the student login…", "بيحمّل بيانات دخول الطالب…") + "</p></div>";
      } else {
        creds = '<div class="no-print"><h3 class="sub-label">' + L("Student login", "دخول الطالب") + "</h3>" +
          '<div class="rcpt-row"><span>' + L("Student ID", "رقم الطالب") + "</span><strong>" + esc(info.studentId) + "</strong></div>" +
          '<div class="rcpt-row"><span>' + L("Username", "اسم المستخدم") + "</span><strong>" + esc(info.username || "-") + "</strong></div>" +
          '<div class="rcpt-row"><span>' + L("Password", "كلمة السر") + "</span><strong>" + esc(info.password || "-") + "</strong></div>" +
          '<div class="tools"><button class="btn ghost sm" data-admit-reset="' + esc(a.id) + "|" + esc(info.studentId) + '">' + L("Set a new password", "كلمة سر جديدة") + "</button></div></div>";
      }
    }
    return '<div class="page receipt-page"><div class="no-print tools">' +
      '<button class="btn primary" data-print="1">' + L("Print application", "طباعة الطلب") + "</button>" +
      '<a class="btn ghost" href="#/apply">' + L("Back", "رجوع") + "</a></div>" +
      '<section class="card receipt-card"><div class="rcpt-top"><div><h2>' + esc(L(D.school.nameEn, D.school.nameAr)) + "</h2>" +
      '<p class="muted small">' + L("Application for admission", "طلب التحاق") + "</p></div><div class=\"logo\">IG</div></div>" +
      '<div class="rcpt-row"><span>' + L("Application no.", "رقم الطلب") + "</span><strong>" + esc(a.id) + "</strong></div>" +
      '<div class="rcpt-row"><span>' + L("Date received", "تاريخ التقديم") + "</span><strong>" + esc(a.created || "-") + "</strong></div>" +
      '<div class="rcpt-row"><span>' + L("Status", "الحالة") + "</span><strong>" + appStatusLabel(a.status) + "</strong></div>" +
      '<div class="rcpt-row"><span>' + L("Student", "الطالب") + "</span><strong>" + esc(a.nameEn || "") + (a.nameAr ? " · " + esc(a.nameAr) : "") + "</strong></div>" +
      '<div class="rcpt-row"><span>' + L("Date of birth", "تاريخ الميلاد") + "</span><strong>" + esc(a.dob || "-") + "</strong></div>" +
      '<div class="rcpt-row"><span>' + L("Year group", "الصف") + "</span><strong>" + esc(a.yearGroup || "-") + "</strong></div>" +
      '<div class="rcpt-row"><span>' + L("Parent / guardian", "ولي الأمر") + "</span><strong>" + esc(a.guardian || "-") + "</strong></div>" +
      '<div class="rcpt-row"><span>' + L("Phone", "التليفون") + "</span><strong>" + esc(a.phone || "-") + "</strong></div>" +
      '<div class="rcpt-row"><span>' + L("Email", "الإيميل") + "</span><strong>" + esc(a.email || "-") + "</strong></div>" +
      (a.notes ? '<div class="rcpt-row"><span>' + L("Notes", "ملاحظات") + "</span><strong>" + esc(a.notes) + "</strong></div>" : "") +
      creds +
      '<div class="rcpt-sign"><div>' + L("Parent / guardian signature", "توقيع ولي الأمر") + "</div><div>" + L("School signature & stamp", "توقيع وختم المدرسة") + "</div></div>" +
      "</section></div>";
  }


  /* ---------- subject choices + exam entries ---------- */
  var BOARDS = [["Cambridge", "Cambridge", "كامبريدج"], ["Edexcel", "Edexcel", "إدكسيل"], ["Oxford AQA", "Oxford AQA", "أكسفورد AQA"], ["Other", "Other", "أخرى"]];
  function choiceList() { return D.subjectChoices || []; }
  function examFor(subjectId) { return (D.examEntries || []).filter(function (e) { return String(e.subjectId) === String(subjectId); })[0]; }
  function myChoices(sid) { return choiceList().filter(function (c) { return String(c.studentId) === String(sid); }); }
  function fmtSession(v) {
    var s = String(v || "");
    var months0 = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    var m0 = s.match(/^[A-Z][a-z]{2} ([A-Z][a-z]{2}) +\d{1,2} (\d{4})/);
    if (m0) {
      var idx0 = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"].indexOf(m0[1]);
      if (idx0 >= 0) return months0[idx0] + " " + m0[2];
    }
    var m = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (!m) return s;
    var months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    return months[(Number(m[2]) || 1) - 1] + " " + m[1];
  }
  function fmtCode(v) {
    var s = String(v || "");
    return /^\d+$/.test(s) && s.length < 4 ? ("0000" + s).slice(-4) : s;
  }
  function choiceStatusLabel(s) {
    if (s === "approved") return L("Approved", "مقبول");
    if (s === "rejected") return L("Rejected", "مرفوض");
    return L("Pending", "مستني");
  }
  function choicesScreen() {
    var pupil = isPupilRole();
    var admin = session.role === "admin";
    var staff = admin || session.role === "teacher";
    if (pupil) {
      var me = studentById(session.personId);
      if (!me) return '<div class="page"><p class="empty">' + L("No student linked to this account.", "مفيش طالب مربوط بالحساب ده.") + "</p></div>";
      var mine = myChoices(me.id);
      var chosen = {};
      mine.forEach(function (c) { chosen[String(c.subjectId)] = c; });
      if (!ui.pick || ui.pickFor !== me.id) { ui.pick = {}; ui.pickFor = me.id; mine.forEach(function (c) { if (c.status !== "rejected") ui.pick[String(c.subjectId)] = 1; }); }
      var pickCount = 0, pickFees = 0;
      var cards = D.subjects.map(function (s) {
        var ex = examFor(s.id) || {};
        var on = !!ui.pick[String(s.id)];
        if (on) { pickCount++; pickFees += Number(ex.fee) || 0; }
        var st2 = chosen[String(s.id)];
        return '<button class="subj-card' + (on ? " is-on" : "") + '" data-pick="' + s.id + '">' +
          '<span class="subj-card-head"><strong>' + esc(nm(s)) + "</strong>" + (on ? '<span class="tick">✓</span>' : "") + "</span>" +
          '<span class="muted small">' + esc(ex.board || L("Board not set", "البورد غير محدد")) + (ex.code ? " · " + esc(ex.code) : "") + "</span>" +
          '<span class="subj-card-fee">' + (Number(ex.fee) ? money(ex.fee) + " " + L("EGP", "ج.م") : L("fee not set", "الرسوم غير محددة")) + "</span>" +
          (st2 ? '<span class="chip ' + (st2.status === "approved" ? "chip-brand" : "chip-quiet") + '">' + choiceStatusLabel(st2.status) + "</span>" : "") +
          "</button>";
      }).join("");
      var bar = '<div class="pick-bar"><div><strong>' + pickCount + "</strong> " + L("subjects", "مادة") +
        ' · <strong>' + money(pickFees) + "</strong> " + L("EGP", "ج.م") + "</div>" +
        '<div class="pick-actions"><a class="btn ghost sm" href="#/statement/' + me.id + '">' + L("Statement", "البيان") + "</a>" +
        '<button class="btn primary sm" data-pick-submit="1">' + L("Submit request", "ابعت الطلب") + "</button></div></div>";
      return '<div class="page">' +
        '<p class="muted small">' + L("Tap a subject to select it, then submit your request to the coordinator.", "اضغط على المادة لتختارها، وبعدين ابعت الطلب للمنسق.") + "</p>" +
        '<div class="subj-grid">' + cards + "</div>" + bar + "</div>";
    }
    var byStudent = {};
    choiceList().forEach(function (c) { (byStudent[c.studentId] = byStudent[c.studentId] || []).push(c); });
    var sids = Object.keys(byStudent).sort();
    var cards = sids.map(function (sid) {
      var st = studentById(sid);
      var fg = st ? fgById(st.formGroup) : null;
      var items = byStudent[sid].map(function (c) {
        var sub = subjectById(c.subjectId) || { en: c.subjectId, ar: c.subjectId };
        return '<div class="row plain"><span class="row-main"><strong>' + esc(nm(sub)) + "</strong>" +
          '<span class="muted small">' + esc(c.created || "") + "</span></span>" +
          '<span class="chip ' + (c.status === "approved" ? "chip-brand" : "chip-quiet") + '">' + choiceStatusLabel(c.status) + "</span>" +
          (admin ? '<button class="btn ghost sm" data-choice-ok="' + c.id + '">' + L("Approve", "موافقة") + "</button>" +
            '<button class="btn ghost sm" data-choice-no="' + c.id + '">' + L("Reject", "رفض") + "</button>" : "") + "</div>";
      }).join("");
      return '<section class="card"><div class="dept-head"><strong>' + esc(st ? personName(st) : sid) + "</strong>" +
        '<span class="muted small">' + esc(fg ? nm(fg) : "") + "</span></div>" +
        '<div class="list">' + items + "</div>" +
        '<div class="tools"><a class="btn ghost sm" href="#/statement/' + sid + '">' + L("Statement", "بيان") + "</a></div></section>";
    }).join("");
    var examRows = D.subjects.map(function (s) {
      var ex = examFor(s.id) || { board: "", session: "", code: "" };
      var boardOpts = BOARDS.map(function (b) { return '<option value="' + b[0] + '"' + (ex.board === b[0] ? " selected" : "") + ">" + L(b[1], b[2]) + "</option>"; }).join("");
      return '<form class="user-form exam-card" data-form="exam" data-exam-sub="' + s.id + '">' +
        '<h3 class="exam-title">' + esc(nm(s)) + '</h3><div class="uf-grid uf-4">' +
        '<label>' + L("Board", "البورد") + '<select class="select" data-exam-f="board"><option value="">' + L("None", "بدون") + "</option>" + boardOpts + "</select></label>" +
        '<label>' + L("Session", "الدورة") + '<input data-exam-f="session" value="' + esc(ex.session) + '" placeholder="June 2027"></label>' +
        '<label>' + L("Code", "الكود") + '<input data-exam-f="code" value="' + esc(ex.code) + '" placeholder="0580"></label>' +
        '<label>' + L("Option", "الأوبشن") + '<input data-exam-f="option" value="' + esc(ex.option || "") + '" placeholder="CX"></label>' +
        '<label>' + L("B.C fee (EGP)", "رسوم B.C") + '<input data-exam-f="fee" type="number" min="0" value="' + (Number(ex.fee) || 0) + '"></label>' +
        '</div><div class="tools"><button class="btn ghost sm" type="submit">' + L("Save entry", "حفظ") + "</button></div></form>";
    }).join("");
    return '<div class="page">' +
      '<h3 class="sub-label">' + L("Student choices", "اختيارات الطلاب") + "</h3>" +
      (cards || '<p class="foot-note">' + L("No choices yet.", "مفيش اختيارات لسه.") + "</p>") +
      (staff ? '<h3 class="sub-label">' + L("Exam entries", "بيانات الامتحانات") + "</h3>" +
        '<p class="muted small">' + L("Board and session for each subject. Students see them on their statement.", "البورد والدورة لكل مادة. الطالب بيشوفهم في البيان.") + "</p>" +
        (admin ? examRows : '<p class="foot-note">' + L("Only an admin can change exam entries.", "الإدارة بس تقدر تغيّر بيانات الامتحانات.") + "</p>") : "") +
      "</div>";
  }
  function yearGroupLabel(fg) {
    if (!fg) return "";
    var m = String(fg.en || "").match(/(\d+)/);
    return m ? "Year " + m[1] : String(fg.en || "");
  }
  function statementScreen(sid) {
    var st = studentById(sid);
    if (!st) return '<div class="page"><p class="empty">' + L("Student not found.", "الطالب مش موجود.") + "</p></div>";
    if (isPupilRole() && !isMyChild(sid)) return '<div class="page"><p class="empty">' + L("Not allowed.", "مش مسموح.") + "</p></div>";
    var fg = fgById(st.formGroup);
    var mine = myChoices(sid);
    var entries = mine.map(function (c) { return examFor(c.subjectId) || {}; });
    var sessions = {};
    entries.forEach(function (e) { if (e.session) sessions[fmtSession(e.session)] = 1; });
    var sessionList = Object.keys(sessions);
    var sessionText = sessionList.length ? sessionList.join(" · ") : L("Session not set", "الدورة غير محددة");
    if (sessionList.length === 1 && sessionText.indexOf("(") < 0) sessionText += " (NORMAL STAGE)";
    var rows = mine.map(function (c) {
      var sub = subjectById(c.subjectId) || { en: c.subjectId, ar: c.subjectId };
      var ex = examFor(c.subjectId) || {};
      return '<tr><td>' + esc(ex.board || "-") + "</td><td>" + esc(sub.en || nm(sub)) + "</td>" +
        "<td>" + esc(fmtCode(ex.code) || "-") + (ex.option ? "<br>" + esc(ex.option) : "") + "</td>" +
        "<td>" + (Number(ex.fee) ? money(ex.fee) : "-") + "</td><td></td></tr>";
    }).join("");
    var guardian = st.guardian || {};
    var coord = (D.school && D.school.head) || "";
    return '<div class="page receipt-page reg-page"><div class="no-print tools">' +
      '<button class="btn primary" data-print="1">' + L("Print statement", "طباعة البيان") + "</button>" +
      '<a class="btn ghost" href="#/choices">' + L("Back", "رجوع") + "</a></div>" +
      '<section class="reg-card">' +
      '<div class="reg-top"><div class="reg-school"><strong>' + esc(L(D.school.nameEn, D.school.nameAr)) + "</strong><br>IGCSE Department</div></div>" +
      '<h2 class="reg-title">Registration Form</h2>' +
      '<div class="reg-session">' + esc(sessionText) + "</div>" +
      '<div class="reg-year">' + esc(yearGroupLabel(fg)) + "</div>" +
      '<div class="reg-fields">' +
      '<div class="rf"><span>' + L("Student's Name", "اسم الطالب") + ":</span><b>" + esc(personName(st)) + "</b></div>" +
      '<div class="rf"><span>' + L("Date of Birth", "تاريخ الميلاد") + ":</span><b>" + esc(st.dob || "-") + "</b></div>" +
      '<div class="rf"><span>' + L("Email", "الإيميل") + ":</span><b>" + esc(guardian.email || "-") + "</b></div>" +
      '<div class="rf"><span>' + L("Student's Mobile", "موبايل الطالب") + ":</span><b>-</b></div>" +
      '<div class="rf"><span>' + L("Parent's Mobile", "موبايل ولي الأمر") + ":</span><b>" + esc(guardian.phone || "-") + "</b></div>" +
      '<div class="rf"><span>' + L("Class", "الفصل") + ":</span><b>" + esc(fg ? fg.en : "-") + "</b></div>" +
      '<div class="rf"><span>' + L("ID NO", "رقم الطالب") + ":</span><b>" + esc(st.id) + "</b></div>" +
      "</div>" +
      '<table class="reg-table"><thead><tr>' +
      '<th>Board<br>"Cambridge, Oxford or Edexcel"</th><th>Subject</th><th>Code/option</th><th>B.C Fees</th><th>Full school Fees<br>*First time</th>' +
      "</tr></thead><tbody>" + (rows || '<tr><td colspan="5">' + L("No subjects chosen yet.", "لسه مفيش مواد.") + "</td></tr>") + "</tbody></table>" +
      '<div class="reg-foot"><div class="reg-sign"><div>IG Coordinator</div><div class="reg-name">' + esc(coord || "-") + '</div><div>' + L("Date", "التاريخ") + ": " + esc(todayISO()) + "</div></div>" +
      '<div class="reg-sign"><div>' + L("Parent's Signature", "توقيع ولي الأمر") + '</div><div class="reg-line"></div></div></div>' +
      '<div class="reg-academic">Academic Year ' + esc(D.school.year || "") + "</div>" +
      "</section></div>";
  }
  function saveChoice(subjectId) {
    var me = studentById(session.personId);
    apiPost({ action: "choiceSave", studentId: me ? me.id : "", subjectId: subjectId })
      .then(function (res) {
        if (res && res.ok && res.result) refreshSimple(["subjectChoices"], function () { toast(L("Subject added.", "المادة اتضافت.")); });
        else toast(L("Could not add.", "مش قادر يضيف."));
      });
  }
  function saveExam(form) {
    var sub = form.getAttribute("data-exam-sub");
    var g = function (k) { var el = form.querySelector("[data-exam-f=" + k + "]"); return el ? el.value : ""; };
    apiPost({ action: "examSave", subjectId: sub, board: g("board"), session: g("session"), code: g("code"), option: g("option"), fee: Number(g("fee")) || 0 })
      .then(function (res) {
        if (res && res.ok && res.result) refreshSimple(["examEntries"], function () { toast(L("Exam entry saved.", "بيانات الامتحان اتحفظت.")); });
        else toast(L("Could not save.", "مش قادر يحفظ."));
      });
  }


  /* ---------- term reports ---------- */
  var EFFORT_LEVELS = [["excellent", "Excellent", "ممتاز"], ["good", "Good", "جيد"], ["satisfactory", "Satisfactory", "مقبول"], ["concern", "Needs support", "محتاج دعم"]];
  function reportFor(sid, term) {
    var t = term || nm(D.school.term);
    return (D.reportCards || []).filter(function (r) { return String(r.studentId) === String(sid) && String(r.term) === String(t); })[0] || null;
  }
  function gradeFor(pct) {
    if (pct >= 90) return "A*";
    if (pct >= 80) return "A";
    if (pct >= 70) return "B";
    if (pct >= 60) return "C";
    if (pct >= 50) return "D";
    if (pct >= 40) return "E";
    return "U";
  }
  function studentSubjects(sid) {
    var m = (D.marks || {})[sid] || {};
    return Object.keys(m).sort().map(function (sub) { return { subject: sub, term1: m[sub].term1, term2: m[sub].term2, target: m[sub].target }; });
  }
  function termReportsScreen() {
    var pupil = isPupilRole();
    if (pupil) {
      var me = studentById(session.personId);
      if (!me) return '<div class="page"><p class="empty">' + L("No student linked to this account.", "مفيش طالب مربوط بالحساب ده.") + "</p></div>";
      var rc = reportFor(me.id);
      return '<div class="page"><section class="card"><h3 class="sub-label">' + L("My report", "تقريري") + "</h3>" +
        '<p class="muted small">' + esc(nm(D.school.term)) + " · " + esc(D.school.year) + "</p>" +
        (rc && rc.comment ? '<p class="body-text">' + esc(rc.comment) + "</p>" : '<p class="foot-note">' + L("The teacher has not written the comment yet.", "المدرس لسه مكاتبش التعليق.") + "</p>") +
        '<div class="tools"><a class="btn primary sm" href="#/report/' + me.id + '">' + L("Open report card", "افتح التقرير") + "</a></div></section></div>";
    }
    var list = D.students.slice().sort(function (a, b) { return personName(a) < personName(b) ? -1 : 1; });
    var rows = list.map(function (s) {
      var rc = reportFor(s.id);
      var fg = fgById(s.formGroup);
      return '<div class="row plain"><span class="avatar sm">' + initials(s) + "</span>" +
        '<span class="row-main"><strong>' + esc(personName(s)) + "</strong>" +
        '<span class="muted small">' + esc(fg ? nm(fg) : "") + (rc && rc.comment ? " · " + L("comment written", "التعليق مكتوب") : " · " + L("no comment yet", "مفيش تعليق")) + "</span></span>" +
        '<a class="btn ghost sm" href="#/report/' + s.id + '">' + L("Report", "التقرير") + "</a></div>";
    }).join("");
    return '<div class="page"><h3 class="sub-label">' + L("Term reports", "تقارير الترم") + "</h3>" +
      '<p class="muted small">' + esc(nm(D.school.term)) + " · " + esc(D.school.year) + "</p>" +
      '<div class="list">' + (rows || '<p class="foot-note">' + L("No students.", "مفيش طلبة.") + "</p>") + "</div></div>";
  }
  function reportCardScreen(sid) {
    var st = studentById(sid);
    if (!st) return '<div class="page"><p class="empty">' + L("Student not found.", "الطالب مش موجود.") + "</p></div>";
    if (isPupilRole() && !isMyChild(sid)) return '<div class="page"><p class="empty">' + L("Not allowed.", "مش مسموح.") + "</p></div>";
    var staff = session.role === "admin" || session.role === "teacher";
    var rc = reportFor(sid) || { comment: "", effort: "", conduct: "" };
    var fg = fgById(st.formGroup);
    var stats = attendanceStats(sid);
    var subs = studentSubjects(sid);
    var rows = subs.map(function (r) {
      var avg = Math.round(((Number(r.term1) || 0) + (Number(r.term2) || 0)) / 2);
      return "<tr><td>" + esc(r.subject) + "</td><td>" + (Number(r.term1) || 0) + "</td><td>" + (Number(r.term2) || 0) + "</td><td>" + (Number(r.target) || 0) + "</td><td>" + gradeFor(avg) + "</td></tr>";
    }).join("");
    var edit = staff ? '<section class="card no-print"><h3 class="sub-label">' + L("Teacher comment", "تعليق المدرس") + "</h3>" +
      '<form class="user-form" data-form="report" data-report-sid="' + st.id + '"><div class="uf-grid">' +
      '<label>' + L("Comment", "التعليق") + '<input data-rc-f="comment" value="' + esc(rc.comment || "") + '"></label>' +
      '<label>' + L("Effort", "الاجتهاد") + '<select class="select" data-rc-f="effort">' + EFFORT_LEVELS.map(function (e) {
        return '<option value="' + e[0] + '"' + (rc.effort === e[0] ? " selected" : "") + ">" + L(e[1], e[2]) + "</option>";
      }).join("") + "</select></label>" +
      '<label>' + L("Conduct", "السلوك") + '<select class="select" data-rc-f="conduct">' + EFFORT_LEVELS.map(function (e) {
        return '<option value="' + e[0] + '"' + (rc.conduct === e[0] ? " selected" : "") + ">" + L(e[1], e[2]) + "</option>";
      }).join("") + "</select></label></div>" +
      '<div class="tools"><button class="btn primary" type="submit">' + L("Save comment", "حفظ التعليق") + "</button></div></form></section>" : "";
    return '<div class="page receipt-page"><div class="no-print tools">' +
      '<button class="btn primary" data-print="1">' + L("Print report", "طباعة التقرير") + "</button>" +
      '<a class="btn ghost" href="#/termreports">' + L("Back", "رجوع") + "</a></div>" +
      '<section class="card receipt-card"><div class="rcpt-top"><div><h2>' + esc(L(D.school.nameEn, D.school.nameAr)) + "</h2>" +
      '<p class="muted small">' + L("Term report", "تقرير الترم") + " · " + esc(nm(D.school.term)) + " · " + esc(D.school.year) + "</p></div><div class=\"logo\">IG</div></div>" +
      '<div class="rcpt-row"><span>' + L("Student", "الطالب") + "</span><strong>" + esc(personName(st)) + "</strong></div>" +
      '<div class="rcpt-row"><span>' + L("Form group", "الفصل") + "</span><strong>" + esc(fg ? nm(fg) : "-") + "</strong></div>" +
      '<div class="rcpt-row"><span>' + L("Attendance", "الحضور") + "</span><strong>" + stats.rate + "%</strong></div>" +
      '<div class="rcpt-row"><span>' + L("Effort", "الاجتهاد") + "</span><strong>" + esc(rc.effort ? L((EFFORT_LEVELS.filter(function (e) { return e[0] === rc.effort; })[0] || ["", rc.effort, rc.effort])[1], (EFFORT_LEVELS.filter(function (e) { return e[0] === rc.effort; })[0] || ["", "", rc.effort])[2]) : "-") + "</strong></div>" +
      '<div class="rcpt-row"><span>' + L("Conduct", "السلوك") + "</span><strong>" + esc(rc.conduct ? L((EFFORT_LEVELS.filter(function (e) { return e[0] === rc.conduct; })[0] || ["", rc.conduct, rc.conduct])[1], (EFFORT_LEVELS.filter(function (e) { return e[0] === rc.conduct; })[0] || ["", "", rc.conduct])[2]) : "-") + "</strong></div>" +
      '<table class="matrix" style="margin-top:12px"><thead><tr><th>' + L("Subject", "المادة") + "</th><th>" + L("Term 1", "الترم 1") + "</th><th>" + L("Term 2", "الترم 2") + "</th><th>" + L("Target", "المستهدف") + "</th><th>" + L("Grade", "التقدير") + "</th></tr></thead><tbody>" +
      (rows || '<tr><td colspan="5">' + L("No marks yet.", "مفيش درجات لسه.") + "</td></tr>") + "</tbody></table>" +
      '<h3 class="sub-label">' + L("Teacher comment", "تعليق المدرس") + "</h3>" +
      '<p class="body-text">' + (rc.comment ? esc(rc.comment) : L("No comment yet.", "مفيش تعليق لسه.")) + "</p>" +
      '<div class="rcpt-sign"><div>' + L("Form tutor", "رائد الفصل") + "</div><div>" + L("Principal", "المدير") + "</div><div>" + L("Parent", "ولي الأمر") + "</div></div>" +
      "</section>" + edit + "</div>";
  }
  function saveReport(form) {
    var sid = form.getAttribute("data-report-sid");
    var g = function (k) { var el = form.querySelector("[data-rc-f=" + k + "]"); return el ? el.value : ""; };
    apiPost({ action: "reportSave", studentId: sid, term: nm(D.school.term), comment: g("comment"), effort: g("effort"), conduct: g("conduct") })
      .then(function (res) {
        if (res && res.ok && res.result) refreshSimple(["reportCards"], function () { toast(L("Report saved.", "التقرير اتحفظ.")); });
        else toast(L("Could not save.", "مش قادر يحفظ."));
      });
  }






  /* ---------- guardian alerts ---------- */
  function alertTypeLabel(t) {
    if (t === "choice") return L("Subject choice", "اختيار مادة");
    if (t === "absence") return L("Absence", "غياب");
    if (t === "grade") return L("Grade", "درجة");
    return t || "";
  }
  function alertList() {
    var all = (D.alerts || []).slice().sort(function (a, b) { return String(a.created) < String(b.created) ? 1 : -1; });
    if (isPupilRole()) return all.filter(function (a) { return String(a.studentId) === String(session.personId); });
    return all;
  }
  function alertsScreen() {
    var isStaff = session.role === "admin" || session.role === "teacher";
    var list = alertList();
    var unread = list.filter(function (a) { return String(a.read) !== "yes"; }).length;
    var rows = list.map(function (a) {
      var st = studentById(a.studentId);
      var done = String(a.read) === "yes";
      return '<div class="row plain"><span class="row-main"><strong>' + esc(a.message || "") + "</strong>" +
        '<span class="muted small">' + (isStaff ? esc(st ? personName(st) : a.studentId) + " · " : "") + esc(fmtWhen(a.created)) + " · " + esc(alertTypeLabel(a.type)) + "</span></span>" +
        (done ? '<span class="chip chip-brand">' + L("Seen", "اتقرأ") + "</span>" : '<button class="btn ghost sm" data-alert-read="' + a.id + '">' + L("Got it", "تمام") + "</button>") + "</div>";
    }).join("");
    return '<div class="page"><h3 class="sub-label">' + L("Guardian alerts", "تنبيهات ولي الأمر") + "</h3>" +
      '<p class="muted small">' + (isStaff
        ? L("Alerts go out when a student is marked absent, or scores below 50 in a subject.", "التنبيهات بتتبعت لما الطالب يتسجل غايب، أو يجيب أقل من 50 في مادة.")
        : L("You see alerts about absence and weak grades for your child.", "بتشوف تنبيهات الغياب والدرجات الضعيفة لابنك.")) + "</p>" +
      (unread ? '<p class="muted small">' + L("New", "جديد") + ": " + unread + "</p>" : "") +
      (isStaff ? '<div class="tools"><button class="btn ghost sm" data-action="alert-scan">' + L("Scan attendance and marks now", "افحص الحضور والدرجات دلوقتي") + "</button></div>" : "") +
      '<div class="list">' + (rows || '<p class="foot-note">' + L("No alerts yet.", "مفيش تنبيهات لسه.") + "</p>") + "</div></div>";
  }


  /* ---------- exam timetable ---------- */
  function committeeById(id) { return (D.examCommittees || []).filter(function (c) { return String(c.id) === String(id); })[0] || null; }
  function sittingsFor(id) { return (D.examSittings || []).filter(function (s) { return String(s.id) === String(id); })[0] || null; }
  function seatList(sid) { return (D.examSeats || []).filter(function (x) { return String(x.sittingId) === String(sid); }).sort(function (a, b) { return Number(a.seat) - Number(b.seat); }); }
  function staffName(id) { var s = (D.staff || []).filter(function (x) { return String(x.id) === String(id); })[0]; return s ? personName(s) : id; }
  function examSittingScreen(id) {
    var sit = sittingsFor(id);
    if (!sit) return '<div class="page"><p class="empty">' + L("Sitting not found.", "الجلسة مش موجودة.") + "</p></div>";
    var sub = subjectById(sit.subjectId);
    var com = committeeById(sit.committeeId);
    var seats = seatList(sit.id);
    var isStaff = session.role === "admin" || session.role === "teacher";
    if (isPupilRole()) {
      var mine = seats.filter(function (x) { return String(x.studentId) === String(session.personId); })[0];
      return '<div class="page"><section class="card"><h3 class="sub-label">' + esc(sub ? nm(sub) : sit.subjectId) + "</h3>" +
        '<div class="rcpt-row"><span>' + L("Date", "التاريخ") + "</span><strong>" + esc(sit.date) + "</strong></div>" +
        '<div class="rcpt-row"><span>' + L("Time", "الوقت") + "</span><strong>" + esc(sit.start) + " - " + esc(sit.end) + "</strong></div>" +
        '<div class="rcpt-row"><span>' + L("Room", "القاعة") + "</span><strong>" + esc(com ? com.room : "-") + "</strong></div>" +
        '<div class="rcpt-row"><span>' + L("Committee", "اللجنة") + "</span><strong>" + esc(com ? com.name : "-") + "</strong></div>" +
        '<div class="rcpt-row"><span>' + L("Your seat", "رقم جلوسك") + "</span><strong>" + (mine ? esc(mine.seat) : L("Not assigned yet", "لسه متحددش")) + "</strong></div>" +
        "</section></div>";
    }
    var rows = seats.map(function (x) {
      var st = studentById(x.studentId);
      var fg = st ? fgById(st.formGroup) : null;
      return '<div class="row plain"><span class="chip chip-quiet">' + esc(x.seat) + "</span>" +
        '<span class="row-main"><strong>' + esc(st ? personName(st) : x.studentId) + "</strong>" +
        '<span class="muted small">' + esc(fg ? nm(fg) : "") + "</span></span></div>";
    }).join("");
    return '<div class="page receipt-page"><div class="no-print tools">' +
      '<button class="btn ghost" data-action="seats-assign" data-sitting="' + sit.id + '">' + L("Assign seats", "توزيع أرقام الجلوس") + "</button>" +
      '<button class="btn primary" data-print="1">' + L("Print sheet", "طباعة الكشف") + "</button>" +
      '<a class="btn ghost" href="#/examtimetable">' + L("Back", "رجوع") + "</a></div>" +
      '<section class="card receipt-card"><div class="rcpt-top"><div><h2>' + esc(L(D.school.nameEn, D.school.nameAr)) + "</h2>" +
      '<p class="muted small">' + L("Exam seating sheet", "كشف جلوس الامتحان") + "</p></div><div class=\"logo\">IG</div></div>" +
      '<div class="rcpt-row"><span>' + L("Subject", "المادة") + "</span><strong>" + esc(sub ? nm(sub) : sit.subjectId) + (sit.board ? " · " + esc(sit.board) : "") + (sit.code ? " · " + esc(fmtCode(sit.code)) : "") + "</strong></div>" +
      '<div class="rcpt-row"><span>' + L("Date", "التاريخ") + "</span><strong>" + esc(sit.date) + "</strong></div>" +
      '<div class="rcpt-row"><span>' + L("Time", "الوقت") + "</span><strong>" + esc(sit.start) + " - " + esc(sit.end) + "</strong></div>" +
      '<div class="rcpt-row"><span>' + L("Committee", "اللجنة") + "</span><strong>" + esc(com ? com.name : "-") + " · " + esc(com ? com.room : "-") + "</strong></div>" +
      '<div class="rcpt-row"><span>' + L("Invigilators", "المراقبين") + "</span><strong>" + esc(com && com.invigilators ? com.invigilators.split(",").map(function (x) { return staffName(x.trim()); }).join(", ") : "-") + "</strong></div>" +
      '<table class="matrix" style="margin-top:12px"><thead><tr><th>' + L("Seat", "رقم") + "</th><th>" + L("Student", "الطالب") + "</th><th>" + L("Form group", "الفصل") + "</th></tr></thead><tbody>" +
      (seats.length ? seats.map(function (x) { var st = studentById(x.studentId); var fg = st ? fgById(st.formGroup) : null; return "<tr><td>" + esc(x.seat) + "</td><td>" + esc(st ? personName(st) : x.studentId) + "</td><td>" + esc(fg ? nm(fg) : "") + "</td></tr>"; }).join("") : '<tr><td colspan="3">' + L("No seats assigned yet.", "مفيش أرقام جلوس لسه.") + "</td></tr>") +
      "</tbody></table></section>" +
      '<div class="no-print"><h3 class="sub-label">' + L("Seats", "أرقام الجلوس") + "</h3><div class=\"list\">" + (rows || '<p class="foot-note">' + L("Nothing yet.", "مفيش حاجة لسه.") + "</p>") + "</div></div></div>";
  }
  function examTimetableScreen() {
    var isStaff = session.role === "admin" || session.role === "teacher";
    if (isPupilRole()) {
      var mine = (D.examSeats || []).filter(function (x) { return String(x.studentId) === String(session.personId); });
      var cards = mine.map(function (x) {
        var sit = sittingsFor(x.sittingId);
        if (!sit) return "";
        var sub = subjectById(sit.subjectId), com = committeeById(sit.committeeId);
        return '<a class="card" href="#/examsitting/' + sit.id + '" style="text-decoration:none;color:inherit;display:block">' +
          '<h3 class="sub-label">' + esc(sub ? nm(sub) : sit.subjectId) + "</h3>" +
          '<p class="muted small">' + esc(sit.date) + " · " + esc(sit.start) + "-" + esc(sit.end) + " · " + esc(com ? com.room : "") + " · " + L("seat", "رقم") + " " + esc(x.seat) + "</p></a>";
      }).join("");
      return '<div class="page"><h3 class="sub-label">' + L("My exams", "امتحاناتي") + "</h3>" +
        (cards || '<p class="foot-note">' + L("No exam sittings yet.", "مفيش امتحانات متسجلة لسه.") + "</p>") + "</div>";
    }
    var coms = (D.examCommittees || []).slice();
    var comRows = coms.map(function (c) {
      return '<div class="row plain"><span class="row-main"><strong>' + esc(c.name) + "</strong>" +
        '<span class="muted small">' + esc(c.room || "") + " · " + esc(c.invigilators ? c.invigilators.split(",").map(function (x) { return staffName(x.trim()); }).join(", ") : L("No invigilators", "بدون مراقبين")) + "</span></span>" +
        '<button class="btn ghost sm" data-com-del="' + c.id + '">' + L("Delete", "حذف") + "</button></div>";
    }).join("");
    var comOpts = coms.map(function (c) { return '<option value="' + c.id + '">' + esc(c.name) + " · " + esc(c.room || "") + "</option>"; }).join("");
    var subOpts = (D.subjects || []).map(function (s) { return '<option value="' + s.id + '">' + esc(nm(s)) + "</option>"; }).join("");
    var staffOpts = (D.staff || []).map(function (s) { return '<option value="' + s.id + '">' + esc(personName(s)) + "</option>"; }).join("");
    var sits = (D.examSittings || []).slice().sort(function (a, b) { return String(a.date) < String(b.date) ? -1 : 1; });
    var sitRows = sits.map(function (s) {
      var sub = subjectById(s.subjectId), com = committeeById(s.committeeId);
      var n = seatList(s.id).length;
      return '<div class="row plain"><span class="row-main"><strong>' + esc(sub ? nm(sub) : s.subjectId) + "</strong>" +
        '<span class="muted small">' + esc(s.date) + " · " + esc(s.start) + "-" + esc(s.end) + " · " + esc(com ? (com.name + " · " + com.room) : L("No committee", "بدون لجنة")) + " · " + n + " " + L("seats", "طالب") + "</span></span>" +
        '<a class="btn ghost sm" href="#/examsitting/' + s.id + '">' + L("Seats", "الجلوس") + "</a>" +
        '<button class="btn ghost sm" data-sit-del="' + s.id + '">' + L("Delete", "حذف") + "</button></div>";
    }).join("");
    var comForm = '<section class="card"><h3 class="sub-label">' + L("New committee", "لجنة جديدة") + "</h3>" +
      '<form class="user-form" data-form="committee"><div class="uf-grid">' +
      '<label>' + L("Name", "الاسم") + '<input data-com-f="name" placeholder="' + esc(L("Hall A", "قاعة أ")) + '"></label>' +
      '<label>' + L("Room", "القاعة") + '<input data-com-f="room"></label>' +
      '<label>' + L("Invigilators", "المراقبين") + '<select class="select" data-com-f="invigilators" multiple size="4">' + staffOpts + "</select></label></div>" +
      '<p class="form-err" id="comErr"></p><div class="tools"><button class="btn primary" type="submit">' + L("Add committee", "أضف لجنة") + "</button></div></form></section>";
    var sitForm = '<section class="card"><h3 class="sub-label">' + L("New sitting", "جلسة امتحان") + "</h3>" +
      '<form class="user-form" data-form="sitting"><div class="uf-grid">' +
      '<label>' + L("Subject", "المادة") + '<select class="select" data-sit-f="subjectId">' + subOpts + "</select></label>" +
      '<label>' + L("Board", "البورد") + '<select class="select" data-sit-f="board">' + BOARDS.map(function (b) { return '<option value="' + b[0] + '">' + L(b[1], b[2]) + "</option>"; }).join("") + "</select></label>" +
      '<label>' + L("Code", "الكود") + '<input data-sit-f="code" placeholder="0970"></label>' +
      '<label>' + L("Session", "الدورة") + '<input data-sit-f="session" placeholder="June 2027"></label>' +
      '<label>' + L("Date", "التاريخ") + '<input data-sit-f="date" type="date" value="' + todayISO() + '"></label>' +
      '<label>' + L("Start", "من") + '<input data-sit-f="start" placeholder="09:00"></label>' +
      '<label>' + L("End", "إلى") + '<input data-sit-f="end" placeholder="11:00"></label>' +
      '<label>' + L("Committee", "اللجنة") + '<select class="select" data-sit-f="committeeId"><option value="">' + L("None", "بدون") + "</option>" + comOpts + "</select></label></div>" +
      '<p class="form-err" id="sitErr"></p><div class="tools"><button class="btn primary" type="submit">' + L("Add sitting", "أضف جلسة") + "</button></div></form></section>";
    return '<div class="page"><h3 class="sub-label">' + L("Committees", "اللجان") + "</h3>" +
      '<div class="list">' + (comRows || '<p class="foot-note">' + L("No committees yet.", "مفيش لجان لسه.") + "</p>") + "</div>" + comForm +
      '<h3 class="sub-label">' + L("Exam sittings", "جلسات الامتحان") + "</h3>" +
      '<div class="list">' + (sitRows || '<p class="foot-note">' + L("No sittings yet.", "مفيش جلسات لسه.") + "</p>") + "</div>" + sitForm + "</div>";
  }
  function saveCommittee(form) {
    var v = function (k) { var el = form.querySelector("[data-com-f=" + k + "]"); return el ? el.value : ""; };
    var err = document.getElementById("comErr");
    if (!String(v("name")).trim()) { if (err) err.textContent = L("Name is required.", "الاسم مطلوب."); return; }
    var inv = [];
    var sel = form.querySelector("[data-com-f=invigilators]");
    if (sel) { for (var i = 0; i < sel.options.length; i++) { if (sel.options[i].selected) inv.push(sel.options[i].value); } }
    apiPost({ action: "committeeSave", name: v("name"), room: v("room"), invigilators: inv.join(",") })
      .then(function (res) {
        if (res && res.ok && res.result) refreshSimple(["examCommittees"], function () { toast(L("Committee saved.", "اللجنة اتحفظت.")); });
        else if (err) err.textContent = L("Could not save.", "مش قادر يحفظ.");
      }).catch(function () { if (err) err.textContent = L("Could not save.", "مش قادر يحفظ."); });
  }
  function saveSitting(form) {
    var v = function (k) { var el = form.querySelector("[data-sit-f=" + k + "]"); return el ? el.value : ""; };
    var err = document.getElementById("sitErr");
    if (!String(v("date")).trim()) { if (err) err.textContent = L("Pick a date.", "اختار التاريخ."); return; }
    apiPost({ action: "sittingSave", subjectId: v("subjectId"), board: v("board"), code: v("code"), session: v("session"), date: v("date"), start: v("start"), end: v("end"), committeeId: v("committeeId") })
      .then(function (res) {
        if (res && res.ok && res.result) refreshSimple(["examSittings"], function () { toast(L("Sitting saved.", "الجلسة اتحفظت.")); });
        else if (err) err.textContent = L("Could not save.", "مش قادر يحفظ.");
      }).catch(function () { if (err) err.textContent = L("Could not save.", "مش قادر يحفظ."); });
  }


  /* ---------- re-mark requests ---------- */
  function remarkList() { return (D.remarks || []).slice().sort(function (a, b) { return String(a.created) < String(b.created) ? 1 : -1; }); }
  function remarkFor(sid) { return remarkList().filter(function (r) { return String(r.studentId) === String(sid); }); }
  function remarkChip(r) {
    var map = {
      requested: [L("Waiting for the exams officer", "في انتظار مسؤول الامتحانات"), "chip-quiet"],
      officer_ok: [L("Officer approved - waiting for the parent", "تمت موافقة المسؤول - في انتظار ولي الأمر"), ""],
      approved: [L("Approved - ready to send to the board", "تمت الموافقة - جاهز للإرسال للبورد"), "chip-brand"],
      submitted: [L("Sent to the board", "تم الإرسال للبورد"), "chip-brand"],
      rejected: [L("Rejected", "مرفوض"), ""]
    };
    var m = map[r.status] || [r.status, "chip-quiet"];
    return '<span class="chip ' + m[1] + '">' + m[0] + "</span>";
  }
  function remarkSubjectLabel(subjectId, board, code) {
    var s = subjectById(subjectId);
    return esc(s ? nm(s) : subjectId) + (board ? " · " + esc(board) : "") + (code ? " · " + esc(fmtCode(code)) : "");
  }
  function remarksScreen() {
    var role = session.role;
    var isStaff = role === "admin" || role === "teacher";
    var me = isPupilRole() ? String(session.personId || "") : "";
    var mine = me ? remarkFor(me) : [];
    var list = isStaff ? remarkList() : mine;

    var rows = list.map(function (r) {
      var st = studentById(r.studentId);
      var actions = "";
      if (isStaff && (r.status === "requested" || r.status === "officer_ok" || r.status === "approved")) {
        if (!r.officer) actions += '<button class="btn ghost sm" data-remark-ok="' + r.id + '">' + L("Officer approve", "موافقة المسؤول") + "</button>" +
          '<button class="btn ghost sm" data-remark-no="' + r.id + '">' + L("Reject", "رفض") + "</button>";
        else if (!r.parent) actions += '<button class="btn ghost sm" data-remark-parent="' + r.id + '">' + L("Parent approves (on their behalf)", "موافقة ولي الأمر (نيابة عنه)") + "</button>";
        if (r.officer && r.parent && r.status !== "submitted") actions += '<button class="btn primary sm" data-remark-send="' + r.id + '">' + L("Send to the board", "إرسال للبورد") + "</button>";
      }
      if (role === "parent" && String(r.studentId) === String(session.personId) && r.officer && !r.parent && r.status !== "rejected") {
        actions += '<button class="btn primary sm" data-remark-parent="' + r.id + '">' + L("Approve", "موافقة") + "</button>";
      }
      return '<div class="row plain"><span class="row-main"><strong>' + remarkSubjectLabel(r.subjectId, r.board, r.code) + "</strong>" +
        '<span class="muted small">' + (isStaff ? esc(st ? personName(st) : r.studentId) + " · " : "") + esc(fmtSession(r.session)) + " · " + esc(r.reason || "") + "</span>" +
        '<span class="muted small">' + esc(r.created || "") + (r.officer ? " · " + L("officer", "المسؤول") + " " + esc(r.officer) : "") + (r.parent ? " · " + L("parent", "ولي الأمر") + " " + esc(r.parent) : "") + (r.ref ? " · " + L("board ref", "مرجع البورد") + " " + esc(r.ref) : "") + "</span></span>" +
        remarkChip(r) + actions + "</div>";
    }).join("");

    var form = "";
    if (isPupilRole() && role === "student") {
      var entries = (D.examEntries || []).filter(function (e) {
        return (D.subjectChoices || []).some(function (c) { return String(c.studentId) === me && String(c.subjectId) === String(e.subjectId) && String(c.status) === "approved"; });
      });
      if (!entries.length) {
        form = '<p class="foot-note">' + L("You have no approved exam entries yet, so there is nothing to re-mark.", "مفيش مواد امتحان معتمدة لسه، فمفيش حاجة تتطلب إعادة تصحيح.") + "</p>";
      } else {
        form = '<section class="card"><h3 class="sub-label">' + L("Request a re-mark", "طلب إعادة تصحيح") + "</h3>" +
          '<form class="user-form" data-form="remark"><div class="uf-grid">' +
          '<label>' + L("Subject", "المادة") + '<select class="select" data-remark-f="entry">' + entries.map(function (e) {
            return '<option value="' + e.id + '">' + remarkSubjectLabel(e.subjectId, e.board, e.code) + "</option>";
          }).join("") + "</select></label>" +
          '<label>' + L("Why", "السبب") + '<input data-remark-f="reason" placeholder="' + esc(L("I expected a higher grade", "كنت متوقع درجة أعلى")) + '"></label></div>' +
          '<p class="form-err" id="remarkErr"></p><div class="tools"><button class="btn primary" type="submit">' + L("Send request", "إرسال الطلب") + "</button></div></form></section>";
      }
    }
    return '<div class="page"><h3 class="sub-label">' + L("Re-mark requests", "طلبات إعادة التصحيح") + "</h3>" +
      '<p class="muted small">' + (isStaff
        ? L("A student asks for a re-mark, the exams officer approves and the parent approves, then the officer sends it to Cambridge or Edexcel.", "الطالب يطلب إعادة تصحيح، مسؤول الامتحانات يوافق وولي الأمر يوافق، وبعدين المسؤول يبعتها لكامبريدج أو إيدكسل.")
        : L("Your request goes to the exams officer first, then to your parent, then to the exam board.", "طلبك بيروح لمسؤول الامتحانات الأول، بعدين لولي أمرك، وبعدين للبورد.")) + "</p>" +
      '<div class="list">' + (rows || '<p class="foot-note">' + L("No requests yet.", "مفيش طلبات لسه.") + "</p>") + "</div>" + form + "</div>";
  }
  function saveRemark(form) {
    var v = function (k) { var el = form.querySelector("[data-remark-f=" + k + "]"); return el ? el.value : ""; };
    var err = document.getElementById("remarkErr");
    if (!String(v("reason")).trim()) { if (err) err.textContent = L("Say why you want a re-mark.", "اكتب سبب طلب إعادة التصحيح."); return; }
    apiPost({ action: "remarkSave", entryId: v("entry"), reason: v("reason") })
      .then(function (res) {
        if (res && res.ok && res.result) refreshSimple(["remarks"], function () { toast(L("Request sent.", "الطلب اتبعت.")); });
        else if (err) err.textContent = L("Could not send.", "مش قادر يبعت.");
      }).catch(function () { if (err) err.textContent = L("Could not send.", "مش قادر يبعت."); });
  }


  /* ---------- student account ---------- */
  function accountScreen(sid) {
    var st = studentById(sid);
    if (!st) return '<div class="page"><p class="empty">' + L("Student not found.", "الطالب مش موجود.") + "</p></div>";
    if (isPupilRole() && !isMyChild(sid)) return '<div class="page"><p class="empty">' + L("Not allowed.", "مش مسموح.") + "</p></div>";
    var fg = fgById(st.formGroup);
    var bal = studentBalance(sid);
    var fees = studentFees(sid);
    var rows = fees.map(function (f) {
      var d = feeDiscount(sid, f), net = feeNet(sid, f), paid = feePaid(f.id, sid), lf = feeLate(sid, f);
      var left = net + lf - paid;
      return "<tr><td>" + esc(f.name) + (f.term ? '<span class="muted small"> · ' + esc(f.term) + "</span>" : "") + "</td><td>" + esc(f.due || "") + "</td><td>" + money(net) + "</td><td>" + (d.value > 0 ? money(d.value) : "-") + "</td><td>" + (lf > 0 ? money(lf) : "-") + "</td><td>" + money(paid) + "</td><td><strong>" + money(left) + "</strong></td></tr>";
    }).join("");
    var pays = (D.payments || []).filter(function (p) { return String(p.studentId) === String(sid); })
      .sort(function (a, b) { return a.date < b.date ? 1 : -1; })
      .map(function (p) {
        var f = (D.fees || []).filter(function (x) { return String(x.id) === String(p.feeId); })[0];
        return '<div class="row plain"><span class="row-main"><strong>' + money(p.amount) + " " + L("EGP", "ج.م") + "</strong>" +
          '<span class="muted small">' + esc(p.date) + " · " + esc(f ? f.name : "") + " · " + esc(p.method || "") + " · " + esc(p.receipt || "") + "</span></span>" +
          '<button class="btn ghost sm" data-fee-rcpt="' + p.id + '">' + L("Receipt", "إيصال") + "</button></div>";
      }).join("");
    return '<div class="page receipt-page"><div class="no-print tools">' +
      '<button class="btn primary" data-print="1">' + L("Print statement", "طباعة كشف الحساب") + "</button>" +
      '<a class="btn ghost" href="#/finance">' + L("Back", "رجوع") + "</a></div>" +
      '<section class="card receipt-card"><div class="rcpt-top"><div><h2>' + esc(L(D.school.nameEn, D.school.nameAr)) + "</h2>" +
      '<p class="muted small">' + L("Student account", "كشف حساب الطالب") + " · " + esc(nm(D.school.term)) + " · " + esc(D.school.year) + '</p></div><div class="logo">IG</div></div>' +
      '<div class="rcpt-row"><span>' + L("Student", "الطالب") + "</span><strong>" + esc(personName(st)) + "</strong></div>" +
      '<div class="rcpt-row"><span>' + L("Form group", "الفصل") + "</span><strong>" + esc(fg ? nm(fg) : "-") + "</strong></div>" +
      '<div class="rcpt-row"><span>' + L("Billed", "المطلوب") + "</span><strong>" + money(bal.due - bal.discount) + "</strong></div>" +
      '<div class="rcpt-row"><span>' + L("Paid", "المدفوع") + "</span><strong>" + money(bal.paid) + "</strong></div>" +
      (bal.late > 0 ? '<div class="rcpt-row"><span>' + L("Late fee", "غرامة تأخير") + "</span><strong>" + money(bal.late) + "</strong></div>" : "") +
      '<div class="rcpt-row"><span>' + L("Balance", "الباقي") + "</span><strong>" + money(bal.balance) + "</strong></div>" +
      '<table class="matrix" style="margin-top:12px"><thead><tr><th>' + L("Fee", "الرسم") + "</th><th>" + L("Due", "الاستحقاق") + "</th><th>" + L("Net", "الصافي") + "</th><th>" + L("Discount", "خصم") + "</th><th>" + L("Late", "غرامة") + "</th><th>" + L("Paid", "مدفوع") + "</th><th>" + L("Balance", "الباقي") + "</th></tr></thead><tbody>" +
      (rows || '<tr><td colspan="7">' + L("No fees yet.", "مفيش رسوم لسه.") + "</td></tr>") + "</tbody></table>" +
      "</section>" +
      '<h3 class="sub-label no-print">' + L("Payments", "المدفوعات") + "</h3>" +
      '<div class="list no-print">' + (pays || '<p class="foot-note">' + L("No payments yet.", "مفيش مدفوعات لسه.") + "</p>") + "</div></div>";
  }

  /* ---------- expenses ---------- */
  function expenseList() { return (D.expenses || []).slice().sort(function (a, b) { return String(a.date) < String(b.date) ? 1 : -1; }); }
  function expenseTotal() { var t = 0; expenseList().forEach(function (x) { t += Number(x.amount) || 0; }); return t; }
  function expensesCard() {
    var rows = expenseList().slice(0, 20).map(function (x) {
      return '<div class="row plain"><span class="row-main"><strong>' + esc(x.payee || x.category || "") + "</strong>" +
        '<span class="muted small">' + esc(x.date || "") + " · " + esc(x.category || "") + (x.note ? " · " + esc(x.note) : "") + "</span></span>" +
        '<span class="chip">' + money(x.amount) + "</span>" +
        '<button class="btn ghost sm" data-exp-del="' + x.id + '">' + L("Delete", "حذف") + "</button></div>";
    }).join("");
    return '<h3 class="sub-label">' + L("Expenses", "المصروفات") + "</h3>" +
      '<div class="list">' + (rows || '<p class="foot-note">' + L("No expenses recorded.", "مفيش مصروفات مسجلة.") + "</p>") + "</div>" +
      '<section class="card"><h3 class="sub-label">' + L("Record an expense", "تسجيل مصروف") + "</h3>" +
      '<form class="user-form" data-form="expense"><div class="uf-grid">' +
      '<label>' + L("Date", "التاريخ") + '<input data-exp-f="date" type="date" value="' + todayISO() + '"></label>' +
      '<label>' + L("Category", "النوع") + '<select class="select" data-exp-f="category">' +
      [["salaries", "Salaries", "رواتب"], ["rent", "Rent", "إيجار"], ["utilities", "Utilities", "مرافق"], ["maintenance", "Maintenance", "صيانة"], ["supplies", "Supplies", "مستلزمات"], ["transport", "Transport", "مواصلات"], ["other", "Other", "أخرى"]].map(function (c) {
        return '<option value="' + c[0] + '">' + L(c[1], c[2]) + "</option>";
      }).join("") + "</select></label>" +
      '<label>' + L("Paid to", "مدفوع لـ") + '<input data-exp-f="payee"></label>' +
      '<label>' + L("Amount (EGP)", "المبلغ (ج.م)") + '<input data-exp-f="amount" type="number" min="1" value="1000"></label>' +
      '<label>' + L("Note", "ملاحظة") + '<input data-exp-f="note"></label></div>' +
      '<p class="form-err" id="expErr"></p><div class="tools"><button class="btn primary" type="submit">' + L("Save expense", "حفظ المصروف") + "</button></div></form></section>";
  }
  function saveExpense(form) {
    var v = function (k) { var el = form.querySelector("[data-exp-f=" + k + "]"); return el ? el.value : ""; };
    var err = document.getElementById("expErr");
    if (!(Number(v("amount")) > 0)) { if (err) err.textContent = L("Enter an amount.", "اكتب المبلغ."); return; }
    apiPost({ action: "expenseSave", date: v("date"), category: v("category"), payee: v("payee"), amount: Number(v("amount")) || 0, note: v("note") })
      .then(function (res) {
        if (res && res.ok && res.result) refreshSimple(["expenses"], function () { toast(L("Expense saved.", "المصروف اتحفظ.")); });
        else if (err) err.textContent = L("Could not save.", "مش قادر يحفظ.");
      }).catch(function () { if (err) err.textContent = L("Could not save.", "مش قادر يحفظ."); });
  }


  /* ---------- transport (bus) ---------- */
  function fmtWhen(v) {
    var s = String(v == null ? "" : v);
    var m = s.match(/^(\d{4}-\d{2}-\d{2})[T ](\d{2}:\d{2})/);
    if (m) return m[1] + " " + m[2];
    return s;
  }
  function fmtTime(v) {
    var s = String(v == null ? "" : v);
    var m = s.match(/T(\d\d:\d\d)/);
    if (m) return m[1];
    if (/^\d\d:\d\d/.test(s)) return s.slice(0, 5);
    return s;
  }
  function busRouteById(id) { return (D.busRoutes || []).filter(function (r) { return String(r.id) === String(id); })[0] || null; }
  function busStopsFor(rid) { return (D.busStops || []).filter(function (s) { return String(s.routeId) === String(rid); }).sort(function (a, b) { return String(a.pickup || "").localeCompare(String(b.pickup || "")); }); }
  function busRidersFor(rid) { return (D.busRiders || []).filter(function (r) { return String(r.routeId) === String(rid); }); }
  function busScreen(id) {
    if (isPupilRole()) {
      var me = String(session.personId || "");
      var rider = (D.busRiders || []).filter(function (r) { return String(r.studentId) === me; })[0];
      if (!rider) return '<div class="page"><p class="empty">' + L("No bus route assigned yet.", "مفيش خط أتوبيس متسجل لسه.") + "</p></div>";
      var route = busRouteById(rider.routeId);
      var stop = (D.busStops || []).filter(function (s) { return String(s.id) === String(rider.stopId); })[0];
      return '<div class="page"><section class="card"><h3 class="sub-label">' + L("My bus", "الأتوبيس") + "</h3>" +
        '<div class="rcpt-row"><span>' + L("Route", "الخط") + "</span><strong>" + esc(route ? route.name : "-") + "</strong></div>" +
        '<div class="rcpt-row"><span>' + L("Stop", "الموقف") + "</span><strong>" + esc(stop ? stop.name : "-") + "</strong></div>" +
        '<div class="rcpt-row"><span>' + L("Pick-up", "ميعاد الرحلة") + "</span><strong>" + esc(stop ? (fmtTime(stop.pickup) || "-") : "-") + "</strong></div>" +
        '<div class="rcpt-row"><span>' + L("Drop-off", "ميعاد الرجوع") + "</span><strong>" + esc(stop ? (fmtTime(stop.dropoff) || "-") : "-") + "</strong></div>" +
        '<div class="rcpt-row"><span>' + L("Driver", "السواق") + "</span><strong>" + esc(route ? (route.driver || "-") : "-") + "</strong></div>" +
        '<div class="rcpt-row"><span>' + L("Phone", "التليفون") + "</span><strong>" + (route && route.driverPhone ? '<a href="tel:' + esc(route.driverPhone) + '">' + esc(route.driverPhone) + "</a>" : "-") + "</strong></div>" +
        '<div class="rcpt-row"><span>' + L("Vehicle", "العربية") + "</span><strong>" + esc(route ? (route.vehicle || "-") : "-") + "</strong></div>" +
        "</section></div>";
    }
    var isAdmin = session.role === "admin";
    var routes = (D.busRoutes || []).slice().sort(function (a, b) { return String(a.name || "") < String(b.name || "") ? -1 : 1; });
    if (id) {
      var r0 = busRouteById(id);
      if (!r0) return '<div class="page"><p class="empty">' + L("Route not found.", "الخط مش موجود.") + "</p></div>";
      var stops = busStopsFor(r0.id);
      var riders = busRidersFor(r0.id);
      var stopName = function (sid) { var s = stops.filter(function (x) { return String(x.id) === String(sid); })[0]; return s ? s.name : ""; };
      var stopRows = stops.map(function (s) {
        var n = riders.filter(function (x) { return String(x.stopId) === String(s.id); }).length;
        return '<div class="row plain"><span class="row-main"><strong>' + esc(s.name) + "</strong>" +
          '<span class="muted small">' + esc(L("Pick-up", "الرحلة")) + " " + esc(fmtTime(s.pickup) || "-") + " · " + esc(L("Drop-off", "الرجوع")) + " " + esc(fmtTime(s.dropoff) || "-") + " · " + n + " " + esc(n === 1 ? L("student", "طالب") : L("students", "طالب")) + "</span></span>" +
          '<button class="btn ghost sm" data-stop-del="' + s.id + '">' + L("Delete", "حذف") + "</button></div>";
      }).join("");
      var riderRows = riders.map(function (x) {
        var st = studentById(x.studentId);
        var fg = st ? fgById(st.formGroup) : null;
        return '<div class="row plain"><span class="row-main"><strong>' + esc(st ? personName(st) : x.studentId) + "</strong>" +
          '<span class="muted small">' + esc(fg ? nm(fg) : "") + " · " + esc(stopName(x.stopId) || L("No stop", "بدون موقف")) + "</span></span>" +
          '<button class="btn ghost sm" data-rider-del="' + x.id + '">' + L("Remove", "إزالة") + "</button></div>";
      }).join("");
      var stopOpts = stops.map(function (s) { return '<option value="' + s.id + '">' + esc(s.name) + " · " + esc(fmtTime(s.pickup)) + "</option>"; }).join("");
      var kids = (D.students || []).slice().sort(function (a, b) { return personName(a) < personName(b) ? -1 : 1; }).map(function (st) {
        var fg2 = fgById(st.formGroup);
        return '<option value="' + st.id + '">' + esc(personName(st)) + " · " + esc(fg2 ? nm(fg2) : "") + "</option>";
      }).join("");
      return '<div class="page">' +
        '<div class="no-print tools"><a class="btn ghost" href="#/bus">' + L("All routes", "كل الخطوط") + "</a></div>" +
        '<section class="card"><h3 class="sub-label">' + esc(r0.name) + "</h3>" +
        '<div class="rcpt-row"><span>' + L("Driver", "السواق") + "</span><strong>" + esc(r0.driver || "-") + "</strong></div>" +
        '<div class="rcpt-row"><span>' + L("Phone", "التليفون") + "</span><strong>" + (r0.driverPhone ? '<a href="tel:' + esc(r0.driverPhone) + '">' + esc(r0.driverPhone) + "</a>" : "-") + "</strong></div>" +
        '<div class="rcpt-row"><span>' + L("Vehicle", "العربية") + "</span><strong>" + esc(r0.vehicle || "-") + "</strong></div>" +
        '<div class="rcpt-row"><span>' + L("Places", "الأماكن") + "</span><strong>" + (Number(r0.capacity) || 0) + "</strong></div>" +
        (isAdmin ? '<div class="tools"><button class="btn ghost sm" data-bus-del="' + r0.id + '">' + L("Delete route", "حذف الخط") + "</button></div>" : "") +
        "</section>" +
        '<h3 class="sub-label">' + L("Stops", "المواقف") + "</h3>" +
        '<div class="list">' + (stopRows || '<p class="foot-note">' + L("No stops yet.", "مفيش مواقف لسه.") + "</p>") + "</div>" +
        '<section class="card"><h3 class="sub-label">' + L("New stop", "موقف جديد") + "</h3>" +
        '<form class="user-form" data-form="busstop" data-route="' + r0.id + '"><div class="uf-grid">' +
        '<label>' + L("Stop name", "اسم الموقف") + '<input data-stop-f="name"></label>' +
        '<label>' + L("Pick-up", "ميعاد الرحلة") + '<input data-stop-f="pickup" placeholder="06:45"></label>' +
        '<label>' + L("Drop-off", "ميعاد الرجوع") + '<input data-stop-f="dropoff" placeholder="15:30"></label></div>' +
        '<p class="form-err" id="stopErr"></p><div class="tools"><button class="btn primary" type="submit">' + L("Add stop", "أضف موقف") + "</button></div></form></section>" +
        '<h3 class="sub-label">' + L("Students on this route", "الطلبة على الخط") + " (" + riders.length + ")</h3>" +
        '<div class="list">' + (riderRows || '<p class="foot-note">' + L("No students yet.", "مفيش طلبة لسه.") + "</p>") + "</div>" +
        '<section class="card"><h3 class="sub-label">' + L("Add a student", "أضف طالب") + "</h3>" +
        '<form class="user-form" data-form="busrider" data-route="' + r0.id + '"><div class="uf-grid">' +
        '<label>' + L("Student", "الطالب") + '<select class="select" data-rider-f="studentId">' + kids + "</select></label>" +
        '<label>' + L("Stop", "الموقف") + '<select class="select" data-rider-f="stopId"><option value="">' + L("No stop", "بدون موقف") + "</option>" + stopOpts + "</select></label></div>" +
        '<p class="form-err" id="riderErr"></p><div class="tools"><button class="btn primary" type="submit">' + L("Add to route", "أضف للخط") + "</button></div></form></section></div>";
    }
    var cards = routes.map(function (r) {
      var n = busRidersFor(r.id).length;
      var sc = busStopsFor(r.id).length;
      return '<a class="card" href="#/bus/' + r.id + '" style="text-decoration:none;color:inherit;display:block">' +
        '<h3 class="sub-label">' + esc(r.name) + "</h3>" +
        '<p class="muted small">' + esc(r.driver || L("No driver", "بدون سواق")) + (r.vehicle ? " · " + esc(r.vehicle) : "") + "</p>" +
        '<p class="muted small">' + sc + " " + esc(L("stops", "موقف")) + " · " + n + " " + esc(L("students", "طالب")) + "</p></a>";
    }).join("");
    var form = '<section class="card"><h3 class="sub-label">' + L("New route", "خط جديد") + "</h3>" +
      '<form class="user-form" data-form="bus"><div class="uf-grid">' +
      '<label>' + L("Route name", "اسم الخط") + '<input data-bus-f="name"></label>' +
      '<label>' + L("Driver", "السواق") + '<input data-bus-f="driver"></label>' +
      '<label>' + L("Driver phone", "تليفون السواق") + '<input data-bus-f="driverPhone"></label>' +
      '<label>' + L("Vehicle", "العربية") + '<input data-bus-f="vehicle" placeholder="Bus 12"></label>' +
      '<label>' + L("Places", "الأماكن") + '<input data-bus-f="capacity" type="number" min="0" max="200" value="30"></label></div>' +
      '<p class="form-err" id="busErr"></p><div class="tools"><button class="btn primary" type="submit">' + L("Add route", "أضف خط") + "</button></div></form></section>";
    return '<div class="page">' + (cards ? '<div class="dept-grid">' + cards + "</div>" : '<p class="foot-note">' + L("No routes yet.", "مفيش خطوط لسه.") + "</p>") + form + "</div>";
  }
  function saveBus(form) {
    var v = function (k) { var el = form.querySelector("[data-bus-f=" + k + "]"); return el ? el.value : ""; };
    var err = document.getElementById("busErr");
    if (!String(v("name")).trim()) { if (err) err.textContent = L("Route name is required.", "اسم الخط مطلوب."); return; }
    apiPost({ action: "busSave", name: v("name"), driver: v("driver"), driverPhone: v("driverPhone"), vehicle: v("vehicle"), capacity: Number(v("capacity")) || 0 })
      .then(function (res) {
        if (res && res.ok && res.result) refreshSimple(["busRoutes"], function () { toast(L("Route saved.", "الخط اتحفظ.")); });
        else if (err) err.textContent = L("Could not save.", "مش قادر يحفظ.");
      }).catch(function () { if (err) err.textContent = L("Could not save.", "مش قادر يحفظ."); });
  }
  function saveStop(form) {
    var v = function (k) { var el = form.querySelector("[data-stop-f=" + k + "]"); return el ? el.value : ""; };
    var err = document.getElementById("stopErr");
    if (!String(v("name")).trim()) { if (err) err.textContent = L("Stop name is required.", "اسم الموقف مطلوب."); return; }
    apiPost({ action: "stopSave", routeId: form.getAttribute("data-route"), name: v("name"), pickup: v("pickup"), dropoff: v("dropoff") })
      .then(function (res) {
        if (res && res.ok && res.result) refreshSimple(["busStops"], function () { toast(L("Stop saved.", "الموقف اتحفظ.")); });
        else if (err) err.textContent = L("Could not save.", "مش قادر يحفظ.");
      }).catch(function () { if (err) err.textContent = L("Could not save.", "مش قادر يحفظ."); });
  }
  function saveRider(form) {
    var v = function (k) { var el = form.querySelector("[data-rider-f=" + k + "]"); return el ? el.value : ""; };
    var err = document.getElementById("riderErr");
    apiPost({ action: "riderSave", routeId: form.getAttribute("data-route"), studentId: v("studentId"), stopId: v("stopId") })
      .then(function (res) {
        if (res && res.ok && res.result) refreshSimple(["busRiders"], function () { toast(L("Student added.", "الطالب اتضاف.")); });
        else if (err) err.textContent = L("Could not save.", "مش قادر يحفظ.");
      }).catch(function () { if (err) err.textContent = L("Could not save.", "مش قادر يحفظ."); });
  }

  /* ---------- monthly guardian report ---------- */
  function monthKeyNow() { var d = new Date(); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2); }
  function monthChoices() {
    var set = {};
    (attMonths() || []).forEach(function (m) { set[m] = 1; });
    (D.behaviour || []).forEach(function (b) { if (b.date) set[String(b.date).slice(0, 7)] = 1; });
    (D.assessments || []).forEach(function (a) { if (a.date) set[String(a.date).slice(0, 7)] = 1; });
    set[monthKeyNow()] = 1;
    return Object.keys(set).sort().reverse();
  }
  function monthlyMarks(studentId, month) {
    var out = [];
    (D.assessmentMarks || []).forEach(function (m) {
      if (String(m.studentId) !== String(studentId)) return;
      var a = (D.assessments || []).filter(function (x) { return String(x.id) === String(m.assessmentId); })[0];
      if (!a || String(a.date).slice(0, 7) !== month) return;
      var cls = classById(a.classId);
      var sub = cls ? subjectById(cls.subject) : null;
      out.push({ name: a.name, subject: nm(sub || { en: "", ar: "" }), mark: m.mark, outOf: a.outOf || 100, pct: a.outOf ? Math.round((m.mark / a.outOf) * 100) : m.mark });
    });
    return out.sort(function (x, y) { return x.subject < y.subject ? -1 : 1; });
  }
  function monthlyScreen() {
    var staff = session.role === "admin" || session.role === "teacher";
    var sid = isPupilRole() ? session.personId : (ui.monStudent || "");
    var st = studentById(sid) || (D.students || [])[0];
    if (!st) return '<div class="page"><p class="empty">' + L("Student not found.", "الطالب مش موجود.") + "</p></div>";
    if (isPupilRole() && String(session.personId) !== String(st.id)) return '<div class="page"><p class="empty">' + L("Not allowed.", "مش مسموح.") + "</p></div>";
    var month = ui.monMonth || monthChoices()[0] || monthKeyNow();
    var fg = fgById(st.formGroup);
    var att = attFor(st.id, month);
    var p = 0, l = 0, a = 0;
    att.forEach(function (r) { if (r.state === "P") p++; else if (r.state === "A") a++; else l++; });
    var rate = att.length ? Math.round((p / att.length) * 100) : 0;
    var marks = monthlyMarks(st.id, month);
    var notes = (D.behaviour || []).filter(function (b) { return String(b.studentId) === String(st.id) && String(b.date).slice(0, 7) === month; })
      .sort(function (x, y) { return x.date < y.date ? 1 : -1; });
    var pts = 0;
    notes.forEach(function (n) { pts += Number(n.points) || 0; });
    var pickers = '<div class="tools no-print">' +
      (isPupilRole() ? "" : '<select class="select" data-mon-student>' + (D.students || []).slice().sort(function (x, y) { return personName(x) < personName(y) ? -1 : 1; }).map(function (s) {
        return '<option value="' + s.id + '"' + (String(s.id) === String(st.id) ? " selected" : "") + ">" + esc(personName(s)) + "</option>";
      }).join("") + "</select>") +
      '<select class="select" data-mon-month>' + monthChoices().map(function (m) {
        return '<option value="' + m + '"' + (m === month ? " selected" : "") + ">" + esc(monthName(m)) + "</option>";
      }).join("") + "</select></div>";
    var markRows = marks.map(function (m) {
      return '<tr><td>' + esc(m.subject) + "</td><td>" + esc(m.name) + "</td><td>" + esc(String(m.mark)) + "/" + esc(String(m.outOf)) + "</td><td><strong>" + m.pct + "%</strong></td></tr>";
    }).join("");
    var noteRows = notes.map(function (n) {
      var pos = (Number(n.points) || 0) >= 0;
      return '<div class="row plain"><span class="row-main"><strong>' + esc(n.descriptor || n.type || "") + "</strong>" +
        '<span class="muted small">' + esc(String(n.date).split("-").reverse().join("/")) + (n.comment ? " · " + esc(n.comment) : "") + "</span></span>" +
        '<span class="chip ' + (pos ? "chip-brand" : "chip-quiet") + '">' + (pos ? "+" : "") + esc(String(n.points || 0)) + "</span></div>";
    }).join("");
    return '<div class="page">' + pickers +
      '<div class="tools no-print"><button class="btn ghost" data-print="1">' + L("Print or save as PDF", "اطبع أو احفظ PDF") + "</button></div>" +
      '<section class="card receipt-card"><div class="rcpt-top"><div><h2>' + esc(L(D.school.nameEn, D.school.nameAr)) + "</h2>" +
      '<p class="muted small">' + L("Monthly report", "تقرير شهري") + " · " + esc(monthName(month)) + "</p></div><div class=\"logo\">IG</div></div>" +
      '<div class="rcpt-row"><span>' + L("Student", "الطالب") + "</span><strong>" + esc(personName(st)) + "</strong></div>" +
      '<div class="rcpt-row"><span>' + L("Class", "الفصل") + "</span><strong>" + esc(fg ? nm(fg) : "-") + "</strong></div>" +
      '<div class="rcpt-row"><span>' + L("Attendance this month", "الحضور الشهر ده") + "</span><strong>" + esc(L("present", "حاضر")) + " " + p + " · " + esc(L("late", "متأخر")) + " " + l + " · " + esc(L("absent", "غايب")) + " " + a + " · " + rate + "%</strong></div>" +
      '<div class="rcpt-row"><span>' + L("Behaviour points", "نقاط السلوك") + "</span><strong>" + (pts > 0 ? "+" : "") + pts + "</strong></div>" +
      '<h3 class="sub-label" style="margin-top:14px">' + L("Assessment results", "نتائج التقييمات") + "</h3>" +
      '<table class="rcpt-table"><thead><tr><th>' + L("Subject", "المادة") + "</th><th>" + L("Assessment", "التقييم") + "</th><th>" + L("Mark", "الدرجة") + "</th><th>" + L("Percent", "النسبة") + "</th></tr></thead><tbody>" +
      (markRows || '<tr><td colspan="4">' + L("No assessments recorded this month.", "مفيش تقييمات متسجلة الشهر ده.") + "</td></tr>") + "</tbody></table>" +
      '<h3 class="sub-label">' + L("Behaviour and notes", "السلوك والملاحظات") + "</h3>" +
      '<div class="list">' + (noteRows || '<p class="foot-note">' + L("Nothing recorded this month.", "مفيش حاجة متسجلة الشهر ده.") + "</p>") + "</div>" +
      '<div class="rcpt-sign"><div>' + L("Form tutor", "مدرس الفصل") + "</div><div>" + L("Guardian", "ولي الأمر") + "</div></div>" +
      "</section></div>";
  }

  /* ---------- early exit permits ---------- */
  function exitsToday() {
    var t = new Date();
    return t.getFullYear() + "-" + ("0" + (t.getMonth() + 1)).slice(-2) + "-" + ("0" + t.getDate()).slice(-2);
  }
  function exitsScreen() {
    if (isPupilRole()) return '<div class="page"><p class="empty">' + L("Staff only.", "للمدرسين بس.") + "</p></div>";
    var date = ui.exitDate || exitsToday();
    var now = new Date();
    var nowT = ("0" + now.getHours()).slice(-2) + ":" + ("0" + now.getMinutes()).slice(-2);
    var all = (D.exitPermits || []).filter(function (p) { return String(p.date) === String(date); });
    var students = (D.students || []).slice().sort(function (a, b) { return personName(a) < personName(b) ? -1 : 1; });
    var form = '<section class="card"><h3 class="sub-label">' + L("New exit permit", "تصريح خروج جديد") + "</h3>" +
      '<form class="user-form" data-form="exit">' +
      '<div class="uf-grid">' +
      '<label>' + L("Student", "الطالب") + '<select class="select" name="studentId">' + students.map(function (s) {
        var f = fgById(s.formGroup);
        return '<option value="' + s.id + '">' + esc(personName(s)) + " · " + esc(f ? nm(f) : "") + "</option>";
      }).join("") + "</select></label>" +
      '<label>' + L("Date", "التاريخ") + '<input type="date" name="date" value="' + esc(date) + '"></label>' +
      '<label>' + L("Time out", "وقت الخروج") + '<input type="time" name="timeOut" value="' + esc(nowT) + '"></label>' +
      '<label>' + L("Reason", "السبب") + '<input name="reason" placeholder="' + esc(L("Doctor appointment", "موعد دكتور")) + '"></label>' +
      '</div>' +
      '<label style="display:block;margin-top:8px"><input type="checkbox" name="guardian" checked> ' + L("Guardian was told", "تم إبلاغ ولي الأمر") + "</label>" +
      '<p class="form-err"></p><div class="tools"><button class="btn primary sm" type="submit">' + L("Issue permit", "اصدر التصريح") + "</button></div></form></section>";
    var rows = all.map(function (p) {
      var st = studentById(p.studentId), f = st ? fgById(st.formGroup) : null;
      return '<section class="card"><div class="row plain" style="border:0;padding:0"><span class="row-main"><strong>' + esc(st ? personName(st) : p.studentId) + "</strong>" +
        '<span class="muted small">' + esc(f ? nm(f) : "") + " · " + esc(L("out at", "خروج")) + " " + esc(p.timeOut) + (p.reason ? " · " + esc(p.reason) : "") + "</span></span>" +
        '<span class="chip ' + (p.guardian ? "chip-ok" : "chip-warn") + '">' + (p.guardian ? L("Guardian told", "تم الإبلاغ") : L("Not told", "لم يتم الإبلاغ")) + "</span></div>" +
        '<div class="tools"><button class="btn ghost sm" data-exit-print="' + esc(p.id) + '">' + L("Show permit", "اعرض التصريح") + "</button>" +
        '<button class="btn ghost sm" data-exit-del="' + esc(p.id) + '">' + L("Cancel permit", "ألغي التصريح") + "</button></div>" +
        (String(ui.exitShow || "") === String(p.id) ? exitPermitCard(p) : "") + "</section>";
    }).join("");
    return '<div class="page"><h3 class="sub-label">' + L("Early exit permits", "تصاريح الخروج المبكر") + "</h3>" +
      '<p class="muted small">' + L("Issue a permit when a pupil leaves before the end of the day, and print it for the gate.", "اصدر تصريح لما الطالب يمشي قبل آخر اليوم، واطبعه للبوابة.") + "</p>" +
      '<section class="card"><div class="uf-grid"><label>' + L("Day", "اليوم") + '<input type="date" value="' + esc(date) + '" data-exit-date></label></div></section>' +
      form + (rows || '<p class="foot-note">' + L("No permits on this day.", "مفيش تصاريح في اليوم ده.") + "</p>") + "</div>";
  }
  function exitPermitCard(p) {
    var st = studentById(p.studentId), f = st ? fgById(st.formGroup) : null;
    return '<div class="card receipt-card no-print-border" style="margin-top:10px"><div class="rcpt-top"><div><h2>' + esc(L(D.school.nameEn, D.school.nameAr)) + "</h2>" +
      '<p class="muted small">' + L("Exit permit", "تصريح خروج") + "</p></div><div class=\"logo\">IG</div></div>" +
      '<div class="rcpt-row"><span>' + L("Student", "الطالب") + "</span><strong>" + esc(st ? personName(st) : p.studentId) + "</strong></div>" +
      '<div class="rcpt-row"><span>' + L("Student ID", "رقم الطالب") + "</span><strong>" + esc(p.studentId) + "</strong></div>" +
      '<div class="rcpt-row"><span>' + L("Class", "الفصل") + "</span><strong>" + esc(f ? nm(f) : "-") + "</strong></div>" +
      '<div class="rcpt-row"><span>' + L("Date", "التاريخ") + "</span><strong>" + esc(String(p.date).split("-").reverse().join("/")) + " · " + esc(p.timeOut) + "</strong></div>" +
      '<div class="rcpt-row"><span>' + L("Reason", "السبب") + "</span><strong>" + esc(p.reason || "-") + "</strong></div>" +
      '<div class="rcpt-row"><span>' + L("Guardian told", "تم إبلاغ ولي الأمر") + "</span><strong>" + (p.guardian ? L("Yes", "أيوه") : L("No", "لأ")) + "</strong></div>" +
      '<div class="rcpt-sign"><div>' + L("Issued by", "الاصدار") + ": " + esc(p.by || "-") + "</div><div>" + L("Gate signature", "توقيع البوابة") + "</div></div>" +
      '<div class="tools"><button class="btn ghost sm" data-print="1">' + L("Print", "اطبع") + "</button></div></div>";
  }
  function saveExit(form) {
    var err = form.querySelector(".form-err");
    if (!form.studentId.value) { if (err) err.textContent = L("Pick the student.", "اختار الطالب."); return; }
    apiPost({ action: "exitSave", studentId: form.studentId.value, date: form.date.value || exitsToday(), timeOut: form.timeOut.value, reason: form.reason.value, guardian: form.guardian.checked ? 1 : 0 })
      .then(function (res) {
        if (res && res.ok && res.result && res.result.ok) refreshSimple(["exitPermits"], function () { toast(L("Permit issued.", "التصريح اتصدر.")); });
        else if (err) err.textContent = L("Could not issue the permit.", "مش قادر يصدر التصريح.");
      }).catch(function () { if (err) err.textContent = L("Could not issue the permit.", "مش قادر يصدر التصريح."); });
  }
  function cancelExit(id) {
    apiPost({ action: "exitCancel", id: id })
      .then(function (res) {
        if (res && res.ok) { if (String(ui.exitShow) === String(id)) ui.exitShow = ""; refreshSimple(["exitPermits"], function () { toast(L("Permit cancelled.", "التصريح اتلغى.")); }); }
        else toast(L("Could not cancel.", "مش قادر يلغي."));
      }).catch(function () { toast(L("Could not cancel.", "مش قادر يلغي.")); });
  }

  /* ---------- guardian and teacher meeting booking ---------- */
  function hhmm(v) {
    var s = String(v == null ? "" : v);
    var m = s.match(/(\d{2}):(\d{2})/);
    if (m) return m[1] + ":" + m[2];
    return s;
  }
  function meetSlots(m) {
    var out = [];
    function mins(s) { var p = String(s || "").split(":"); return (Number(p[0]) || 0) * 60 + (Number(p[1]) || 0); }
    var a = mins(m.start), b = mins(m.end), step = Number(m.slotMin) || 10;
    if (!a || !b || b <= a) return out;
    for (var t = a; t + step <= b; t += step) {
      var h = Math.floor(t / 60), mi = t % 60;
      out.push(("0" + h).slice(-2) + ":" + ("0" + mi).slice(-2));
    }
    return out;
  }
  function meetById(id) { return (D.meetings || []).filter(function (m) { return String(m.id) === String(id); })[0] || null; }
  function bookingsFor(meetingId) {
    return (D.meetingBookings || []).filter(function (b) { return String(b.meetingId) === String(meetingId) && String(b.status || "booked") !== "cancelled"; });
  }
  function meetingDateText(m) {
    var d = String(m.date || "").slice(0, 10);
    return d ? d.split("-").reverse().join("/") : "-";
  }
  function meetingsScreen() {
    var staff = session.role === "admin" || session.role === "teacher";
    var todayStr = (function () { var t = new Date(); return t.getFullYear() + "-" + ("0" + (t.getMonth() + 1)).slice(-2) + "-" + ("0" + t.getDate()).slice(-2); })();
    var list = (D.meetings || []).filter(function (m) { return String(m.status || "open") !== "closed"; })
      .sort(function (a, b) { return String(a.date) < String(b.date) ? -1 : 1; });
    if (!staff) list = list.filter(function (m) { return String(m.date) >= todayStr; });
    var myId = String(session.personId || "");
    var cards = list.map(function (m) {
      var t = staffById(m.teacherId), fg = fgById(m.fgId);
      var bk = bookingsFor(m.id);
      var mine = bk.filter(function (b) { return String(b.studentId) === myId || String(b.by) === String(session.username || ""); })[0];
      var slots = meetSlots(m).map(function (s) {
        var taken = bk.filter(function (b) { return String(b.slot) === String(s); })[0];
        if (taken) {
          var who = staff || String(taken.studentId) === myId ? (studentById(taken.studentId) ? personName(studentById(taken.studentId)) : taken.studentId) : L("Booked", "محجوز");
          return '<span class="chip chip-quiet">' + esc(s) + " · " + esc(who) + "</span>";
        }
        if (staff) return '<span class="chip">' + esc(s) + "</span>";
        return '<button class="btn ghost sm" data-meet-book="' + esc(m.id) + '" data-slot="' + esc(s) + '">' + esc(s) + "</button>";
      }).join(" ");
      var head = '<div class="row plain" style="border:0;padding:0"><span class="row-main"><strong>' + esc(m.title || L("Meeting", "مقابلة")) + "</strong>" +
        '<span class="muted small">' + esc(meetingDateText(m)) + " · " + esc(String(m.start || "") + "–" + String(m.end || "")) + " · " + esc(t ? personName(t) : "-") + (fg ? " · " + esc(nm(fg)) : "") + (m.location ? " · " + esc(m.location) : "") + "</span></span>" +
        '<span class="chip chip-ok">' + bk.length + "/" + meetSlots(m).length + "</span></div>";
      var mineLine = "";
      if (!staff) {
        mineLine = mine
          ? '<p class="foot-note">' + L("Your slot", "ميعادك") + ": <strong>" + esc(mine.slot) + "</strong> " +
            '<button class="btn ghost sm" data-meet-cancel="' + esc(mine.id) + '">' + L("Cancel", "ألغي") + "</button></p>"
          : '<p class="foot-note">' + L("Tap a free time to book it.", "دوس على وقت فاضي لتحجزه.") + "</p>";
      }
      var del = staff ? '<div class="tools"><button class="btn ghost sm" data-meet-del="' + esc(m.id) + '">' + L("Delete meeting", "امسح المقابلة") + "</button></div>" : "";
      return '<section class="card">' + head + '<div class="tools" style="flex-wrap:wrap">' + slots + "</div>" + mineLine + del + "</section>";
    }).join("");
    var form = "";
    if (staff) {
      var teachers = (D.staff || []).filter(function (s) { return s.role === "teacher"; }).sort(function (a, b) { return personName(a) < personName(b) ? -1 : 1; });
      form = '<section class="card"><h3 class="sub-label">' + L("New meeting", "مقابلة جديدة") + "</h3>" +
        '<form class="user-form" data-form="meet"><div class="uf-grid">' +
        '<label>' + L("Title", "العنوان") + '<input name="title" placeholder="' + esc(L("Parents' evening", "ليلة الآباء")) + '" required></label>' +
        '<label>' + L("Date", "التاريخ") + '<input type="date" name="date" value="' + esc(todayStr) + '" required></label>' +
        '<label>' + L("Teacher", "المدرس") + '<select class="select" name="teacherId">' + teachers.map(function (t) { return '<option value="' + t.id + '">' + esc(personName(t)) + "</option>"; }).join("") + "</select></label>" +
        '<label>' + L("Class (optional)", "الفصل (اختياري)") + '<select class="select" name="fgId"><option value="">' + L("All classes", "كل الفصول") + "</option>" + (D.formGroups || []).map(function (f) { return '<option value="' + f.id + '">' + esc(nm(f)) + "</option>"; }).join("") + "</select></label>" +
        '<label>' + L("From", "من") + '<input type="time" name="start" value="15:00" required></label>' +
        '<label>' + L("To", "إلى") + '<input type="time" name="end" value="17:00" required></label>' +
        '<label>' + L("Minutes per slot", "دقايق المقابلة") + '<input type="number" name="slotMin" value="10" min="5" max="60"></label>' +
        '<label>' + L("Room (optional)", "مكان (اختياري)") + '<input name="location"></label>' +
        '</div><p class="form-err"></p><div class="tools"><button class="btn primary sm" type="submit">' + L("Create meeting", "اعمل المقابلة") + "</button></div></form></section>";
    }
    return '<div class="page"><h3 class="sub-label">' + L("Guardian and teacher meetings", "مقابلات أولياء الأمور والمدرسين") + "</h3>" +
      '<p class="muted small">' + L("Staff create a meeting with a teacher; guardians book one free time slot each.", "المدرسين يعملوا مقابلة مع مدرس، وولي الأمر يحجز ميعاد فاضي واحد.") + "</p>" +
      form + (cards || '<p class="foot-note">' + L("No meetings yet.", "مفيش مقابلات لسه.") + "</p>") + "</div>";
  }
  function saveMeeting(form) {
    var err = form.querySelector(".form-err");
    var title = (form.title.value || "").trim();
    if (!title) { if (err) err.textContent = L("Give the meeting a title.", "اكتب عنوان المقابلة."); return; }
    if (!form.date.value) { if (err) err.textContent = L("Pick a date.", "اختار التاريخ."); return; }
    apiPost({ action: "meetSave", title: title, date: form.date.value, teacherId: form.teacherId.value, fgId: form.fgId.value, start: form.start.value, end: form.end.value, slotMin: Number(form.slotMin.value) || 10, location: form.location.value })
      .then(function (res) {
        if (res && res.ok && res.result && res.result.ok) refreshSimple(["meetings", "meetingBookings"], function () { toast(L("Meeting created.", "المقابلة اتعملت.")); });
        else if (err) err.textContent = L("Could not create the meeting.", "مش قادر يعمل المقابلة.");
      }).catch(function () { if (err) err.textContent = L("Could not create the meeting.", "مش قادر يعمل المقابلة."); });
  }
  function bookSlot(meetingId, slot) {
    apiPost({ action: "meetBook", meetingId: meetingId, slot: slot })
      .then(function (res) {
        var r = (res && res.result) || {};
        if (res && res.ok && r.ok) refreshSimple(["meetings", "meetingBookings"], function () { toast(L("Booked at " + slot + ".", "اتحجز " + slot + ".")); });
        else toast(r.error === "taken" ? L("That time was just taken.", "الوقت ده اتحجز.") : L("Could not book that time.", "مش قادر يحجز الوقت ده."));
      }).catch(function () { toast(L("Could not book that time.", "مش قادر يحجز الوقت ده.")); });
  }
  function cancelBooking(id) {
    apiPost({ action: "meetCancel", id: id })
      .then(function (res) {
        if (res && res.ok) refreshSimple(["meetings", "meetingBookings"], function () { toast(L("Booking cancelled.", "الحجز اتلغى.")); });
        else toast(L("Could not cancel.", "مش قادر يلغي."));
      }).catch(function () { toast(L("Could not cancel.", "مش قادر يلغي.")); });
  }
  function deleteMeeting(id) {
    if (!window.confirm(L("Delete this meeting and its bookings?", "امسح المقابلة وحجوزاتها؟"))) return;
    apiPost({ action: "meetDelete", id: id })
      .then(function (res) {
        if (res && res.ok) refreshSimple(["meetings", "meetingBookings"], function () { toast(L("Meeting deleted.", "المقابلة اتمسحت.")); });
        else toast(L("Could not delete.", "مش قادر يمسح."));
      }).catch(function () { toast(L("Could not delete.", "مش قادر يمسح.")); });
  }

  /* ---------- results, statements and certificates ---------- */
  function gradeLetter(avg) {
    var n = Number(avg);
    if (!isFinite(n) || n <= 0) return "-";
    if (n >= 90) return "A*";
    if (n >= 80) return "A";
    if (n >= 70) return "B";
    if (n >= 60) return "C";
    if (n >= 50) return "D";
    if (n >= 40) return "E";
    return "U";
  }
  function studentResults(studentId) {
    var mk = marksFor(studentId) || {};
    var rows = Object.keys(mk).map(function (subId) {
      var m = mk[subId] || {};
      var t1 = Number(m.term1) || 0, t2 = Number(m.term2) || 0;
      var avg = Math.round(((t1 + t2) / (t2 ? 2 : 1)) * 10) / 10;
      var sub = subjectById(subId);
      return { subjectId: subId, name: nm(sub || { en: subId, ar: subId }), t1: t1, t2: t2, avg: avg, grade: gradeLetter(avg) };
    }).sort(function (a, b) { return a.name < b.name ? -1 : 1; });
    var total = 0, n = 0;
    rows.forEach(function (r) { if (r.avg > 0) { total += r.avg; n++; } });
    return { rows: rows, average: n ? Math.round((total / n) * 10) / 10 : 0, count: n };
  }
  function resultsScreen(id) {
    var st = studentById(id || (isPupilRole() ? session.personId : (ui.resStudent || "")) || "");
    if (!st && D.students && D.students.length) st = D.students[0];
    if (!st) return '<div class="page"><p class="empty">' + L("Student not found.", "الطالب مش موجود.") + "</p></div>";
    if (isPupilRole() && String(session.personId) !== String(st.id)) return '<div class="page"><p class="empty">' + L("Not allowed.", "مش مسموح.") + "</p></div>";
    var fg = fgById(st.formGroup);
    var res = studentResults(st.id);
    var picker = isPupilRole() ? "" : '<div class="tools no-print"><select class="select" data-res-student>' +
      (D.students || []).slice().sort(function (a, b) { return personName(a) < personName(b) ? -1 : 1; }).map(function (s) {
        var f = fgById(s.formGroup);
        return '<option value="' + s.id + '"' + (String(s.id) === String(st.id) ? " selected" : "") + ">" + esc(personName(s)) + " · " + esc(f ? nm(f) : "") + "</option>";
      }).join("") + "</select></div>";
    var rows = res.rows.map(function (r) {
      return '<tr><td>' + esc(r.name) + "</td><td>" + (r.t1 || "-") + "</td><td>" + (r.t2 || "-") + "</td><td><strong>" + (r.avg || "-") + "</strong></td><td>" + esc(r.grade) + "</td></tr>";
    }).join("");
    return '<div class="page">' + picker +
      '<div class="no-print tools"><button class="btn ghost" data-print="1">' + L("Print", "اطبع") + "</button>" +
      '<a class="btn ghost" href="#/cert/' + esc(st.id) + '">' + L("Certificate", "شهادة") + "</a>" +
      '<a class="btn ghost" href="#/statement/' + esc(st.id) + '">' + L("Exam statement", "بيان الامتحانات") + "</a></div>" +
      '<section class="card receipt-card"><div class="rcpt-top"><div><h2>' + esc(L(D.school.nameEn, D.school.nameAr)) + "</h2>" +
      '<p class="muted small">' + L("Statement of results", "بيان النتائج") + " · " + esc(D.school.year) + " · " + esc(nm(D.school.term)) + "</p></div>" +
      '<div class="logo">IG</div></div>' +
      '<div class="rcpt-row"><span>' + L("Student", "الطالب") + "</span><strong>" + esc(personName(st)) + "</strong></div>" +
      '<div class="rcpt-row"><span>' + L("Student ID", "رقم الطالب") + "</span><strong>" + esc(st.id) + "</strong></div>" +
      '<div class="rcpt-row"><span>' + L("Class", "الفصل") + "</span><strong>" + esc(fg ? nm(fg) : "-") + "</strong></div>" +
      '<table class="rcpt-table"><thead><tr><th>' + L("Subject", "المادة") + "</th><th>" + L("Term 1", "الترم 1") + "</th><th>" + L("Term 2", "الترم 2") + "</th><th>" + L("Average", "المتوسط") + "</th><th>" + L("Grade", "التقدير") + "</th></tr></thead><tbody>" +
      (rows || '<tr><td colspan="5">' + L("No marks recorded yet.", "مفيش درجات متسجلة لسه.") + "</td></tr>") + "</tbody></table>" +
      '<div class="rcpt-row"><span>' + L("Overall average", "المتوسط العام") + "</span><strong>" + (res.average || "-") + " · " + esc(gradeLetter(res.average)) + "</strong></div>" +
      '<div class="rcpt-sign"><div>' + L("Class teacher", "مدرس الفصل") + "</div><div>" + L("Principal", "المدير") + "</div></div>" +
      "</section></div>";
  }
  function certificateScreen(id) {
    var st = studentById(id || session.personId);
    if (!st) return '<div class="page"><p class="empty">' + L("Student not found.", "الطالب مش موجود.") + "</p></div>";
    if (isPupilRole() && String(session.personId) !== String(st.id)) return '<div class="page"><p class="empty">' + L("Not allowed.", "مش مسموح.") + "</p></div>";
    var fg = fgById(st.formGroup);
    var res = studentResults(st.id);
    var body = ui.certText || L("has completed the academic year " + D.school.year + " in " + (fg ? nm(fg) : "") + " and has met the school's requirements for promotion.", "أتم العام الدراسي " + D.school.year + " في " + (fg ? nm(fg) : "") + " واستوفى متطلبات المدرسة للانتقال للصف التالي.");
    return '<div class="page"><div class="no-print tools"><button class="btn ghost" data-print="1">' + L("Print certificate", "اطبع الشهادة") + "</button>" +
      '<a class="btn ghost" href="#/results/' + esc(st.id) + '">' + L("Back to results", "رجوع للنتائج") + "</a></div>" +
      '<section class="card cert-card"><div class="cert-crest">IG</div>' +
      '<h2 class="cert-school">' + esc(L(D.school.nameEn, D.school.nameAr)) + "</h2>" +
      '<p class="cert-sub">' + L("Certificate of completion", "شهادة إتمام الدراسة") + "</p>" +
      '<p class="cert-line">' + L("This is to certify that", "تشهد المدرسة بأن") + "</p>" +
      '<p class="cert-name">' + esc(personName(st)) + "</p>" +
      '<p class="cert-ar">' + esc(st.first.ar + " " + st.last.ar) + "</p>" +
      '<p class="cert-body">' + esc(body) + "</p>" +
      '<p class="cert-body">' + L("Overall average", "المتوسط العام") + ": <strong>" + (res.average || "-") + "</strong> · " + L("Grade", "التقدير") + ": <strong>" + esc(gradeLetter(res.average)) + "</strong></p>" +
      '<div class="cert-sign"><div>' + L("Principal", "المدير") + "</div><div>" + L("Date", "التاريخ") + ": " + esc(new Date().toISOString().slice(0, 10)) + "</div></div>" +
      "</section></div>";
  }

  /* ---------- QR attendance scanner ---------- */
  var SCAN = { stream: null, raf: null, lastCode: "", lastAt: 0, log: [], loading: false };
  function scanLoadDecoder(cb) {
    if (window.jsQR) { if (cb) cb(); return; }
    if (SCAN.loading) return;
    SCAN.loading = true;
    var s = document.createElement("script");
    s.src = "jsqr.min.js";
    s.onload = function () { SCAN.loading = false; scanMsg(""); if (cb) cb(); };
    s.onerror = function () { SCAN.loading = false; scanMsg(L("The QR reader could not load. Check the connection and try again.", "قارئ الكود محمّلش. راجع الاتصال وجرب تاني.")); };
    document.body.appendChild(s);
  }
  function scanToday() {
    var d = new Date();
    return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2);
  }
  function scanMsg(text) {
    var el = document.getElementById("scanMsg");
    if (el) el.textContent = text || "";
  }
  function scanStop() {
    try { if (SCAN.raf) { cancelAnimationFrame(SCAN.raf); SCAN.raf = null; } } catch (e) {}
    try {
      if (SCAN.stream) { SCAN.stream.getTracks().forEach(function (t) { t.stop(); }); SCAN.stream = null; }
    } catch (e2) {}
    var v = document.getElementById("scanVideo");
    if (v) { try { v.pause(); v.srcObject = null; } catch (e3) {} }
  }
  function scanScreen() {
    if (isPupilRole()) return '<div class="page"><p class="empty">' + L("Staff only.", "للمدرسين بس.") + "</p></div>";
    var mode = ui.scanMode || "lesson";
    var date = ui.scanDate || scanToday();
    var fgs = D.formGroups || [];
    var fgId = ui.scanFg || (fgs[0] ? fgs[0].id : "");
    var period = Number(ui.scanPeriod) || 1;
    var last = SCAN.log[0] || null;
    var lastCard = '<section class="card" id="scanLastCard"><h3 class="sub-label">' + L("Last scan", "آخر تسجيل") + "</h3>" +
      '<p class="body-text" id="scanLast">' + (last ? esc(last.name) + " · " + esc(last.time) + " · " + esc(last.state) : L("Nothing scanned yet.", "مفيش حاجة اتقرأت لسه.")) + "</p></section>";
    return '<div class="page"><h3 class="sub-label">' + L("QR attendance", "حضور بالكود") + "</h3>" +
      '<p class="muted small">' + L("Point the camera at a student card. Each card marks that student present, and every scan is listed below.", "وجّه الكاميرا على كارت الطالب. كل كارت بيسجل الطالب حاضر، وكل قراءة بتظهر تحت.") + "</p>" +
      '<section class="card"><div class="uf-grid">' +
      '<label>' + L("Mark in", "التسجيل في") + '<select class="select" data-scan-mode>' +
      '<option value="lesson"' + (mode === "lesson" ? " selected" : "") + ">" + L("Lesson attendance", "حضور الحصص") + "</option>" +
      '<option value="daily"' + (mode === "daily" ? " selected" : "") + ">" + L("Daily register", "حضور اليوم") + "</option></select></label>" +
      '<label>' + L("Day", "اليوم") + '<input type="date" value="' + esc(date) + '" data-scan-date></label>' +
      (mode === "lesson" ? '<label>' + L("Class", "الفصل") + '<select class="select" data-scan-fg>' + fgs.map(function (f) {
        return '<option value="' + f.id + '"' + (String(f.id) === String(fgId) ? " selected" : "") + ">" + esc(nm(f)) + "</option>";
      }).join("") + "</select></label>" +
      '<label>' + L("Period", "الحصة") + '<select class="select" data-scan-period>' + D.periods.map(function (p) {
        return '<option value="' + p.n + '"' + (Number(p.n) === period ? " selected" : "") + ">" + p.n + " · " + p.start + "–" + p.end + "</option>";
      }).join("") + "</select></label>" : "") +
      "</div></section>" +
      '<section class="card"><video id="scanVideo" playsinline muted style="width:100%;border-radius:12px;background:#0b1a17;min-height:180px"></video>' +
      '<canvas id="scanCanvas" style="display:none"></canvas>' +
      '<p class="form-err" id="scanMsg"></p>' +
      '<div class="tools"><button class="btn primary" data-action="scan-start">' + L("Start camera", "شغّل الكاميرا") + "</button>" +
      '<button class="btn ghost" data-action="scan-stop">' + L("Stop", "قفّل") + "</button></div>" +
      '<p class="foot-note">' + L("The camera only works on the live site over https, and the phone will ask for permission the first time.", "الكاميرا بتشتغل على الموقع المباشر بس وبأمان https، والتليفون هيسألك إذن أول مرة.") + "</p></section>" +
      lastCard +
      '<section class="card"><h3 class="sub-label">' + L("Type a code instead", "اكتب الكود بدل الكاميرا") + "</h3>" +
      '<div class="uf-grid"><label>' + L("Code on the card", "الكود اللي على الكارت") + '<input data-scan-manual placeholder="IGS|RCG-2026|S1001"></label></div>' +
      '<div class="tools"><button class="btn ghost sm" data-action="scan-manual">' + L("Mark present", "سجّل حاضر") + "</button></div></section>" +
      '<h3 class="sub-label">' + L("This session", "في الجلسة دي") + " (<span id=\"scanCount\">" + SCAN.log.length + "</span>)</h3>" +
      '<div class="list" id="scanLog">' + scanLogHtml() + "</div></div>";
  }
  function scanLogHtml() {
    if (!SCAN.log.length) return '<p class="foot-note">' + L("No scans yet.", "مفيش قراءات لسه.") + "</p>";
    return SCAN.log.map(function (r) {
      return '<div class="row plain"><span class="row-main"><strong>' + esc(r.name) + "</strong>" +
        '<span class="muted small">' + esc(r.time) + " · " + esc(r.state) + "</span></span>" +
        '<span class="chip ' + (r.dup ? "chip-quiet" : "chip-ok") + '">' + (r.dup ? L("Again", "تاني") : L("Marked", "اتسجل")) + "</span></div>";
    }).join("");
  }
  function scanRepaintLog() {
    var box = document.getElementById("scanLog");
    if (box) box.innerHTML = scanLogHtml();
    var c = document.getElementById("scanCount");
    if (c) c.textContent = String(SCAN.log.length);
  }
  function scanStart() {
    var v = document.getElementById("scanVideo");
    if (!v) return;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      scanMsg(L("This browser cannot use the camera. Type the code instead.", "المتصفح ده مش بيقدر يستخدم الكاميرا. اكتب الكود بدل كده."));
      return;
    }
    scanMsg(L("Starting the camera...", "بيشغّل الكاميرا..."));
    scanLoadDecoder();
    navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" } }, audio: false })
      .then(function (st) {
        SCAN.stream = st;
        v.srcObject = st;
        v.setAttribute("playsinline", "");
        v.muted = true;
        return v.play();
      })
      .then(function () { scanMsg(""); scanTick(); })
      .catch(function (err) {
        var name = err && err.name ? err.name : "";
        var m = L("The camera did not open. Check the permission for this site in the phone settings.", "الكاميرا مفتحتش. راجع إذن الموقع في إعدادات التليفون.");
        if (name === "NotAllowedError") m = L("Camera permission was refused. Allow it for this site, then start again.", "رفضت إذن الكاميرا. اسمح للموقع وبعدين شغّلها تاني.");
        if (name === "NotFoundError") m = L("No camera on this device. Type the code instead.", "مفيش كاميرا على الجهاز ده. اكتب الكود بدل كده.");
        scanMsg(m);
      });
  }
  function scanTick() {
    var v = document.getElementById("scanVideo");
    var c = document.getElementById("scanCanvas");
    if (!v || !c || !SCAN.stream) return;
    if (!v.videoWidth) { SCAN.raf = requestAnimationFrame(scanTick); return; }
    var w = Math.min(640, v.videoWidth);
    var h = Math.round(v.videoHeight * (w / v.videoWidth));
    if (c.width !== w) { c.width = w; c.height = h; }
    var ctx = c.getContext("2d");
    ctx.drawImage(v, 0, 0, w, h);
    try {
      var img = ctx.getImageData(0, 0, w, h);
      var found = window.jsQR ? window.jsQR(img.data, w, h, { inversionAttempts: "dontInvert" }) : null;
      if (found && found.data) scanHandle(found.data);
    } catch (e) {}
    SCAN.raf = requestAnimationFrame(scanTick);
  }
  function scanHandle(code) {
    code = String(code || "").trim();
    if (!code) return;
    var now = Date.now();
    if (code === SCAN.lastCode && now - SCAN.lastAt < 5000) return;
    SCAN.lastCode = code;
    SCAN.lastAt = now;
    var parts = code.split("|");
    var school = parts.length >= 3 ? parts[1] : "";
    var sid = parts.length >= 3 ? parts[2] : code;
    if (school && SCHOOL_CODE && String(school) !== String(SCHOOL_CODE)) {
      scanMsg(L("This card belongs to another school.", "الكارت ده لمدرسة تانية."));
      return;
    }
    var st = studentById(sid);
    if (!st) { scanMsg(L("Card not recognised: ", "الكارت مش معروف: ") + code); return; }
    scanMsg("");
    var mode = ui.scanMode || "lesson";
    var date = ui.scanDate || scanToday();
    var fgId = ui.scanFg || (D.formGroups[0] || {}).id;
    var period = Number(ui.scanPeriod) || 1;
    var dup = SCAN.log.some(function (r) { return String(r.sid) === String(sid); });
    var label = mode === "lesson" ? L("Present", "حاضر") + " · " + L("Period", "الحصة") + " " + period : L("Present", "حاضر") + " · " + L("Daily register", "حضور اليوم");
    var req;
    if (mode === "lesson") {
      var di = coverDayIndex(date);
      var subjId = "";
      if (di >= 0) { var cell = ((D.timetable || {})[fgId] || [])[di] || []; var c0 = cell[period - 1]; if (c0) subjId = c0.subject; }
      req = apiPost({ action: "lessonAttSave", date: date, period: period, fgId: fgId, subjectId: subjId, studentId: st.id, state: "P" });
    } else {
      req = apiPost({ action: "attendance", date: date, studentId: st.id, state: "P" });
    }
    var entry = { sid: String(st.id), name: personName(st), time: new Date().toTimeString().slice(0, 5), state: label, dup: dup };
    SCAN.log.unshift(entry);
    var lastEl = document.getElementById("scanLast");
    if (lastEl) lastEl.textContent = entry.name + " · " + entry.time + " · " + label + (dup ? " · " + L("again", "تاني") : "");
    scanRepaintLog();
    try { if (navigator.vibrate) navigator.vibrate(60); } catch (e) {}
    req.then(function (res) {
      if (!res || !res.ok) {
        var le = document.getElementById("scanLast");
        if (le) le.textContent = entry.name + " · " + L("could not be saved", "مش قادر يحفظ");
        return;
      }
      apiGet().then(function (snap) { D = window.SCHOOL_DATA = hydrate(snap); }).catch(function () {});
    }).catch(function () {
      var le2 = document.getElementById("scanLast");
      if (le2) le2.textContent = entry.name + " · " + L("could not be saved", "مش قادر يحفظ");
    });
  }
  function scanManual() {
    var el = document.querySelector("[data-scan-manual]");
    var v = el ? String(el.value || "").trim() : "";
    if (!v) { scanMsg(L("Type the code first.", "اكتب الكود الأول.")); return; }
    scanHandle(v);
    if (el) el.value = "";
  }

  /* ---------- attendance per lesson ---------- */
  function laKey(date, period, fgId, studentId) { return String(date) + "|" + Number(period) + "|" + String(fgId) + "|" + String(studentId); }
  function laMap() {
    var m = {};
    (D.lessonAtt || []).forEach(function (r) { m[laKey(r.date, r.period, r.fgId, r.studentId)] = String(r.state || ""); });
    return m;
  }
  function laStateLabel(s) {
    if (s === "A") return L("Absent", "غايب");
    if (s === "L") return L("Late", "متأخر");
    if (s === "P") return L("Present", "حاضر");
    return L("Not marked", "مش متسجل");
  }
  function lessonAttScreen() {
    if (isPupilRole()) {
      var st = studentById(session.personId);
      var rows = (D.lessonAtt || []).filter(function (r) { return String(r.studentId) === String(session.personId); })
        .sort(function (a, b) { return String(a.date) < String(b.date) ? 1 : -1; }).slice(0, 60)
        .map(function (r) {
          var sub = subjectById(r.subjectId);
          return '<div class="row plain"><span class="row-main"><strong>' + esc(String(r.date).slice(0, 10)) + " · " + L("Period", "الحصة") + " " + esc(String(r.period)) + "</strong>" +
            '<span class="muted small">' + esc(nm(sub || { en: r.subjectId, ar: r.subjectId })) + "</span></span>" +
            '<span class="chip ' + (r.state === "A" ? "chip-warn" : r.state === "L" ? "chip-quiet" : "chip-ok") + '">' + esc(laStateLabel(r.state)) + "</span></div>";
        }).join("");
      return '<div class="page"><h3 class="sub-label">' + L("Lesson attendance", "حضور الحصص") + "</h3>" +
        '<div class="list">' + (rows || '<p class="foot-note">' + L("Nothing recorded yet.", "مفيش تسجيل لسه.") + "</p>") + "</div></div>";
    }
    var today = new Date();
    var todayStr = today.getFullYear() + "-" + ("0" + (today.getMonth() + 1)).slice(-2) + "-" + ("0" + today.getDate()).slice(-2);
    var date = ui.laDate || todayStr;
    var fgs = (D.formGroups || []);
    var fgId = ui.laFg || (fgs[0] ? fgs[0].id : "");
    var period = Number(ui.laPeriod) || 1;
    var di = coverDayIndex(date);
    var subjId = "";
    if (di >= 0) { var cell = ((D.timetable || {})[fgId] || [])[di] || []; var c0 = cell[period - 1]; if (c0) subjId = c0.subject; }
    var m = laMap();
    var kids = (D.students || []).filter(function (s) { return String(s.formGroup) === String(fgId); }).sort(function (a, b) { return personName(a) < personName(b) ? -1 : 1; });
    var marked = kids.filter(function (k) { return m[laKey(date, period, fgId, k.id)]; }).length;
    var rows = kids.map(function (k) {
      var cur = m[laKey(date, period, fgId, k.id)] || "";
      var btn = function (code, cls) {
        return '<button class="btn ' + (cur === code ? "primary" : "ghost") + ' sm" data-la-set="' + esc(k.id) + "|" + code + '">' + esc(laStateLabel(code)) + "</button>";
      };
      return '<div class="row plain"><span class="row-main"><strong>' + esc(personName(k)) + "</strong></span>" + btn("P") + btn("A") + btn("L") + "</div>";
    }).join("");
    var sub = subjectById(subjId);
    return '<div class="page"><h3 class="sub-label">' + L("Lesson attendance", "حضور الحصص") + "</h3>" +
      '<p class="muted small">' + L("Mark the register for one lesson at a time. Each tap saves straight away.", "سجّل الحضور حصة حصة. كل ضغطة بتتحفظ على طول.") + "</p>" +
      '<section class="card"><div class="uf-grid">' +
      '<label>' + L("Day", "اليوم") + '<input type="date" value="' + esc(date) + '" data-la-date></label>' +
      '<label>' + L("Class", "الفصل") + '<select class="select" data-la-fg>' + fgs.map(function (f) {
        return '<option value="' + f.id + '"' + (String(f.id) === String(fgId) ? " selected" : "") + ">" + esc(nm(f)) + "</option>";
      }).join("") + "</select></label>" +
      '<label>' + L("Period", "الحصة") + '<select class="select" data-la-period>' + D.periods.map(function (p) {
        return '<option value="' + p.n + '"' + (Number(p.n) === period ? " selected" : "") + ">" + p.n + " · " + p.start + "–" + p.end + "</option>";
      }).join("") + "</select></label></div>" +
      '<p class="muted small">' + (sub ? L("Timetabled subject", "المادة في الجدول") + ": " + esc(nm(sub)) : L("No lesson in the timetable for this class at this period.", "مفيش حصة للمادة في الجدول للفصل ده في الحصة دي.")) + "</p>" +
      '<div class="tools"><button class="btn ghost sm" data-action="la-all">' + L("Mark everyone present", "الكل حاضر") + "</button></div></section>" +
      (di < 0 ? '<p class="foot-note">' + L("No lessons on this day (Friday or Saturday).", "مفيش حصص في اليوم ده (الجمعة أو السبت).") + "</p>" : "") +
      '<p class="muted small">' + L("Marked", "متسجل") + ": " + marked + " / " + kids.length + "</p>" +
      '<div class="list">' + (rows || '<p class="foot-note">' + L("No students in this class.", "مفيش طلبة في الفصل.") + "</p>") + "</div></div>";
  }
  function saveLessonAtt(spec) {
    var p = String(spec).split("|");
    var date = ui.laDate || new Date().toISOString().slice(0, 10);
    var fgId = ui.laFg || (D.formGroups[0] || {}).id;
    var period = Number(ui.laPeriod) || 1;
    var di = coverDayIndex(date);
    var subjId = "";
    if (di >= 0) { var cell = ((D.timetable || {})[fgId] || [])[di] || []; var c0 = cell[period - 1]; if (c0) subjId = c0.subject; }
    apiPost({ action: "lessonAttSave", date: date, period: period, fgId: fgId, subjectId: subjId, studentId: p[0], state: p[1] })
      .then(function (res) {
        if (res && res.ok) refreshSimple(["lessonAtt"], function () {});
        else toast(L("Could not save.", "مش قادر يحفظ."));
      }).catch(function () { toast(L("Could not save.", "مش قادر يحفظ.")); });
  }
  function markAllPresent() {
    var date = ui.laDate || new Date().toISOString().slice(0, 10);
    var fgId = ui.laFg || (D.formGroups[0] || {}).id;
    var period = Number(ui.laPeriod) || 1;
    var di = coverDayIndex(date);
    var subjId = "";
    if (di >= 0) { var cell = ((D.timetable || {})[fgId] || [])[di] || []; var c0 = cell[period - 1]; if (c0) subjId = c0.subject; }
    var kids = (D.students || []).filter(function (s) { return String(s.formGroup) === String(fgId); });
    var i = 0;
    (function step() {
      if (i >= kids.length) { refreshSimple(["lessonAtt"], function () { toast(L("Everyone marked present.", "الكل اتسجل حاضر.")); }); return; }
      var k = kids[i++];
      apiPost({ action: "lessonAttSave", date: date, period: period, fgId: fgId, subjectId: subjId, studentId: k.id, state: "P" }).then(step).catch(step);
    })();
  }

  /* ---------- backup and export ---------- */
  function backupStamp() {
    var d = new Date();
    return d.getFullYear() + ("0" + (d.getMonth() + 1)).slice(-2) + ("0" + d.getDate()).slice(-2) + "-" + ("0" + d.getHours()).slice(-2) + ("0" + d.getMinutes()).slice(-2);
  }
  function downloadFile(name, text, mime) {
    try {
      var blob = new Blob([text], { type: mime });
      var url = URL.createObjectURL(blob);
      var a = document.createElement("a");
      a.href = url;
      a.download = name;
      document.body.appendChild(a);
      a.click();
      setTimeout(function () { URL.revokeObjectURL(url); if (a.parentNode) a.parentNode.removeChild(a); }, 2000);
      return true;
    } catch (e) { return false; }
  }
  function xlsEsc(v) {
    return String(v == null ? "" : v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function snapTables(snap) {
    var out = [];
    Object.keys(snap || {}).forEach(function (k) {
      var v = snap[k];
      if (!v || Object.prototype.toString.call(v) !== "[object Array]" || !v.length) return;
      if (typeof v[0] !== "object" || v[0] === null) return;
      out.push({ name: k, rows: v });
    });
    return out.sort(function (a, b) { return a.name < b.name ? -1 : 1; });
  }
  function snapToXls(snap) {
    var tables = snapTables(snap);
    var xml = '<?xml version="1.0"?>\n<?mso-application progid="Excel.Sheet"?>\n' +
      '<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">';
    tables.forEach(function (t) {
      var cols = [];
      t.rows.forEach(function (r) { Object.keys(r).forEach(function (k) { if (cols.indexOf(k) < 0) cols.push(k); }); });
      xml += '<Worksheet ss:Name="' + xlsEsc(t.name.slice(0, 31)) + '"><Table>';
      xml += "<Row>" + cols.map(function (c) { return '<Cell><Data ss:Type="String">' + xlsEsc(c) + "</Data></Cell>"; }).join("") + "</Row>";
      t.rows.forEach(function (r) {
        xml += "<Row>" + cols.map(function (c) {
          var v = r[c];
          var num = (typeof v === "number") && isFinite(v);
          return '<Cell><Data ss:Type="' + (num ? "Number" : "String") + '">' + xlsEsc(v) + "</Data></Cell>";
        }).join("") + "</Row>";
      });
      xml += "</Table></Worksheet>";
    });
    xml += "</Workbook>";
    return { xml: xml, tables: tables.length };
  }
  function backupScreen() {
    if (session.role !== "admin") return '<div class="page"><p class="empty">' + L("Admins only.", "للإدارة بس.") + "</p></div>";
    var snap = window.__SNAP || {};
    var tables = snapTables(snap);
    var rows = tables.map(function (t) { return t.name + " (" + t.rows.length + ")"; }).join(" · ");
    return '<div class="page"><h3 class="sub-label">' + L("Backup and export", "نسخة احتياطية وتصدير") + "</h3>" +
      '<p class="muted small">' + L("Everything the school has saved, in one file. Keep the JSON copy somewhere safe; the Excel file is for reading and sharing.", "كل اللي المدرسة حفظته في ملف واحد. احفظ نسخة JSON في مكان آمن؛ وملف الإكسل للقراءة والمشاركة.") + "</p>" +
      '<section class="card"><h3 class="sub-label">' + L("What is included", "اللي داخل النسخة") + "</h3>" +
      '<p class="body-text">' + esc(rows || L("No data loaded yet.", "مفيش بيانات محمّلة لسه.")) + "</p>" +
      '<p class="muted small">' + tables.length + " " + L("tables", "جدول") + "</p></section>" +
      '<div class="tools"><button class="btn primary" data-action="backup-json">' + L("Download backup (JSON)", "نزّل النسخة (JSON)") + "</button>" +
      '<button class="btn ghost" data-action="backup-xls">' + L("Download Excel file", "نزّل ملف إكسل") + "</button></div>" +
      '<p class="foot-note">' + L("The file is built in the browser from the data already loaded, so it is always the latest copy.", "الملف بيتبني في المتصفح من البيانات المحمّلة، فدايمًا آخر نسخة.") + "</p></div>";
  }
  function runBackup(kind) {
    var snap = window.__SNAP || {};
    var stamp = backupStamp();
    if (kind === "json") {
      var okj = downloadFile("ig-school-backup-" + stamp + ".json", JSON.stringify(snap, null, 2), "application/json");
      toast(okj ? L("Backup downloaded.", "النسخة اتنزلت.") : L("Could not build the file.", "مش قادر يبني الملف."));
      return;
    }
    var res = snapToXls(snap);
    var okx = downloadFile("ig-school-backup-" + stamp + ".xls", res.xml, "application/vnd.ms-excel");
    toast(okx ? L("Excel file downloaded.", "ملف الإكسل اتنزل.") : L("Could not build the file.", "مش قادر يبني الملف."));
  }

  /* ---------- student card ---------- */
  function loadQrLib() {
    if (window.qrcode || document.getElementById("qrlib")) return;
    var s = document.createElement("script");
    s.id = "qrlib";
    s.src = "qrcode.js";
    s.onload = function () { render(); };
    document.body.appendChild(s);
  }
  function cardQr(text) {
    if (!window.qrcode) { loadQrLib(); return ""; }
    try {
      var q = qrcode(0, "M");
      q.addData(text);
      q.make();
      return q.createSvgTag({ cellSize: 6, margin: 2, scalable: true });
    } catch (e) { return ""; }
  }
  function studentCardScreen(id) {
    var st = studentById(id || (isPupilRole() ? session.personId : (ui.cardStudent || "")) || "");
    if (!st && isPupilRole()) st = studentById(session.personId);
    if (!st && D.students && D.students.length) st = D.students[0];
    if (!st) return '<div class="page"><p class="empty">' + L("Student not found.", "الطالب مش موجود.") + "</p></div>";
    var fg = fgById(st.formGroup);
    var code = "IGS|" + (SCHOOL_CODE || "RCG-2026") + "|" + st.id;
    var svg = cardQr(code);
    var picker = isPupilRole() ? "" : '<div class="tools no-print"><select class="select" data-card-student>' +
      (D.students || []).slice().sort(function (a, b) { return personName(a) < personName(b) ? -1 : 1; }).map(function (s) {
        var f = fgById(s.formGroup);
        return '<option value="' + s.id + '"' + (String(s.id) === String(st.id) ? " selected" : "") + ">" + esc(personName(s)) + " · " + esc(f ? nm(f) : "") + "</option>";
      }).join("") + "</select></div>";
    return '<div class="page">' + picker +
      '<div class="no-print tools"><button class="btn ghost" data-print="1">' + L("Print card", "اطبع الكارت") + "</button></div>" +
      '<section class="card id-card">' +
      '<div class="id-top"><div class="crest">IG</div><div class="id-school"><strong>' + esc(L(D.school.nameEn, D.school.nameAr)) + "</strong>" +
      '<span class="muted small">' + esc(D.school.year) + " · " + esc(nm(D.school.term)) + "</span></div></div>" +
      '<div class="id-body"><div class="id-avatar">' + esc((st.first.en || "?").slice(0, 1) + (st.last.en || "").slice(0, 1)) + "</div>" +
      '<div class="id-names"><strong>' + esc(personName(st)) + "</strong>" +
      '<span class="muted small">' + esc(st.first.ar + " " + st.last.ar) + "</span>" +
      '<span class="muted small">' + L("Student ID", "رقم الطالب") + ": <strong>" + esc(st.id) + "</strong></span>" +
      '<span class="muted small">' + L("Class", "الفصل") + ": " + esc(fg ? nm(fg) : "-") + "</span></div></div>" +
      '<div class="id-qr">' + svg + "</div>" +
      '<p class="muted small" style="text-align:center;margin:6px 0 0">' + L("Show this code at the gate and in class to be marked present.", "ورّي الكود ده على البوابة وفي الفصل عشان تتسجل حاضر.") + "</p>" +
      '<p class="id-code">' + esc(code) + "</p>" +
      "</section></div>";
  }

  /* ---------- teacher cover ---------- */
  function coverDayIndex(dateStr) {
    var p = String(dateStr || "").split("-");
    if (p.length !== 3) return -1;
    var d = new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
    var wd = d.getDay();
    return (wd >= 0 && wd <= 4) ? wd : -1;
  }
  function coverLessons(teacherId, di) {
    var out = [];
    (D.formGroups || []).forEach(function (fg) {
      var grid = (D.timetable || {})[fg.id];
      if (!grid || !grid[di]) return;
      D.periods.forEach(function (p, pi) {
        var cell = grid[di][pi];
        if (cell && String(cell.teacher) === String(teacherId)) out.push({ fgId: fg.id, period: pi + 1, subject: cell.subject, room: cell.room });
      });
    });
    return out.sort(function (a, b) { return a.period - b.period; });
  }
  function coverBusy(di, period) {
    var busy = {};
    (D.formGroups || []).forEach(function (fg) {
      var grid = (D.timetable || {})[fg.id];
      if (!grid || !grid[di]) return;
      var cell = grid[di][period - 1];
      if (cell && cell.teacher) busy[String(cell.teacher)] = 1;
    });
    return busy;
  }
  function coverFor(date, teacherId, period, fgId) {
    return (D.cover || []).filter(function (c) {
      return String(c.date) === String(date) && String(c.teacherId) === String(teacherId) && Number(c.period) === Number(period) && String(c.fgId) === String(fgId);
    })[0] || null;
  }
  function coverScreen() {
    if (isPupilRole()) return '<div class="page"><p class="empty">' + L("Staff only.", "للمدرسين بس.") + "</p></div>";
    var today = new Date();
    var todayStr = today.getFullYear() + "-" + ("0" + (today.getMonth() + 1)).slice(-2) + "-" + ("0" + today.getDate()).slice(-2);
    var date = ui.coverDate || todayStr;
    var di = coverDayIndex(date);
    var teachers = (D.staff || []).filter(function (s) { return s.role === "teacher"; }).sort(function (a, b) { return personName(a) < personName(b) ? -1 : 1; });
    var absent = ui.coverAbsent || "";
    if (!absent) { var pick = teachers.filter(function (t) { return coverLessons(t.id, di).length; })[0]; absent = pick ? pick.id : (teachers[0] ? teachers[0].id : ""); }
    var head = '<div class="page"><h3 class="sub-label">' + L("Teacher cover", "تغطية غياب المدرسين") + "</h3>" +
      '<p class="muted small">' + L("Pick the day and the teacher who is out. Every lesson they should have taught is listed with the teachers who are free at that period.", "اختار اليوم والمدرس الغايب. كل حصة كان المفروض يديها هتظهر مع المدرسين الفاضيين في نفس الحصة.") + "</p>" +
      '<section class="card"><div class="uf-grid">' +
      '<label>' + L("Day", "اليوم") + '<input type="date" value="' + esc(date) + '" data-cover-date></label>' +
      '<label>' + L("Absent teacher", "المدرس الغايب") + '<select class="select" data-cover-absent>' + teachers.map(function (t) {
        var n = di >= 0 ? coverLessons(t.id, di).length : 0;
        return '<option value="' + t.id + '"' + (String(t.id) === String(absent) ? " selected" : "") + ">" + esc(personName(t)) + (n ? " · " + n + " " + L("lessons", "حصة") : "") + "</option>";
      }).join("") + "</select></label></div></section>";
    if (di < 0) return head + '<p class="foot-note">' + L("No lessons on this day (Friday or Saturday).", "مفيش حصص في اليوم ده (الجمعة أو السبت).") + "</p></div>";
    var lessons = coverLessons(absent, di);
    var rows = lessons.map(function (ls) {
      var fg = fgById(ls.fgId), sub = subjectById(ls.subject);
      var busy = coverBusy(di, ls.period);
      var free = teachers.filter(function (t) { return String(t.id) !== String(absent) && !busy[String(t.id)]; });
      var cur = coverFor(date, absent, ls.period, ls.fgId);
      var opts = '<option value="">' + L("Not covered yet", "لسه مفيش تغطية") + "</option>" + free.map(function (t) {
        return '<option value="' + t.id + '"' + (cur && String(cur.coverId) === String(t.id) ? " selected" : "") + ">" + esc(personName(t)) + "</option>";
      }).join("");
      var pt = D.periods[ls.period - 1] || {};
      return '<section class="card"><div class="row plain" style="border:0;padding:0"><span class="row-main"><strong>' + L("Period", "الحصة") + " " + ls.period + " · " + esc(nm(fg || { en: ls.fgId, ar: ls.fgId })) + "</strong>" +
        '<span class="muted small">' + esc(nm(sub || { en: ls.subject, ar: ls.subject })) + " · " + esc((pt.start || "") + "–" + (pt.end || "")) + " · " + esc(ls.room || "") + "</span></span>" +
        (cur ? '<span class="chip chip-ok">' + L("Covered", "متغطية") + "</span>" : '<span class="chip chip-warn">' + L("Needs cover", "محتاجة تغطية") + "</span>") + "</div>" +
        '<form class="user-form" data-form="cover" data-date="' + esc(date) + '" data-teacher="' + esc(absent) + '" data-period="' + ls.period + '" data-fg="' + esc(ls.fgId) + '" data-subject="' + esc(ls.subject) + '">' +
        '<div class="uf-grid"><label>' + L("Covered by", "التغطية لمين") + '<select class="select" data-cover-f="coverId">' + opts + "</select></label></div>" +
        '<p class="form-err"></p><div class="tools"><button class="btn primary sm" type="submit">' + L("Save cover", "احفظ التغطية") + "</button>" +
        (cur ? '<button class="btn ghost sm" type="button" data-cover-del="' + cur.id + '">' + L("Clear", "امسح") + "</button>" : "") + "</div></form></section>";
    }).join("");
    var saved = (D.cover || []).filter(function (c) { return String(c.date) === String(date); });
    var savedRows = saved.map(function (c) {
      var t = staffById(c.teacherId), cv = staffById(c.coverId), fg = fgById(c.fgId);
      return '<div class="row plain"><span class="row-main"><strong>' + L("Period", "الحصة") + " " + esc(String(c.period)) + " · " + esc(fg ? nm(fg) : c.fgId) + "</strong>" +
        '<span class="muted small">' + esc(t ? personName(t) : c.teacherId) + " → " + esc(cv ? personName(cv) : c.coverId) + "</span></span>" +
        '<button class="btn ghost sm" data-cover-del="' + c.id + '">' + L("Clear", "امسح") + "</button></div>";
    }).join("");
    return head +
      (lessons.length ? rows : '<p class="foot-note">' + L("This teacher has no lessons on that day.", "المدرس ده ملهوش حصص في اليوم ده.") + "</p>") +
      '<h3 class="sub-label">' + L("Cover saved for this day", "التغطيات المسجلة في اليوم ده") + " (" + saved.length + ")</h3>" +
      '<div class="list">' + (savedRows || '<p class="foot-note">' + L("Nothing saved yet.", "مفيش حاجة متسجلة لسه.") + "</p>") + "</div></div>";
  }
  function saveCover(form) {
    var sel = form.querySelector("[data-cover-f=coverId]");
    var err = form.querySelector(".form-err");
    var coverId = sel ? sel.value : "";
    if (!coverId) { if (err) err.textContent = L("Pick the teacher who covers it.", "اختار المدرس اللي هيغطي."); return; }
    apiPost({ action: "coverSave", date: form.getAttribute("data-date"), teacherId: form.getAttribute("data-teacher"), period: Number(form.getAttribute("data-period")), fgId: form.getAttribute("data-fg"), subjectId: form.getAttribute("data-subject"), coverId: coverId })
      .then(function (res) {
        if (res && res.ok && res.result) refreshSimple(["cover"], function () { toast(L("Cover saved.", "التغطية اتحفظت.")); });
        else if (err) err.textContent = L("Could not save.", "مش قادر يحفظ.");
      }).catch(function () { if (err) err.textContent = L("Could not save.", "مش قادر يحفظ."); });
  }

  /* ---------- homework ---------- */
  function hwById(id) { return (D.homework || []).filter(function (h) { return String(h.id) === String(id); })[0] || null; }
  function hwSubsFor(id) { return (D.homeworkSubs || []).filter(function (s) { return String(s.homeworkId) === String(id); }); }
  function hwSubFor(hid, sid) { var l = hwSubsFor(hid).filter(function (s) { return String(s.studentId) === String(sid); }); return l[0] || null; }
  function hwKids(classId) { return (D.students || []).filter(function (s) { return String(s.formGroup) === String(classId); }).sort(function (a, b) { return personName(a) < personName(b) ? -1 : 1; }); }
  function hwStatusText(s) {
    if (!s) return L("Not handed in", "ما سلّمش");
    if (String(s.status) === "marked") return L("Marked", "اتصحح");
    if (String(s.status) === "late") return L("Late", "متأخر");
    return L("Handed in", "سلّم");
  }
  function hwChip(s) {
    var cls = !s ? "chip-warn" : (String(s.status) === "marked" ? "chip-ok" : (String(s.status) === "late" ? "chip-warn" : "chip-brand"));
    return '<span class="chip ' + cls + '">' + hwStatusText(s) + "</span>";
  }
  function hwMarkText(h, s) {
    if (!s || s.mark === "" || s.mark == null) return "";
    return String(s.mark) + (h && Number(h.maxMark) ? " / " + h.maxMark : "");
  }
  function hwPupilScreen() {
    var st = studentById(session.personId);
    var cls = st ? String(st.formGroup) : "";
    var list = (D.homework || []).filter(function (h) { return !cls || String(h.classId) === cls; })
      .sort(function (a, b) { return String(a.due || a.date) < String(b.due || b.date) ? 1 : -1; });
    var rows = list.map(function (h) {
      var sub = subjectById(h.subjectId);
      var s = hwSubFor(h.id, session.personId);
      var open = String(ui.hwOpen || "") === String(h.id);
      var body = "";
      if (s && s.text) body += '<span class="muted small">' + esc(s.text) + "</span>";
      if (s && String(s.status) === "marked") body += '<span class="muted small">' + L("Mark", "الدرجة") + ": <strong>" + esc(hwMarkText(h, s) || "-") + "</strong>" + (s.comment ? " · " + esc(s.comment) : "") + "</span>";
      var done = s && String(s.status) === "marked";
      var action = done ? "" : '<button class="btn ghost sm" data-hw-open="' + h.id + '">' + (open ? L("Cancel", "إلغاء") : (s ? L("Change what I sent", "عدّل اللي بعتّه") : L("Hand in", "سلّم"))) + "</button>";
      var form = open ? '<form class="user-form" data-form="hwsub" data-hw="' + h.id + '">' +
        '<label>' + L("What I did", "اللي عملته") + '<input data-hw-text value="' + esc(s ? s.text : "") + '"></label>' +
        '<p class="form-err" id="hwsubErr"></p><div class="tools"><button class="btn primary sm" type="submit">' + L("Send", "ابعت") + "</button></div></form>" : "";
      return '<div class="row plain"><span class="subj-badge">' + esc((sub && sub.short) || "•") + "</span>" +
        '<span class="row-main"><strong>' + esc(h.title) + "</strong>" +
        '<span class="muted small">' + esc(nm(sub || { en: h.subjectId, ar: h.subjectId })) + " · " + L("Due", "التسليم") + " " + esc(h.due || h.date || "-") + "</span>" +
        (h.details ? '<span class="muted small">' + esc(h.details) + "</span>" : "") + body + "</span>" +
        hwChip(s) + action + "</div>" + (form ? '<div class="row plain">' + form + "</div>" : "");
    }).join("");
    return '<div class="page"><h3 class="sub-label">' + L("Homework", "الواجب") + "</h3>" +
      '<p class="muted small">' + L("Your class homework, nearest due date first. Hand it in here and the teacher marks it.", "واجب فصلك، الأقرب تسليمًا الأول. سلّمه هنا والمدرس يديك درجة.") + "</p>" +
      '<div class="list">' + (rows || '<p class="foot-note">' + L("No homework yet.", "مفيش واجب لسه.") + "</p>") + "</div></div>";
  }
  function homeworkScreen(id) {
    if (isPupilRole()) return hwPupilScreen();
    if (id) {
      var h = hwById(id);
      if (!h) return '<div class="page"><p class="empty">' + L("Homework not found.", "الواجب مش موجود.") + "</p></div>";
      var fg = fgById(h.classId), subj = subjectById(h.subjectId);
      var kids = hwKids(h.classId);
      var missing = kids.filter(function (k) { return !hwSubFor(h.id, k.id); });
      var handed = kids.length - missing.length;
      var maxM = Number(h.maxMark) || 100;
      var kidRows = kids.map(function (k) {
        var s = hwSubFor(h.id, k.id);
        var mk = s && s.mark !== "" && s.mark != null ? String(s.mark) : "";
        var cm = s ? String(s.comment || "") : "";
        return '<section class="card"><div class="row plain" style="border:0;padding:0"><span class="row-main"><strong>' + esc(personName(k)) + "</strong>" +
          '<span class="muted small">' + (s && s.text ? esc(s.text) + " · " : "") + (s && s.submittedAt ? esc(s.submittedAt) : "") + "</span></span>" + hwChip(s) + "</div>" +
          '<div class="hw-line"><input class="hw-mark" data-hw-mark-input="' + h.id + "|" + k.id + '" type="number" min="0" max="' + maxM + '" value="' + esc(mk) + '" placeholder="' + L("Mark", "درجة") + '">' +
          '<input class="hw-comment" data-hw-comment-input="' + h.id + "|" + k.id + '" value="' + esc(cm) + '" placeholder="' + L("Comment", "تعليق") + '">' +
          '<button class="btn primary sm" data-hw-mark="' + h.id + "|" + k.id + '">' + L("Save", "احفظ") + "</button></div></section>";
      }).join("");
      return '<div class="page">' +
        '<div class="no-print tools"><a class="btn ghost" href="#/homework">' + L("All homework", "كل الواجب") + "</a>" +
        '<button class="btn ghost" data-hw-del="' + h.id + '">' + L("Delete", "حذف") + "</button></div>" +
        '<section class="card"><h3 class="sub-label">' + esc(h.title) + "</h3>" +
        '<div class="rcpt-row"><span>' + L("Class", "الفصل") + "</span><strong>" + esc(fg ? nm(fg) : h.classId) + "</strong></div>" +
        '<div class="rcpt-row"><span>' + L("Subject", "المادة") + "</span><strong>" + esc(nm(subj || { en: h.subjectId, ar: h.subjectId })) + "</strong></div>" +
        '<div class="rcpt-row"><span>' + L("Lesson date", "تاريخ الحصة") + "</span><strong>" + esc(h.date || "-") + "</strong></div>" +
        '<div class="rcpt-row"><span>' + L("Due", "التسليم") + "</span><strong>" + esc(h.due || "-") + "</strong></div>" +
        '<div class="rcpt-row"><span>' + L("Full mark", "الدرجة من") + "</span><strong>" + maxM + "</strong></div>" +
        '<div class="rcpt-row"><span>' + L("Handed in", "سلّموا") + "</span><strong>" + handed + " / " + kids.length + "</strong></div>" +
        (h.details ? '<p class="body-text">' + esc(h.details) + "</p>" : "") + "</section>" +
        '<section class="card"><h3 class="sub-label">' + L("Follow up", "متابعة") + " · " + missing.length + "</h3>" +
        (missing.length ? '<p class="body-text">' + esc(missing.map(function (k) { return personName(k); }).join(", ")) + "</p>" : '<p class="muted small">' + L("Everyone has handed it in.", "الكل سلّم.") + "</p>") + "</section>" +
        '<h3 class="sub-label">' + L("Class list", "قائمة الفصل") + " (" + kids.length + ")</h3>" +
        (kidRows || '<p class="foot-note">' + L("No students in this class.", "مفيش طلبة في الفصل.") + "</p>") + "</div>";
    }
    var list = (D.homework || []).slice().sort(function (a, b) { return String(a.date || "") < String(b.date || "") ? 1 : -1; });
    var rows = list.map(function (h) {
      var fg = fgById(h.classId), subj = subjectById(h.subjectId);
      var kids = hwKids(h.classId);
      var handed = kids.filter(function (k) { return !!hwSubFor(h.id, k.id); }).length;
      return '<div class="row plain"><span class="subj-badge">' + esc((subj && subj.short) || "•") + "</span>" +
        '<span class="row-main"><a href="#/homework/' + h.id + '"><strong>' + esc(h.title) + "</strong></a>" +
        '<span class="muted small">' + esc(fg ? nm(fg) : h.classId) + " · " + esc(nm(subj || { en: h.subjectId, ar: h.subjectId })) + " · " + L("Due", "التسليم") + " " + esc(h.due || h.date || "-") + " · " + handed + "/" + kids.length + " " + esc(L("handed in", "سلّم")) + "</span></span>" +
        '<a class="btn ghost sm" href="#/homework/' + h.id + '">' + L("Open", "افتح") + "</a></div>";
    }).join("");
    var classOpts = (D.formGroups || []).map(function (f) { return '<option value="' + f.id + '">' + esc(nm(f)) + "</option>"; }).join("");
    var subjOpts = (D.subjects || []).map(function (s) { return '<option value="' + s.id + '">' + esc(nm(s)) + "</option>"; }).join("");
    var todayStr = new Date().toISOString().slice(0, 10);
    var form = '<section class="card"><h3 class="sub-label">' + L("Set homework", "اكتب واجب") + "</h3>" +
      '<form class="user-form" data-form="hw"><div class="uf-grid">' +
      '<label>' + L("Class", "الفصل") + '<select class="select" data-hw-f="classId">' + classOpts + "</select></label>" +
      '<label>' + L("Subject", "المادة") + '<select class="select" data-hw-f="subjectId">' + subjOpts + "</select></label>" +
      '<label>' + L("Lesson date", "تاريخ الحصة") + '<input data-hw-f="date" type="date" value="' + todayStr + '"></label>' +
      '<label>' + L("Due", "التسليم") + '<input data-hw-f="due" type="date"></label>' +
      '<label>' + L("Full mark", "الدرجة من") + '<input data-hw-f="maxMark" type="number" min="0" max="100" value="10"></label>' +
      '<label>' + L("Title", "العنوان") + '<input data-hw-f="title"></label></div>' +
      '<label style="display:block;margin-top:8px">' + L("Details", "التفاصيل") + '<input data-hw-f="details"></label>' +
      '<p class="form-err" id="hwErr"></p><div class="tools"><button class="btn primary" type="submit">' + L("Save homework", "احفظ الواجب") + "</button></div></form></section>";
    return '<div class="page"><h3 class="sub-label">' + L("Homework", "الواجب") + "</h3>" +
      '<p class="muted small">' + L("Homework is set per lesson. Open one to see who handed in, mark it, and follow up the missing.", "الواجب بيتكتب لكل حصة. افتحه تشوف مين سلّم، تديه درجة، وتتابع اللي ما سلّمش.") + "</p>" +
      '<div class="list">' + (rows || '<p class="foot-note">' + L("No homework yet.", "مفيش واجب لسه.") + "</p>") + "</div>" + form + "</div>";
  }
  function saveHomework(form) {
    var v = function (k) { var el = form.querySelector("[data-hw-f=" + k + "]"); return el ? el.value : ""; };
    var err = document.getElementById("hwErr");
    if (!String(v("title")).trim()) { if (err) err.textContent = L("Title is required.", "العنوان مطلوب."); return; }
    apiPost({ action: "hwSave", classId: v("classId"), subjectId: v("subjectId"), date: v("date"), due: v("due"), title: v("title"), details: v("details"), maxMark: Number(v("maxMark")) || 0, teacherId: session.personId || "" })
      .then(function (res) {
        if (res && res.ok && res.result) refreshSimple(["homework"], function () { toast(L("Homework saved.", "الواجب اتحفظ.")); });
        else if (err) err.textContent = L("Could not save.", "مش قادر يحفظ.");
      }).catch(function () { if (err) err.textContent = L("Could not save.", "مش قادر يحفظ."); });
  }
  function saveHwSubmission(form) {
    var t = form.querySelector("[data-hw-text]");
    var err = document.getElementById("hwsubErr");
    apiPost({ action: "hwSubmit", homeworkId: form.getAttribute("data-hw"), text: t ? t.value : "" })
      .then(function (res) {
        if (res && res.ok) { ui.hwOpen = null; refreshSimple(["homeworkSubs"], function () { toast(L("Handed in.", "اتسلّم.")); }); }
        else if (err) err.textContent = L("Could not send.", "مش قادر يبعت.");
      }).catch(function () { if (err) err.textContent = L("Could not send.", "مش قادر يبعت."); });
  }

  /* ---------- audit log ---------- */
  var AUDIT_LABEL = {
    feeSave: ["Fee saved", "حفظ رسم"], feeDelete: ["Fee deleted", "حذف رسم"],
    paymentSave: ["Payment recorded", "تسجيل دفعة"], paymentDelete: ["Payment deleted", "حذف دفعة"],
    installmentSave: ["Instalment saved", "حفظ قسط"], discountSave: ["Discount saved", "حفظ خصم"],
    userSave: ["Account saved", "حفظ حساب"], userStatus: ["Account status changed", "تغيير حالة حساب"],
    userPassword: ["Password reset", "تغيير باسورد"], schoolSave: ["School profile saved", "حفظ بيانات المدرسة"],
    busSave: ["Bus route saved", "حفظ خط أتوبيس"], busDelete: ["Bus route deleted", "حذف خط أتوبيس"],
    stopSave: ["Bus stop saved", "حفظ موقف"], stopDelete: ["Bus stop deleted", "حذف موقف"],
    riderSave: ["Student added to bus", "إضافة طالب للأتوبيس"], riderDelete: ["Student removed from bus", "إزالة طالب من الأتوبيس"],
    reportSave: ["Term report comment saved", "حفظ تعليق تقرير الترم"],
    choiceSave: ["Subject choice saved", "حفظ اختيار مادة"], choiceStatus: ["Subject choice approved or rejected", "قبول أو رفض اختيار مادة"],
    examSave: ["Exam entry saved", "حفظ بيانات امتحان"],
    attendance: ["Attendance saved", "حفظ حضور"], mark: ["Mark saved", "حفظ درجة"],
    behaviourSave: ["Behaviour note saved", "حفظ ملاحظة سلوك"], needSave: ["Support plan saved", "حفظ خطة دعم"],
    libraryLoan: ["Item loaned", "إعارة"], libraryReturn: ["Item returned", "إرجاع"],
    resourceSave: ["Resource saved", "حفظ مصدر"], activitySave: ["Activity saved", "حفظ نشاط"],
    plan: ["Lesson plan saved", "حفظ خطة درس"], message: ["Message sent", "إرسال رسالة"],
    assessSave: ["Assessment saved", "حفظ تقييم"], rubricSave: ["Rubric saved", "حفظ معيار"],
    crowdSave: ["Peer assessment saved", "حفظ تقييم جماعي"], dataReqDecide: ["Data change approved or rejected", "قبول أو رفض تعديل بيانات"],
    applyStatus: ["Application accepted or rejected", "قبول أو رفض طلب"], appDelete: ["Application deleted", "حذف طلب"],
    permsSave: ["Permissions saved", "حفظ الصلاحيات"], houseSave: ["House saved", "حفظ بيت"],
    fgSave: ["Form group saved", "حفظ فصل"], subjectSave: ["Subject saved", "حفظ مادة"]
  };
  function auditLabel(a) { var m = AUDIT_LABEL[a]; return m ? L(m[0], m[1]) : String(a || ""); }

  function auditScreen() {
    if (session.role !== "admin") return '<div class="page"><p class="empty">' + L("Admins only.", "للإدارة بس.") + "</p></div>";
    var rows = (D.audit || []).map(function (a) {
      return '<div class="row plain"><span class="row-main"><strong>' + esc(auditLabel(a.action)) + "</strong>" +
        '<span class="muted small">' + esc(fmtWhen(a.when)) + " · " + esc(a.user || "") + " (" + esc(a.role || "") + ")" + (a.target ? " · " + esc(a.target) : "") + (a.note ? " · " + esc(a.note) : "") + "</span></span></div>";
    }).join("");
    return '<div class="page"><h3 class="sub-label">' + L("Audit log", "سجل التغييرات") + "</h3>" +
      '<p class="muted small">' + L("The last 200 changes saved by staff accounts, newest first.", "آخر 200 تغيير اتحفظ من حسابات الموظفين، الأحدث الأول.") + "</p>" +
      '<div class="list">' + (rows || '<p class="foot-note">' + L("Nothing logged yet.", "مفيش تغييرات مسجلة لسه.") + "</p>") + "</div></div>";
  }

  /* ---------- finance ---------- */
  var FEE_METHODS = [["cash", "Cash", "كاش"], ["card", "Card", "فيزا"], ["wallet", "Wallet", "محفظة"], ["transfer", "Transfer", "تحويل"]];
  function feeList() { return (D.fees || []).slice().sort(function (x, y) { return x.due < y.due ? -1 : 1; }); }
  function feeApplies(f, s) {
    if (!s) return false;
    if (f.audience === "student") return String(f.audienceId) === String(s.id);
    if (f.audience === "fg") return String(f.audienceId) === String(s.formGroup);
    return true;
  }
  function feeStudents(f) { return D.students.filter(function (s) { return feeApplies(f, s); }); }
  function feePaid(fid, sid) {
    var t = 0;
    (D.payments || []).forEach(function (p) { if (String(p.feeId) === String(fid) && String(p.studentId) === String(sid)) t += Number(p.amount) || 0; });
    return t;
  }
  function studentFees(sid) {
    var s = studentById(sid);
    return feeList().filter(function (f) { return feeApplies(f, s); });
  }
  function money(n) { return (Number(n) || 0).toLocaleString("en-US"); }

  /* discounts */
  function discApplies(d, s, f) {
    if (!s) return false;
    if (d.feeId && String(d.feeId) !== String(f.id)) return false;
    if (d.audience === "student") return String(d.audienceId) === String(s.id);
    if (d.audience === "fg") return String(d.audienceId) === String(s.formGroup);
    if (d.audience === "sibling") return String(s.last ? s.last.en : "") === String(d.audienceId || "");
    return true;
  }
  function feeDiscount(sid, f) {
    var s = studentById(sid), pct = 0, amt = 0, names = [];
    (D.discounts || []).forEach(function (d) {
      if (!discApplies(d, s, f)) return;
      if (d.type === "percent") pct += Number(d.value) || 0;
      else amt += Number(d.value) || 0;
      names.push(d.name);
    });
    var base = Number(f.amount) || 0;
    var value = Math.round(base * Math.min(pct, 100) / 100) + amt;
    if (value > base) value = base;
    return { value: value, pct: pct, amount: amt, names: names };
  }
  function feeNet(sid, f) { return Math.max(0, (Number(f.amount) || 0) - feeDiscount(sid, f).value); }

  /* installments */
  function feeInsts(f) {
    var rows = (D.feeInstallments || []).filter(function (x) { return String(x.feeId) === String(f.id); })
      .sort(function (x, y) { return x.seq - y.seq; });
    if (!rows.length) return [{ id: f.id + "-1", feeId: f.id, seq: 1, label: L("Full amount", "المبلغ كامل"), due: f.due, amount: Number(f.amount) || 0 }];
    return rows;
  }
  function instStatus(sid, f) {
    var net = feeNet(sid, f), paid = feePaid(f.id, sid);
    var rows = feeInsts(f), scale = net / ((Number(f.amount) || 0) || 1), pool = paid, out = [];
    rows.forEach(function (it) {
      var want = Math.round((Number(it.amount) || 0) * scale);
      var got = Math.min(pool, want);
      pool -= got;
      var left = want - got;
      var status = left <= 0 ? "paid" : (got > 0 ? "part" : (it.due && it.due < todayISO() ? "overdue" : "due"));
      out.push({ inst: it, want: want, paid: got, left: left, status: status });
    });
    return out;
  }
  function feeLate(sid, f) {
    var lf = Number(f.lateFee) || 0;
    if (!lf) return 0;
    var grace = Number(f.lateDays) || 0;
    var due = f.due ? new Date(f.due + "T00:00:00") : null;
    if (!due) return 0;
    due.setDate(due.getDate() + grace);
    var today = new Date(todayISO() + "T00:00:00");
    if (today <= due) return 0;
    return (feeNet(sid, f) - feePaid(f.id, sid)) > 0 ? lf : 0;
  }
  function studentBalance(sid) {
    var due = 0, paid = 0, late = 0, disc = 0;
    studentFees(sid).forEach(function (f) {
      due += Number(f.amount) || 0;
      disc += feeDiscount(sid, f).value;
      late += feeLate(sid, f);
      paid += feePaid(f.id, sid);
    });
    return { due: due, paid: paid, discount: disc, late: late, balance: due - disc + late - paid };
  }
  function feeTotals() {
    var billed = 0, collected = 0, late = 0, disc = 0;
    feeList().forEach(function (f) {
      feeStudents(f).forEach(function (s) {
        billed += Number(f.amount) || 0;
        disc += feeDiscount(s.id, f).value;
        late += feeLate(s.id, f);
        collected += feePaid(f.id, s.id);
      });
    });
    return { billed: billed, collected: collected, discount: disc, late: late, outstanding: billed - disc + late - collected };
  }
  function instChips(sid, f) {
    var st = instStatus(sid, f);
    if (st.length === 1 && !(D.feeInstallments || []).length) return "";
    return '<div class="inst-line">' + st.map(function (x) {
      var cls = x.status === "paid" ? "chip-brand" : (x.status === "part" ? "chip-quiet" : (x.status === "overdue" ? "" : "chip-quiet"));
      return '<span class="chip ' + cls + '">' + esc(x.inst.label || ("#" + x.inst.seq)) + " · " + (x.status === "paid" ? L("paid", "مدفوع") : x.status === "part" ? L("part", "جزئي") : x.status === "overdue" ? L("overdue", "متأخر") : L("due", "مستحق")) + "</span>";
    }).join("") + "</div>";
  }
  function receiptScreen(pid) {
    var p = (D.payments || []).filter(function (x) { return x.id === pid; })[0];
    if (!p) return '<div class="page"><p class="empty">' + L("Receipt not found.", "الإيصال مش موجود.") + "</p></div>";
    var st = studentById(p.studentId), fee = feeList().filter(function (f) { return f.id === p.feeId; })[0];
    var mth = FEE_METHODS.filter(function (m) { return m[0] === p.method; })[0];
    var disc = fee && st ? feeDiscount(st.id, fee) : { value: 0 };
    return '<div class="page receipt-page"><div class="no-print tools"><button class="btn primary" data-print="1">' + L("Print receipt", "طباعة الإيصال") + "</button></div>" +
      '<section class="card receipt-card"><div class="rcpt-top"><div><h2>' + esc(L(D.school.nameEn, D.school.nameAr)) + "</h2>" +
      '<p class="muted small">' + L("Fee receipt", "إيصال سداد رسوم") + "</p></div><div class=\"logo\">IG</div></div>" +
      '<div class="rcpt-row"><span>' + L("Receipt no.", "رقم الإيصال") + "</span><strong>" + esc(p.receipt || p.id) + "</strong></div>" +
      '<div class="rcpt-row"><span>' + L("Date", "التاريخ") + "</span><strong>" + esc(p.date) + "</strong></div>" +
      '<div class="rcpt-row"><span>' + L("Student", "الطالب") + "</span><strong>" + esc(st ? personName(st) : p.studentId) + "</strong></div>" +
      '<div class="rcpt-row"><span>' + L("Fee", "الرسم") + "</span><strong>" + esc(fee ? fee.name : "") + "</strong></div>" +
      (fee ? '<div class="rcpt-row"><span>' + L("Fee amount", "قيمة الرسم") + "</span><strong>" + money(fee.amount) + " " + L("EGP", "ج.م") + "</strong></div>" : "") +
      (disc.value > 0 ? '<div class="rcpt-row"><span>' + L("Discount", "الخصم") + "</span><strong>-" + money(disc.value) + " " + L("EGP", "ج.م") + "</strong></div>" : "") +
      '<div class="rcpt-row"><span>' + L("Method", "طريقة الدفع") + "</span><strong>" + esc(mth ? L(mth[1], mth[2]) : p.method) + "</strong></div>" +
      '<div class="rcpt-row"><span>' + L("Amount paid", "المبلغ المدفوع") + '</span><span class="rcpt-amount">' + money(p.amount) + " " + L("EGP", "ج.م") + "</span></div>" +
      '<div class="rcpt-sign"><div>' + L("Parent / guardian", "ولي الأمر") + "</div><div>" + L("School stamp", "ختم المدرسة") + "</div></div>" +
      "</section></div>";
  }
  function financeScreen(id) {
    var pupil = isPupilRole();
    var me = pupil ? studentById(session.personId) : null;
    if (pupil) {
      var bal = studentBalance(me.id);
      var rows = studentFees(me.id).map(function (f) {
        var d = feeDiscount(me.id, f), net = feeNet(me.id, f), paid = feePaid(f.id, me.id), lf = feeLate(me.id, f);
        var left = net + lf - paid;
        return '<div class="row plain"><span class="row-main"><strong>' + esc(f.name) + "</strong>" +
          '<span class="muted small">' + esc(f.term || "") + " · " + L("due", "الاستحقاق") + " " + esc(f.due || "") +
          (d.value > 0 ? " · " + L("discount", "خصم") + " " + money(d.value) : "") +
          (lf > 0 ? " · " + L("late fee", "غرامة تأخير") + " " + money(lf) : "") + "</span></span>" +
          '<span class="chip ' + (left > 0 ? "" : "chip-brand") + '">' + (left > 0 ? money(left) + " " + L("due", "مستحق") : L("Paid", "مسدد")) + "</span></div>" +
          instChips(me.id, f);
      }).join("");
      var pays = (D.payments || []).filter(function (p) { return String(p.studentId) === String(me.id); }).map(function (p) {
        return '<div class="row plain"><span class="row-main"><strong>' + money(p.amount) + " " + L("EGP", "ج.م") + "</strong>" +
          '<span class="muted small">' + esc(p.date) + " · " + esc(p.receipt || "") + "</span></span>" +
          '<button class="btn ghost sm" data-fee-rcpt="' + p.id + '">' + L("Receipt", "إيصال") + "</button></div>";
      }).join("");
      return '<div class="page"><section class="card"><h2>' + L("Fees", "الرسوم") + "</h2>" +
        '<div class="summary"><div class="card"><div class="k">' + L("Billed", "المطلوب") + '</div><div class="v">' + money(bal.due - bal.discount) + '</div></div>' +
        '<div class="card"><div class="k">' + L("Paid", "المدفوع") + '</div><div class="v">' + money(bal.paid) + '</div></div>' +
        '<div class="card"><div class="k">' + L("Balance", "الباقي") + '</div><div class="v">' + money(bal.balance) + "</div></div></div>" +
        (bal.late > 0 ? '<p class="muted small">' + L("Includes a late fee of", "شامل غرامة تأخير") + " " + money(bal.late) + " " + L("EGP", "ج.م") + "</p>" : "") +
        "</section>" +
        '<h3 class="sub-label">' + L("Your fees", "رسومك") + "</h3>" +
        '<div class="list">' + (rows || '<p class="foot-note">' + L("No fees yet.", "مفيش رسوم لسه.") + "</p>") + "</div>" +
        '<h3 class="sub-label">' + L("Payments", "المدفوعات") + "</h3>" +
        '<div class="list">' + (pays || '<p class="foot-note">' + L("No payments yet.", "مفيش مدفوعات لسه.") + "</p>") + "</div></div>";
    }
    if (id) {
      var f = feeList().filter(function (x) { return x.id === id; })[0];
      if (!f) return '<div class="page"><p class="empty">' + L("Fee not found.", "الرسم مش موجود.") + "</p></div>";
      var kids = feeStudents(f);
      var rows2 = kids.map(function (k) {
        var net = feeNet(k.id, f), paid = feePaid(f.id, k.id), lf = feeLate(k.id, f), d = feeDiscount(k.id, f);
        var left = net + lf - paid;
        return '<div class="row plain"><span class="avatar sm">' + initials(k) + "</span>" +
          '<span class="row-main"><strong>' + esc(personName(k)) + "</strong>" +
          '<span class="muted small">' + L("paid", "مدفوع") + " " + money(paid) + " / " + money(net) +
          (d.value > 0 ? " · " + L("discount", "خصم") + " " + money(d.value) : "") +
          (lf > 0 ? " · " + L("late fee", "غرامة") + " " + money(lf) : "") + "</span>" + instChips(k.id, f) + "</span>" +
          '<span class="chip ' + (left > 0 ? "" : "chip-brand") + '">' + (left > 0 ? money(left) : L("Paid", "مسدد")) + "</span>" +
          '<a class="btn ghost sm" href="#/account/' + k.id + '">' + L("Account", "الحساب") + "</a></div>";
      }).join("");
      var pays2 = (D.payments || []).filter(function (p) { return String(p.feeId) === String(f.id); })
        .sort(function (x, y) { return x.date < y.date ? 1 : -1; })
        .map(function (p) {
          var st = studentById(p.studentId);
          return '<div class="row plain"><span class="row-main"><strong>' + esc(st ? personName(st) : p.studentId) + "</strong>" +
            '<span class="muted small">' + esc(p.date) + " · " + esc(p.method) + " · " + esc(p.receipt || "") + "</span></span>" +
            '<span class="chip chip-brand">' + money(p.amount) + "</span>" +
            '<button class="btn ghost sm" data-fee-rcpt="' + p.id + '">' + L("Receipt", "إيصال") + "</button>" +
            '<button class="btn ghost sm" data-pay-del="' + p.id + '">' + L("Delete", "حذف") + "</button></div>";
        }).join("");
      var instRows = feeInsts(f).map(function (it) {
        return '<div class="row plain"><span class="row-main"><strong>' + esc(it.label || ("#" + it.seq)) + "</strong>" +
          '<span class="muted small">' + L("due", "الاستحقاق") + " " + esc(it.due || "") + "</span></span>" +
          '<span class="chip chip-quiet">' + money(it.amount) + "</span></div>";
      }).join("");
      var hasInst = (D.feeInstallments || []).some(function (x) { return String(x.feeId) === String(f.id); });
      var instForm = '<section class="card"><h3 class="sub-label">' + L("Installments", "الأقساط") + "</h3>" +
        '<div class="list">' + instRows + "</div>" +
        '<form class="user-form" data-form="installments" data-fee="' + f.id + '"><div class="uf-grid">' +
        '<label>' + L("Number of installments", "عدد الأقساط") + '<input data-inst-f="count" type="number" min="1" max="12" value="3"></label>' +
        '<label>' + L("First due date", "تاريخ أول قسط") + '<input data-inst-f="firstDue" type="date" value="' + (f.due || todayISO()) + '"></label>' +
        '<label>' + L("Every (days)", "كل (أيام)") + '<input data-inst-f="interval" type="number" min="1" max="365" value="90"></label></div>' +
        '<div class="tools"><button class="btn ghost sm" type="submit">' + L("Build schedule", "تكوين جدول الأقساط") + "</button>" +
        (hasInst ? '<button class="btn ghost sm" type="button" data-inst-clear="' + f.id + '">' + L("Clear schedule", "إلغاء الأقساط") + "</button>" : "") + "</div></form></section>";
      var discRows = (D.discounts || []).filter(function (d) { return !d.feeId || String(d.feeId) === String(f.id); }).map(function (d) {
        return '<div class="row plain"><span class="row-main"><strong>' + esc(d.name) + "</strong>" +
          '<span class="muted small">' + (d.type === "percent" ? d.value + "%" : money(d.value) + " " + L("EGP", "ج.م")) + " · " + esc(d.audience) + "</span></span>" +
          '<button class="btn ghost sm" data-disc-del="' + d.id + '">' + L("Delete", "حذف") + "</button></div>";
      }).join("");
      var discForm = '<section class="card"><h3 class="sub-label">' + L("Discounts", "الخصومات") + "</h3>" +
        '<div class="list">' + (discRows || '<p class="foot-note">' + L("No discounts yet.", "مفيش خصومات لسه.") + "</p>") + "</div>" +
        '<form class="user-form" data-form="discount" data-fee="' + f.id + '"><div class="uf-grid">' +
        '<label>' + L("Name", "الاسم") + '<input data-disc-f="name" placeholder="' + esc(L("Sibling discount", "خصم أشقاء")) + '"></label>' +
        '<label>' + L("Type", "النوع") + '<select class="select" data-disc-f="type"><option value="percent">' + L("Percent %", "نسبة %") + '</option><option value="amount">' + L("Fixed amount", "مبلغ ثابت") + "</option></select></label>" +
        '<label>' + L("Value", "القيمة") + '<input data-disc-f="value" type="number" min="1" value="10"></label>' +
        '<label>' + L("Applies to", "يُطبّق على") + '<select class="select" data-disc-f="audience"><option value="all">' + L("All students", "كل الطلبة") + '</option>' +
        '<option value="fg">' + L("A form group", "فصل") + '</option><option value="student">' + L("One student", "طالب") + '</option><option value="sibling">' + L("A family (surname)", "عائلة (اسم العائلة)") + "</option></select></label></div>" +
        '<div class="uf-grid"><label>' + L("Target (form group / student / surname)", "الهدف (فصل / طالب / اسم العائلة)") +
        '<select class="select" data-disc-f="audienceId"><option value="">' + L("All", "الكل") + "</option>" +
        D.formGroups.map(function (g) { return '<option value="' + g.id + '">' + esc(nm(g)) + "</option>"; }).join("") +
        D.students.map(function (k) { return '<option value="' + k.id + '">' + esc(personName(k)) + "</option>"; }).join("") +
        D.students.map(function (k) { return k.last ? '<option value="' + esc(k.last.en) + '">' + L("Family", "عائلة") + ": " + esc(k.last.en) + "</option>" : ""; }).join("") +
        "</select></label></div>" +
        '<div class="tools"><button class="btn primary" type="submit">' + L("Add discount", "إضافة خصم") + "</button></div></form></section>";
      var form = '<section class="card"><h3 class="sub-label">' + L("Record a payment", "تسجيل دفعة") + "</h3>" +
        '<form class="user-form" data-form="payment" data-fee="' + f.id + '"><div class="uf-grid">' +
        '<label>' + L("Student", "الطالب") + '<select class="select" data-pay-f="studentId">' + kids.map(function (k) {
          var left = feeNet(k.id, f) + feeLate(k.id, f) - feePaid(f.id, k.id);
          return '<option value="' + k.id + '">' + esc(personName(k)) + " · " + L("due", "مستحق") + " " + money(left) + "</option>";
        }).join("") + "</select></label>" +
        '<label>' + L("Amount", "المبلغ") + '<input data-pay-f="amount" type="number" min="1" value="' + (Number(f.amount) || 0) + '"></label>' +
        '<label>' + L("Method", "طريقة الدفع") + '<select class="select" data-pay-f="method">' + FEE_METHODS.map(function (m) {
          return '<option value="' + m[0] + '">' + L(m[1], m[2]) + "</option>";
        }).join("") + "</select></label>" +
        '<label>' + L("Date", "التاريخ") + '<input data-pay-f="date" type="date" value="' + todayISO() + '"></label></div>' +
        '<p class="form-err" id="payErr"></p><div class="tools"><button class="btn primary" type="submit">' + L("Save payment", "حفظ الدفعة") + "</button></div></form></section>";
      return '<div class="page"><a class="back" href="#/finance">' + icon("chevron", "back-ic") + L("Finance", "المالية") + "</a>" +
        '<section class="card"><h2>' + esc(f.name) + "</h2><p class=\"muted small\">" + esc(f.type || "") + " · " + money(f.amount) + " " + L("EGP", "ج.م") +
        " · " + L("due", "الاستحقاق") + " " + esc(f.due || "") + " · " + kids.length + " " + L("students", "طالب") +
        (Number(f.lateFee) ? " · " + L("late fee", "غرامة تأخير") + " " + money(f.lateFee) + " " + L("after", "بعد") + " " + (Number(f.lateDays) || 0) + " " + L("days", "يوم") : "") + "</p>" +
        '<div class="tools"><button class="btn ghost sm" data-fee-del="' + f.id + '">' + L("Delete fee", "حذف الرسم") + "</button></div></section>" +
        instForm + discForm +
        '<h3 class="sub-label">' + L("Students", "الطلبة") + "</h3>" +
        '<div class="list">' + (rows2 || '<p class="foot-note">' + L("No students in this fee.", "مفيش طلبة على الرسم ده.") + "</p>") + "</div>" +
        form +
        '<h3 class="sub-label">' + L("Payments", "المدفوعات") + "</h3>" +
        '<div class="list">' + (pays2 || '<p class="foot-note">' + L("No payments yet.", "مفيش مدفوعات لسه.") + "</p>") + "</div></div>";
    }
    var tot = feeTotals();
    var cards = feeList().map(function (f) {
      var kids = feeStudents(f), coll = 0;
      kids.forEach(function (k) { coll += feePaid(f.id, k.id); });
      return '<a class="dept-card" href="#/finance/' + f.id + '"><div class="dept-head"><strong>' + esc(f.name) + "</strong>" +
        '<span class="muted small">' + esc(f.due || "") + "</span></div>" +
        '<div class="dept-chips"><span class="chip chip-quiet">' + esc(f.type || "") + "</span><span class=\"chip chip-quiet\">" + kids.length + " " + L("students", "طالب") + "</span></div>" +
        '<div class="dept-stats"><span><b>' + money(f.amount) + "</b> " + L("each", "للفرد") + "</span><span><b>" + money(coll) + "</b> " + L("collected", "محصّل") + "</span></div></a>";
    }).join("");
    var owing = D.students.map(function (s) { var b = studentBalance(s.id); return { s: s, b: b }; })
      .filter(function (x) { return x.b.balance > 0; })
      .sort(function (x, y) { return y.b.balance - x.b.balance; })
      .slice(0, 8)
      .map(function (x) {
        return '<a class="row" href="#/account/' + x.s.id + '"><span class="avatar sm">' + initials(x.s) + "</span>" +
          '<span class="row-main"><strong>' + esc(personName(x.s)) + "</strong>" +
          '<span class="muted small">' + esc(nm(fgById(x.s.formGroup) || { en: "", ar: "" })) + " · " + L("paid", "مدفوع") + " " + money(x.b.paid) +
          (x.b.late > 0 ? " · " + L("late", "غرامة") + " " + money(x.b.late) : "") + "</span></span>" +
          '<span class="chip">' + money(x.b.balance) + "</span></a>";
      }).join("");
    var form2 = '<section class="card"><h3 class="sub-label">' + L("New fee", "رسم جديد") + "</h3>" +
      '<form class="user-form" data-form="fee"><div class="uf-grid">' +
      '<label>' + L("Name", "الاسم") + '<input data-fee-f="name" placeholder="' + esc(L("Term 2 tuition", "مصروفات الترم الثاني")) + '"></label>' +
      '<label>' + L("Type", "النوع") + '<select class="select" data-fee-f="type"><option value="tuition">' + L("Tuition", "دراسية") + '</option><option value="bus">' + L("Bus", "باص") + '</option><option value="activities">' + L("Activities", "أنشطة") + '</option><option value="exam">' + L("Exam entries", "رسوم امتحانات") + '</option><option value="other">' + L("Other", "أخرى") + "</option></select></label>" +
      '<label>' + L("Amount (EGP)", "المبلغ (ج.م)") + '<input data-fee-f="amount" type="number" min="1" value="1000"></label>' +
      '<label>' + L("Due date", "تاريخ الاستحقاق") + '<input data-fee-f="due" type="date" value="' + todayISO() + '"></label>' +
      '<label>' + L("Term", "الترم") + '<input data-fee-f="term" value="Term 2"></label>' +
      '<label>' + L("Late fee (EGP)", "غرامة تأخير (ج.م)") + '<input data-fee-f="lateFee" type="number" min="0" value="0"></label>' +
      '<label>' + L("Grace days", "أيام سماح") + '<input data-fee-f="lateDays" type="number" min="0" value="7"></label>' +
      '<label>' + L("Applies to", "يُطبّق على") + '<select class="select" data-fee-f="audience"><option value="all">' + L("All students", "كل الطلبة") + '</option>' +
      D.formGroups.map(function (g) { return '<option value="fg:' + g.id + '">' + esc(nm(g)) + "</option>"; }).join("") + "</select></label></div>" +
      '<p class="form-err" id="feeErr"></p><div class="tools"><button class="btn primary" type="submit">' + L("Create fee", "إنشاء الرسم") + "</button></div></form></section>";
    return '<div class="page"><section class="card"><h2>' + L("Finance", "المالية") + "</h2>" +
      '<div class="summary"><div class="card"><div class="k">' + L("Billed", "المطلوب") + '</div><div class="v">' + money(tot.billed - tot.discount) + '</div></div>' +
      '<div class="card"><div class="k">' + L("Collected", "المحصّل") + '</div><div class="v">' + money(tot.collected) + '</div></div>' +
      '<div class="card"><div class="k">' + L("Outstanding", "المتأخر") + '</div><div class="v">' + money(tot.outstanding) + "</div></div>" +
      (D.expenses ? '<div class="card"><div class="k">' + L("Expenses", "المصروفات") + '</div><div class="v">' + money(expenseTotal()) + "</div></div>" : "") + "</div>" +
      (tot.discount > 0 || tot.late > 0 ? '<p class="muted small">' + L("Discounts", "خصومات") + " " + money(tot.discount) + " · " + L("Late fees", "غرامات تأخير") + " " + money(tot.late) + "</p>" : "") +
      "</section>" +
      (cards ? '<div class="dept-grid">' + cards + "</div>" : '<p class="foot-note">' + L("No fees yet.", "مفيش رسوم لسه.") + "</p>") +
      (session.role === "admin" && D.expenses ? expensesCard() : "") +
      '<h3 class="sub-label">' + L("Chasing list", "قائمة المتأخرات") + "</h3>" +
      '<div class="list">' + (owing || '<p class="foot-note">' + L("Nothing outstanding.", "مفيش متأخرات.") + "</p>") + "</div>" +
      form2 + "</div>";
  }
  function saveFee(form) {
    var v = function (k) { var el = form.querySelector("[data-fee-f=" + k + "]"); return el ? el.value : ""; };
    var err = document.getElementById("feeErr");
    if (!String(v("name")).trim()) { if (err) err.textContent = L("Name is required.", "الاسم مطلوب."); return; }
    var aud = String(v("audience") || "all");
    var audType = aud === "all" ? "all" : "fg";
    var audId = aud === "all" ? "" : aud.split(":")[1];
    apiPost({ action: "feeSave", name: v("name"), type: v("type"), amount: Number(v("amount")) || 0, due: v("due"), term: v("term"), audience: audType, audienceId: audId, lateFee: Number(v("lateFee")) || 0, lateDays: Number(v("lateDays")) || 0 })
      .then(function (res) {
        if (res && res.ok && res.result) refreshSimple(["fees"], function () { toast(L("Fee created.", "الرسم اتعمل.")); });
        else if (err) err.textContent = L("Could not save.", "مش قادر يحفظ.");
      }).catch(function () { if (err) err.textContent = L("Could not save.", "مش قادر يحفظ."); });
  }
  function savePayment(form) {
    var feeId = form.getAttribute("data-fee");
    var v = function (k) { var el = form.querySelector("[data-pay-f=" + k + "]"); return el ? el.value : ""; };
    var err = document.getElementById("payErr");
    var amt = Number(v("amount")) || 0;
    if (amt <= 0) { if (err) err.textContent = L("Enter an amount.", "اكتب المبلغ."); return; }
    if (err) err.textContent = L("Saving...", "بيتحفظ...");
    apiPost({ action: "paymentSave", feeId: feeId, studentId: v("studentId"), amount: amt, method: v("method"), date: v("date") })
      .then(function (res) {
        if (res && res.ok && res.result) refreshSimple(["payments"], function () { toast(L("Payment saved.", "الدفعة اتحفظت.")); });
        else if (err) err.textContent = L("Could not save.", "مش قادر يحفظ.");
      }).catch(function () { if (err) err.textContent = L("Could not save.", "مش قادر يحفظ."); });
  }
  function saveInstallments(form) {
    var feeId = form.getAttribute("data-fee");
    var v = function (k) { var el = form.querySelector("[data-inst-f=" + k + "]"); return el ? el.value : ""; };
    apiPost({ action: "installmentSave", feeId: feeId, count: Number(v("count")) || 1, firstDue: v("firstDue"), interval: Number(v("interval")) || 30 })
      .then(function (res) {
        if (res && res.ok && res.result) refreshSimple(["feeInstallments"], function () { toast(L("Schedule saved.", "جدول الأقساط اتحفظ.")); });
        else toast(L("Could not save the schedule.", "مش قادر يحفظ الجدول."));
      }).catch(function () { toast(L("Could not save the schedule.", "مش قادر يحفظ الجدول.")); });
  }
  function saveDiscount(form) {
    var feeId = form.getAttribute("data-fee") || "";
    var v = function (k) { var el = form.querySelector("[data-disc-f=" + k + "]"); return el ? el.value : ""; };
    if (!String(v("name")).trim()) { toast(L("Name is required.", "الاسم مطلوب.")); return; }
    apiPost({ action: "discountSave", name: v("name"), type: v("type"), value: Number(v("value")) || 0, audience: v("audience"), audienceId: v("audienceId"), feeId: feeId })
      .then(function (res) {
        if (res && res.ok && res.result) refreshSimple(["discounts"], function () { toast(L("Discount added.", "الخصم اتضاف.")); });
        else toast(L("Could not save the discount.", "مش قادر يحفظ الخصم."));
      }).catch(function () { toast(L("Could not save the discount.", "مش قادر يحفظ الخصم.")); });
  }

  /* ---------- users & accounts ---------- */
  function fmtLogin(v) {
    var s0 = String(v || "");
    if (!s0) return "-";
    if (s0.indexOf("T") > 0) {
      var d = new Date(s0);
      if (!isNaN(d.getTime())) return d.toISOString().slice(0, 10) + " " + d.toISOString().slice(11, 16);
    }
    return s0;
  }
  function ini(name) { var p = String(name || "?").trim().split(/\s+/); return ((p[0] || "?")[0] + ((p[1] || "")[0] || "")).toUpperCase(); }
  function accName(a) { return nm(a.name); }
  function linkedName(a) {
    if (!a.personId) return "-";
    if (a.role === "student" || a.role === "parent") { var st = studentById(a.personId); return st ? personName(st) : a.personId; }
    var sf = staffById(a.personId); return sf ? personName(sf) : a.personId;
  }
  function roleChip(r) {
    return '<span class="chip ' + (r === "admin" ? "chip-brand" : "chip-quiet") + '">' + t(r) + "</span>";
  }
  function statusChip(a) {
    var on = (a.status || "active") === "active";
    return '<span class="chip ' + (on ? "chip-ok" : "chip-bad") + '">' + L(on ? "Active" : "Stopped", on ? "شغال" : "موقوف") + "</span>";
  }

  function kidIdsOf(u) {
    return String((u && u.personId) || "").split(",").map(function (v) { return v.trim(); }).filter(Boolean);
  }
  function kidChipsHtml() {
    var ids = ui.userKids || [];
    if (!ids.length) return '<span class="muted small">' + L("No children linked yet.", "مفيش أطفال مربوطين.") + "</span>";
    return ids.map(function (id) {
      var st = studentById(id);
      return '<span class="kid-chip">' + esc(st ? personName(st) : id) +
        '<button type="button" class="chip-x" data-kid-remove="' + esc(id) + '" aria-label="' + esc(L("Remove", "شيل")) + '">\u00d7</button></span>';
    }).join("");
  }
  function kidListHtml() {
    var q = String(ui.kidQuery || "").toLowerCase().trim();
    var chosen = ui.userKids || [];
    var list = (D.students || []).filter(function (s) {
      if (chosen.indexOf(String(s.id)) >= 0) return false;
      if (!q) return true;
      var hay = (personName(s) + " " + s.first.en + " " + s.last.en + " " + s.first.ar + " " + s.last.ar + " " + s.id).toLowerCase();
      return hay.indexOf(q) >= 0;
    }).sort(function (a, b) { return personName(a) < personName(b) ? -1 : 1; });
    if (!list.length) return '<p class="muted small kid-empty">' + L("No match.", "مفيش نتيجة.") + "</p>";
    var shown = list.slice(0, 60);
    return shown.map(function (s) {
      var fg = fgById(s.formGroup);
      return '<button type="button" class="kid-opt" data-kid-add="' + esc(s.id) + '">' + esc(personName(s)) +
        '<span class="muted small"> · ' + esc(fg ? nm(fg) : "") + " · " + esc(s.id) + "</span></button>";
    }).join("") + (list.length > shown.length ? '<p class="muted small kid-empty">' + L("Type to narrow the list.", "اكتب عشان تضيّق القايمة.") + "</p>" : "");
  }
  function paintKids() {
    var c = document.getElementById("kidChips"), l = document.getElementById("kidList");
    if (c) c.innerHTML = kidChipsHtml();
    if (l) l.innerHTML = kidListHtml();
  }
  function userFields(u) {
    var roles = ["admin", "teacher", "student", "parent"];
    var people = (u.role === "student" || u.role === "parent")
      ? D.students.map(function (x) { return { id: x.id, label: personName(x) + " · " + nm(fgById(x.formGroup) || { en: "", ar: "" }) }; })
      : D.staff.map(function (x) { return { id: x.id, label: personName(x) + " · " + nm(x.job) }; });
    return '<div class="uf-grid">' +
      '<label>' + L("Name (English)", "الاسم (إنجليزي)") + '<input data-userfield="nameEn" value="' + esc(u.nameEn || "") + '"></label>' +
      '<label>' + L("Name (Arabic)", "الاسم (عربي)") + '<input data-userfield="nameAr" value="' + esc(u.nameAr || "") + '"></label>' +
      '<label>' + L("Username", "اسم المستخدم") + '<input data-userfield="username" autocapitalize="none" spellcheck="false" value="' + esc(u.username || "") + '"></label>' +
      '<label>' + L("Google email", "إيميل جوجل") + '<input data-userfield="email" type="email" autocapitalize="none" spellcheck="false" value="' + esc(u.email || "") + '"></label>' +
      '<label>' + L("Role", "الدور") + '<select class="select" data-userfield="role">' + roles.map(function (r) {
        return '<option value="' + r + '"' + (u.role === r ? " selected" : "") + ">" + t(r) + "</option>";
      }).join("") + "</select></label>" +
      (u.role === "parent"
        ? '<div class="uf-wide"><span class="uf-label">' + L("Linked to", "مربوط بـ") + '</span>' +
          '<div class="kid-picker">' +
          '<div class="kid-chips" id="kidChips">' + kidChipsHtml() + "</div>" +
          '<input class="kid-search" data-kid-search type="search" autocapitalize="none" spellcheck="false" placeholder="' + esc(L("Search by name or student number", "ابحث بالاسم أو رقم الطالب")) + '" value="' + esc(ui.kidQuery || "") + '">' +
          '<div class="kid-list" id="kidList">' + kidListHtml() + "</div>" +
          "</div></div>"
        : '<label>' + L("Linked to", "مربوط بـ") + '<select class="select" data-userfield="personId"><option value="">-</option>' + people.map(function (x) {
            return '<option value="' + x.id + '"' + (u.personId === x.id ? " selected" : "") + ">" + esc(x.label) + "</option>";
          }).join("") + "</select></label>") +
      '<label>' + (u.id ? L("New password (leave empty to keep)", "باسورد جديد (سيبه فاضي لو مش عايز تغييره)") : L("Temporary password", "باسورد مؤقت")) +
      '<input data-userfield="password" type="text" autocomplete="new-password" spellcheck="false" placeholder="' + esc(L("at least 6 characters", "6 حروف على الأقل")) + '"></label>' +
      "</div>";
  }
  function usersScreen() {
    var head = '<div class="tools"><button class="btn primary" data-action="user-new">' + icon("plus") + " " + L("New account", "حساب جديد") + "</button></div>";
    if (ui.userEdit) {
      var u = ui.userEdit;
      var acctNow = u.id ? (D.accounts || []).filter(function (a) { return a.id === u.id; })[0] : null;
      var pidNow = acctNow ? String(acctNow.personId || "") : String(u.personId || "");
      if (ui.userKidsFor !== (u.id || "new")) {
        ui.userKids = kidIdsOf({ personId: pidNow }); ui.kidQuery = ""; ui.userKidsDirty = false; ui.userKidsFor = u.id || "new";
      } else if (!ui.userKidsDirty && (ui.userKids || []).join(",") !== pidNow) {
        ui.userKids = kidIdsOf({ personId: pidNow });
      }
      return '<div class="page"><a class="back" href="#/users">' + icon("chevron", "back-ic") + L("Users & accounts", "المستخدمين والحسابات") + "</a>" +
        '<section class="card"><h3 class="sub-label">' + (u.id ? L("Edit account", "تعديل حساب") : L("New account", "حساب جديد")) + "</h3>" +
        '<form class="user-form" data-form="user">' + userFields(u) +
        '<p class="form-err" id="userErr"></p>' +
        '<div class="tools"><button class="btn primary" type="submit">' + L("Save", "حفظ") + "</button>" +
        '<button class="btn ghost" type="button" data-action="user-cancel">' + L("Cancel", "إلغاء") + "</button></div>" +
        "</form></section></div>";
    }
    if (ui.userPw) {
      var pw = ui.userPw;
      return '<div class="page"><a class="back" href="#/users">' + icon("chevron", "back-ic") + L("Users & accounts", "المستخدمين والحسابات") + "</a>" +
        '<section class="card"><h3 class="sub-label">' + L("Reset password", "ريسِت باسورد") + "</h3>" +
        '<p class="muted small">' + esc(pw.name) + "</p>" +
        '<form class="user-form" data-form="userpw">' +
        '<label>' + L("New password", "باسورد جديد") + '<input data-userfield="password" type="text" autocomplete="new-password" spellcheck="false"></label>' +
        '<p class="form-err" id="userPwErr"></p>' +
        '<div class="tools"><button class="btn primary" type="submit">' + L("Set password", "تعيين الباسورد") + "</button>" +
        '<button class="btn ghost" type="button" data-action="user-cancel">' + L("Cancel", "إلغاء") + "</button></div>" +
        "</form></section></div>";
    }
    var rows = D.accounts.map(function (a) {
      var on = (a.status || "active") === "active";
      return '<div class="row plain user-row">' +
        '<span class="avatar">' + ini(accName(a)) + "</span>" +
        '<span class="row-main"><strong>' + esc(accName(a)) + "</strong>" +
        '<span class="muted small">@' + esc(a.username) + (a.email ? " · " + esc(a.email) : " · " + L("no email", "مفيش إيميل")) + "</span>" +
        '<span class="muted small">' + L("Linked to", "مربوط بـ") + ": " + esc(linkedName(a)) + " · " + L("last login", "آخر دخول") + ": " + esc(a.lastLogin || "-") + "</span>" +
        '<span class="uf-actions">' + roleChip(a.role) + statusChip(a) +
        '<button class="btn ghost sm" data-action="user-edit" data-id="' + a.id + '">' + L("Edit", "تعديل") + "</button>" +
        '<button class="btn ghost sm" data-action="user-pw" data-id="' + a.id + '">' + L("Password", "باسورد") + "</button>" +
        '<button class="btn ghost sm" data-action="user-toggle" data-id="' + a.id + '">' + L(on ? "Stop" : "Activate", on ? "وقف" : "تفعيل") + "</button>" +
        "</span></span></div>";
    }).join("");
    return '<div class="page">' + head +
      '<p class="foot-note">' + L("Admins only. Every account signs in with its username and password, or with its Google email once it is set.",
        "للإدارة بس. كل حساب بيدخل باسم المستخدم والباسورد، أو بإيميل جوجل لو متسجل.") + "</p>" +
      '<div class="list">' + rows + "</div></div>";
  }
  function refreshAccounts(cb) {
    apiGet().then(function (snap) {
      D.accounts = (snap.users || []).map(function (u) {
        return { id: u.id, username: u.username, role: u.role, personId: u.personId, name: { en: u.nameEn, ar: u.nameAr },
          email: u.email || "", status: u.status || "active", lastLogin: fmtLogin(u.lastLogin) };
      });
      if (cb) cb();
      render();
    }).catch(function () { render(); });
  }
  function newSalt() {
    var b = new Uint8Array(16);
    (window.crypto || {}).getRandomValues ? crypto.getRandomValues(b) : b.forEach(function (x, i) { b[i] = Math.floor(Math.random() * 256); });
    return Array.prototype.map.call(b, function (x) { return ("0" + x.toString(16)).slice(-2); }).join("");
  }
  function saveUser(form) {
    var f = {};
    Array.prototype.forEach.call(form.querySelectorAll("[data-userfield]"), function (el) {
      f[el.getAttribute("data-userfield")] = el.multiple ? Array.prototype.map.call(el.selectedOptions || [], function (o) { return o.value; }).join(",") : el.value;
    });
    var u = ui.userEdit || {};
    var err = document.getElementById("userErr");
    function fail(m) { if (err) err.textContent = m; }
    if (!f.nameEn.trim()) return fail(L("Name is required.", "الاسم مطلوب."));
    if (!/^[a-z0-9._-]{3,24}$/i.test(f.username.trim())) return fail(L("Username: 3-24 letters, numbers, dot, dash or underscore.", "اسم المستخدم: 3-24 حرف أو رقم أو . أو - أو _."));
    if (f.email.trim() && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.email.trim())) return fail(L("That email does not look right.", "الإيميل شكله غلط."));
    if (!u.id && f.password.length < 6) return fail(L("Temporary password must be at least 6 characters.", "الباسورد المؤقت 6 حروف على الأقل."));
    if (f.password && f.password.length < 6) return fail(L("Password must be at least 6 characters.", "الباسورد 6 حروف على الأقل."));
    var pid = f.role === "parent" ? (ui.userKids || []).join(",") : (f.personId || "");
    var payload = { action: "userSave", id: u.id || "", username: f.username.trim().toLowerCase(), nameEn: f.nameEn.trim(),
      nameAr: (f.nameAr || "").trim() || f.nameEn.trim(), email: f.email.trim().toLowerCase(), role: f.role, personId: pid };
    var work = f.password ? (function () {
      var salt = newSalt();
      return pbkdf2Hex(f.password, salt, 100000).then(function (ver) {
        payload.salt = salt; payload.iters = 100000; payload.verifier = ver; return payload;
      });
    })() : Promise.resolve(payload);
    var saveBtn = form.querySelector('button[type="submit"]');
    if (saveBtn) { saveBtn.disabled = true; saveBtn.textContent = L("Saving...", "بيتحفظ..."); }
    if (err) err.textContent = L("Saving...", "بيتحفظ...");
    work.then(function (pl) { return apiPost(pl); }).then(function (res) {
      if (saveBtn) { saveBtn.disabled = false; saveBtn.textContent = L("Save", "حفظ"); }
      if (res && res.ok) {
        var msg = f.password ? L("Saved. Temporary password: ", "اتحفظ. الباسورد المؤقت: ") + f.password : L("Saved.", "اتحفظ.");
        var savedId = String(res.id || u.id || "");
        var row = { id: savedId, username: payload.username, role: payload.role, personId: payload.personId,
          name: { en: payload.nameEn, ar: payload.nameAr }, email: payload.email,
          status: (u && u.status) || "active", lastLogin: (u && u.lastLogin) || "" };
        var idx = -1;
        (D.accounts || []).forEach(function (a, i) { if (String(a.id) === savedId) idx = i; });
        if (idx >= 0) D.accounts[idx] = row; else D.accounts.push(row);
        ui.userEdit = null;
        ui.userKids = undefined; ui.userKidsFor = null; ui.userKidsDirty = false; ui.kidQuery = "";
        if (err) err.textContent = "";
        render();
        toast(msg);
      } else {
        var er = (res && res.error) || "";
        fail(er === "username taken" ? L("That username is already used.", "اسم المستخدم ده مستعمل.")
          : er === "email taken" ? L("That email is already on another account.", "الإيميل ده متسجل على حساب تاني.")
          : er === "forbidden" ? L("Only an admin can do this.", "الإدارة بس اللي تعمل ده.")
          : L("Could not save. Check the fields.", "مش قادر يحفظ. راجع البيانات."));
      }
    }).catch(function () {
      if (saveBtn) { saveBtn.disabled = false; saveBtn.textContent = L("Save", "حفظ"); }
      fail(L("Could not save.", "مش قادر يحفظ."));
    });
  }
  function saveUserPw(form) {
    var v = (form.querySelector("[data-userfield=password]") || {}).value || "";
    var err = document.getElementById("userPwErr");
    if (v.length < 6) { if (err) err.textContent = L("Password must be at least 6 characters.", "الباسورد 6 حروف على الأقل."); return; }
    var salt = newSalt();
    pbkdf2Hex(v, salt, 100000).then(function (ver) {
      return apiPost({ action: "userPassword", id: ui.userPw.id, salt: salt, iters: 100000, verifier: ver });
    }).then(function (res) {
      if (res && res.ok) { ui.userPw = null; render(); toast(L("Password set: ", "الباسورد اتظبط: ") + v); }
      else if (err) err.textContent = L("Could not set the password.", "مش قادر يظبط الباسورد.");
    }).catch(function () { if (err) err.textContent = L("Could not set the password.", "مش قادر يظبط الباسورد."); });
  }
  function toast(msg) {
    var d = document.createElement("div");
    d.className = "toast"; d.textContent = msg;
    document.body.appendChild(d);
    setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 5000);
  }

  /* ---------- settings ---------- */
  function settingsScreen() {
    var roles = ["admin", "teacher", "student", "parent"];
    var built = MODULES.filter(function (m) { return m.built || m.group !== "admin"; }).slice(0, 12);
    var matrix = '<table class="matrix"><thead><tr><th></th>' + roles.map(function (r) {
      return "<th>" + t(r) + "</th>";
    }).join("") + "</tr></thead><tbody>" + built.map(function (m) {
      return "<tr><td>" + L(m.en, m.ar) + "</td>" + roles.map(function (r) {
        var ok = permAllowed(r, m.id);
        return "<td>" + (ok ? '<span class="tick">✓</span>' : '<span class="dash">–</span>') + "</td>";
      }).join("") + "</tr>";
    }).join("") + "</tbody></table>";
    return '<div class="page">' +
      '<section class="card"><h3 class="sub-label">' + t("schoolInfo") + "</h3>" +
      '<div class="facts">' +
      fact(t("schoolInfo"), L(D.school.nameEn, D.school.nameAr)) +
      fact(t("academicYear"), D.school.year) +
      fact(t("term"), nm(D.school.term)) +
      fact(t("phone"), D.school.phone) +
      fact(t("email"), D.school.email) +
      "</div></section>" +
      '<section class="card"><h3 class="sub-label">' + t("language") + "</h3>" +
      '<div class="lang-row"><button class="btn ' + (lang === "en" ? "primary" : "ghost") + '" data-setlang="en">English</button>' +
      '<button class="btn ' + (lang === "ar" ? "primary" : "ghost") + '" data-setlang="ar">العربية</button></div></section>' +
      '<section class="card"><h3 class="sub-label">' + t("permissions") + "</h3>" + matrix + "</section>" +
      '<p class="foot-note">' + (LIVE ? L("Data is read from and saved to the school Google Sheet.", "البيانات بتتقرأ وتتحفظ في شيت جوجل بتاع المدرسة.") : t("dataNote")) + "</p>" +
      '<p class="foot-note">' + t("appName") + " · " + t("byline") + "<br>" + t("version") + " 0.2 · " + (LIVE ? L("Live data", "بيانات مباشرة") : t("stage")) + "</p>" +
      "</div>";
  }


  /* ---------- data updater ---------- */
  function drFields() {
    if (isPupilRole()) return [
      { id: "guardianPhone", en: "Guardian phone", ar: "تليفون ولي الأمر" },
      { id: "guardianEmail", en: "Guardian email", ar: "إيميل ولي الأمر" },
      { id: "guardianName", en: "Guardian name", ar: "اسم ولي الأمر" },
      { id: "medical", en: "Medical notes", ar: "ملاحظات طبية" },
      { id: "other", en: "Something else", ar: "حاجة تانية" }
    ];
    return [
      { id: "phone", en: "Phone", ar: "التليفون" },
      { id: "email", en: "Email", ar: "الإيميل" },
      { id: "other", en: "Something else", ar: "حاجة تانية" }
    ];
  }
  function drLabel(f) {
    var x = drFields().filter(function (y) { return y.id === f; })[0];
    return x ? L(x.en, x.ar) : f;
  }
  function drStatus(s) {
    if (s === "approved") return L("Approved", "اتوافق");
    if (s === "rejected") return L("Rejected", "مرفوض");
    return L("Pending", "مستني");
  }
  function myRecord() { return isPupilRole() ? studentById(session.personId) : staffById(session.personId); }
  function dataupdaterScreen() {
    var admin = session.role === "admin";
    var me = myRecord();
    var facts = "";
    if (me && isPupilRole()) {
      facts = fact(L("Student", "الطالب"), personName(me)) +
        fact(L("Guardian", "ولي الأمر"), nm(me.guardian.name)) +
        fact(L("Guardian phone", "تليفون ولي الأمر"), me.guardian.phone || "-") +
        fact(L("Guardian email", "إيميل ولي الأمر"), me.guardian.email || "-") +
        fact(L("Medical", "طبي"), me.medical ? nm(me.medical) : L("None", "مفيش"));
    } else if (me) {
      facts = fact(L("Name", "الاسم"), personName(me)) +
        fact(L("Phone", "التليفون"), me.phone || "-") + fact(L("Email", "الإيميل"), me.email || "-");
    }
    var all = (D.dataRequests || []).slice().sort(function (a, b) { return String(a.created) < String(b.created) ? 1 : -1; });
    var list = admin ? all : all.filter(function (r) { return me && String(r.personId) === String(me.id); });
    var rows = list.map(function (r) {
      var who = r.personType === "staff" ? staffById(r.personId) : studentById(r.personId);
      return '<div class="row plain"><span class="row-main"><strong>' + esc(drLabel(r.field)) + ": " + esc(r.value) + "</strong>" +
        '<span class="muted small">' + (admin ? esc(who ? personName(who) : r.personId) + " · " : "") + esc(r.created || "") + (r.note ? " · " + esc(r.note) : "") + "</span></span>" +
        (admin && String(r.status) === "pending"
          ? '<button class="btn ghost sm" data-req-ok="' + r.id + '">' + L("Approve", "موافقة") + "</button>" +
            '<button class="btn ghost sm" data-req-no="' + r.id + '">' + L("Reject", "رفض") + "</button>"
          : '<span class="chip ' + (String(r.status) === "approved" ? "chip-brand" : "chip-quiet") + '">' + drStatus(r.status) + "</span>") + "</div>";
    }).join("");
    var opts = drFields().map(function (f) { return '<option value="' + f.id + '">' + L(f.en, f.ar) + "</option>"; }).join("");
    var form = '<section class="card"><h3 class="sub-label">' + L("Ask for a change", "اطلب تعديل") + "</h3>" +
      '<form class="user-form" data-form="datareq"><div class="uf-grid">' +
      '<label>' + L("What to change", "غيّر إيه") + '<select class="select" data-dr-f="field">' + opts + "</select></label>" +
      '<label>' + L("New value", "القيمة الجديدة") + '<input data-dr-f="value"></label>' +
      '<label>' + L("Note for the office", "ملاحظة للإدارة") + '<input data-dr-f="note"></label></div>' +
      '<p class="form-err" id="drErr"></p><div class="tools"><button class="btn primary" type="submit">' + L("Send request", "ابعت الطلب") + "</button></div></form></section>";
    return '<div class="page">' +
      (facts ? '<section class="card"><h3 class="sub-label">' + L("My details", "بياناتي") + '</h3><div class="facts">' + facts + "</div></section>" : "") +
      form +
      '<h3 class="sub-label">' + (admin ? L("Change requests", "طلبات التعديل") : L("My requests", "طلباتي")) + "</h3>" +
      '<div class="list">' + (rows || '<p class="foot-note">' + L("No requests yet.", "مفيش طلبات لسه.") + "</p>") + "</div></div>";
  }
  function saveDataReq(form) {
    var g = function (k) { var n = form.querySelector("[data-dr-f=" + k + "]"); return n ? n.value.trim() : ""; };
    var err = document.getElementById("drErr");
    if (!g("value")) { if (err) err.textContent = L("Type the new value.", "اكتب القيمة الجديدة."); return; }
    var me = myRecord();
    apiPost({ action: "dataReqSave", field: g("field"), value: g("value"), note: g("note") })
      .then(function (res) {
        if (res && res.ok && res.result) {
          D.dataRequests = (D.dataRequests || []).concat([{ id: (res.result && res.result.id) || ("DR" + Date.now()), personType: isPupilRole() ? "student" : "staff", personId: (me && me.id) || "", field: g("field"), value: g("value"), note: g("note"), created: todayISO(), status: "pending" }]);
          render();
          toast(L("Request sent.", "الطلب اتبعت."));
          refreshSimple(["dataRequests"]);
        } else if (err) err.textContent = L("Could not send.", "مش قادر يبعت.");
      }).catch(function () { if (err) err.textContent = L("Could not send.", "مش قادر يبعت."); });
  }

  /* ---------- school admin ---------- */
  function schooladminScreen() {
    var s = D.school;
    var houses = (D.houses || []).map(function (h) {
      var n = (D.students || []).filter(function (x) { return String(x.house) === String(h.id); }).length;
      return '<div class="row plain"><span class="row-main"><strong>' + esc(nm(h)) + "</strong>" +
        '<span class="muted small">' + n + " " + L("students", "طالب") + "</span></span>" +
        '<button class="btn ghost sm" data-house-del="' + h.id + '">' + L("Delete", "حذف") + "</button></div>";
    }).join("");
    var fgs = (D.formGroups || []).map(function (f) {
      var n = (D.students || []).filter(function (x) { return String(x.formGroup) === String(f.id); }).length;
      var t = staffById(f.tutor);
      return '<div class="row plain"><span class="row-main"><strong>' + esc(nm(f)) + "</strong>" +
        '<span class="muted small">' + (t ? esc(personName(t)) : L("no tutor", "مفيش رائد")) + " · " + n + " " + L("students", "طالب") + "</span></span>" +
        '<button class="btn ghost sm" data-fg-del="' + f.id + '">' + L("Delete", "حذف") + "</button></div>";
    }).join("");
    var tutorOpts = '<option value="">' + L("No tutor", "مفيش رائد") + "</option>" + D.staff.map(function (x) { return '<option value="' + x.id + '">' + esc(personName(x)) + "</option>"; }).join("");
    return '<div class="page">' +
      '<section class="card"><h3 class="sub-label">' + L("School profile", "بيانات المدرسة") + "</h3>" +
      '<form class="user-form" data-form="schoolprof"><div class="uf-grid">' +
      '<label>' + L("Name (English)", "الاسم بالإنجليزي") + '<input data-sc-f="nameEn" value="' + esc(s.nameEn) + '"></label>' +
      '<label>' + L("Name (Arabic)", "الاسم بالعربي") + '<input data-sc-f="nameAr" value="' + esc(s.nameAr) + '"></label>' +
      '<label>' + L("Academic year", "العام الدراسي") + '<input data-sc-f="year" value="' + esc(s.year) + '"></label>' +
      '<label>' + L("Term (English)", "الترم بالإنجليزي") + '<input data-sc-f="termEn" value="' + esc(s.term.en) + '"></label>' +
      '<label>' + L("Term (Arabic)", "الترم بالعربي") + '<input data-sc-f="termAr" value="' + esc(s.term.ar) + '"></label>' +
      '<label>' + L("Phone", "التليفون") + '<input data-sc-f="phone" value="' + esc(s.phone) + '"></label>' +
      '<label>' + L("Email", "الإيميل") + '<input data-sc-f="email" value="' + esc(s.email) + '"></label>' +
      '<label>' + L("Website", "الموقع") + '<input data-sc-f="website" value="' + esc(s.website) + '"></label></div>' +
      '<p class="form-err" id="scErr"></p><div class="tools"><button class="btn primary" type="submit">' + L("Save", "حفظ") + "</button></div></form></section>" +
      '<h3 class="sub-label">' + L("Houses", "البيوت") + "</h3>" +
      '<div class="list">' + (houses || '<p class="foot-note">' + L("No houses yet.", "مفيش بيوت.") + "</p>") + "</div>" +
      '<section class="card"><h3 class="sub-label">' + L("New house", "بيت جديد") + "</h3>" +
      '<form class="user-form" data-form="house"><div class="uf-grid">' +
      '<label>' + L("Name (English)", "الاسم بالإنجليزي") + '<input data-hs-f="en"></label>' +
      '<label>' + L("Name (Arabic)", "الاسم بالعربي") + '<input data-hs-f="ar"></label>' +
      '<label>' + L("Colour", "اللون") + '<input data-hs-f="color" placeholder="#0f766e"></label></div>' +
      '<p class="form-err" id="hsErr"></p><div class="tools"><button class="btn primary" type="submit">' + L("Add house", "أضف بيت") + "</button></div></form></section>" +
      '<h3 class="sub-label">' + L("Form groups", "الفصول") + "</h3>" +
      '<div class="list">' + (fgs || '<p class="foot-note">' + L("No form groups yet.", "مفيش فصول.") + "</p>") + "</div>" +
      '<section class="card"><h3 class="sub-label">' + L("New form group", "فصل جديد") + "</h3>" +
      '<form class="user-form" data-form="fg"><div class="uf-grid">' +
      '<label>' + L("Name (English)", "الاسم بالإنجليزي") + '<input data-fg-f="en"></label>' +
      '<label>' + L("Name (Arabic)", "الاسم بالعربي") + '<input data-fg-f="ar"></label>' +
      '<label>' + L("Tutor", "رائد الفصل") + '<select class="select" data-fg-f="tutor">' + tutorOpts + "</select></label></div>" +
      '<p class="form-err" id="fgErr"></p><div class="tools"><button class="btn primary" type="submit">' + L("Add form group", "أضف فصل") + "</button></div></form></section>" +
      '<section class="card"><h3 class="sub-label">' + L("Permissions", "الصلاحيات") + "</h3>" +
      '<p class="muted small">' + L("Tick what each role can open. Admin always sees everything, and Users & accounts stays admin-only.", "علّم كل دور يقدر يفتح إيه. الإدارة دايمًا بتشوف كل حاجة، والمستخدمين للإدارة بس.") + "</p>" +
      '<form data-form="perms"><table class="matrix"><thead><tr><th></th><th>' + t("teacher") + "</th><th>" + t("student") + "</th><th>" + t("parent") + "</th></tr></thead><tbody>" +
      MODULES.map(function (m) {
        var p = permTable()[m.id] || {};
        var locked = (m.id === "users" || m.id === "schooladmin" || m.id === "system" || m.id === "audit");
        return "<tr><td>" + L(m.en, m.ar) + "</td>" + ["teacher", "student", "parent"].map(function (r) {
          return '<td><input type="checkbox" data-perm="' + m.id + "|" + r + '"' + (locked ? " disabled" : (p[r] ? " checked" : "")) + "></td>";
        }).join("") + "</tr>";
      }).join("") + "</tbody></table>" +
      '<div class="tools"><button class="btn primary" type="submit">' + L("Save permissions", "حفظ الصلاحيات") + "</button>" +
      '<button class="btn ghost" type="button" data-action="perm-reset">' + L("Reset to defaults", "الرجوع للافتراضي") + "</button></div>" +
      '<p class="form-err" id="pmErr"></p></form></section>' +
      '<section class="card"><h3 class="sub-label">' + L("Sample data", "البيانات التجريبية") + "</h3>" +
      '<p class="muted small">' + L("Deletes every record whose name contains \"safe to delete\": sample pupils, the guardians linked to them and every row that belongs to them. Real pupils are never touched.", "بيحذف كل سجل اسمه فيه \"safe to delete\": الطلبة التجريبيين وأولياء أمورهم وكل سطر بيتعلق بيهم. الطلبة الحقيقيين مش هيتأثروا.") + "</p>" +
      '<div class="tools"><button class="btn ghost" type="button" data-action="purge-samples">' + L("Delete sample records", "احذف البيانات التجريبية") + "</button></div>" +
      '<p class="form-err" id="purgeErr"></p><p class="muted small" id="purgeOut"></p></section>' +
      "</div>";
  }
  function purgeSamples() {
    var err = document.getElementById("purgeErr"), out = document.getElementById("purgeOut");
    if (err) err.textContent = "";
    apiPost({ action: "samplePurge", dryRun: 1 }).then(function (res) {
      if (!res || !res.ok || !res.result) { if (err) err.textContent = L("Could not check the sample rows.", "مش قادر يفحص السجلات التجريبية."); return; }
      var r = res.result, sheets = r.sheets || [];
      if (!r.totalRows) { if (out) out.textContent = L("No sample records found.", "مفيش سجلات تجريبية."); return; }
      var lines = sheets.map(function (x) { return x.sheet + ": " + x.rows; }).join(", ");
      var msg = L("This deletes " + r.totalRows + " records in " + sheets.length + " sheets: " + r.pupils + " sample pupils with their guardians and every row that belongs to them. Nothing else is touched.\n\n" + lines + "\n\nContinue?",
        "هيحذف " + r.totalRows + " سجل في " + sheets.length + " شيت: " + r.pupils + " طالب تجريبي ومعاهم أولياء أمورهم وكل سطر بيتعلق بيهم. مفيش حاجة تانية هتتأثر.\n\n" + lines + "\n\nنكمل؟");
      if (!window.confirm(msg)) return;
      apiPost({ action: "samplePurge", dryRun: 0 }).then(function (res2) {
        if (!res2 || !res2.ok || !res2.result) { if (err) err.textContent = L("Could not delete.", "مش قادر يحذف."); return; }
        var d = res2.result;
        if (out) out.textContent = L("Deleted " + d.totalRows + " records (" + d.pupils + " sample pupils).", "اتحذف " + d.totalRows + " سجل (" + d.pupils + " طالب تجريبي).");
        toast(L("Sample records deleted.", "البيانات التجريبية اتحذفت."));
        refreshSimple(["students", "users", "staff"], function () {});
      }).catch(function () { if (err) err.textContent = L("Could not delete.", "مش قادر يحذف."); });
    }).catch(function () { if (err) err.textContent = L("Could not check the sample rows.", "مش قادر يفحص السجلات التجريبية."); });
  }
  function savePerms(form) {
    var rows = MODULES.map(function (m) {
      var o = { module: m.id, teacher: false, student: false, parent: false };
      ["teacher", "student", "parent"].forEach(function (r) {
        var el = form.querySelector('[data-perm="' + m.id + "|" + r + '"]');
        o[r] = !!(el && el.checked);
      });
      return o;
    });
    var err = document.getElementById("pmErr");
    apiPost({ action: "permSave", rows: rows }).then(function (res) {
      if (res && res.ok && res.result) {
        D.permissions = res.result.permissions || D.permissions;
        render();
        toast(L("Permissions saved.", "الصلاحيات اتحفظت."));
      } else if (err) err.textContent = L("Could not save.", "مش قادر يحفظ.");
    }).catch(function () { if (err) err.textContent = L("Could not save.", "مش قادر يحفظ."); });
  }
  function saveSchoolProfile(form) {
    var g = function (k) { var n = form.querySelector("[data-sc-f=" + k + "]"); return n ? n.value.trim() : ""; };
    var err = document.getElementById("scErr");
    apiPost({ action: "schoolSave", nameEn: g("nameEn"), nameAr: g("nameAr"), year: g("year"), termEn: g("termEn"), termAr: g("termAr"), phone: g("phone"), email: g("email"), website: g("website") })
      .then(function (res) {
        if (res && res.ok && res.result) refreshSimple(["school"], function () { toast(L("School profile saved.", "بيانات المدرسة اتحفظت.")); });
        else if (err) err.textContent = L("Could not save.", "مش قادر يحفظ.");
      }).catch(function () { if (err) err.textContent = L("Could not save.", "مش قادر يحفظ."); });
  }
  function saveHouse(form) {
    var g = function (k) { var n = form.querySelector("[data-hs-f=" + k + "]"); return n ? n.value.trim() : ""; };
    var err = document.getElementById("hsErr");
    if (!g("en")) { if (err) err.textContent = L("Name is required.", "الاسم مطلوب."); return; }
    apiPost({ action: "houseSave", en: g("en"), ar: g("ar"), color: g("color") })
      .then(function (res) {
        if (res && res.ok && res.result) refreshSimple(["houses"], function () { toast(L("House added.", "البيت اتضاف.")); });
        else if (err) err.textContent = L("Could not save.", "مش قادر يحفظ.");
      }).catch(function () { if (err) err.textContent = L("Could not save.", "مش قادر يحفظ."); });
  }
  function saveFg(form) {
    var g = function (k) { var n = form.querySelector("[data-fg-f=" + k + "]"); return n ? n.value.trim() : ""; };
    var err = document.getElementById("fgErr");
    if (!g("en")) { if (err) err.textContent = L("Name is required.", "الاسم مطلوب."); return; }
    apiPost({ action: "fgSave", en: g("en"), ar: g("ar"), tutor: g("tutor") })
      .then(function (res) {
        if (res && res.ok && res.result) refreshSimple(["formGroups"], function () { toast(L("Form group added.", "الفصل اتضاف.")); });
        else if (err) err.textContent = L("Could not save.", "مش قادر يحفظ.");
      }).catch(function () { if (err) err.textContent = L("Could not save.", "مش قادر يحفظ."); });
  }

  /* ---------- soon ---------- */
  function soonScreen(id) {
    var m = MODULES.filter(function (x) { return x.id === id; })[0];
    if (!m) return '<div class="page"><p class="empty">' + t("nobody") + "</p></div>";
    return '<div class="page">' +
      '<a class="back" href="#/home">' + icon("chevron", "back-ic") + t("back") + "</a>" +
      '<section class="soon-card"><span class="mod-ic lg">' + icon(m.icon) + "</span>" +
      "<h1>" + L(m.en, m.ar) + "</h1>" +
      "<p>" + L(m.descEn, m.descAr) + "</p>" +
      '<span class="chip">' + t("comingSoon") + "</span></section>" +
      '<p class="foot-note">' + L("Students, classes, staff, timetable, attendance, markbook, planner and messenger are working. This module is next.",
        "المرحلة الأولى فيها الطلبة والفصول والموظفين والجدول والحسابات شغالة. القسم ده هو اللي بعده.") + "</p></div>";
  }



  /* ---------- server (Google Sheet via Apps Script) ---------- */
  function apiGet(noRetry) {
    return fetch(API_URL + "?t=" + Date.now() + "&token=" + encodeURIComponent(TOKEN)).then(function (r) { return r.json(); }).then(function (j) {
      if (j && j.error === "unauthorized") {
        if (!noRetry && TOKEN) {
          return new Promise(function (res) { setTimeout(res, 900); }).then(function () { return apiGet(true); });
        }
        clearToken(); throw new Error("unauthorized");
      }
      if (j && (j.error === "subscription" || j.error === "expired" || j.error === "suspended")) {
        LOCK = { reason: j.error, school: j.school || SCHOOL };
        clearToken(); throw new Error("locked");
      }
      if (!j || !j.ok) throw new Error("bad snapshot");
      if (j.school) SCHOOL = j.school;
      return j.data;
    });
  }
  function clearToken() {
    TOKEN = "";
    session = null;
    try { localStorage.removeItem("igs.token"); localStorage.removeItem("igs.session"); } catch (e) {}
  }
  function apiPost(payload) {
    if (!API_URL) return Promise.resolve(null);
    if (!TOKEN && session && session.demo) {
      try { toast(L("Demo mode - this change is not saved.", "وضع تجريبي - التغيير مش هيتحفظ.")); } catch (e) {}
      return Promise.resolve({ ok: 0, error: "demo" });
    }
    payload.token = TOKEN;
    return fetch(API_URL, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(payload) })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        if (j && j.error === "unauthorized") {
          if (!payload.__retry && TOKEN) {
            payload.__retry = 1;
            return new Promise(function (res) { setTimeout(res, 900); }).then(function () { return apiPost(payload); });
          }
          clearToken(); go("#/login");
        }
        if (j && (j.error === "subscription" || j.error === "expired" || j.error === "suspended")) {
          LOCK = { reason: j.error, school: j.school || SCHOOL }; clearToken(); render();
        }
        return j;
      })
      .catch(function () { return null; });
  }
  function pbkdf2Hex(password, salt, iters) {
    if (!(window.crypto && window.crypto.subtle && window.TextEncoder)) return Promise.reject(new Error("no crypto"));
    var enc = new TextEncoder();
    return crypto.subtle.importKey("raw", enc.encode(password), { name: "PBKDF2" }, false, ["deriveBits"])
      .then(function (k) { return crypto.subtle.deriveBits({ name: "PBKDF2", salt: enc.encode(salt), iterations: iters, hash: "SHA-256" }, k, 256); })
      .then(function (bits) {
        return Array.prototype.map.call(new Uint8Array(bits), function (b) { return ("0" + b.toString(16)).slice(-2); }).join("");
      });
  }

  /* ---------- Google sign-in ---------- */
  function loadGsi() {
    if (window.google && window.google.accounts) return Promise.resolve(true);
    return new Promise(function (resolve) {
      var ex = document.getElementById("gsiScript");
      if (ex) { ex.addEventListener("load", function () { resolve(true); }); return; }
      var sc = document.createElement("script");
      sc.id = "gsiScript"; sc.src = "https://accounts.google.com/gsi/client"; sc.async = true; sc.defer = true;
      sc.onload = function () { resolve(true); };
      sc.onerror = function () { resolve(false); };
      document.head.appendChild(sc);
    });
  }
  function googleDone(res) {
    var host = document.getElementById("gsiErr");
    if (res && res.ok && res.result) {
      var u = res.result;
      if (!u.token) { if (host) host.textContent = L("Google sign-in did not return a session. Try again.", "الدخول بجوجل مرجعش جلسة. جرب تاني."); return; }
      TOKEN = u.token; writeStore("igs.token", TOKEN);
      session = { id: u.id, username: u.username, role: u.role, personId: u.personId, name: { en: u.nameEn, ar: u.nameAr } };
      signIn(session);
      return;
    }
    var er = (res && res.error) || "";
    if (er === "activation") {
      SCHOOL_CODE = ""; LOCK = null;
      try { localStorage.removeItem("igs.code"); } catch (e1) {}
      render();
      return;
    }
    var msg = er === "email not registered" ? L("This Google email is not registered in the school. Ask an admin to add it.", "الإيميل ده مش متسجل في المدرسة. اطلب من الإدارة تضيفه.")
      : er === "account not active" ? L("This account is stopped.", "الحساب ده موقوف.")
      : er === "email not verified" ? L("This Google email is not verified.", "الإيميل مش متأكد عند جوجل.")
      : er === "activation" ? L("The school code is not valid.", "كود المدرسة غلط.")
      : L("Google sign-in failed. Try again or use your password.", "الدخول بجوجل فشل. جرب تاني أو ادخل بالباسورد.");
    if (host) host.textContent = msg;
  }
  function mountGoogle() {
    var host = document.getElementById("gsiHost");
    if (!host || !API_URL) return;
    loadGsi().then(function (ok) {
      if (!ok || !window.google || !window.google.accounts) {
        var e0 = document.getElementById("gsiErr");
        if (e0) e0.textContent = L("Google sign-in could not load.", "الدخول بجوجل مش قادر يتحمل.");
        return;
      }
      google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: function (cred) {
          if (!cred || !cred.credential) return;
          apiPost({ action: "googleLogin", idToken: cred.credential, code: SCHOOL_CODE }).then(googleDone);
        },
        auto_select: false, cancel_on_tap_outside: true, ux_mode: "popup"
      });
      google.accounts.id.renderButton(host, {
        type: "standard", theme: "outline", size: "large", text: "signin_with",
        shape: "pill", logo_alignment: "left", width: 320, locale: lang === "ar" ? "ar" : "en"
      });
    });
  }

  function liveLogin(username, password) {
    return apiPost({ action: "salt", username: username }).then(function (r) {
      var info = (r && r.ok && r.result) || {};
      if (info.algo === "pbkdf2") {
        return pbkdf2Hex(password, info.salt, info.iters).then(function (ver) {
          return apiPost({ action: "login", username: username, verifier: ver, code: SCHOOL_CODE });
        });
      }
      return apiPost({ action: "login", username: username, password: password, code: SCHOOL_CODE }).then(function (res) {
        var up = res && res.ok && res.result && res.result.upgrade;
        if (up) {
          pbkdf2Hex(password, up.salt, up.iters).then(function (ver) {
            return apiPost({ action: "upgrade", token: res.result.token, username: username, salt: up.salt, iters: up.iters, verifier: ver });
          }).catch(function () {});
        }
        return res;
      });
    });
  }
  function d2(v) {
    if (!v) return "";
    if (typeof v === "number") { var d0 = new Date(Math.round((v - 25569) * 86400000)); return d0.toISOString().slice(0, 10); }
    var s0 = String(v);
    if (/^\d{4}-\d{2}-\d{2}/.test(s0)) return s0.slice(0, 10);
    var d1 = new Date(s0);
    return isNaN(d1.getTime()) ? s0 : d1.toISOString().slice(0, 10);
  }
  function hydrate(snap) {
    var sc = snap.school || {};
    var out = {};
    out.school = {
      id: "live",
      nameEn: sc.nameEn || "", nameAr: sc.nameAr || "",
      shortEn: String(sc.nameEn || "").split(" ").slice(0, 2).join(" "),
      shortAr: String(sc.nameAr || "").split(" ").slice(0, 2).join(" "),
      year: sc.year || "", term: { en: sc.termEn || "", ar: sc.termAr || "" },
      city: { en: sc.cityEn || "", ar: sc.cityAr || "" },
      phone: sc.phone || "", email: sc.email || "", website: sc.website || "", head: sc.head || ""
    };
    out.houses = (snap.houses || []).map(function (h) { return { id: h.id, en: h.en, ar: h.ar, color: h.color }; });
    out.formGroups = (snap.formGroups || []).map(function (f) { return { id: f.id, en: f.en, ar: f.ar, tutor: f.tutor }; });
    out.subjects = (snap.subjects || []).map(function (x) { return { id: x.id, en: x.en, ar: x.ar, short: x.short }; });
    out.staff = (snap.staff || []).map(function (x) {
      return { id: x.id, first: { en: x.firstEn, ar: x.firstAr }, last: { en: x.lastEn, ar: x.lastAr }, role: x.role,
        job: { en: x.jobEn, ar: x.jobAr }, dept: { en: x.deptEn, ar: x.deptAr }, email: x.email, phone: String(x.phone || ""), room: x.room };
    });
    out.students = (snap.students || []).map(function (x) {
      return { id: x.id, first: { en: x.firstEn, ar: x.firstAr }, last: { en: x.lastEn, ar: x.lastAr }, gender: x.gender,
        dob: d2(x.dob), formGroup: x.formGroup, house: x.house,
        guardian: { name: { en: x.guardianEn, ar: x.guardianAr }, relation: x.guardianRelation, phone: String(x.guardianPhone || ""), email: x.guardianEmail },
        enrolled: d2(x.enrolled), status: x.status,
        medical: x.medicalEn ? { en: x.medicalEn, ar: x.medicalAr } : null,
        sen: x.senEn ? { en: x.senEn, ar: x.senAr } : null };
    });
    out.classes = (snap.classes || []).map(function (x) { return { id: x.id, subject: x.subject, formGroup: x.formGroup, teacher: x.teacher, room: x.room }; });
    out.weekdays = D.weekdays;
    out.periods = D.periods;
    var tt = {};
    (snap.timetable || []).forEach(function (r) {
      var fg = r.formGroup, di = Number(r.day), pi = Number(r.period) - 1;
      tt[fg] = tt[fg] || [[], [], [], [], []];
      tt[fg][di] = tt[fg][di] || [];
      tt[fg][di][pi] = { subject: r.subject, teacher: r.teacher, room: r.room };
    });
    out.timetable = tt;
    var att = {}, days = {};
    (snap.attendance || []).forEach(function (r) {
      var dt = d2(r.date);
      att[r.studentId] = att[r.studentId] || [];
      att[r.studentId].push({ date: dt, state: r.state });
      days[dt] = 1;
    });
    Object.keys(att).forEach(function (k) { att[k].sort(function (a, b) { return a.date < b.date ? -1 : 1; }); });
    out.attendance = att;
    out.days = Object.keys(days).sort();
    var mk = {};
    (snap.marks || []).forEach(function (r) {
      mk[r.studentId] = mk[r.studentId] || {};
      mk[r.studentId][r.subject] = { term1: Number(r.term1) || 0, term2: Number(r.term2) || 0, target: Number(r.target) || 0 };
    });
    out.marks = mk;
    out.plans = (snap.plans || []).map(function (p) { return { id: p.id, classId: p.classId, date: d2(p.date), title: p.title, notes: p.notes, homework: p.homework, by: p.by }; });
    out.messages = (snap.messages || []).map(function (m) { return { id: m.id, audience: m.audience, text: m.text, by: m.by, when: d2(m.when) }; });
    out.rubrics = (snap.rubrics || []).map(function (r) { return { id: r.id, name: r.name, subject: r.subject, criteria: r.criteria }; });
    out.rubricScores = (snap.rubricScores || []).map(function (x) { return { rubricId: x.rubricId, studentId: x.studentId, criterion: Number(x.criterion), level: Number(x.level) }; });
    out.assessments = (snap.assessments || []).map(function (a) { return { id: a.id, classId: a.classId, name: a.name, date: d2(a.date), type: a.type, outOf: Number(a.outOf) || 100 }; });
    out.assessmentMarks = (snap.assessmentMarks || []).map(function (m) { return { assessmentId: m.assessmentId, studentId: m.studentId, mark: Number(m.mark) }; });
    out.crowdActivities = (snap.crowdActivities || []).map(function (a) { return { id: a.id, classId: a.classId, title: a.title, instructions: a.instructions, dueDate: d2(a.dueDate), anonymous: String(a.anonymous), by: a.by, created: String(a.created || "") }; });
    out.crowdResponses = (snap.crowdResponses || []).map(function (r) { return { id: r.id, activityId: r.activityId, studentId: r.studentId, text: r.text, ts: String(r.ts || "") }; });
    out.crowdRatings = (snap.crowdRatings || []).map(function (r) { return { activityId: r.activityId, responseId: r.responseId, raterId: r.raterId, rating: Number(r.rating) }; });
    out.behaviour = (snap.behaviour || []).map(function (b) { return { id: b.id, studentId: b.studentId, date: d2(b.date), type: String(b.type || "positive"), points: Number(b.points) || 0, descriptor: b.descriptor, comment: b.comment, by: b.by }; });
    out.needs = (snap.needs || []).map(function (n) { return { id: n.id, studentId: n.studentId, category: n.category, summary: n.summary, strategies: n.strategies, review: d2(n.review), status: String(n.status || "open"), by: n.by }; });
    out.libraryItems = (snap.libraryItems || []).map(function (x) { return { id: x.id, title: x.title, author: x.author, type: String(x.type || "book"), copies: Number(x.copies) || 1 }; });
    out.libraryLoans = (snap.libraryLoans || []).map(function (x) { return { id: x.id, itemId: x.itemId, studentId: x.studentId, loaned: d2(x.loaned), due: d2(x.due), returned: d2(x.returned) }; });
    out.resources = (snap.resources || []).map(function (r) { return { id: r.id, title: r.title, type: String(r.type || "link"), subject: r.subject, url: r.url, notes: r.notes, by: r.by }; });
    out.activities = (snap.activities || []).map(function (x) { return { id: x.id, name: x.name, day: x.day, time: x.time, room: x.room, capacity: Number(x.capacity) || 0, leader: x.leader, description: x.description }; });
    out.activitySignups = (snap.activitySignups || []).map(function (x) { return { id: x.id, activityId: x.activityId, studentId: x.studentId, when: d2(x.when) }; });
    out.applications = (snap.applications || []).map(function (x) { return { id: x.id, nameEn: x.nameEn, nameAr: x.nameAr, dob: d2(x.dob), guardian: x.guardian, phone: x.phone, email: x.email, yearGroup: x.yearGroup, status: String(x.status || "new"), notes: x.notes, created: d2(x.created) }; });
    out.fees = (snap.fees || []).map(function (f) { return { id: f.id, name: f.name, type: String(f.type || "tuition"), amount: Number(f.amount) || 0, term: f.term, due: d2(f.due), audience: String(f.audience || "all"), audienceId: f.audienceId, lateFee: Number(f.lateFee) || 0, lateDays: Number(f.lateDays) || 0 }; });
    out.feeInstallments = (snap.feeInstallments || []).map(function (x) { return { id: x.id, feeId: x.feeId, seq: Number(x.seq) || 1, label: x.label, due: d2(x.due), amount: Number(x.amount) || 0 }; });
    out.discounts = (snap.discounts || []).map(function (x) { return { id: x.id, name: x.name, type: String(x.type || "percent"), value: Number(x.value) || 0, audience: String(x.audience || "all"), audienceId: x.audienceId, feeId: x.feeId }; });
    out.permissions = snap.permissions || {};
    out.busRoutes = (snap.busRoutes || []).map(function (x) { return { id: String(x.id || ""), name: x.name || "", driver: x.driver || "", driverPhone: String(x.driverPhone || ""), vehicle: x.vehicle || "", capacity: Number(x.capacity) || 0 }; });
    out.busStops = (snap.busStops || []).map(function (x) { return { id: String(x.id || ""), routeId: String(x.routeId || ""), name: x.name || "", pickup: String(x.pickup || ""), dropoff: String(x.dropoff || "") }; });
    out.busRiders = (snap.busRiders || []).map(function (x) { return { id: String(x.id || ""), routeId: String(x.routeId || ""), stopId: String(x.stopId || ""), studentId: String(x.studentId || "") }; });
    out.homework = (snap.homework || []).map(function (x) { return { id: String(x.id || ""), classId: String(x.classId || ""), subjectId: String(x.subjectId || ""), date: String(x.date || "").slice(0, 10), title: x.title || "", details: x.details || "", due: String(x.due || "").slice(0, 10), maxMark: Number(x.maxMark) || 0, teacherId: String(x.teacherId || ""), created: String(x.created || ""), by: x.by || "" }; });
    out.homeworkSubs = (snap.homeworkSubs || []).map(function (x) { return { id: String(x.id || ""), homeworkId: String(x.homeworkId || ""), studentId: String(x.studentId || ""), text: x.text || "", submittedAt: String(x.submittedAt || ""), status: String(x.status || "submitted"), mark: (x.mark === "" || x.mark == null) ? "" : String(x.mark), comment: x.comment || "" }; });
    out.lessonAtt = (snap.lessonAtt || []).map(function (x) { return { id: String(x.id || ""), date: String(x.date || "").slice(0, 10), period: Number(x.period) || 0, fgId: String(x.fgId || ""), subjectId: String(x.subjectId || ""), studentId: String(x.studentId || ""), state: String(x.state || "") }; });
    out.meetings = (snap.meetings || []).map(function (x) { return { id: String(x.id || ""), title: x.title || "", date: String(x.date || "").slice(0, 10), teacherId: String(x.teacherId || ""), fgId: String(x.fgId || ""), start: hhmm(x.start), end: hhmm(x.end), slotMin: Number(x.slotMin) || 10, location: x.location || "", status: String(x.status || "open") }; });
    out.meetingBookings = (snap.meetingBookings || []).map(function (x) { return { id: String(x.id || ""), meetingId: String(x.meetingId || ""), slot: String(x.slot || ""), studentId: String(x.studentId || ""), by: x.by || "", note: x.note || "", status: String(x.status || "booked") }; });
    out.exitPermits = (snap.exitPermits || []).map(function (x) { return { id: String(x.id || ""), studentId: String(x.studentId || ""), date: String(x.date || "").slice(0, 10), timeOut: hhmm(x.timeOut), reason: x.reason || "", guardian: Number(x.guardian) ? 1 : 0, by: x.by || "", status: String(x.status || "open") }; });
    out.cover = (snap.cover || []).map(function (x) { return { id: String(x.id || ""), date: String(x.date || "").slice(0, 10), teacherId: String(x.teacherId || ""), period: Number(x.period) || 0, fgId: String(x.fgId || ""), subjectId: String(x.subjectId || ""), coverId: String(x.coverId || ""), by: x.by || "", created: String(x.created || "") }; });
    out.alerts = (snap.alerts || []).map(function (x) { return { id: String(x.id || ""), studentId: String(x.studentId || ""), type: x.type || "", ref: x.ref || "", message: x.message || "", created: String(x.created || ""), read: String(x.read || "") }; });
    out.examCommittees = (snap.examCommittees || []).map(function (x) { return { id: String(x.id || ""), name: x.name || "", room: x.room || "", invigilators: String(x.invigilators || "") }; });
    out.examSittings = (snap.examSittings || []).map(function (x) { return { id: String(x.id || ""), subjectId: String(x.subjectId || ""), board: x.board || "", code: String(x.code || ""), session: String(x.session || ""), date: String(x.date || "").slice(0, 10), start: String(x.start || ""), end: String(x.end || ""), committeeId: String(x.committeeId || "") }; });
    out.examSeats = (snap.examSeats || []).map(function (x) { return { id: String(x.id || ""), sittingId: String(x.sittingId || ""), studentId: String(x.studentId || ""), seat: String(x.seat || "") }; });
    out.remarks = (snap.remarks || []).map(function (x) { return { id: String(x.id || ""), studentId: String(x.studentId || ""), subjectId: String(x.subjectId || ""), board: x.board || "", code: String(x.code || ""), session: String(x.session || ""), reason: x.reason || "", status: String(x.status || "requested"), officer: x.officer || "", parent: x.parent || "", ref: x.ref || "", created: String(x.created || "").slice(0, 10) }; });
    if (snap.expenses) out.expenses = (snap.expenses || []).map(function (x) { return { id: String(x.id || ""), date: String(x.date || "").slice(0, 10), category: x.category || "", payee: x.payee || "", amount: Number(x.amount) || 0, note: x.note || "", by: x.by || "" }; });
    out.audit = (snap.audit || []).map(function (x) { return { id: String(x.id || ""), when: String(x.when || ""), user: x.user || "", role: x.role || "", action: x.action || "", target: x.target || "", note: x.note || "" }; });
    out.reportCards = (snap.reportCards || []).map(function (x) { return { id: String(x.id || ""), studentId: String(x.studentId || ""), term: String(x.term || ""), comment: String(x.comment || ""), effort: String(x.effort || ""), conduct: String(x.conduct || "") }; });
    out.subjectChoices = (snap.subjectChoices || []).map(function (x) { return { id: String(x.id || ""), studentId: String(x.studentId || ""), subjectId: String(x.subjectId || ""), status: String(x.status || "pending"), created: String(x.created || ""), by: x.by }; });
    out.examEntries = (snap.examEntries || []).map(function (x) { return { id: String(x.id || ""), subjectId: String(x.subjectId || ""), board: String(x.board || ""), session: String(x.session || ""), code: String(x.code || ""), option: String(x.option || ""), fee: Number(x.fee) || 0 }; });
    out.dataRequests = (snap.dataRequests || []).map(function (x) { return { id: x.id, personType: String(x.personType || "student"), personId: String(x.personId || ""), field: String(x.field || ""), value: String(x.value || ""), note: x.note, by: x.by, created: String(x.created || ""), status: String(x.status || "pending"), decidedBy: x.decidedBy, decidedAt: x.decidedAt }; });
    out.payments = (snap.payments || []).map(function (p) { return { id: p.id, feeId: p.feeId, studentId: p.studentId, amount: Number(p.amount) || 0, method: String(p.method || "cash"), date: d2(p.date), receipt: p.receipt, note: p.note }; });
    out.accounts = (snap.users || []).map(function (u) {
      return { id: u.id, username: u.username, role: u.role, personId: u.personId, name: { en: u.nameEn, ar: u.nameAr }, email: u.email || '', status: u.status || 'active', lastLogin: fmtLogin(u.lastLogin) };
    });
    return out;
  }
  function loadLive() {
    if (!API_URL) return;
    if (!TOKEN) return;
    var attempt = 0;
    function go() {
      attempt++;
      apiGet().then(function (snap) {
        window.__SNAP = snap;
        D = window.SCHOOL_DATA = hydrate(snap);
        if (session && (session.role === "parent" || session.role === "student")) {
          var me = (D.accounts || []).filter(function (a) { return String(a.username) === String(session.username); })[0];
          var live = me ? String(me.personId || "").split(",").map(function (x) { return x.trim(); }).filter(Boolean) : [];
          var known = (D.students || []).map(function (s2) { return String(s2.id); });
          if (live.length && known.length) live = live.filter(function (id) { return known.indexOf(id) >= 0; });
          if (!live.length && known.length) live = known.slice();
          if (live.length) {
            var keep = (session.kids || []).map(String).filter(function (id) { return live.indexOf(id) >= 0; });
            live.forEach(function (id) { if (keep.indexOf(id) < 0) keep.push(id); });
            var cur = String(session.personId || "");
            if (keep.join(",") !== (session.kids || []).join(",") || keep.indexOf(cur) < 0) {
              session.kids = keep;
              if (keep.indexOf(cur) < 0) session.personId = keep[0] || cur;
              try { writeStore("igs.session", JSON.stringify(session)); } catch (e1) {}
            }
          }
        }
        DB = { v: 1, attendance: {}, timetable: {}, marks: {},
               plans: (D.plans || []).slice(),
               messages: (D.messages || []).slice() };
        LIVE = true;
        render();
        var b = document.getElementById("liveBanner");
        if (b) b.parentNode.removeChild(b);
      }).catch(function (err) {
        if (err && err.message === "unauthorized") { render(); return; }
        if (attempt < 2) { setTimeout(go, 1500); return; }
        liveError();
      });
    }
    go();
  }
  function liveError() {
    if (document.getElementById("liveBanner")) return;
    var d = document.createElement("div");
    d.id = "liveBanner";
    d.textContent = L("Can't reach the school server - showing demo data. Tap here to retry.", "مش قادر يوصل لسيرفر المدرسة - بتشوف بيانات تجريبية. اضغط هنا للمحاولة تاني.");
    d.style.cssText = "position:fixed;left:0;right:0;top:0;z-index:9999;background:#b91c1c;color:#fff;font:600 13px/1.45 system-ui,sans-serif;padding:10px 14px;text-align:center;cursor:pointer";
    d.onclick = function () { d.parentNode.removeChild(d); loadLive(); };
    document.body.appendChild(d);
  }

  /* ---------- stage-1 local store (browser only) ---------- */
  var STORE_KEY = "igs.store.v1";
  var DB = (function () {
    var raw = readStore(STORE_KEY);
    var d = null;
    try { d = raw ? JSON.parse(raw) : null; } catch (e) { d = null; }
    if (!d || d.v !== 1) {
      var t0 = new Date();
      var iso = function (back) { var x = new Date(t0.getTime() - back * 86400000); return x.getFullYear() + "-" + (x.getMonth() < 9 ? "0" : "") + (x.getMonth() + 1) + "-" + (x.getDate() < 10 ? "0" : "") + x.getDate(); };
      d = {
        v: 1, attendance: {}, timetable: {}, marks: {},
        plans: [
          { id: "P1", classId: "C1", title: "Fractions: adding and subtracting", date: iso(2), notes: "Recap equivalent fractions, then worked examples on the board.", homework: "Exercise 4B, questions 1-12", by: "Youssef Adel" },
          { id: "P2", classId: "C1", title: "Fractions: word problems", date: iso(0), notes: "Group work on the three problem cards, then review as a class.", homework: "Worksheet 4C", by: "Youssef Adel" },
          { id: "P3", classId: "C2", title: "Writing a formal letter", date: iso(1), notes: "Structure and tone; students draft the opening paragraph.", homework: "Finish the draft letter", by: "Mariam Hassan" }
        ],
        messages: [
          { id: "M1", audience: "parents", text: "Parents evening is on Thursday 7 January, 4pm to 7pm in the main hall. Please reply to confirm your slot.", by: "Tariq Mansour", when: iso(1) }
        ]
      };
    }
    return d;
  })();
  function persist() { writeStore(STORE_KEY, JSON.stringify(DB)); }
  function pad(n) { return n < 10 ? "0" + n : "" + n; }
  function todayISO() { var d = new Date(); return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function timetableFor(fgId) { return DB.timetable[fgId] || D.timetable[fgId]; }
  function marksFor(studentId) { return DB.marks[studentId] || D.marks[studentId] || {}; }
  function plansFor(classId) {
    return DB.plans.filter(function (p) { return p.classId === classId; }).sort(function (a, b) { return a.date < b.date ? 1 : a.date > b.date ? -1 : 0; });
  }
  function myClassList() {
    if (session.role === "teacher") return D.classes.filter(function (c) { return c.teacher === session.personId; });
    if (session.role === "admin") return D.classes;
    var st = studentById(session.personId);
    return D.classes.filter(function (c) { return c.formGroup === st.formGroup; });
  }
  function myFormGroups() {
    if (session.role === "admin") return D.formGroups;
    if (session.role === "teacher") {
      var ids = {};
      D.classes.forEach(function (c) { if (c.teacher === session.personId) ids[c.formGroup] = 1; });
      D.formGroups.forEach(function (f) { if (f.tutor === session.personId) ids[f.id] = 1; });
      return D.formGroups.filter(function (f) { return ids[f.id]; });
    }
    var st = studentById(session.personId);
    return D.formGroups.filter(function (f) { return f.id === st.formGroup; });
  }
  function registerFor(fgId, date) {
    var reg = DB.attendance[fgId] && DB.attendance[fgId][date];
    if (reg) return reg;
    var out = {};
    studentsIn(fgId).forEach(function (s) {
      var demo = (D.attendance[s.id] || []).filter(function (r) { return r.date === date; })[0];
      out[s.id] = demo ? demo.state : "P";
    });
    return out;
  }
  function registerSaved(fgId, date) { return !!(DB.attendance[fgId] && DB.attendance[fgId][date]); }
  function fgAttendanceRate(fgId) {
    var kids = studentsIn(fgId);
    if (!kids.length) return 0;
    var sum = 0;
    kids.forEach(function (s) { sum += attendanceStats(s.id).rate; });
    return Math.round(sum / kids.length);
  }

  var T2 = {
    register: ["Register", "كشف الحضور"],
    saved: ["Saved", "اتسجل"],
    markAllPresent: ["All present", "الكل حاضر"],
    history: ["Last days", "الأيام الأخيرة"],
    myAttendance: ["My attendance", "حضوري"],
    average: ["Average", "المتوسط"],
    addPlan: ["Add lesson plan", "إضافة خطة درس"],
    lessonTitle: ["Title", "العنوان"],
    notes: ["Notes", "ملاحظات"],
    homework: ["Homework", "الواجب"],
    date: ["Date", "التاريخ"],
    save: ["Save", "حفظ"],
    send: ["Send", "إرسال"],
    message: ["Message", "الرسالة"],
    audience: ["To", "إلى"],
    allStaff: ["All staff", "كل الموظفين"],
    allParents: ["All parents", "كل أولياء الأمور"],
    formGroupAud: ["A form group", "فصل"],
    wall: ["Message wall", "حائط الرسائل"],
    delete: ["Delete", "حذف"],
    noPlans: ["No lesson plans yet for this class", "مفيش خطط دروس للفصل ده لسه"],
    slotEditor: ["Edit period", "تعديل الحصة"],
    cancel: ["Cancel", "إلغاء"],
    pickClass: ["Class", "الفصل"],
    writtenBy: ["By", "بواسطة"],
    studentMarks: ["My marks", "درجاتي"],
    classAvg: ["Class average", "متوسط الفصل"],
    nothingYet: ["Nothing here yet", "مفيش حاجة هنا لسه"],
    attendanceNote: ["Tap a student's P / L / A. Every tap saves.", "اضغط P / L / A جنب اسم الطالب. كل ضغطة بتتحفظ."],
    timetableAdminNote: ["Tap a period to change its subject, teacher or room.", "اضغط على حصة تغيّر المادة أو المدرس أو القاعة."],
    markbookNote: ["Type a mark and press Tab or tap away - it saves.", "اكتب الدرجة واطلع برة الخانة - بتتحفظ."]
  };
  Object.keys(T2).forEach(function (k) { T[k] = T2[k]; });

  /* ---------- attendance ---------- */
  function attendanceScreen() {
    if (session.role === "student" || session.role === "parent") return ownAttendance();
    var fgs = myFormGroups();
    var fgId = ui.attFg && fgs.some(function (f) { return f.id === ui.attFg; }) ? ui.attFg : fgs[0].id;
    var date = todayISO();
    var reg = registerFor(fgId, date);
    var kids = studentsIn(fgId);
    var p = 0, l = 0, a = 0;
    kids.forEach(function (s) { if (reg[s.id] === "P") p++; else if (reg[s.id] === "L") l++; else a++; });
    var picker = fgs.length > 1 ? '<div class="tools"><select class="select" data-att-fg>' + fgs.map(function (f) {
      return '<option value="' + f.id + '"' + (f.id === fgId ? " selected" : "") + ">" + nm(f) + "</option>";
    }).join("") + "</select></div>" : '<h2 class="group-label">' + nm(fgs[0]) + "</h2>";
    var rows = kids.map(function (s) {
      var st = reg[s.id] || "P";
      return '<div class="att-row"><span class="avatar sm">' + initials(s) + "</span>" +
        '<span class="att-name">' + personName(s) + "</span>" +
        '<span class="att-btns">' +
        ["P", "L", "A"].map(function (code) {
          return '<button class="att-btn att-' + code + (st === code ? " is-on" : "") + '" data-att="' + code + '" data-sid="' + s.id + '" data-fg="' + fgId + '" data-date="' + date + '">' + t(code === "P" ? "pMark" : code === "L" ? "lMark" : "aMark") + "</button>";
        }).join("") + "</span></div>";
    }).join("");
    var hist = D.days.slice(-6).reverse().map(function (d) {
      var saved = DB.attendance[fgId] && DB.attendance[fgId][d];
      var pp = 0, aa = 0, ll = 0;
      kids.forEach(function (s) {
        var st = saved ? saved[s.id] : ((D.attendance[s.id] || []).filter(function (r) { return r.date === d; })[0] || {}).state;
        if (st === "P") pp++; else if (st === "L") ll++; else if (st === "A") aa++;
      });
      return '<div class="hist-row"><span>' + fmtDate(d) + "</span>" +
        '<span class="muted small">' + t("present") + " " + pp + " · " + t("late") + " " + ll + " · " + t("absent") + " " + aa + "</span></div>";
    }).join("");
    return '<div class="page">' + picker +
      '<section class="card att-head"><div><h2>' + t("register") + "</h2>" +
      '<span class="muted small">' + fmtDate(date) + " · " + nm(fgById(fgId)) + "</span></div>" +
      '<div class="chips"><span class="chip chip-ok">' + t("present") + " " + p + "</span>" +
      '<span class="chip chip-warn">' + t("late") + " " + l + "</span>" +
      '<span class="chip chip-bad">' + t("absent") + " " + a + "</span></div></section>" +
      '<div class="att-list">' + rows + "</div>" +
      '<p class="foot-note">' + t("attendanceNote") + (registerSaved(fgId, date) ? " · " + t("saved") : "") + "</p>" +
      '<h3 class="sub-label">' + t("history") + "</h3>" +
      '<section class="card">' + hist + "</section></div>";
  }
  function ownAttendance() {
    var st = studentById(session.personId);
    var s2 = attendanceStats(st.id);
    var rows = s2.rows.slice().reverse().map(function (r) {
      var tone = r.state === "P" ? "ok" : r.state === "L" ? "warn" : "bad";
      var label = r.state === "P" ? "present" : r.state === "L" ? "late" : "absent";
      return '<div class="row plain"><span class="row-main"><strong>' + fmtDate(r.date) + "</strong></span>" +
        '<span class="chip chip-' + tone + '">' + t(label) + "</span></div>";
    }).join("");
    return '<div class="page"><section class="card"><div class="ring-row">' +
      '<div class="ring" style="--pct:' + s2.rate + '"><span>' + s2.rate + "%</span></div>" +
      '<div class="ring-legend">' + legend("present", s2.present, "ok") + legend("late", s2.late, "warn") + legend("absent", s2.absent, "bad") + "</div>" +
      "</div></section><h3 class=\"sub-label\">" + t("history") + "</h3>" +
      '<div class="list">' + rows + "</div></div>";
  }

  /* ---------- markbook ---------- */
  function markbookScreen() {
    if (session.role === "student" || session.role === "parent") {
      var st = studentById(session.personId);
      var m0 = marksFor(st.id);
      return '<div class="page"><h2 class="group-label">' + personName(st) + " · " + t("studentMarks") + "</h2>" +
        '<section class="card"><table class="marks"><thead><tr><th>' + t("subject") + "</th><th>" + t("term1") + "</th><th>" + t("term2") + "</th><th>" + t("target") + "</th></tr></thead><tbody>" +
        D.subjects.map(function (sub) {
          var r = m0[sub.id] || { term1: 0, term2: 0, target: 0 };
          return "<tr><td>" + nm(sub) + "</td><td>" + r.term1 + '</td><td><div class="bar"><span style="width:' + r.term2 + '%"></span></div><b>' + r.term2 + "</b></td><td>" + r.target + "</td></tr>";
        }).join("") + "</tbody></table></section></div>";
    }
    var list = myClassList();
    var cid = ui.mbClass && list.some(function (c) { return c.id === ui.mbClass; }) ? ui.mbClass : list[0].id;
    var c = classById(cid), kids = studentsOfClass(c), sub = subjectById(c.subject);
    var sums = { term1: 0, term2: 0, target: 0 };
    var body = kids.map(function (s) {
      var r = marksFor(s.id)[sub.id] || { term1: 0, term2: 0, target: 0 };
      sums.term1 += Number(r.term1); sums.term2 += Number(r.term2); sums.target += Number(r.target);
      return "<tr><td>" + personName(s) + "</td>" +
        ['term1', 'term2', 'target'].map(function (f) {
          return '<td><input class="mark-input" type="number" min="0" max="100" value="' + r[f] + '" data-mark="' + s.id + ":" + f + '" data-sub="' + sub.id + '" inputmode="numeric"></td>';
        }).join("") + "</tr>";
    }).join("");
    var n = kids.length || 1;
    return '<div class="page">' +
      '<div class="tools"><select class="select wide" data-mb-class>' + list.map(function (x) {
        return '<option value="' + x.id + '"' + (x.id === cid ? " selected" : "") + ">" + nm(subjectById(x.subject)) + " · " + nm(fgById(x.formGroup)) + "</option>";
      }).join("") + "</select></div>" +
      '<p class="foot-note">' + personName(staffById(c.teacher)) + " · " + t("room") + " " + c.room + " · " + t("markbookNote") + "</p>" +
      '<section class="card"><table class="marks mark-entry"><thead><tr><th>' + t("studentsCount") + "</th><th>" + t("term1") + "</th><th>" + t("term2") + "</th><th>" + t("target") + "</th></tr></thead><tbody>" +
      body + "</tbody><tfoot><tr><td>" + t("classAvg") + "</td>" +
      '<td data-avg="term1">' + Math.round(sums.term1 / n) + '</td><td data-avg="term2">' + Math.round(sums.term2 / n) + '</td><td data-avg="target">' + Math.round(sums.target / n) + "</td></tr></tfoot></table></section></div>";
  }

  /* ---------- planner ---------- */
  function plannerScreen() {
    var list = myClassList();
    var canEdit = session.role === "admin" || session.role === "teacher";
    var cid = ui.plClass && list.some(function (c) { return c.id === ui.plClass; }) ? ui.plClass : list[0].id;
    var c = classById(cid);
    var plans = plansFor(cid);
    var form = canEdit ? '<section class="card"><h3 class="sub-label">' + t("addPlan") + "</h3>" +
      '<div class="plan-form">' +
      '<input data-plan="title" placeholder="' + t("lessonTitle") + '">' +
      '<input data-plan="date" type="date" value="' + todayISO() + '">' +
      '<textarea data-plan="notes" rows="2" placeholder="' + t("notes") + '"></textarea>' +
      '<input data-plan="homework" placeholder="' + t("homework") + '">' +
      '<button class="btn primary" data-action="add-plan" data-class="' + cid + '">' + t("save") + "</button>" +
      "</div></section>" : "";
    var items = plans.length ? plans.map(function (p) {
      return '<section class="card plan-card"><div class="plan-top"><strong>' + p.title + "</strong>" +
        '<span class="muted small">' + fmtDate(p.date) + "</span></div>" +
        (p.notes ? "<p>" + p.notes + "</p>" : "") +
        (p.homework ? '<p class="hw"><b>' + t("homework") + ":</b> " + p.homework + "</p>" : "") +
        '<span class="muted small">' + t("writtenBy") + " " + p.by + "</span>" +
        (canEdit ? ' <button class="link-btn" data-action="del-plan" data-plan-id="' + p.id + '">' + t("delete") + "</button>" : "") +
        "</section>";
    }).join("") : '<p class="empty">' + t("noPlans") + "</p>";
    return '<div class="page">' +
      '<div class="tools"><select class="select wide" data-pl-class>' + list.map(function (x) {
        return '<option value="' + x.id + '"' + (x.id === cid ? " selected" : "") + ">" + nm(subjectById(x.subject)) + " · " + nm(fgById(x.formGroup)) + "</option>";
      }).join("") + "</select></div>" + form + items + "</div>";
  }

  /* ---------- messenger ---------- */
  function messengerScreen() {
    var canPost = session.role === "admin" || session.role === "teacher";
    var audiences = [{ v: "staff", label: t("allStaff") }, { v: "parents", label: t("allParents") }];
    if (canPost) {
      myFormGroups().forEach(function (f) { audiences.push({ v: "fg:" + f.id, label: nm(f) }); });
    }
    var compose = canPost ? '<section class="card"><h3 class="sub-label">' + t("message") + "</h3>" +
      '<div class="plan-form">' +
      '<select class="select wide" data-msg-audience>' + audiences.map(function (a) { return '<option value="' + a.v + '">' + a.label + "</option>"; }).join("") + "</select>" +
      '<textarea data-msg-text rows="3" placeholder="' + t("message") + '"></textarea>' +
      '<button class="btn primary" data-action="send-msg">' + t("send") + "</button></div></section>" : "";
    var st = session.role === "student" || session.role === "parent" ? studentById(session.personId) : null;
    var msgs = DB.messages.filter(function (m) {
      if (!st) return true;
      return m.audience === "parents" || m.audience === "fg:" + st.formGroup;
    });
    var wall = msgs.length ? msgs.map(function (m) {
      var aud = m.audience === "staff" ? t("allStaff") : m.audience === "parents" ? t("allParents") : nm(fgById(m.audience.slice(3)) || { en: m.audience, ar: m.audience });
      return '<section class="card msg-card"><div class="plan-top"><strong>' + m.by + '</strong><span class="muted small">' + (/^\d{4}-\d{2}-\d{2}$/.test(m.when) ? fmtDate(m.when) : m.when) + "</span></div>" +
        "<p>" + m.text + "</p>" +
        '<div class="chips"><span class="chip chip-quiet">' + t("audience") + ": " + aud + "</span></div></section>";
    }).join("") : '<p class="empty">' + t("nothingYet") + "</p>";
    return '<div class="page">' + compose + '<h3 class="sub-label">' + t("wall") + "</h3>" + wall + "</div>";
  }

  /* ---------- timetable admin ---------- */
  function timetableAdminScreen() {
    if (session.role !== "admin") return homeScreen();
    var fgId = ui.ttFg || D.formGroups[0].id;
    var grid = timetableFor(fgId);
    var picker = '<div class="tools"><select class="select" data-tt-fg>' + D.formGroups.map(function (f) {
      return '<option value="' + f.id + '"' + (f.id === fgId ? " selected" : "") + ">" + nm(f) + "</option>";
    }).join("") + "</select></div>";
    var days = D.weekdays.map(function (wd, di) {
      return '<section class="card day-card"><h3 class="day-head">' + nm(wd) + "</h3>" +
        D.periods.map(function (p, pi) {
          var cell = grid[di][pi], sub = subjectById(cell.subject);
          return '<button class="tt-row tt-edit" data-slot="' + di + ":" + pi + '">' +
            '<span class="tt-period">' + p.n + "</span>" +
            '<span class="tt-sub">' + nm(sub) + '<em class="muted small">' + personName(staffById(cell.teacher)) + " · " + cell.room + "</em></span>" +
            icon("edit") + "</button>";
        }).join("") + "</section>";
    }).join("");
    var editor = "";
    if (ui.slot) {
      var parts = ui.slot.split(":"), di = Number(parts[0]), pi = Number(parts[1]);
      var cell = grid[di][pi];
      editor = '<section class="card slot-editor"><h3 class="sub-label">' + t("slotEditor") + " · " + nm(D.weekdays[di]) + " · " + t("day") + " " + (pi + 1) + "</h3>" +
        '<div class="plan-form">' +
        '<select class="select wide" data-slot-subject>' + D.subjects.map(function (s) {
          return '<option value="' + s.id + '"' + (s.id === cell.subject ? " selected" : "") + ">" + nm(s) + "</option>";
        }).join("") + "</select>" +
        '<select class="select wide" data-slot-teacher>' + D.staff.filter(function (x) { return x.role === "teacher"; }).map(function (x) {
          return '<option value="' + x.id + '"' + (x.id === cell.teacher ? " selected" : "") + ">" + personName(x) + "</option>";
        }).join("") + "</select>" +
        '<input data-slot-room value="' + cell.room + '" placeholder="' + t("room") + '">' +
        '<div class="row-btns"><button class="btn primary" data-action="save-slot" data-fg="' + fgId + '" data-slot="' + ui.slot + '">' + t("save") + "</button>" +
        '<button class="btn ghost" data-action="cancel-slot">' + t("cancel") + "</button></div>" +
        "</div></section>";
    }
    return '<div class="page">' + picker + '<p class="foot-note">' + t("timetableAdminNote") + "</p>" + editor + days + "</div>";
  }

  /* ---------- render ---------- */
  function render() {
    try { renderInner(); } catch (err) {
      try { if (window.console && console.error) console.error(err); } catch (e0) {}
      app.innerHTML = '<div class="public-page"><section class="card"><h2>' + L("Something went wrong", "حصل خطأ") + "</h2>" +
        '<p class="body-text">' + L("The page could not load. Please reload, or contact the school if it keeps happening.", "الصفحة مش قادرة تتحمل. جرّب تعمل تحديث، أو كلم المدرسة لو بتتكرر.") + "</p>" +
        '<div class="tools"><button class="btn primary" onclick="location.reload()">' + L("Reload", "تحديث") + "</button></div></section></div>";
      document.body.classList.remove("drawer-open");
    }
  }
  function loadingScreen() {
    var msg = LOADERR
      ? L("Can't reach the school server.", "مش قادر يوصل لسيرفر المدرسة.")
      : L("Loading school data...", "بيحمّل بيانات المدرسة...");
    return '<div class="login"><div class="login-card">' +
      '<div class="crest">IG</div>' +
      '<p class="muted">' + msg + "</p>" +
      (LOADERR
        ? '<div class="tools"><button class="btn primary full" type="button" data-action="retry-live">' + L("Try again", "جرّب تاني") + "</button></div>"
        : "") +
      '<div class="login-foot"><button class="link-btn" type="button" data-action="signout">' + t("signOut") + "</button></div>" +
      "</div></div>";
  }
  function unlinkedScreen() {
    return '<div class="page"><section class="card">' +
      "<h2>" + L("This account is not linked to a student record", "الحساب ده مش مربوط بسجل طالب") + "</h2>" +
      '<p class="body-text">' + L("Ask the school office to link this account to a student, then sign in again.", "اطلب من مكتب المدرسة يربط الحساب ده بطالب، وبعدها ادخل تاني.") + "</p>" +
      '<div class="tools"><button class="btn primary" type="button" data-action="signout">' + t("signOut") + "</button></div>" +
      "</section></div>";
  }
  function renderInner() {
    var r = route();
    ui.renderPath = r.path;
    if (r.path !== "scan") scanStop();
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    if (r.path !== "apply") ui.publicApply = 0;
    if (!session && (r.path === "apply" || ui.publicApply)) {
      app.innerHTML = publicApplyScreen();
      document.body.classList.remove("drawer-open");
      return;
    }
    if (API_URL && !SCHOOL_CODE) {
      app.innerHTML = LOCK ? lockScreen() : activateScreen();
      document.body.classList.remove("drawer-open");
      return;
    }
    if (LOCK) {
      app.innerHTML = lockScreen();
      document.body.classList.remove("drawer-open");
      return;
    }
    if (r.path === "owner") {
      app.innerHTML = ownerScreen();
      document.body.classList.remove("drawer-open");
      return;
    }
    if (!session) {
      app.innerHTML = loginScreen();
      document.body.classList.remove("drawer-open");
      mountGoogle();
      return;
    }
    if (isPupilRole() && !session.demo && !studentById(session.personId)) {
      var gateOpen = API_URL && TOKEN && !LIVE && !LOADERR && (!GATE_T0 || Date.now() - GATE_T0 < 8000);
      if (gateOpen) {
        if (!GATE_T0) {
          GATE_T0 = Date.now();
          setTimeout(function () { render(); }, 8000);
        }
        app.innerHTML = loadingScreen();
        document.body.classList.remove("drawer-open");
        return;
      }
      app.innerHTML = unlinkedScreen();
      document.body.classList.remove("drawer-open");
      return;
    }
    var inner;
    if (r.path === "home") inner = homeScreen();
    else if (r.path === "students") inner = studentsScreen();
    else if (r.path === "student") {
      if (session.role === "parent" && r.id && isMyChild(r.id)) {
        ui.activeKid = String(r.id); session.personId = String(r.id);
        try { writeStore("igs.session", JSON.stringify(session)); } catch (e0) {}
      }
      inner = studentScreen(r.id || session.personId);
    }
    else if (r.path === "classes") inner = classesScreen();
    else if (r.path === "class") inner = classScreen(r.id);
    else if (r.path === "timetable") inner = timetableScreen();
    else if (r.path === "staff") inner = staffScreen();
    else if (r.path === "departments") inner = departmentsScreen(r.id);
    else if (r.path === "tracking") inner = trackingScreen();
    else if (r.path === "formal") inner = formalScreen(r.id);
    else if (r.path === "rubrics") inner = rubricsScreen(r.id);
    else if (r.path === "crowd") inner = crowdScreen(r.id);
    else if (r.path === "behaviour") inner = behaviourScreen();
    else if (r.path === "needs") inner = needsScreen();
    else if (r.path === "library") inner = libraryScreen(r.id);
    else if (r.path === "resources") inner = resourcesScreen();
    else if (r.path === "activities") inner = activitiesScreen(r.id);
    else if (r.path === "apply") inner = session && session.role !== "student" && session.role !== "parent" && r.id ? applicationPrintScreen(r.id) : applyScreen();
    else if (r.path === "finance") inner = financeScreen(r.id);
    else if (r.path === "receipt") inner = receiptScreen(r.id);
    else if (r.path === "users") inner = session.role === "admin" ? usersScreen() : homeScreen();
    else if (r.path === "termreports") inner = termReportsScreen();
    else if (r.path === "bus") inner = busScreen(r.id);
    else if (r.path === "audit") inner = auditScreen();
    else if (r.path === "report") inner = reportCardScreen(r.id);
    else if (r.path === "account") inner = accountScreen(r.id);
    else if (r.path === "remarks") inner = remarksScreen();
    else if (r.path === "examtimetable") inner = examTimetableScreen();
    else if (r.path === "alerts") inner = alertsScreen();
    else if (r.path === "homework") inner = homeworkScreen(r.id);
    else if (r.path === "cover") inner = coverScreen();
    else if (r.path === "studentcard") inner = studentCardScreen(r.id);
    else if (r.path === "backup") inner = backupScreen();
    else if (r.path === "lessonatt") inner = lessonAttScreen();
    else if (r.path === "scan") inner = scanScreen();
    else if (r.path === "results") inner = resultsScreen(r.id);
    else if (r.path === "cert") inner = certificateScreen(r.id);
    else if (r.path === "meetings") inner = meetingsScreen();
    else if (r.path === "exits") inner = exitsScreen();
    else if (r.path === "monthly") inner = monthlyScreen();
    else if (r.path === "examsitting") inner = examSittingScreen(r.id);
    else if (r.path === "choices") inner = choicesScreen();
    else if (r.path === "statement") inner = statementScreen(r.id);
    else if (r.path === "dataupdater") inner = dataupdaterScreen();
    else if (r.path === "schooladmin") inner = schooladminScreen();
    else if (r.path === "settings" || r.path === "system") inner = settingsScreen();
    else if (r.path === "attendance") inner = attendanceScreen();
    else if (r.path === "markbook") inner = markbookScreen();
    else if (r.path === "planner") inner = plannerScreen();
    else if (r.path === "messenger") inner = messengerScreen();
    else if (r.path === "timetableadmin") inner = timetableAdminScreen();
    else if (r.path === "reports") inner = reportsScreen();
    else if (r.path === "soon") inner = soonScreen(r.id);
    else inner = homeScreen();
    var ownStudentPage = r.path === "student" && isPupilRole() && String(r.id || session.personId) === String(session.personId);
    var gateMod = r.path === "student" ? "students" : r.path === "class" ? "classes" : r.path === "receipt" ? "finance" : r.path === "settings" ? "system" : r.path === "soon" ? r.id : r.path;
    if (session && gateMod && !ownStudentPage && !permAllowed(session.role, gateMod)) inner = homeScreen();
    app.innerHTML = shell(inner);
    if (r.path !== "login") writeStore("igs.lastroute", "#/" + r.path + (r.id ? "/" + r.id : ""));
  }

  /* ---------- events ---------- */
  document.addEventListener("click", function (e) {
    var el = e.target.closest("[data-action],[data-demo],[data-tab],[data-setlang],[data-att],[data-slot],[data-rpt],[data-owner],[data-track],[data-rub],[data-fa-del],[data-rub-del],[data-cr],[data-cr-del],[data-bh-del],[data-nn-del],[data-lib-del],[data-lib-ret],[data-res-del],[data-act-del],[data-act-join],[data-act-cancel],[data-app-ok],[data-app-no],[data-app-del],[data-bus-del],[data-stop-del],[data-rider-del],[data-exp-del],[data-com-del],[data-sit-del],[data-alert-read],[data-remark-ok],[data-remark-no],[data-remark-parent],[data-remark-send],[data-fee-del],[data-pay-del],[data-fee-rcpt],[data-disc-del],[data-inst-clear],[data-req-ok],[data-req-no],[data-house-del],[data-fg-del],[data-appfilter],[data-print],[data-admit-reset],[data-choice-add],[data-choice-del],[data-choice-ok],[data-choice-no],[data-pick],[data-pick-submit],[data-hw-del],[data-hw-open],[data-hw-mark],[data-cover-del],[data-la-set],[data-meet-book],[data-meet-cancel],[data-meet-del],[data-exit-print],[data-exit-del],[data-kid-add],[data-kid-remove]");
    if (!el) return;
    var a = el.getAttribute("data-action");
    if (a === "open-drawer") { document.body.classList.add("drawer-open"); return; }
    if (a === "close-drawer") { document.body.classList.remove("drawer-open"); return; }
    if (a === "lang") { setLang(lang === "ar" ? "en" : "ar"); return; }
    if (a === "signout") { signOut(); return; }
    if (el.hasAttribute("data-rpt")) { ui.rptType = el.getAttribute("data-rpt"); render(); return; }
    if (a === "rpt-pdf") { printReport(); return; }
    if (el.hasAttribute("data-print")) { window.print(); return; }
    if (a === "rpt-xls") { exportExcel(); return; }
    if (el.hasAttribute("data-rub")) {
      var parts = el.getAttribute("data-rub").split(":");
      Array.prototype.forEach.call(el.parentNode.querySelectorAll(".rub-btn"), function (b) { b.classList.remove("is-on"); });
      el.classList.add("is-on");
      apiPost({ action: "rubricScore", rubricId: parts[0], studentId: parts[1], criterion: Number(parts[2]), level: Number(parts[3]) });
      return;
    }
    if (el.hasAttribute("data-pick")) {
      var pid = el.getAttribute("data-pick");
      ui.pick = ui.pick || {};
      if (ui.pick[pid]) delete ui.pick[pid]; else ui.pick[pid] = 1;
      render();
      return;
    }
    if (el.hasAttribute("data-pick-submit")) {
      var ids = Object.keys(ui.pick || {});
      if (!ids.length) { toast(L("Pick at least one subject.", "اختار مادة على الأقل.")); return; }
      apiPost({ action: "choiceSubmit", subjectIds: ids }).then(function (res) {
        if (res && res.ok && res.result) refreshSimple(["subjectChoices"], function () { toast(L("Request sent to the coordinator.", "الطلب اتبعت للمنسق.")); });
        else toast(L("Could not send.", "مش قادر يبعت."));
      });
      return;
    }
    if (el.hasAttribute("data-choice-add")) { saveChoice(el.getAttribute("data-choice-add")); return; }
    if (el.hasAttribute("data-choice-del")) {
      apiPost({ action: "choiceDelete", id: el.getAttribute("data-choice-del") })
        .then(function (res) { if (res && res.ok) refreshSimple(["subjectChoices"]); });
      return;
    }
    if (el.hasAttribute("data-choice-ok") || el.hasAttribute("data-choice-no")) {
      var cid = el.getAttribute("data-choice-ok") || el.getAttribute("data-choice-no");
      var cst = el.hasAttribute("data-choice-ok") ? "approved" : "rejected";
      apiPost({ action: "choiceStatus", id: cid, status: cst })
        .then(function (res) { if (res && res.ok) refreshSimple(["subjectChoices"]); });
      return;
    }
    if (el.hasAttribute("data-admit-reset")) {
      var parts2 = el.getAttribute("data-admit-reset").split("|");
      apiPost({ action: "admitReset", studentId: parts2[1] }).then(function (res) {
        if (res && res.ok && res.result) {
          ui.admit = ui.admit || {};
          ui.admit[parts2[0]] = { studentId: parts2[1], username: (ui.admit[parts2[0]] || {}).username || "", password: res.result.password };
          render();
          toast(L("New password set.", "اتعملت كلمة سر جديدة."));
        } else { toast(L("Could not set a password.", "مش قادر يعمل كلمة سر.")); }
      });
      return;
    }
    if (a === "apply-again") { ui.applyDone = 0; render(); return; }
    if (a === "backup-json") { runBackup("json"); return; }
    if (a === "la-all") { markAllPresent(); return; }
    if (a === "scan-start") { scanStart(); return; }
    if (a === "scan-stop") { scanStop(); return; }
    if (a === "scan-manual") { scanManual(); return; }
    if (a === "backup-xls") { runBackup("xls"); return; }
    if (el.hasAttribute("data-la-set")) { saveLessonAtt(el.getAttribute("data-la-set")); return; }
    if (el.hasAttribute("data-meet-book")) { bookSlot(el.getAttribute("data-meet-book"), el.getAttribute("data-slot")); return; }
    if (el.hasAttribute("data-meet-cancel")) { cancelBooking(el.getAttribute("data-meet-cancel")); return; }
    if (el.hasAttribute("data-meet-del")) { deleteMeeting(el.getAttribute("data-meet-del")); return; }
    if (el.hasAttribute("data-exit-print")) { ui.exitShow = String(ui.exitShow || "") === String(el.getAttribute("data-exit-print")) ? "" : el.getAttribute("data-exit-print"); render(); return; }
    if (el.hasAttribute("data-exit-del")) { cancelExit(el.getAttribute("data-exit-del")); return; }
    if (el.hasAttribute("data-cover-del")) {
      var cvd = el.getAttribute("data-cover-del");
      apiPost({ action: "coverDelete", id: cvd }).then(function (res) {
        if (res && res.ok) refreshSimple(["cover"], function () { toast(L("Cover cleared.", "التغطية اتمسحت.")); });
      });
      return;
    }
    if (el.hasAttribute("data-hw-open")) { var hwo = el.getAttribute("data-hw-open"); ui.hwOpen = (String(ui.hwOpen || "") === String(hwo)) ? null : hwo; render(); return; }
    if (el.hasAttribute("data-hw-del")) {
      var hwd = el.getAttribute("data-hw-del");
      if (!window.confirm(L("Delete this homework and everything handed in for it?", "تحذف الواجب وكل اللي اتسلّم فيه؟"))) return;
      apiPost({ action: "hwDelete", id: hwd }).then(function (res) {
        if (res && res.ok) refreshSimple(["homework", "homeworkSubs"], function () { toast(L("Homework deleted.", "الواجب اتحذف.")); go("#/homework"); });
      });
      return;
    }
    if (el.hasAttribute("data-hw-mark")) {
      var hms = el.getAttribute("data-hw-mark").split("|");
      var mi = document.querySelector('[data-hw-mark-input="' + hms[0] + "|" + hms[1] + '"]');
      var ci = document.querySelector('[data-hw-comment-input="' + hms[0] + "|" + hms[1] + '"]');
      apiPost({ action: "hwMark", homeworkId: hms[0], studentId: hms[1], mark: mi ? mi.value : "", comment: ci ? ci.value : "" })
        .then(function (res) {
          if (res && res.ok) refreshSimple(["homeworkSubs"], function () { toast(L("Mark saved.", "الدرجة اتحفظت.")); });
          else toast(L("Could not save.", "مش قادر يحفظ."));
        });
      return;
    }
    if (a === "purge-samples") { purgeSamples(); return; }
    if (a === "pw-eye") {
      var pwf = document.querySelector('input[name=password]');
      if (pwf) { var show = pwf.type === "password"; pwf.type = show ? "text" : "password"; el.classList.toggle("is-on", show); }
      return;
    }
    if (el.hasAttribute("data-kid-add")) {
      var ka = el.getAttribute("data-kid-add");
      ui.userKids = (ui.userKids || []);
      if (ui.userKids.indexOf(ka) < 0) ui.userKids.push(ka);
      ui.userKidsDirty = true;
      ui.kidQuery = "";
      var ks = document.querySelector("[data-kid-search]");
      if (ks) ks.value = "";
      paintKids();
      return;
    }
    if (el.hasAttribute("data-kid-remove")) {
      var kr = el.getAttribute("data-kid-remove");
      ui.userKids = (ui.userKids || []).filter(function (x) { return x !== kr; });
      ui.userKidsDirty = true;
      paintKids();
      return;
    }
    if (a === "perm-reset") {
      if (!window.confirm(L("Reset permissions to the defaults?", "ترجّع الصلاحيات للافتراضي؟"))) return;
      apiPost({ action: "permReset" }).then(function (res) {
        if (res && res.ok && res.result) { D.permissions = res.result.permissions || D.permissions; render(); toast(L("Permissions reset.", "الصلاحيات رجعت للافتراضي.")); }
      });
      return;
    }
    if (el.hasAttribute("data-appfilter")) { ui.appFilter = el.getAttribute("data-appfilter") || ""; render(); return; }
    if (el.hasAttribute("data-req-ok")) {
      apiPost({ action: "dataReqDecide", id: el.getAttribute("data-req-ok"), decision: "approved" })
        .then(function () { refreshSimple(["dataRequests", "students", "staff"]); });
      return;
    }
    if (el.hasAttribute("data-req-no")) {
      apiPost({ action: "dataReqDecide", id: el.getAttribute("data-req-no"), decision: "rejected" })
        .then(function () { refreshSimple(["dataRequests"]); });
      return;
    }
    if (el.hasAttribute("data-house-del")) {
      if (!window.confirm(L("Delete this house?", "تحذف البيت ده؟"))) return;
      apiPost({ action: "houseDelete", id: el.getAttribute("data-house-del") })
        .then(function (res) { if (res && res.ok) refreshSimple(["houses"]); else toast(L("House is in use.", "البيت مستخدم.")); });
      return;
    }
    if (el.hasAttribute("data-fg-del")) {
      if (!window.confirm(L("Delete this form group?", "تحذف الفصل ده؟"))) return;
      apiPost({ action: "fgDelete", id: el.getAttribute("data-fg-del") })
        .then(function (res) { if (res && res.ok) refreshSimple(["formGroups"]); else toast(L("Form group is in use.", "الفصل مستخدم.")); });
      return;
    }
    if (el.hasAttribute("data-fee-rcpt")) { go("#/receipt/" + el.getAttribute("data-fee-rcpt")); return; }
    if (el.hasAttribute("data-disc-del")) {
      apiPost({ action: "discountDelete", id: el.getAttribute("data-disc-del") }).then(function () { refreshSimple(["discounts"]); });
      return;
    }
    if (el.hasAttribute("data-inst-clear")) {
      apiPost({ action: "installmentDelete", feeId: el.getAttribute("data-inst-clear") }).then(function () { refreshSimple(["feeInstallments"], function () { toast(L("Schedule cleared.", "الأقساط اتلغت.")); }); });
      return;
    }
    if (el.hasAttribute("data-pay-del")) {
      apiPost({ action: "paymentDelete", id: el.getAttribute("data-pay-del") }).then(function () { refreshSimple(["payments"]); });
      return;
    }
    if (el.hasAttribute("data-alert-read")) {
      apiPost({ action: "alertRead", id: el.getAttribute("data-alert-read") }).then(function () { refreshSimple(["alerts"]); });
      return;
    }
    if (a === "alert-scan") {
      apiPost({ action: "alertScan" }).then(function (res) {
        var n = res && res.result ? res.result.created : 0;
        refreshSimple(["alerts"], function () { toast(L("Alerts created: " + n, "تنبيهات جديدة: " + n)); });
      });
      return;
    }
    if (el.hasAttribute("data-com-del")) {
      if (!window.confirm(L("Delete this committee?", "تحذف اللجنة دي؟"))) return;
      apiPost({ action: "committeeDelete", id: el.getAttribute("data-com-del") }).then(function () { refreshSimple(["examCommittees"]); });
      return;
    }
    if (el.hasAttribute("data-sit-del")) {
      if (!window.confirm(L("Delete this sitting and its seats?", "تحذف الجلسة وأرقام جلوسها؟"))) return;
      apiPost({ action: "sittingDelete", id: el.getAttribute("data-sit-del") }).then(function () { refreshSimple(["examSittings", "examSeats"]); });
      return;
    }
    if (el.hasAttribute("data-sitting") && a === "seats-assign") {
      apiPost({ action: "seatsAssign", sittingId: el.getAttribute("data-sitting") }).then(function (res) {
        var n = res && res.result ? res.result.assigned : 0;
        refreshSimple(["examSeats"], function () { toast(L("Seats assigned: " + n, "اتوزعت أرقام الجلوس: " + n)); });
      });
      return;
    }
    if (el.hasAttribute("data-remark-ok")) {
      apiPost({ action: "remarkOfficer", id: el.getAttribute("data-remark-ok"), decision: "approve" }).then(function () { refreshSimple(["remarks"]); });
      return;
    }
    if (el.hasAttribute("data-remark-no")) {
      if (!window.confirm(L("Reject this re-mark request?", "ترفض طلب إعادة التصحيح ده؟"))) return;
      apiPost({ action: "remarkOfficer", id: el.getAttribute("data-remark-no"), decision: "reject" }).then(function () { refreshSimple(["remarks"]); });
      return;
    }
    if (el.hasAttribute("data-remark-parent")) {
      apiPost({ action: "remarkParent", id: el.getAttribute("data-remark-parent"), decision: "approve" }).then(function () { refreshSimple(["remarks"]); });
      return;
    }
    if (el.hasAttribute("data-remark-send")) {
      var ref0 = window.prompt(L("Board reference (optional)", "مرجع البورد (اختياري)"), "");
      if (ref0 === null) return;
      apiPost({ action: "remarkSubmit", id: el.getAttribute("data-remark-send"), ref: ref0 }).then(function () { refreshSimple(["remarks"], function () { toast(L("Sent to the board.", "اتبعت للبورد.")); }); });
      return;
    }
    if (el.hasAttribute("data-exp-del")) {
      if (!window.confirm(L("Delete this expense?", "تحذف المصروف ده؟"))) return;
      apiPost({ action: "expenseDelete", id: el.getAttribute("data-exp-del") }).then(function () { refreshSimple(["expenses"]); });
      return;
    }
    if (el.hasAttribute("data-bus-del")) {
      if (!window.confirm(L("Delete this route with its stops and students?", "تحذف الخط بمواقفه وطلبته؟"))) return;
      apiPost({ action: "busDelete", id: el.getAttribute("data-bus-del") }).then(function () { refreshSimple(["busRoutes", "busStops", "busRiders"]); go("#/bus"); });
      return;
    }
    if (el.hasAttribute("data-stop-del")) {
      apiPost({ action: "stopDelete", id: el.getAttribute("data-stop-del") }).then(function () { refreshSimple(["busStops", "busRiders"]); });
      return;
    }
    if (el.hasAttribute("data-rider-del")) {
      apiPost({ action: "riderDelete", id: el.getAttribute("data-rider-del") }).then(function () { refreshSimple(["busRiders"]); });
      return;
    }
    if (el.hasAttribute("data-app-del")) {
      if (!window.confirm(L("Delete this application? Any student account it created is removed too.", "تحذف الطلب؟ وأي حساب طالب اتعمل منه هيتحذف كمان."))) return;
      apiPost({ action: "appDelete", id: el.getAttribute("data-app-del") }).then(function (res) {
        if (res && res.ok && res.result) refreshSimple(["applications", "students", "accounts"], function () { toast(L("Application deleted.", "الطلب اتحذف.")); });
        else toast(L("Could not delete.", "مش قادر يحذف."));
      });
      return;
    }
    if (el.hasAttribute("data-fee-del")) {
      if (!window.confirm(L("Delete this fee and its payments?", "تحذف الرسم ومدفوعاته؟"))) return;
      apiPost({ action: "feeDelete", id: el.getAttribute("data-fee-del") }).then(function () { refreshSimple(["fees", "payments"]); go("#/finance"); });
      return;
    }
    if (el.hasAttribute("data-res-del")) {
      apiPost({ action: "resourceDelete", id: el.getAttribute("data-res-del") }).then(function () { refreshSimple(["resources"]); });
      return;
    }
    if (el.hasAttribute("data-act-del")) {
      if (!window.confirm(L("Delete this activity and its sign-ups?", "تحذف النشاط ومسجلينه؟"))) return;
      apiPost({ action: "activityDelete", id: el.getAttribute("data-act-del") }).then(function () { refreshSimple(["activities", "activitySignups"]); go("#/activities"); });
      return;
    }
    if (el.hasAttribute("data-act-join")) {
      apiPost({ action: "activityJoin", activityId: el.getAttribute("data-act-join") }).then(function (res) {
        if (res && res.ok && res.result) refreshSimple(["activitySignups"], function () { toast(L("You are signed up.", "اتسجلت.")); });
        else toast(L("No places left.", "مفيش أماكن فاضلة."));
      });
      return;
    }
    if (el.hasAttribute("data-act-cancel")) {
      apiPost({ action: "activityLeave", activityId: el.getAttribute("data-act-cancel") }).then(function () { refreshSimple(["activitySignups"], function () { toast(L("Place cancelled.", "الاشتراك اتلغى.")); }); });
      return;
    }
    if (el.hasAttribute("data-app-ok") || el.hasAttribute("data-app-no")) {
      var okId = el.getAttribute("data-app-ok") || el.getAttribute("data-app-no");
      var st2 = el.hasAttribute("data-app-ok") ? "accepted" : "rejected";
      apiPost({ action: "applyStatus", id: okId, status: st2 }).then(function (res) {
        var made = res && res.ok && res.result ? res.result.created : null;
        refreshSimple(["applications", "students", "accounts"], function () {
          if (st2 === "accepted" && made && made.username) toast(L("Student created · login " + made.username + " · password " + made.password, "اتعمل حساب للطالب · المستخدم " + made.username + " · كلمة السر " + made.password));
          else toast(st2 === "accepted" ? L("Application accepted.", "الطلب اتقبل.") : L("Application rejected.", "الطلب اترفض."));
        });
      });
      return;
    }
    if (el.hasAttribute("data-bh-del")) {
      apiPost({ action: "behaviourDelete", id: el.getAttribute("data-bh-del") }).then(function () { refreshSimple(["behaviour"]); });
      return;
    }
    if (el.hasAttribute("data-nn-del")) {
      apiPost({ action: "needDelete", id: el.getAttribute("data-nn-del") }).then(function () { refreshSimple(["needs"]); });
      return;
    }
    if (el.hasAttribute("data-lib-del")) {
      if (!window.confirm(L("Delete this item and its loans?", "تحذف العنصر وإعاراته؟"))) return;
      apiPost({ action: "libraryItemDelete", id: el.getAttribute("data-lib-del") }).then(function () { refreshSimple(["libraryItems", "libraryLoans"]); go("#/library"); });
      return;
    }
    if (el.hasAttribute("data-lib-ret")) {
      apiPost({ action: "libraryReturn", id: el.getAttribute("data-lib-ret") }).then(function () { refreshSimple(["libraryLoans"], function () { toast(L("Returned.", "اترجّع.")); }); });
      return;
    }
    if (el.hasAttribute("data-cr")) {
      var cp = el.getAttribute("data-cr").split(":");
      Array.prototype.forEach.call(el.parentNode.querySelectorAll(".rub-btn"), function (b) { b.classList.remove("is-on"); });
      el.classList.add("is-on");
      apiPost({ action: "crowdRate", activityId: cp[0], responseId: cp[1], rating: Number(cp[2]) });
      return;
    }
    if (el.hasAttribute("data-cr-del")) {
      var cad = el.getAttribute("data-cr-del");
      if (!window.confirm(L("Delete this activity with its answers and votes?", "تحذف النشاط بإجاباته وتصويتاته؟"))) return;
      apiPost({ action: "crowdDelete", id: cad }).then(function () { refreshCrowd(); go("#/crowd"); });
      return;
    }
    if (el.hasAttribute("data-rub-del")) {
      var rid = el.getAttribute("data-rub-del");
      if (!window.confirm(L("Delete this rubric and its scores?", "تحذف الروبريك ودرجاته؟"))) return;
      apiPost({ action: "rubricDelete", id: rid }).then(function () { refreshRubrics(); go("#/rubrics"); });
      return;
    }
    if (el.hasAttribute("data-fa-del")) {
      var did = el.getAttribute("data-fa-del");
      if (!window.confirm(L("Delete this assessment and its marks?", "تحذف التقييم ودرجاته؟"))) return;
      apiPost({ action: "assessDelete", id: did }).then(function () { refreshAssess(); go("#/formal"); });
      return;
    }
    if (el.hasAttribute("data-track")) { ui.trackMode = el.getAttribute("data-track"); render(); return; }
    if (a === "user-new") { ui.userPw = null; ui.userEdit = { id: "", role: "teacher", nameEn: "", nameAr: "", username: "", email: "", personId: "" }; render(); return; }
    if (a === "user-cancel") { ui.userEdit = null; ui.userPw = null; render(); return; }
    if (a === "user-edit") {
      var ue = D.accounts.filter(function (x) { return x.id === el.getAttribute("data-id"); })[0];
      if (ue) { ui.userPw = null; ui.userEdit = { id: ue.id, role: ue.role, nameEn: ue.name.en, nameAr: ue.name.ar, username: ue.username, email: ue.email || "", personId: ue.personId || "" }; render(); }
      return;
    }
    if (a === "user-pw") {
      var up = D.accounts.filter(function (x) { return x.id === el.getAttribute("data-id"); })[0];
      if (up) { ui.userEdit = null; ui.userPw = { id: up.id, name: nm(up.name) }; render(); }
      return;
    }
    if (a === "user-toggle") {
      var ut = D.accounts.filter(function (x) { return x.id === el.getAttribute("data-id"); })[0];
      if (!ut) return;
      var next = (ut.status || "active") === "active" ? "disabled" : "active";
      if (next === "disabled" && session && session.id === ut.id) { toast(L("You cannot stop your own account.", "مش تقدر توقف حسابك انت.")); return; }
      ut.status = next; render();
      apiPost({ action: "userStatus", id: ut.id, status: next }).then(function (res) {
        if (!(res && res.ok)) { ut.status = next === "active" ? "disabled" : "active"; render(); return; }
        toast(next === "active" ? L("Account activated.", "الحساب اتفعّل.") : L("Account stopped.", "الحساب اتوقف."));
      });
      return;
    }
    if (a === "change-code") { SCHOOL_CODE = ""; LOCK = null; try { localStorage.removeItem("igs.code"); } catch (e) {} render(); return; }
    if (el.hasAttribute("data-owner")) {
      var act = el.getAttribute("data-owner"), oid = el.getAttribute("data-id");
      var payload = { action: "ownerSet", token: OWNER.token, id: oid };
      if (act === "suspend") payload.status = "suspended";
      if (act === "activate") payload.status = "active";
      if (act === "extend") {
        var cur = OWNER.schools.filter(function (x) { return x.id === oid; })[0];
        var base = new Date((cur && cur.expiry) || new Date().toISOString().slice(0, 10));
        base.setFullYear(base.getFullYear() + 1);
        payload.expiry = base.toISOString().slice(0, 10);
      }
      apiPost(payload).then(function (res) {
        if (res && res.ok) return apiPost({ action: "ownerList", token: OWNER.token }).then(function (r2) {
          if (r2 && r2.ok) { OWNER.schools = r2.result.schools; render(); }
        });
      });
      return;
    }
    if (el.hasAttribute("data-demo")) {
      var u = el.getAttribute("data-demo");
      var acc = D.accounts.filter(function (x) { return x.username === u; })[0];
      if (acc) { acc = JSON.parse(JSON.stringify(acc)); acc.demo = true; signIn(acc); }
      return;
    }
    if (el.hasAttribute("data-tab")) { ui.tab = el.getAttribute("data-tab"); render(); return; }
    if (el.hasAttribute("data-setlang")) { setLang(el.getAttribute("data-setlang")); return; }
    if (el.hasAttribute("data-att")) {
      var fgA = el.getAttribute("data-fg"), dtA = el.getAttribute("data-date"), sidA = el.getAttribute("data-sid");
      DB.attendance[fgA] = DB.attendance[fgA] || {};
      DB.attendance[fgA][dtA] = DB.attendance[fgA][dtA] || registerFor(fgA, dtA);
      DB.attendance[fgA][dtA][sidA] = el.getAttribute("data-att");
      persist();
      apiPost({ action: "attendance", date: dtA, studentId: sidA, state: el.getAttribute("data-att") });
      render(); return;
    }
    if (el.hasAttribute("data-slot") && !el.hasAttribute("data-action")) {
      ui.slot = el.getAttribute("data-slot"); render(); return;
    }
    if (a === "cancel-slot") { ui.slot = null; render(); return; }
    if (a === "save-slot") {
      var fgS = el.getAttribute("data-fg"), slotS = el.getAttribute("data-slot").split(":");
      var subS = document.querySelector("[data-slot-subject]").value;
      var teaS = document.querySelector("[data-slot-teacher]").value;
      var roomS = document.querySelector("[data-slot-room]").value || "-";
      var gridS = timetableFor(fgS).map(function (r) { return r.slice(); });
      gridS[Number(slotS[0])][Number(slotS[1])] = { subject: subS, teacher: teaS, room: roomS };
      DB.timetable[fgS] = gridS; ui.slot = null; persist(); render(); return;
    }
    if (a === "add-plan") {
      var clsP = el.getAttribute("data-class");
      var titleP = (document.querySelector('[data-plan="title"]') || {}).value || "";
      if (!titleP.trim()) return;
      DB.plans.push({
        id: "P" + Date.now(), classId: clsP, title: titleP.trim(),
        date: (document.querySelector('[data-plan="date"]') || {}).value || todayISO(),
        notes: (document.querySelector('[data-plan="notes"]') || {}).value || "",
        homework: (document.querySelector('[data-plan="homework"]') || {}).value || "",
        by: nm(session.name)
      });
      persist();
      var added = DB.plans[DB.plans.length - 1];
      apiPost({ action: "plan", classId: clsP, date: added.date, title: added.title, notes: added.notes, homework: added.homework, by: added.by })
        .then(function (r) { if (r && r.ok && r.result && r.result.id) { added.id = r.result.id; persist(); } });
      render(); return;
    }
    if (a === "del-plan") {
      var pid = el.getAttribute("data-plan-id");
      DB.plans = DB.plans.filter(function (p) { return p.id !== pid; });
      persist();
      apiPost({ action: "planDelete", id: pid });
      render(); return;
    }
    if (a === "send-msg") {
      var txt = (document.querySelector("[data-msg-text]") || {}).value || "";
      if (!txt.trim()) return;
      var aud = (document.querySelector("[data-msg-audience]") || {}).value || "staff";
      DB.messages.unshift({ id: "M" + Date.now(), audience: aud, text: txt.trim(), by: nm(session.name), when: fmtDate(todayISO()) });
      persist();
      apiPost({ action: "message", audience: aud, text: txt.trim(), by: nm(session.name) });
      render(); return;
    }
  });
  document.addEventListener("submit", function (e) {
    var fa = e.target.closest('[data-form="activate"]');
    if (fa) {
      e.preventDefault();
      var codeIn = (fa.code.value || "").trim().toUpperCase();
      if (!codeIn) return;
      apiPost({ action: "activate", code: codeIn }).then(function (res) {
        var r0 = (res && res.result) || {};
        if (res && res.ok && r0.ok) {
          SCHOOL_CODE = codeIn; SCHOOL = r0.school;
          try { writeStore("igs.code", SCHOOL_CODE); } catch (er) {}
          LOCK = null; render();
        } else {
          SCHOOL = r0.school || null;
          LOCK = { reason: (r0.reason && r0.reason !== "ok") ? r0.reason : "activation", school: SCHOOL };
          render();
        }
      });
      return;
    }
    var fo = e.target.closest('[data-form="owner"]');
    if (fo) {
      e.preventDefault();
      apiPost({ action: "ownerLogin", password: fo.password.value }).then(function (res) {
        if (res && res.ok && res.result) {
          OWNER = { token: res.result.token, schools: res.result.schools || [] };
          render();
        } else {
          var oe = document.getElementById("ownErr");
          if (oe) oe.textContent = L("Wrong password", "كلمة السر غلط");
        }
      });
      return;
    }
    var feef = e.target.closest('[data-form="fee"]');
    if (feef) { e.preventDefault(); saveFee(feef); return; }
    var payf = e.target.closest('[data-form="payment"]');
    if (payf) { e.preventDefault(); savePayment(payf); return; }
    var instf = e.target.closest('[data-form="installments"]');
    if (instf) { e.preventDefault(); saveInstallments(instf); return; }
    var discf = e.target.closest('[data-form="discount"]');
    if (discf) { e.preventDefault(); saveDiscount(discf); return; }
    var resf = e.target.closest('[data-form="resource"]');
    if (resf) { e.preventDefault(); saveResource(resf); return; }
    var comf = e.target.closest('[data-form="committee"]');
    if (comf) { e.preventDefault(); saveCommittee(comf); return; }
    var sitf = e.target.closest('[data-form="sitting"]');
    if (sitf) { e.preventDefault(); saveSitting(sitf); return; }
    var rmf = e.target.closest('[data-form="remark"]');
    if (rmf) { e.preventDefault(); saveRemark(rmf); return; }
    var expf = e.target.closest('[data-form="expense"]');
    if (expf) { e.preventDefault(); saveExpense(expf); return; }
    var busf = e.target.closest('[data-form="bus"]');
    if (busf) { e.preventDefault(); saveBus(busf); return; }
    var stopf = e.target.closest('[data-form="busstop"]');
    if (stopf) { e.preventDefault(); saveStop(stopf); return; }
    var riderf = e.target.closest('[data-form="busrider"]');
    if (riderf) { e.preventDefault(); saveRider(riderf); return; }
    var actf = e.target.closest('[data-form="activity"]');
    if (actf) { e.preventDefault(); saveActivity(actf); return; }
    var appf = e.target.closest('[data-form="apply"]');
    if (appf) { e.preventDefault(); saveApplication(appf); return; }
    var bhf = e.target.closest('[data-form="behaviour"]');
    if (bhf) { e.preventDefault(); saveBehaviour(bhf); return; }
    var nnf = e.target.closest('[data-form="need"]');
    if (nnf) { e.preventDefault(); saveNeed(nnf); return; }
    var lif = e.target.closest('[data-form="libitem"]');
    if (lif) { e.preventDefault(); saveLibItem(lif); return; }
    var llf = e.target.closest('[data-form="libloan"]');
    if (llf) { e.preventDefault(); saveLibLoan(llf); return; }
    var crf = e.target.closest('[data-form="crowd"]');
    if (crf) { e.preventDefault(); saveCrowdActivity(crf); return; }
    var crr = e.target.closest('[data-form="crowd-resp"]');
    if (crr) { e.preventDefault(); saveCrowdResponse(crr); return; }
    var rf = e.target.closest('[data-form="rubric"]');
    if (rf) { e.preventDefault(); saveRubric(rf); return; }
    var af = e.target.closest('[data-form="assess"]');
    if (af) { e.preventDefault(); saveAssess(af); return; }
    var uf = e.target.closest('[data-form="user"]');
    if (uf) { e.preventDefault(); saveUser(uf); return; }
    var pf = e.target.closest('[data-form="userpw"]');
    if (pf) { e.preventDefault(); saveUserPw(pf); return; }
    var rcf = e.target.closest('[data-form="report"]');
    if (rcf) { e.preventDefault(); saveReport(rcf); return; }
    var exf = e.target.closest('[data-form="exam"]');
    if (exf) { e.preventDefault(); saveExam(exf); return; }
    var cvf = e.target.closest('[data-form="cover"]');
    if (cvf) { e.preventDefault(); saveCover(cvf); return; }
    var mtf = e.target.closest('[data-form="meet"]');
    if (mtf) { e.preventDefault(); saveMeeting(mtf); return; }
    var exf2 = e.target.closest('[data-form="exit"]');
    if (exf2) { e.preventDefault(); saveExit(exf2); return; }
    var hwf = e.target.closest('[data-form="hw"]');
    if (hwf) { e.preventDefault(); saveHomework(hwf); return; }
    var hwsubf = e.target.closest('[data-form="hwsub"]');
    if (hwsubf) { e.preventDefault(); saveHwSubmission(hwsubf); return; }
    var pubf = e.target.closest('[data-form="pubapply"]');
    if (pubf) { e.preventDefault(); savePublicApplication(pubf); return; }
    var pmf = e.target.closest('[data-form="perms"]');
    if (pmf) { e.preventDefault(); savePerms(pmf); return; }
    var drf = e.target.closest('[data-form="datareq"]');
    if (drf) { e.preventDefault(); saveDataReq(drf); return; }
    var spf = e.target.closest('[data-form="schoolprof"]');
    if (spf) { e.preventDefault(); saveSchoolProfile(spf); return; }
    var hsf = e.target.closest('[data-form="house"]');
    if (hsf) { e.preventDefault(); saveHouse(hsf); return; }
    var fgf = e.target.closest('[data-form="fg"]');
    if (fgf) { e.preventDefault(); saveFg(fgf); return; }
    var f = e.target.closest('[data-form="login"]');
    if (!f) return;
    e.preventDefault();
    if (API_URL) {
      var un = String(f.username.value || "").trim(), pw = String(f.password.value || "").trim();
      var sb = f.querySelector('button[type="submit"]');
      var tries = 0;
      function setLoginMsg(m) { var el0 = document.getElementById("loginErr"); if (el0) el0.textContent = m; }
      function busy(m) { if (sb) { sb.disabled = false; sb.textContent = L("Sign in", "دخول"); } setLoginMsg(m); }
      function attempt() {
        tries++;
        if (tries > 1) { if (sb) { sb.disabled = true; sb.textContent = L("Trying again...", "بنجرب تاني..."); } }
        liveLogin(un, pw).then(function (res) {
          if (res && res.ok && res.result) {
            var u = res.result;
            if (u.token) { TOKEN = u.token; writeStore("igs.token", TOKEN); }
            session = { id: u.id, username: u.username, role: u.role, personId: u.personId, name: { en: u.nameEn, ar: u.nameAr } };
            signIn(session);
            return;
          }
          var er = res && res.error;
          if (!er) {
            if (tries < 3) { setTimeout(attempt, 2500); return; }
            busy(L("The school server is busy right now. Please try again in a moment.", "سيرفر المدرسة مشغول دلوقتي. جرّب تاني بعد لحظات."));
            return;
          }
          if (er === "activation") {
            SCHOOL_CODE = ""; LOCK = null;
            try { localStorage.removeItem("igs.code"); } catch (e2) {}
            render(); return;
          }
          busy((er === "expired") ? L("The school subscription has expired.", "اشتراك المدرسة خلص.")
            : (er === "suspended") ? L("The school subscription is suspended.", "اشتراك المدرسة موقوف.")
            : (er === "activation") ? L("The school code is not valid.", "كود المدرسة غلط.")
            : L("Wrong username or password", "اسم المستخدم أو كلمة السر غلط"));
        }).catch(function () {
          if (tries < 3) { setTimeout(attempt, 2500); return; }
          busy(L("The school server is busy right now. Please try again in a moment.", "سيرفر المدرسة مشغول دلوقتي. جرّب تاني بعد لحظات."));
        });
      }
      if (sb) { sb.disabled = true; sb.textContent = L("Signing in...", "بيدخل..."); }
      attempt();
      return;
    }
    var acc = accountByLogin(String(f.username.value || "").trim(), String(f.password.value || "").trim());
    if (!acc) {
      var err = document.getElementById("loginErr");
      if (err) err.textContent = L("Wrong username or password", "اسم المستخدم أو كلمة السر غلط");
      return;
    }
    signIn(acc);
  });
  function applyFilters() {
    var q = (document.querySelector("[data-filter-text]") || {}).value || "";
    var fg = (document.querySelector("[data-filter-fg]") || {}).value || "";
    q = q.trim().toLowerCase();
    var rows = document.querySelectorAll("[data-row]");
    var shown = 0;
    Array.prototype.forEach.call(rows, function (row) {
      var okText = !q || row.getAttribute("data-name").indexOf(q) >= 0;
      var okFg = !fg || row.getAttribute("data-fg") === fg;
      var show = okText && okFg;
      row.hidden = !show;
      if (show) shown++;
    });
    var count = document.querySelector("[data-count]");
    if (count) count.textContent = shown + " " + t("studentsCount");
    var empty = document.querySelector("[data-empty]");
    if (empty) empty.hidden = shown !== 0;
  }
  document.addEventListener("input", function (e) {
    if (e.target.matches("[data-filter-text]")) applyFilters();
    if (e.target.matches("[data-kid-search]")) {
      ui.kidQuery = e.target.value;
      var kl = document.getElementById("kidList");
      if (kl) kl.innerHTML = kidListHtml();
      return;
    }
  });
  document.addEventListener("change", function (e) {
    if (e.target.matches("[data-filter-fg]")) applyFilters();
    if (e.target.matches("[data-fg-pick]")) { ui.fg = e.target.value; render(); }
    if (e.target.matches("[data-cover-date]")) { ui.coverDate = e.target.value; render(); }
    if (e.target.matches("[data-la-date]")) { ui.laDate = e.target.value; render(); }
    if (e.target.matches("[data-scan-mode]")) { ui.scanMode = e.target.value; render(); }
    if (e.target.matches("[data-res-student]")) { ui.resStudent = e.target.value; render(); }
    if (e.target.matches("[data-exit-date]")) { ui.exitDate = e.target.value; ui.exitShow = ""; render(); }
    if (e.target.matches('[data-userfield="role"]')) {
      if (ui.userEdit) { ui.userEdit.role = e.target.value; ui.userEdit.personId = ""; ui.userKids = []; ui.userKidsFor = ui.userEdit.id || "new"; ui.kidQuery = ""; render(); }
      return;
    }
    if (e.target.matches("[data-kid-switch]")) {
      ui.activeKid = e.target.value;
      session.personId = e.target.value;
      try { writeStore("igs.session", JSON.stringify(session)); } catch (e0) {}
      render();
      return;
    }
    if (e.target.matches("[data-mon-student]")) { ui.monStudent = e.target.value; render(); }
    if (e.target.matches("[data-mon-month]")) { ui.monMonth = e.target.value; render(); }
    if (e.target.matches("[data-scan-date]")) { ui.scanDate = e.target.value; render(); }
    if (e.target.matches("[data-scan-fg]")) { ui.scanFg = e.target.value; render(); }
    if (e.target.matches("[data-scan-period]")) { ui.scanPeriod = Number(e.target.value) || 1; render(); }
    if (e.target.matches("[data-la-fg]")) { ui.laFg = e.target.value; render(); }
    if (e.target.matches("[data-la-period]")) { ui.laPeriod = Number(e.target.value) || 1; render(); }
    if (e.target.matches("[data-card-student]")) { ui.cardStudent = e.target.value; render(); }
    if (e.target.matches("[data-cover-absent]")) { ui.coverAbsent = e.target.value; render(); }
    if (e.target.matches("[data-att-fg]")) { ui.attFg = e.target.value; render(); }
    if (e.target.matches("[data-mb-class]")) { ui.mbClass = e.target.value; render(); }
    if (e.target.matches("[data-pl-class]")) { ui.plClass = e.target.value; render(); }
    if (e.target.matches("[data-tt-fg]")) { ui.ttFg = e.target.value; ui.slot = null; render(); }
    if (e.target.matches("[data-mark]")) {
      var spec = e.target.getAttribute("data-mark").split(":");
      var subId = e.target.getAttribute("data-sub");
      var val = Math.max(0, Math.min(100, Number(e.target.value) || 0));
      DB.marks[spec[0]] = DB.marks[spec[0]] || JSON.parse(JSON.stringify(marksFor(spec[0])));
      DB.marks[spec[0]][subId] = DB.marks[spec[0]][subId] || { term1: 0, term2: 0, target: 0 };
      DB.marks[spec[0]][subId][spec[1]] = val;
      persist();
      apiPost({ action: "mark", studentId: spec[0], subject: subId, field: spec[1], value: val });
      var sel = document.querySelector("[data-mb-class]");
      if (sel) {
        var cls = classById(sel.value), kids2 = studentsOfClass(cls), sub2 = subjectById(cls.subject);
        var sums2 = { term1: 0, term2: 0, target: 0 };
        kids2.forEach(function (k) {
          var r2 = marksFor(k.id)[sub2.id] || { term1: 0, term2: 0, target: 0 };
          sums2.term1 += Number(r2.term1); sums2.term2 += Number(r2.term2); sums2.target += Number(r2.target);
        });
        ["term1", "term2", "target"].forEach(function (f) {
          var cell = document.querySelector('[data-avg="' + f + '"]');
          if (cell) cell.textContent = Math.round(sums2[f] / (kids2.length || 1));
        });
      }
    }
  });
  window.addEventListener("hashchange", function () { document.body.classList.remove("drawer-open"); });

  /* ---------- boot ---------- */
/* ================= reports module (PDF + Excel) ================= */
  var RPT_L = {
    en: {
      reports: "Reports", attendance: "Attendance", marks: "Marks", student: "Student",
      classAttendance: "Class attendance report", classMarks: "Class marks report", studentReport: "Student report",
      formGroup: "Form group", month: "Month", classLabel: "Class", studentLabel: "Student",
      exportPdf: "Export PDF", exportXlsx: "Export Excel", printHint: "PDF opens the print sheet - choose Save as PDF.",
      allMonths: "Whole year", reportDate: "Report date", term: "Term", preparedBy: "Prepared by",
      studentH: "Student", present: "Present", late: "Late", absent: "Absent", days: "Days", rate: "Rate",
      dailyRegister: "Daily register", followUp: "Follow-up", notes: "Notes", classTotal: "Class total",
      attendanceRate: "Attendance rate", ofMarks: "of {n} marks", tutor: "Tutor", studentsN: "{n} students",
      term1: "Term 1", term2: "Term 2", target: "Target", change: "Change", onTrack: "On track",
      classAvgT1: "Term 1 average", classAvgT2: "Term 2 average", targetAvg: "Target average",
      aboveTarget: "Above target", ofN: "of {n}", vsTarget: "Term 2 against target", targetLbl: "target {n}",
      gradeBands: "Grade bands", bandsText: "A 90-100 · B 80-89 · C 70-79 · D 60-69 · E below 60. Target is set per student at the start of the year.",
      subject: "Subject", average: "Average", bestSubject: "Best subject", needsWork: "Needs work",
      plansHomework: "Recent plans and homework", tutorComment: "Tutor comment", attendanceLbl: "Attendance", attAll: "Attendance (all months)",
      ofDays: "{n} of {d} days", subjectsN: "{n} subjects", noData: "No records for this selection.",
      signatureTutor: "Form tutor", signatureHoy: "Head of year", signatureTeacher: "Subject teacher",
      signatureHod: "Head of department", signatureParent: "Parent / guardian", signatureDate: "Date",
      page: "Page {n} of {t}", logo: "School logo", generated: "Generated from IG School System",
      commentPlaceholder: "Tutor comment goes here - written per student before printing.",
      noPlans: "No plans recorded for this class yet.", yes: "Yes", no: "No", pMark: "P", lMark: "L", aMark: "A", weekdaysNote: "Weekends and school holidays are not shown."
    },
    ar: {
      reports: "التقارير", attendance: "الحضور", marks: "الدرجات", student: "الطالب",
      classAttendance: "تقرير حضور فصل", classMarks: "تقرير درجات فصل", studentReport: "تقرير طالب",
      formGroup: "الفصل", month: "الشهر", classLabel: "الحصة", studentLabel: "الطالب",
      exportPdf: "تصدير PDF", exportXlsx: "تصدير Excel", printHint: "الـPDF بيفتح شاشة الطباعة - اختار حفظ كـ PDF.",
      allMonths: "السنة كلها", reportDate: "تاريخ التقرير", term: "الفصل الدراسي", preparedBy: "أعدّه",
      studentH: "الطالب", present: "حاضر", late: "متأخر", absent: "غايب", days: "أيام", rate: "النسبة",
      dailyRegister: "السجل اليومي", followUp: "متابعة", notes: "ملاحظات", classTotal: "إجمالي الفصل",
      attendanceRate: "نسبة الحضور", ofMarks: "من {n} تسجيل", tutor: "المرشد", studentsN: "{n} طالب",
      term1: "الترم الأول", term2: "الترم الثاني", target: "الهدف", change: "الفرق", onTrack: "على المسار",
      classAvgT1: "متوسط الترم الأول", classAvgT2: "متوسط الترم الثاني", targetAvg: "متوسط الهدف",
      aboveTarget: "فوق الهدف", ofN: "من {n}", vsTarget: "الترم الثاني مقابل الهدف", targetLbl: "الهدف {n}",
      gradeBands: "شرائح التقدير", bandsText: "أ ٩٠-١٠٠ · ب ٨٠-٨٩ · ج ٧٠-٧٩ · د ٦٠-٦٩ · ه أقل من ٦٠. الهدف بيتحدد لكل طالب في أول السنة.",
      subject: "المادة", average: "المتوسط", bestSubject: "أفضل مادة", needsWork: "محتاج تقوية",
      plansHomework: "آخر الخطط والواجبات", tutorComment: "تعليق المرشد", attendanceLbl: "الحضور", attAll: "الحضور (كل الشهور)",
      ofDays: "{n} من {d} يوم", subjectsN: "{n} مواد", noData: "مفيش سجلات للاختيار ده.",
      signatureTutor: "المرشد", signatureHoy: "رئيس الصف", signatureTeacher: "مدرس المادة",
      signatureHod: "رئيس القسم", signatureParent: "ولي الأمر", signatureDate: "التاريخ",
      page: "صفحة {n} من {t}", logo: "شعار المدرسة", generated: "منظّم من IG School System",
      commentPlaceholder: "تعليق المرشد بيتكتب هنا لكل طالب قبل الطباعة.",
      noPlans: "مفيش خطط مسجلة للحصة دي لسه.", yes: "نعم", no: "لا", pMark: "ح", lMark: "م", aMark: "غ", weekdaysNote: "أيام الأجازات مش ظاهرة."
    }
  };
  function rl(k, vars) {
    var s = (RPT_L[lang] && RPT_L[lang][k]) || RPT_L.en[k] || k;
    if (vars) Object.keys(vars).forEach(function (v) { s = s.replace("{" + v + "}", vars[v]); });
    return s;
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  /* ---- data ---- */
  function attRowsFor(studentId) {
    var map = {};
    (D.attendance[studentId] || []).forEach(function (r) { map[r.date] = r.state; });
    Object.keys(DB.attendance || {}).forEach(function (fg) {
      Object.keys(DB.attendance[fg] || {}).forEach(function (dt) {
        var reg = DB.attendance[fg][dt];
        if (reg && reg[studentId]) map[dt] = reg[studentId];
      });
    });
    return Object.keys(map).sort().map(function (d) { return { date: d, state: map[d] }; });
  }
  function attMonths() {
    var seen = {};
    D.students.forEach(function (s) {
      attRowsFor(s.id).forEach(function (r) { if (r.date) seen[r.date.slice(0, 7)] = 1; });
    });
    return Object.keys(seen).sort().reverse();
  }
  function monthName(key) {
    var p = key.split("-");
    var names = lang === "ar"
      ? ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"]
      : ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    return names[Number(p[1]) - 1] + " " + p[0];
  }
  function attFor(studentId, month) {
    return attRowsFor(studentId).filter(function (r) { return !month || r.date.slice(0, 7) === month; });
  }
  function absentMostData(fgId, month) {
    var kids = fgId ? studentsIn(fgId) : (D.students || []);
    var rows = kids.map(function (s) {
      var rs = attFor(s.id, month);
      var p = 0, l = 0, a = 0;
      rs.forEach(function (r) { if (r.state === "P") p++; else if (r.state === "A") a++; else l++; });
      var fg = fgById(s.formGroup);
      return { id: s.id, name: personName(s), fg: fg ? nm(fg) : "", a: a, l: l, total: rs.length, rate: rs.length ? Math.round((p / rs.length) * 100) : 0 };
    }).filter(function (r) { return r.a > 0 || r.l > 0; });
    return rows.sort(function (x, y) { return (y.a - x.a) || (y.l - x.l) || (x.rate - y.rate); }).slice(0, 30);
  }
  function reportAttendanceData(fgId, month) {
    var fg = fgById(fgId) || D.formGroups[0];
    var kids = studentsIn(fg.id);
    var daySet = {};
    var rows = kids.map(function (s) {
      var rs = attFor(s.id, month);
      var p = 0, l = 0, a = 0;
      rs.forEach(function (r) { if (r.state === "P") p++; else if (r.state === "A") a++; else l++; });
      var map = {};
      rs.forEach(function (r) { map[r.date] = r.state; daySet[r.date] = 1; });
      return { id: s.id, name: personName(s), p: p, l: l, a: a, total: rs.length, rate: rs.length ? Math.round((p / rs.length) * 100) : 0, days: map };
    });
    var days = Object.keys(daySet).sort();
    var totals = { p: 0, l: 0, a: 0, total: 0 };
    rows.forEach(function (r) { totals.p += r.p; totals.l += r.l; totals.a += r.a; totals.total += r.total; });
    totals.rate = totals.total ? Math.round((totals.p / totals.total) * 100) : 0;
    return { fg: fg, rows: rows, days: days, totals: totals, month: month };
  }
  function reportMarksData(classId) {
    var list = myClassList();
    var c = classById(classId) || list[0] || D.classes[0];
    var sub = subjectById(c.subject);
    var kids = studentsOfClass(c);
    var rows = kids.map(function (s) {
      var m = marksFor(s.id)[sub.id] || { term1: 0, term2: 0, target: 0 };
      var ch = Number(m.term2) - Number(m.term1);
      return { id: s.id, name: personName(s), term1: Number(m.term1), term2: Number(m.term2), target: Number(m.target), change: ch, onTrack: Number(m.term2) >= Number(m.target) };
    });
    var n = rows.length || 1;
    var avg = { term1: 0, term2: 0, target: 0 };
    rows.forEach(function (r) { avg.term1 += r.term1; avg.term2 += r.term2; avg.target += r.target; });
    avg.term1 = Math.round(avg.term1 / n); avg.term2 = Math.round(avg.term2 / n); avg.target = Math.round(avg.target / n);
    var above = rows.filter(function (r) { return r.onTrack; }).length;
    return { cls: c, subject: sub, rows: rows, avg: avg, above: above };
  }
  function reportStudentData(studentId) {
    var st = studentById(studentId) || studentById(session.personId) || D.students[0];
    var rs = attRowsFor(st.id);
    var p = 0, l = 0, a = 0;
    rs.forEach(function (r) { if (r.state === "P") p++; else if (r.state === "A") a++; else l++; });
    var marks = D.subjects.filter(function (s) { return (marksFor(st.id) || {})[s.id]; }).map(function (s) {
      var m = marksFor(st.id)[s.id];
      return { name: nm(s), term1: Number(m.term1), term2: Number(m.term2), target: Number(m.target), change: Number(m.term2) - Number(m.term1) };
    });
    var sum = 0;
    marks.forEach(function (m) { sum += m.term2; });
    var avg = marks.length ? Math.round(sum / marks.length) : 0;
    var best = marks.slice().sort(function (x, y) { return y.term2 - x.term2; })[0] || null;
    var worst = marks.slice().sort(function (x, y) { return x.term2 - y.term2; })[0] || null;
    var fg = fgById(st.formGroup);
    var plans = [];
    D.classes.filter(function (c) { return c.formGroup === st.formGroup; }).forEach(function (c) {
      plansFor(c.id).forEach(function (p2) { plans.push({ date: p2.date, title: p2.title, notes: p2.notes, homework: p2.homework, subject: nm(subjectById(c.subject)) }); });
    });
    plans.sort(function (x, y) { return x.date < y.date ? 1 : -1; });
    return {
      st: st, name: personName(st), fg: fg, p: p, l: l, a: a, total: rs.length,
      rate: rs.length ? Math.round((p / rs.length) * 100) : 0,
      marks: marks, avg: avg, best: best, worst: worst, plans: plans.slice(0, 3)
    };
  }

  /* ---- document builders (A4 print sheets) ---- */
  var RPT_CSS = ''
    + '@page{size:A4;margin:0}*{box-sizing:border-box}'
    + 'body{margin:0;font-family:"Liberation Sans","DejaVu Sans",Arial,sans-serif;color:#10231f;background:#fff}'
    + '.sheet{width:210mm;min-height:297mm;padding:14mm 13mm 10mm;display:flex;flex-direction:column}'
    + '.head{display:flex;align-items:flex-start;justify-content:space-between;border-bottom:2px solid #0f766e;padding-bottom:6mm;gap:6mm}'
    + '.brand{display:flex;gap:4mm;align-items:center}'
    + '.logo{width:16mm;height:16mm;border:1px dashed #b9c7c4;border-radius:3mm;display:flex;align-items:center;justify-content:center;font-size:6.5pt;color:#8b9a96;text-align:center;line-height:1.2;padding:1mm}'
    + '.crest{width:14mm;height:14mm;border-radius:3.5mm;background:#0f766e;color:#fff;display:flex;align-items:center;justify-content:center;font-size:15pt;font-weight:700}'
    + '.school{font-size:15pt;font-weight:700;line-height:1.15}.school small{display:block;font-size:8pt;font-weight:400;color:#6b7c78;margin-top:1mm}'
    + '.meta{text-align:right;font-size:8.4pt;color:#6b7c78;line-height:1.5}.meta b{color:#10231f;font-weight:600}'
    + '.title{margin-top:6mm}.title h1{font-size:16pt;margin:0 0 1.5mm}.title .sub{font-size:9pt;color:#6b7c78}'
    + '.chips{display:flex;gap:2mm;margin-top:3mm;flex-wrap:wrap}'
    + '.chip{font-size:8pt;padding:1.1mm 2.6mm;border-radius:99px;background:#e3f2ef;color:#0b5d57;font-weight:600}'
    + '.chip.q{background:#f1f4f3;color:#465955}'
    + '.body{margin-top:5mm;flex:1}'
    + 'table{width:100%;border-collapse:collapse;font-size:9pt}'
    + 'th{text-align:left;font-size:7.4pt;letter-spacing:.5px;text-transform:uppercase;color:#6b7c78;font-weight:700;padding:0 2mm 2.4mm;border-bottom:1px solid #dfe7e5}'
    + 'td{padding:2.5mm 2mm;border-bottom:1px solid #eef2f1}'
    + 'tr:nth-child(even) td{background:#fafcfb}'
    + 'td.name{font-weight:600}td.num,th.num{text-align:center}'
    + 'tfoot td{border-top:2px solid #0f766e;border-bottom:none;font-weight:700;background:#f4faf8!important;padding-top:2.8mm}'
    + '.ok{color:#15803d;font-weight:600}.warn{color:#b45309;font-weight:600}.bad{color:#b91c1c;font-weight:600}'
    + '.summary{display:flex;gap:3mm;margin-bottom:5mm}'
    + '.card{flex:1;border:1px solid #e2e9e7;border-radius:4mm;padding:3.2mm 3.6mm}'
    + '.card .k{font-size:6.9pt;letter-spacing:.2px;text-transform:uppercase;color:#6b7c78;font-weight:700}'
    + '.card .v{font-size:14pt;font-weight:700;margin-top:1mm}.card .v small{font-size:7.6pt;font-weight:500;color:#6b7c78}'
    + 'h2.sec{font-size:9pt;letter-spacing:.5px;text-transform:uppercase;color:#0b5d57;margin:6mm 0 2.5mm}'
    + '.grid th,.grid td{padding:1.9mm .4mm;text-align:center;font-size:7pt}'
    + '.grid th{font-size:6.4pt;letter-spacing:0;text-transform:none}'
    + '.grid td.nm{text-align:left;font-weight:600;font-size:8.2pt;padding-left:2mm;width:40mm}'
    + '.grid td.tot{font-weight:700;font-size:7.8pt;border-left:1px solid #dfe7e5}'
    + '.p2{color:#15803d;font-weight:700}.l2{color:#b45309;font-weight:700}.a2{color:#b91c1c;font-weight:700}'
    + '.bars{margin-top:1mm}.bar-row{display:flex;align-items:center;gap:3mm;padding:2mm 0;border-bottom:1px solid #eef2f1;font-size:8.4pt}'
    + '.bar-row .nm{width:34mm;font-weight:600;flex:none}'
    + '.bar-track{position:relative;flex:1;height:4.6mm;background:#f1f4f3;border-radius:3mm;overflow:hidden}'
    + '.bar-fill{position:absolute;left:0;top:0;bottom:0;background:#0f766e;border-radius:3mm}'
    + '.bar-fill.warn{background:#b45309}'
    + '.bar-target{position:absolute;top:-1mm;bottom:-1mm;width:.6mm;background:#10231f;opacity:.55}'
    + '.bar-row .v{width:12mm;text-align:right;font-weight:700;flex:none}'
    + '.bar-row .t{width:16mm;text-align:right;color:#6b7c78;flex:none;font-size:7.8pt}'
    + '.note{font-size:8.2pt;color:#465955;line-height:1.6}'
    + '.plans .row{padding:2.6mm 0;border-bottom:1px solid #eef2f1;display:flex;gap:4mm}'
    + '.plans .d{width:22mm;color:#6b7c78;font-size:8pt;flex:none}.plans .t b{display:block;margin-bottom:.7mm}.plans .t span{color:#465955;font-size:8.2pt}'
    + '.sign{margin-top:8mm;display:flex;gap:10mm;font-size:8.2pt;color:#6b7c78}.sign div{flex:1;border-top:1px solid #c9d4d1;padding-top:2mm}'
    + '.foot{margin-top:5mm;padding-top:3mm;border-top:1px solid #e2e9e7;display:flex;justify-content:space-between;font-size:7.4pt;color:#8b9a96}';
  var RPT_CSS_RTL = 'body{direction:rtl}.head{direction:rtl}.meta{text-align:left}.school,.title{direction:rtl}'
    + 'th{text-align:right}td.num,th.num{text-align:center}.grid td.nm{text-align:right;padding-right:2mm;padding-left:0}'
    + '.bar-row .v{text-align:left}.bar-row .t{text-align:left}.sign{direction:rtl}';

  function rptHead(kind, sub, chips) {
    var today = fmtDate(todayISO());
    return '<div class="head">' +
      '<div class="brand"><div class="logo">' + esc(rl("logo")) + '</div>' +
      '<div class="school">' + esc(L(D.school.nameEn, D.school.nameAr)) + '<small>' + esc(t("appName")) + '</small></div></div>' +
      '<div class="meta">' + esc(rl("reportDate")) + ' <b>' + esc(today) + '</b><br>' +
      esc(rl("term")) + ' <b>' + esc(nm(D.school.term) + " · " + D.school.year) + '</b><br>' +
      esc(rl("preparedBy")) + ' <b>' + esc(nm(session.name)) + '</b></div></div>' +
      '<div class="title"><h1>' + esc(rl(kind)) + '</h1><div class="sub">' + esc(sub) + '</div>' +
      '<div class="chips">' + chips.map(function (c, i) { return '<span class="chip' + (i ? " q" : "") + '">' + esc(c) + '</span>'; }).join("") + '</div></div>';
  }
  function rptFoot() {
    return '<div class="foot"><span>' + esc(L(D.school.nameEn, D.school.nameAr)) + " · " + esc(t("appName")) + '</span><span>' + esc(rl("page", { n: 1, t: 1 })) + '</span></div>';
  }
  function rptSign(a, b) {
    return '<div class="sign"><div>' + esc(rl(a)) + '</div><div>' + esc(rl(b)) + '</div><div>' + esc(rl("signatureDate")) + '</div></div>';
  }

  function docAttendance(fgId, month) {
    var d = reportAttendanceData(fgId, month);
    var monthTxt = month ? monthName(month) : rl("allMonths");
    var chips = [nm(d.fg), rl("tutor") + ": " + personName(staffById(d.fg.tutor)), rl("studentsN", { n: d.rows.length })];
    var body = '<div class="summary">' +
      '<div class="card"><div class="k">' + esc(rl("attendanceRate")) + '</div><div class="v">' + d.totals.rate + '% <small>' + esc(rl("ofMarks", { n: d.totals.total })) + '</small></div></div>' +
      '<div class="card"><div class="k">' + esc(rl("present")) + '</div><div class="v">' + d.totals.p + '</div></div>' +
      '<div class="card"><div class="k">' + esc(rl("late")) + '</div><div class="v">' + d.totals.l + '</div></div>' +
      '<div class="card"><div class="k">' + esc(rl("absent")) + '</div><div class="v">' + d.totals.a + '</div></div></div>';
    body += '<table><thead><tr><th style="width:40%">' + esc(rl("studentH")) + '</th><th class="num">' + esc(rl("present")) + '</th><th class="num">' + esc(rl("late")) + '</th><th class="num">' + esc(rl("absent")) + '</th><th class="num">' + esc(rl("days")) + '</th><th class="num">' + esc(rl("rate")) + '</th></tr></thead><tbody>';
    if (!d.rows.length) body += '<tr><td colspan="6">' + esc(rl("noData")) + '</td></tr>';
    d.rows.forEach(function (r) {
      body += '<tr><td class="name">' + esc(r.name) + '</td>' +
        '<td class="num ok">' + r.p + '</td><td class="num ' + (r.l ? "warn" : "") + '">' + r.l + '</td><td class="num ' + (r.a ? "bad" : "") + '">' + r.a + '</td>' +
        '<td class="num">' + r.total + '</td><td class="num ' + (r.rate < 85 ? "warn" : "ok") + '">' + r.rate + '%</td></tr>';
    });
    body += '</tbody><tfoot><tr><td>' + esc(rl("classTotal")) + '</td><td class="num">' + d.totals.p + '</td><td class="num">' + d.totals.l + '</td><td class="num">' + d.totals.a + '</td><td class="num">' + d.totals.total + '</td><td class="num">' + d.totals.rate + '%</td></tr></tfoot></table>';
    if (d.days.length) {
      var shown = d.days.slice(0, 24);
      body += '<h2 class="sec">' + esc(rl("dailyRegister")) + '</h2><table class="grid"><thead><tr><th class="nm" style="text-align:inherit">' + esc(rl("studentH")) + '</th>';
      shown.forEach(function (dt) { body += '<th>' + Number(dt.slice(8, 10)) + '</th>'; });
      body += '<th>' + esc(rl("pMark")) + '</th><th>' + esc(rl("lMark")) + '</th><th>' + esc(rl("aMark")) + '</th></tr></thead><tbody>';
      d.rows.forEach(function (r) {
        body += '<tr><td class="nm">' + esc(r.name) + '</td>';
        shown.forEach(function (dt) {
          var stt = r.days[dt];
          var cls = stt === "A" ? "a2" : stt === "L" ? "l2" : stt === "P" ? "p2" : "";
          body += '<td class="' + cls + '">' + (stt ? esc(rl(stt === "P" ? "pMark" : stt === "L" ? "lMark" : "aMark")) : "") + '</td>';
        });
        body += '<td class="tot p2">' + r.p + '</td><td class="tot l2">' + r.l + '</td><td class="tot a2">' + r.a + '</td></tr>';
      });
      body += '</tbody></table><div class="note" style="margin-top:2mm;font-size:7.4pt;color:#8b9a96">' + esc(rl("weekdaysNote")) + '</div>';
    }
    var low = d.rows.filter(function (r) { return r.rate < 85; });
    if (low.length) {
      body += '<h2 class="sec">' + esc(rl("followUp")) + '</h2><div class="note">' +
        low.map(function (r) { return esc(r.name) + " — " + r.rate + "% (" + r.a + " " + rl("absent").toLowerCase() + ", " + r.l + " " + rl("late").toLowerCase() + ")"; }).join("<br>") + '</div>';
    }
    body += rptSign("signatureTutor", "signatureHoy");
    return '<!DOCTYPE html><html lang="' + lang + '" dir="' + (lang === "ar" ? "rtl" : "ltr") + '"><head><meta charset="utf-8"><title>' +
      esc(rl("classAttendance")) + '</title><style>' + RPT_CSS + (lang === "ar" ? RPT_CSS_RTL : "") + '</style></head><body><div class="sheet">' +
      rptHead("classAttendance", nm(d.fg) + " · " + monthTxt + " · " + d.days.length + " " + rl("days").toLowerCase(), chips) +
      '<div class="body">' + body + '</div>' + rptFoot() + '</div></body></html>';
  }

  function docMarks(classId) {
    var d = reportMarksData(classId);
    var chips = [nm(d.subject), nm(fgById(d.cls.formGroup) || { en: "", ar: "" }), rl("studentsN", { n: d.rows.length })];
    var body = '<div class="summary">' +
      '<div class="card"><div class="k">' + esc(rl("classAvgT1")) + '</div><div class="v">' + d.avg.term1 + ' <small>/ 100</small></div></div>' +
      '<div class="card"><div class="k">' + esc(rl("classAvgT2")) + '</div><div class="v">' + d.avg.term2 + ' <small>/ 100</small></div></div>' +
      '<div class="card"><div class="k">' + esc(rl("targetAvg")) + '</div><div class="v">' + d.avg.target + ' <small>/ 100</small></div></div>' +
      '<div class="card"><div class="k">' + esc(rl("aboveTarget")) + '</div><div class="v">' + d.above + ' <small>' + esc(rl("ofN", { n: d.rows.length })) + '</small></div></div></div>';
    body += '<table><thead><tr><th style="width:34%">' + esc(rl("studentH")) + '</th><th class="num">' + esc(rl("term1")) + '</th><th class="num">' + esc(rl("term2")) + '</th><th class="num">' + esc(rl("target")) + '</th><th class="num">' + esc(rl("change")) + '</th><th class="num">' + esc(rl("onTrack")) + '</th></tr></thead><tbody>';
    if (!d.rows.length) body += '<tr><td colspan="6">' + esc(rl("noData")) + '</td></tr>';
    d.rows.forEach(function (r) {
      body += '<tr><td class="name">' + esc(r.name) + '</td><td class="num">' + r.term1 + '</td><td class="num">' + r.term2 + '</td><td class="num">' + r.target + '</td>' +
        '<td class="num ' + (r.change < 0 ? "bad" : "ok") + '">' + (r.change > 0 ? "+" : "") + r.change + '</td>' +
        '<td class="num ' + (r.onTrack ? "ok" : "warn") + '">' + esc(r.onTrack ? rl("yes") : rl("no")) + '</td></tr>';
    });
    var chAvg = Math.round((d.avg.term2 - d.avg.term1) * 10) / 10;
    body += '</tbody><tfoot><tr><td>' + esc(rl("average")) + '</td><td class="num">' + d.avg.term1 + '</td><td class="num">' + d.avg.term2 + '</td><td class="num">' + d.avg.target + '</td><td class="num">' + (chAvg > 0 ? "+" : "") + chAvg + '</td><td class="num">' + d.above + ' / ' + d.rows.length + '</td></tr></tfoot></table>';
    if (d.rows.length) {
      body += '<h2 class="sec">' + esc(rl("vsTarget")) + '</h2><div class="bars">';
      d.rows.forEach(function (r) {
        var pct = Math.max(0, Math.min(100, r.term2));
        var tgt = Math.max(0, Math.min(100, r.target));
        body += '<div class="bar-row"><span class="nm">' + esc(r.name) + '</span><span class="bar-track"><span class="bar-fill' + (r.onTrack ? "" : " warn") + '" style="width:' + pct + '%"></span><span class="bar-target" style="left:' + tgt + '%"></span></span><span class="v">' + r.term2 + '</span><span class="t">' + esc(rl("targetLbl", { n: r.target })) + '</span></div>';
      });
      body += '</div>';
    }
    body += '<h2 class="sec">' + esc(rl("gradeBands")) + '</h2><div class="note">' + esc(rl("bandsText")) + '</div>';
    body += rptSign("signatureTeacher", "signatureHod");
    return '<!DOCTYPE html><html lang="' + lang + '" dir="' + (lang === "ar" ? "rtl" : "ltr") + '"><head><meta charset="utf-8"><title>' +
      esc(rl("classMarks")) + '</title><style>' + RPT_CSS + (lang === "ar" ? RPT_CSS_RTL : "") + '</style></head><body><div class="sheet">' +
      rptHead("classMarks", nm(d.subject) + " · " + nm(fgById(d.cls.formGroup) || { en: "", ar: "" }) + " · " + rl("term1") + " + " + rl("term2"), chips) +
      '<div class="body">' + body + '</div>' + rptFoot() + '</div></body></html>';
  }

  function docStudent(studentId) {
    var d = reportStudentData(studentId);
    var chips = [rl("studentLabel") + " " + d.st.id, nm(d.fg || { en: "", ar: "" }), rl("tutor") + ": " + personName(staffById((d.fg || {}).tutor))];
    var body = '<div class="summary">' +
      '<div class="card"><div class="k">' + esc(rl("attAll")) + '</div><div class="v">' + d.rate + '% <small>' + esc(rl("ofDays", { n: d.p, d: d.total })) + '</small></div></div>' +
      '<div class="card"><div class="k">' + esc(rl("average")) + '</div><div class="v">' + d.avg + ' <small>' + esc(rl("subjectsN", { n: d.marks.length })) + '</small></div></div>' +
      '<div class="card"><div class="k">' + esc(rl("bestSubject")) + '</div><div class="v">' + (d.best ? d.best.term2 : "-") + ' <small>' + esc(d.best ? d.best.name : "") + '</small></div></div>' +
      '<div class="card"><div class="k">' + esc(rl("needsWork")) + '</div><div class="v">' + (d.worst ? d.worst.term2 : "-") + ' <small>' + esc(d.worst ? d.worst.name : "") + '</small></div></div></div>';
    body += '<h2 class="sec">' + esc(rl("marks")) + '</h2><table><thead><tr><th style="width:38%">' + esc(rl("subject")) + '</th><th class="num">' + esc(rl("term1")) + '</th><th class="num">' + esc(rl("term2")) + '</th><th class="num">' + esc(rl("target")) + '</th><th class="num">' + esc(rl("change")) + '</th></tr></thead><tbody>';
    if (!d.marks.length) body += '<tr><td colspan="5">' + esc(rl("noData")) + '</td></tr>';
    d.marks.forEach(function (m) {
      body += '<tr><td class="name">' + esc(m.name) + '</td><td class="num">' + m.term1 + '</td><td class="num">' + m.term2 + '</td><td class="num">' + m.target + '</td><td class="num ' + (m.change < 0 ? "bad" : "ok") + '">' + (m.change > 0 ? "+" : "") + m.change + '</td></tr>';
    });
    var t1 = 0, t2 = 0, tg = 0;
    d.marks.forEach(function (m) { t1 += m.term1; t2 += m.term2; tg += m.target; });
    var n = d.marks.length || 1;
    body += '</tbody><tfoot><tr><td>' + esc(rl("average")) + '</td><td class="num">' + Math.round(t1 / n) + '</td><td class="num">' + Math.round(t2 / n) + '</td><td class="num">' + Math.round(tg / n) + '</td><td class="num"></td></tr></tfoot></table>';
    body += '<h2 class="sec">' + esc(rl("plansHomework")) + '</h2>';
    if (d.plans.length) {
      body += '<div class="plans">' + d.plans.map(function (p) {
        return '<div class="row"><div class="d">' + esc(fmtDate(p.date)) + '</div><div class="t"><b>' + esc(p.subject + " · " + p.title) + '</b><span>' + esc((p.notes || "") + (p.homework ? " · " + p.homework : "")) + '</span></div></div>';
      }).join("") + '</div>';
    } else {
      body += '<div class="note">' + esc(rl("noPlans")) + '</div>';
    }
    body += '<h2 class="sec">' + esc(rl("tutorComment")) + '</h2><div class="note">' + esc(rl("commentPlaceholder")) + '</div>';
    body += rptSign("signatureTutor", "signatureParent");
    return '<!DOCTYPE html><html lang="' + lang + '" dir="' + (lang === "ar" ? "rtl" : "ltr") + '"><head><meta charset="utf-8"><title>' +
      esc(rl("studentReport")) + '</title><style>' + RPT_CSS + (lang === "ar" ? RPT_CSS_RTL : "") + '</style></head><body><div class="sheet">' +
      rptHead("studentReport", d.name + " · " + nm(d.fg || { en: "", ar: "" }), chips) +
      '<div class="body">' + body + '</div>' + rptFoot() + '</div></body></html>';
  }

  /* ---- exports ---- */
  function currentReportHtml() {
    if (ui.rptType === "marks") return docMarks(ui.rptClass);
    if (ui.rptType === "student") return docStudent(ui.rptStudent);
    return docAttendance(ui.rptFg, ui.rptMonth);
  }
  function printReport() {
    var html = currentReportHtml();
    var f = document.getElementById("rptFrame");
    if (!f) {
      f = document.createElement("iframe");
      f.id = "rptFrame";
      f.style.cssText = "position:fixed;left:-9999px;top:0;width:210mm;height:297mm;border:0";
      document.body.appendChild(f);
    }
    var doc = f.contentWindow.document;
    doc.open(); doc.write(html); doc.close();
    setTimeout(function () { try { f.contentWindow.focus(); f.contentWindow.print(); } catch (e) {} }, 350);
  }
  function saveBlob(blob, name) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url; a.download = name; a.style.display = "none";
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(url); a.parentNode.removeChild(a); }, 1500);
  }
  function xlCell(v) { return String(v == null ? "" : v); }
  function xlTable(headers, rows, title, sub) {
    var h = '<table border="1"><tr><td colspan="' + headers.length + '"><b>' + esc(L(D.school.nameEn, D.school.nameAr)) + '</b></td></tr>' +
      '<tr><td colspan="' + headers.length + '">' + esc(title) + '</td></tr>' +
      '<tr><td colspan="' + headers.length + '">' + esc(sub) + '</td></tr><tr></tr><tr>';
    headers.forEach(function (x) { h += '<th>' + esc(x) + '</th>'; });
    h += '</tr>';
    rows.forEach(function (r) {
      h += '<tr>';
      r.forEach(function (c) { h += '<td>' + esc(xlCell(c)) + '</td>'; });
      h += '</tr>';
    });
    return h + '</table>';
  }
  function exportExcel() {
    var name = "report";
    var table = "";
    if (ui.rptType === "marks") {
      var dm = reportMarksData(ui.rptClass);
      name = "marks-" + nm(dm.subject).replace(/\s+/g, "-").toLowerCase();
      table = xlTable([rl("studentH"), rl("term1"), rl("term2"), rl("target"), rl("change"), rl("onTrack")],
        dm.rows.map(function (r) { return [r.name, r.term1, r.term2, r.target, r.change, r.onTrack ? rl("yes") : rl("no")]; })
          .concat([[rl("average"), dm.avg.term1, dm.avg.term2, dm.avg.target, Math.round((dm.avg.term2 - dm.avg.term1) * 10) / 10, dm.above + " / " + dm.rows.length]]),
        rl("classMarks"), nm(dm.subject) + " · " + nm(fgById(dm.cls.formGroup) || { en: "", ar: "" }) + " · " + fmtDate(todayISO()));
    } else if (ui.rptType === "student") {
      var ds = reportStudentData(ui.rptStudent);
      name = "student-" + ds.name.replace(/\s+/g, "-").toLowerCase();
      table = xlTable([rl("subject"), rl("term1"), rl("term2"), rl("target"), rl("change")],
        ds.marks.map(function (m) { return [m.name, m.term1, m.term2, m.target, m.change]; }),
        rl("studentReport"), ds.name + " · " + nm(ds.fg || { en: "", ar: "" }) + " · " + rl("attAll") + " " + ds.rate + "% (" + ds.p + "/" + ds.total + ")");
      table += '<br>' + xlTable([rl("plansHomework")], ds.plans.map(function (p) { return [fmtDate(p.date) + " · " + p.subject + " · " + p.title + " · " + (p.notes || "") + (p.homework ? " · " + p.homework : "")]; }), "", "");
    } else {
      var da = reportAttendanceData(ui.rptFg, ui.rptMonth);
      name = "attendance-" + (ui.rptMonth || "all");
      table = xlTable([rl("studentH"), rl("present"), rl("late"), rl("absent"), rl("days"), rl("rate") + " %"],
        da.rows.map(function (r) { return [r.name, r.p, r.l, r.a, r.total, r.rate]; })
          .concat([[rl("classTotal"), da.totals.p, da.totals.l, da.totals.a, da.totals.total, da.totals.rate]]),
        rl("classAttendance"), nm(da.fg) + " · " + (ui.rptMonth ? monthName(ui.rptMonth) : rl("allMonths")) + " · " + fmtDate(todayISO()));
      if (da.days.length) {
        table += '<br>' + xlTable([rl("studentH")].concat(da.days.map(function (dt) { return Number(dt.slice(8, 10)); })),
          da.rows.map(function (r) { return [r.name].concat(da.days.map(function (dt) { return r.days[dt] || ""; })); }), rl("dailyRegister"), "");
      }
    }
    var html = '<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel"><head><meta charset="utf-8">' +
      '<!--[if gte mso 9]><xml><x:ExcelWorkbook><x:ExcelWorksheets><x:ExcelWorksheet><x:Name>' + esc(name) + '</x:Name>' +
      '<x:WorksheetOptions><x:DisplayGridlines/></x:WorksheetOptions></x:ExcelWorksheet></x:ExcelWorksheets></x:ExcelWorkbook></xml><![endif]-->' +
      '</head><body>' + table + '</body></html>';
    saveBlob(new Blob(["\ufeff" + html], { type: "application/vnd.ms-excel;charset=utf-8" }), name + ".xls");
  }

  /* ---- screen ---- */
  function reportsScreen() {
    var type = ui.rptType || "attendance";
    if (!ui.rptFg) ui.rptFg = myFormGroups()[0] ? myFormGroups()[0].id : D.formGroups[0].id;
    if (!ui.rptMonth && attMonths().length) ui.rptMonth = attMonths()[0];
    if (!ui.rptClass) ui.rptClass = (myClassList()[0] || D.classes[0]).id;
    if (!ui.rptStudent) ui.rptStudent = (session.role === "student" || session.role === "parent") ? session.personId : (studentsIn(ui.rptFg)[0] || D.students[0]).id;
    var tabs = [["attendance", rl("attendance")], ["absent", L("Absent most", "الأكثر غيابًا")], ["marks", rl("marks")], ["student", rl("student")]].map(function (x) {
      return '<button class="btn ' + (type === x[0] ? "primary" : "ghost") + ' sm" data-rpt="' + x[0] + '">' + esc(x[1]) + "</button>";
    }).join(" ");
    var filters = "";
    if (type === "attendance") {
      filters = '<div class="tools"><select class="select wide" data-rpt-fg>' +
        myFormGroups().map(function (f) { return '<option value="' + f.id + '"' + (f.id === ui.rptFg ? " selected" : "") + '>' + esc(nm(f)) + "</option>"; }).join("") +
        '</select><select class="select wide" data-rpt-month><option value="">' + esc(rl("allMonths")) + "</option>" +
        attMonths().map(function (m) { return '<option value="' + m + '"' + (m === ui.rptMonth ? " selected" : "") + ">" + esc(monthName(m)) + "</option>"; }).join("") +
        "</select></div>";
    } else if (type === "absent") {
      filters = '<div class="tools"><select class="select wide" data-rpt-fgall>' +
        '<option value="">' + L("All classes", "كل الفصول") + "</option>" +
        (D.formGroups || []).map(function (f) { return '<option value="' + f.id + '"' + (f.id === (ui.rptFgAll || "") ? " selected" : "") + ">" + esc(nm(f)) + "</option>"; }).join("") +
        '</select><select class="select wide" data-rpt-month><option value="">' + esc(rl("allMonths")) + "</option>" +
        attMonths().map(function (m) { return '<option value="' + m + '"' + (m === ui.rptMonth ? " selected" : "") + ">" + esc(monthName(m)) + "</option>"; }).join("") +
        "</select></div>";
    } else if (type === "marks") {
      filters = '<div class="tools"><select class="select wide" data-rpt-class>' +
        myClassList().map(function (c) {
          return '<option value="' + c.id + '"' + (c.id === ui.rptClass ? " selected" : "") + ">" + esc(nm(subjectById(c.subject)) + " · " + nm(fgById(c.formGroup) || { en: "", ar: "" })) + "</option>";
        }).join("") + "</select></div>";
    } else {
      var kids = session.role === "student" || session.role === "parent" ? [studentById(session.personId)] : studentsIn(ui.rptFg);
      filters = '<div class="tools"><select class="select wide" data-rpt-fg>' +
        myFormGroups().map(function (f) { return '<option value="' + f.id + '"' + (f.id === ui.rptFg ? " selected" : "") + ">" + esc(nm(f)) + "</option>"; }).join("") +
        '</select><select class="select wide" data-rpt-student>' +
        kids.filter(Boolean).map(function (s) { return '<option value="' + s.id + '"' + (s.id === ui.rptStudent ? " selected" : "") + ">" + esc(personName(s)) + "</option>"; }).join("") +
        "</select></div>";
    }
    var preview = "";
    if (type === "attendance") {
      var da = reportAttendanceData(ui.rptFg, ui.rptMonth);
      preview = "<p class=\"foot-note\">" + esc(nm(da.fg) + " · " + (ui.rptMonth ? monthName(ui.rptMonth) : rl("allMonths")) + " · " + rl("studentsN", { n: da.rows.length }) + " · " + rl("attendanceRate") + " " + da.totals.rate + "%") + "</p>";
    } else if (type === "absent") {
      var da2 = absentMostData(ui.rptFgAll || "", ui.rptMonth);
      preview = '<p class="foot-note">' + esc((ui.rptMonth ? monthName(ui.rptMonth) : rl("allMonths")) + " · " + L("sorted by absences", "مرتب بالأكثر غيابًا")) + "</p>" +
        '<section class="card"><table class="rcpt-table"><thead><tr><th>' + L("Student", "الطالب") + "</th><th>" + L("Class", "الفصل") + "</th><th>" + L("Absent", "غياب") + "</th><th>" + L("Late", "تأخير") + "</th><th>" + L("Rate", "النسبة") + "</th></tr></thead><tbody>" +
        (da2.map(function (r) {
          return "<tr><td>" + esc(r.name) + "</td><td>" + esc(r.fg) + "</td><td><strong>" + r.a + "</strong></td><td>" + r.l + "</td><td>" + r.rate + "%</td></tr>";
        }).join("") || '<tr><td colspan="5">' + L("No absences recorded.", "مفيش غياب متسجل.") + "</td></tr>") + "</tbody></table></section>";
    } else if (type === "marks") {
      var dm = reportMarksData(ui.rptClass);
      preview = "<p class=\"foot-note\">" + esc(nm(dm.subject) + " · " + nm(fgById(dm.cls.formGroup) || { en: "", ar: "" }) + " · " + rl("average") + " " + dm.avg.term2 + " / 100") + "</p>";
    } else {
      var ds = reportStudentData(ui.rptStudent);
      preview = "<p class=\"foot-note\">" + esc(ds.name + " · " + nm(ds.fg || { en: "", ar: "" }) + " · " + rl("attendanceLbl") + " " + ds.rate + "% · " + rl("average") + " " + ds.avg) + "</p>";
    }
    return '<div class="page">' +
      '<div class="tools">' + tabs + "</div>" + filters + preview +
      '<section class="card"><h3 class="sub-label">' + esc(rl("reports")) + "</h3>" +
      '<div class="tools"><button class="btn primary" data-action="rpt-pdf">' + icon("download") + " " + esc(rl("exportPdf")) + "</button>" +
      '<button class="btn ghost" data-action="rpt-xls">' + icon("download") + " " + esc(rl("exportXlsx")) + "</button></div>" +
      '<p class="foot-note">' + esc(rl("printHint")) + "</p></section></div>";
  }

  document.addEventListener("change", function (e) {
    var t2 = e.target;
    if (t2.hasAttribute && t2.hasAttribute("data-rpt-fgall")) { ui.rptFgAll = t2.value; render(); return; }
    if (t2.hasAttribute && t2.hasAttribute("data-rpt-fg")) { ui.rptFg = t2.value; if (ui.rptType === "student") ui.rptStudent = (studentsIn(ui.rptFg)[0] || D.students[0]).id; render(); return; }
    if (t2.hasAttribute && t2.hasAttribute("data-rpt-month")) { ui.rptMonth = t2.value; render(); return; }
    if (t2.hasAttribute && t2.hasAttribute("data-rpt-class")) { ui.rptClass = t2.value; render(); return; }
    if (t2.hasAttribute && t2.hasAttribute("data-rpt-student")) { ui.rptStudent = t2.value; render(); return; }
    if (t2.hasAttribute && t2.hasAttribute("data-track-fg")) { ui.trackFg = t2.value; ui.trackStudent = null; render(); return; }
    if (t2.hasAttribute && t2.hasAttribute("data-track-student")) { ui.trackStudent = t2.value; render(); return; }
    if (t2.hasAttribute && t2.hasAttribute("data-fa-class")) { ui.faClass = t2.value; render(); return; }
    if (t2.hasAttribute && t2.hasAttribute("data-rub-class")) { ui.rubClass = t2.value; render(); return; }
    if (t2.hasAttribute && t2.hasAttribute("data-cr-class")) { ui.crClass = t2.value; render(); return; }
    if (t2.hasAttribute && t2.hasAttribute("data-bh-fg")) { ui.bhFg = t2.value; render(); return; }
    if (t2.hasAttribute && t2.hasAttribute("data-nn-fg")) { ui.nnFg = t2.value; render(); return; }
    if (t2.hasAttribute && t2.hasAttribute("data-fa-mark")) {
      var spec2 = t2.getAttribute("data-fa-mark").split(":");
      if (t2.value === "") return;
      var val2 = Math.max(0, Number(t2.value) || 0);
      apiPost({ action: "assessMark", assessmentId: spec2[0], studentId: spec2[1], mark: val2 });
      return;
    }
  });

  (function boot() {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    var q = new URLSearchParams(location.search);
    var ql = q.get("lang");
    if (ql === "ar" || ql === "en") lang = ql;
    var qtab = q.get("tab");
    if (qtab) ui.tab = qtab;
    var qapply = q.get("apply");
    var demo = q.get("demo");
    if (demo) {
      var acc = D.accounts.filter(function (x) { return x.username === demo; })[0];
      if (acc) session = acc;
    }
    if (API_URL) {
      try { TOKEN = readStore("igs.token") || ""; SCHOOL_CODE = readStore("igs.code") || ""; } catch (e) { TOKEN = ""; SCHOOL_CODE = ""; }
    }
    if (!session) {
      try { var st = readStore("igs.session"); if (st) session = JSON.parse(st); } catch (e) {}
      normSession();
    }
    if (session && API_URL && !TOKEN && !session.demo) session = null;
    if (qapply === "1" && !session) {
      ui.publicApply = 1;
      try { history.replaceState(null, "", location.pathname + location.search + "#/apply"); } catch (e) { location.hash = "#/apply"; }
    }
    if (!location.hash) location.hash = session ? "#/home" : "#/login";
    render();
    loadLive();
  })();
})();
