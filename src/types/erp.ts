export type UserRole = 'admin' | 'teacher' | 'student' | 'parent';

export type NavSection =
  | 'dashboard'
  | 'students'
  | 'teachers'
  | 'attendance'
  | 'exams'
  | 'timetable'
  | 'fees'
  | 'assignments'
  | 'announcements'
  | 'reports'
  | 'settings';

export type AttendanceStatus = 'Present' | 'Absent' | 'Late';
export type FeeStatus = 'Paid' | 'Pending' | 'Overdue';
export type FeeCategory = 'Tuition' | 'Transport' | 'Examination' | 'Other';
export type AssignmentStatus = 'Pending' | 'Submitted' | 'Reviewed';
export type AnnouncementCategory = 'Notice' | 'Event' | 'Exam' | 'Holiday' | 'Class Update';
export type AnnouncementAudience = 'All' | 'Students' | 'Parents' | 'Teachers';

export interface UserAccount {
  id: string;
  username: string;
  email: string;
  password: string; // Demo only — replace with real auth provider (Firebase/Supabase) in production
  name: string;
  role: UserRole;
  avatarUrl?: string;
  linkedTeacherId?: string;
  linkedStudentId?: string;
  childName?: string;
  title?: string;
}

export interface SchoolSettings {
  name: string;
  shortName: string;
  motto: string;
  academicYear: string;
  address: string;
  phone: string;
  email: string;
  website: string;
  affiliation: string;
  principalName: string;
  logoDataUrl?: string;
}

export interface ClassSection {
  id: string;
  grade: string; // e.g. "8", "9", "10"
  section: string; // e.g. "A", "B"
  label: string; // e.g. "Grade 10 - A"
  classTeacherId?: string;
  room: string;
  capacity: number;
}

export interface PreviousAcademicRecord {
  academicYear: string;
  classLabel: string;
  percentage: number;
  grade: string;
  remarks: string;
}

export interface Student {
  id: string;
  admissionNo: string;
  rollNo: number;
  name: string;
  dob: string;
  gender: 'Male' | 'Female' | 'Other';
  classId: string;
  grade: string;
  section: string;
  email: string;
  phone: string;
  address: string;
  admissionDate: string;
  bloodGroup?: string;
  avatarUrl?: string;
  parentName: string;
  parentRelation: string;
  parentPhone: string;
  parentEmail: string;
  emergencyContact: string;
  status: 'Active' | 'Promoted' | 'Inactive';
  previousRecords: PreviousAcademicRecord[];
}

export interface Teacher {
  id: string;
  teacherId: string;
  name: string;
  roleTitle: string;
  department: string;
  qualification: string;
  experienceYears: number;
  email: string;
  phone: string;
  joiningDate: string;
  avatarUrl?: string;
  subjects: string[]; // Subject names
  assignedClassIds: string[];
  classTeacherOfId?: string;
  status: 'Active' | 'On Leave';
}

export interface StaffAttendanceEntry {
  id: string;
  teacherId: string;
  date: string; // YYYY-MM-DD
  status: AttendanceStatus;
  note?: string;
}

export interface AttendanceRecord {
  id: string;
  studentId: string;
  classId: string;
  date: string; // YYYY-MM-DD
  status: AttendanceStatus;
  markedBy: string;
  updatedAt: string;
}

export interface Subject {
  id: string;
  code: string;
  name: string;
  maxMarks: number;
  passMarks: number;
}

export interface Examination {
  id: string;
  name: string;
  type: 'Unit Test' | 'Mid-Term' | 'Final Exam';
  academicYear: string;
  startDate: string;
  endDate: string;
  status: 'Scheduled' | 'Ongoing' | 'Completed';
  classIds: string[];
  subjectIds: string[];
}

export interface MarkRecord {
  id: string;
  examId: string;
  studentId: string;
  classId: string;
  subjectId: string;
  marksObtained: number;
  maxMarks: number;
  remarks?: string;
  updatedBy: string;
  updatedAt: string;
}

export interface TimetablePeriod {
  periodNo: number;
  label: string;
  startTime: string;
  endTime: string;
  isBreak?: boolean;
}

export interface TimetableEntry {
  id: string;
  classId: string;
  day: 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday';
  periodNo: number;
  subjectName: string;
  teacherId: string;
  room: string;
}

export interface SubstitutionEntry {
  id: string;
  date: string; // YYYY-MM-DD
  classId: string;
  periodNo: number;
  originalTeacherId: string;
  substituteTeacherId: string;
  subjectName: string;
  reason: string;
}

export interface FeeLineItem {
  category: FeeCategory;
  amount: number;
}

export interface FeeRecord {
  id: string;
  studentId: string;
  classId: string;
  academicYear: string;
  termLabel: string;
  dueDate: string;
  categories: FeeLineItem[];
  totalAmount: number;
  paidAmount: number;
  status: FeeStatus;
}

export interface FeePayment {
  id: string;
  receiptNo: string;
  feeRecordId: string;
  studentId: string;
  amount: number;
  category: FeeCategory | 'Multiple';
  method: 'Cash' | 'Bank Transfer' | 'Card (Simulated)' | 'UPI (Simulated)' | 'Cheque';
  date: string;
  reference: string;
  collectedBy: string;
}

export interface Assignment {
  id: string;
  title: string;
  description: string;
  classId: string;
  subjectName: string;
  teacherId: string;
  createdAt: string;
  dueDate: string;
}

export interface AssignmentSubmission {
  id: string;
  assignmentId: string;
  studentId: string;
  responseText: string;
  submittedAt: string;
  status: AssignmentStatus;
  teacherRemarks?: string;
  reviewedAt?: string;
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  category: AnnouncementCategory;
  audience: AnnouncementAudience;
  classId?: string; // Optional for class-specific updates
  eventDate?: string; // Optional upcoming event / exam / holiday date
  authorName: string;
  authorRole: UserRole;
  createdAt: string;
  pinned?: boolean;
}

export interface ActivityLog {
  id: string;
  action: string;
  actor: string;
  role: UserRole;
  module: string;
  timestamp: string;
}

export interface ERPState {
  settings: SchoolSettings;
  users: UserAccount[];
  classes: ClassSection[];
  students: Student[];
  teachers: Teacher[];
  staffAttendance: StaffAttendanceEntry[];
  attendance: AttendanceRecord[];
  subjects: Subject[];
  examinations: Examination[];
  marks: MarkRecord[];
  timetablePeriods: TimetablePeriod[];
  timetable: TimetableEntry[];
  substitutions: SubstitutionEntry[];
  feeRecords: FeeRecord[];
  feePayments: FeePayment[];
  assignments: Assignment[];
  submissions: AssignmentSubmission[];
  announcements: Announcement[];
  activities: ActivityLog[];
}
