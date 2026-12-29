import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  Announcement,
  Assignment,
  AssignmentSubmission,
  AttendanceStatus,
  ERPState,
  Examination,
  FeeCategory,
  FeePayment,
  FeeRecord,
  MarkRecord,
  NavSection,
  SchoolSettings,
  Student,
  SubstitutionEntry,
  Teacher,
  TimetableEntry,
  UserAccount,
} from '../types/erp';
import {
  loadERPState,
  loadSessionUserId,
  resetERPState,
  saveERPState,
  saveSessionUserId,
  uid,
} from '../services/storage';

export interface ToastMessage {
  id: string;
  title: string;
  type: 'success' | 'error' | 'info';
}

interface ERPContextValue {
  state: ERPState;
  currentUser: UserAccount | null;
  activeNav: NavSection;
  setActiveNav: (nav: NavSection) => void;
  toasts: ToastMessage[];
  dismissToast: (id: string) => void;
  notify: (title: string, type?: 'success' | 'error' | 'info') => void;

  // Auth
  login: (identifier: string, password: string) => { ok: boolean; error?: string };
  logout: () => void;

  // Students
  addStudent: (student: Omit<Student, 'id'>) => void;
  updateStudent: (student: Student) => void;
  deleteStudent: (studentId: string) => void;
  promoteStudents: (studentIds: string[], targetClassId: string, academicYearLabel: string) => void;

  // Teachers & Staff Attendance
  addTeacher: (teacher: Omit<Teacher, 'id'>) => void;
  updateTeacher: (teacher: Teacher) => void;
  deleteTeacher: (teacherId: string) => void;
  saveStaffAttendance: (date: string, entries: { teacherId: string; status: AttendanceStatus; note?: string }[]) => void;

  // Student Attendance
  saveClassAttendance: (
    classId: string,
    date: string,
    records: { studentId: string; status: AttendanceStatus }[]
  ) => void;

  // Exams & Marks
  addExamination: (exam: Omit<Examination, 'id'>) => void;
  updateExaminationStatus: (examId: string, status: Examination['status']) => void;
  saveMarksBatch: (
    examId: string,
    classId: string,
    subjectId: string,
    maxMarks: number,
    entries: { studentId: string; marksObtained: number; remarks?: string }[]
  ) => void;
  addSubject: (name: string, code: string, maxMarks: number, passMarks: number) => void;

  // Timetable & Substitutions
  upsertTimetableEntry: (entry: Omit<TimetableEntry, 'id'>) => void;
  addSubstitution: (sub: Omit<SubstitutionEntry, 'id'>) => void;
  deleteSubstitution: (id: string) => void;

  // Fees
  recordFeePayment: (
    feeRecordId: string,
    amount: number,
    category: FeeCategory | 'Multiple',
    method: FeePayment['method'],
    date: string,
    reference?: string
  ) => FeePayment | null;
  updateFeeRecordDue: (feeRecordId: string, totalAmount: number, dueDate: string, status: FeeRecord['status']) => void;

  // Assignments
  addAssignment: (assignment: Omit<Assignment, 'id' | 'createdAt'>) => void;
  deleteAssignment: (id: string) => void;
  submitAssignment: (assignmentId: string, studentId: string, responseText: string) => void;
  reviewSubmission: (submissionId: string, teacherRemarks: string) => void;

  // Announcements
  addAnnouncement: (announcement: Omit<Announcement, 'id' | 'createdAt' | 'authorName' | 'authorRole'>) => void;
  deleteAnnouncement: (id: string) => void;

  // Settings & Data Reset
  updateSettings: (settings: SchoolSettings) => void;
  resetDemoData: () => void;
}

const ERPContext = createContext<ERPContextValue | undefined>(undefined);

export const ERPProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<ERPState>(() => loadERPState());
  const [currentUserId, setCurrentUserId] = useState<string | null>(() => loadSessionUserId());
  const [activeNav, setActiveNav] = useState<NavSection>('dashboard');
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const currentUser = currentUserId
    ? state.users.find((u) => u.id === currentUserId) || null
    : null;

  useEffect(() => {
    saveERPState(state);
  }, [state]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const notify = useCallback((title: string, type: 'success' | 'error' | 'info' = 'success') => {
    const id = uid('toast');
    setToasts((prev) => [...prev.slice(-3), { id, title, type }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  const appendActivity = (
    prev: ERPState,
    action: string,
    moduleName: string,
    userOverride?: UserAccount | null
  ) => {
    const actorUser = userOverride ?? currentUser;
    if (!actorUser) return prev.activities;
    return [
      {
        id: uid('act'),
        action,
        actor: actorUser.name,
        role: actorUser.role,
        module: moduleName,
        timestamp: new Date().toISOString(),
      },
      ...prev.activities.slice(0, 29),
    ];
  };

  const login = useCallback(
    (identifier: string, password: string) => {
      const normalized = identifier.trim().toLowerCase();
      const matched = state.users.find(
        (u) =>
          (u.email.toLowerCase() === normalized || u.username.toLowerCase() === normalized) &&
          u.password === password
      );
      if (!matched) {
        return { ok: false, error: 'Invalid username/email or password. Use a demo account below.' };
      }
      setCurrentUserId(matched.id);
      saveSessionUserId(matched.id);
      setActiveNav('dashboard');
      notify(`Welcome back, ${matched.name}`, 'success');
      return { ok: true };
    },
    [state.users, notify]
  );

  const logout = useCallback(() => {
    setCurrentUserId(null);
    saveSessionUserId(null);
    setActiveNav('dashboard');
    notify('You have been signed out', 'info');
  }, [notify]);

  // Students CRUD
  const addStudent = useCallback(
    (student: Omit<Student, 'id'>) => {
      const newId = uid('s');
      const fullStudent: Student = { ...student, id: newId };
      const tuition = student.grade === '10' ? 48000 : student.grade === '9' ? 44000 : 40000;
      const defaultFee: FeeRecord = {
        id: `fee-${newId}`,
        studentId: newId,
        classId: student.classId,
        academicYear: state.settings.academicYear,
        termLabel: `Annual Fee ${state.settings.academicYear}`,
        dueDate: '2027-01-31',
        categories: [
          { category: 'Tuition', amount: tuition },
          { category: 'Transport', amount: 8000 },
          { category: 'Examination', amount: 2500 },
          { category: 'Other', amount: 1500 },
        ],
        totalAmount: tuition + 12000,
        paidAmount: 0,
        status: 'Pending',
      };
      setState((prev) => ({
        ...prev,
        students: [fullStudent, ...prev.students],
        feeRecords: [defaultFee, ...prev.feeRecords],
        activities: appendActivity(prev, `Added student ${student.name} (${student.admissionNo})`, 'Students'),
      }));
      notify(`Student ${student.name} added`);
    },
    [currentUser, state.settings.academicYear, notify]
  );

  const updateStudent = useCallback(
    (student: Student) => {
      setState((prev) => ({
        ...prev,
        students: prev.students.map((s) => (s.id === student.id ? student : s)),
        feeRecords: prev.feeRecords.map((f) =>
          f.studentId === student.id ? { ...f, classId: student.classId } : f
        ),
        activities: appendActivity(prev, `Updated profile for ${student.name}`, 'Students'),
      }));
      notify(`Updated ${student.name}'s record`);
    },
    [currentUser, notify]
  );

  const deleteStudent = useCallback(
    (studentId: string) => {
      setState((prev) => {
        const target = prev.students.find((s) => s.id === studentId);
        return {
          ...prev,
          students: prev.students.filter((s) => s.id !== studentId),
          attendance: prev.attendance.filter((a) => a.studentId !== studentId),
          marks: prev.marks.filter((m) => m.studentId !== studentId),
          feeRecords: prev.feeRecords.filter((f) => f.studentId !== studentId),
          activities: appendActivity(
            prev,
            `Removed student ${target?.name ?? studentId}`,
            'Students'
          ),
        };
      });
      notify('Student record removed', 'info');
    },
    [currentUser, notify]
  );

  const promoteStudents = useCallback(
    (studentIds: string[], targetClassId: string, academicYearLabel: string) => {
      setState((prev) => {
        const targetClass = prev.classes.find((c) => c.id === targetClassId);
        if (!targetClass) return prev;
        return {
          ...prev,
          students: prev.students.map((s) => {
            if (!studentIds.includes(s.id)) return s;
            const prevClass = prev.classes.find((c) => c.id === s.classId);
            const studentMarks = prev.marks.filter((m) => m.studentId === s.id);
            const totalObt = studentMarks.reduce((a, b) => a + b.marksObtained, 0);
            const totalMax = studentMarks.reduce((a, b) => a + b.maxMarks, 0);
            const pct = totalMax > 0 ? Math.round((totalObt / totalMax) * 1000) / 10 : 80;
            const grade = pct >= 90 ? 'A+' : pct >= 80 ? 'A' : pct >= 70 ? 'B+' : 'B';
            return {
              ...s,
              classId: targetClass.id,
              grade: targetClass.grade,
              section: targetClass.section,
              status: 'Promoted',
              previousRecords: [
                {
                  academicYear: academicYearLabel,
                  classLabel: prevClass?.label ?? `Grade ${s.grade} - ${s.section}`,
                  percentage: pct,
                  grade,
                  remarks: `Promoted to ${targetClass.label}`,
                },
                ...s.previousRecords,
              ],
            };
          }),
          feeRecords: prev.feeRecords.map((f) =>
            studentIds.includes(f.studentId) ? { ...f, classId: targetClassId } : f
          ),
          activities: appendActivity(
            prev,
            `Promoted ${studentIds.length} student(s) to ${targetClass.label}`,
            'Students'
          ),
        };
      });
      notify(`Promoted ${studentIds.length} student(s) successfully`);
    },
    [currentUser, notify]
  );

  // Teachers CRUD
  const addTeacher = useCallback(
    (teacher: Omit<Teacher, 'id'>) => {
      const newTeacher: Teacher = { ...teacher, id: uid('t') };
      setState((prev) => ({
        ...prev,
        teachers: [newTeacher, ...prev.teachers],
        activities: appendActivity(prev, `Added staff member ${teacher.name}`, 'Teachers'),
      }));
      notify(`Added ${teacher.name} to faculty directory`);
    },
    [currentUser, notify]
  );

  const updateTeacher = useCallback(
    (teacher: Teacher) => {
      setState((prev) => ({
        ...prev,
        teachers: prev.teachers.map((t) => (t.id === teacher.id ? teacher : t)),
        activities: appendActivity(prev, `Updated staff profile for ${teacher.name}`, 'Teachers'),
      }));
      notify(`Updated ${teacher.name}'s profile`);
    },
    [currentUser, notify]
  );

  const deleteTeacher = useCallback(
    (teacherId: string) => {
      setState((prev) => {
        const target = prev.teachers.find((t) => t.id === teacherId);
        return {
          ...prev,
          teachers: prev.teachers.filter((t) => t.id !== teacherId),
          activities: appendActivity(prev, `Removed staff ${target?.name ?? teacherId}`, 'Teachers'),
        };
      });
      notify('Staff profile removed', 'info');
    },
    [currentUser, notify]
  );

  const saveStaffAttendance = useCallback(
    (date: string, entries: { teacherId: string; status: AttendanceStatus; note?: string }[]) => {
      setState((prev) => {
        const others = prev.staffAttendance.filter((e) => e.date !== date);
        const updated = entries.map((e) => ({
          id: `satt-${date}-${e.teacherId}`,
          teacherId: e.teacherId,
          date,
          status: e.status,
          note: e.note ?? '',
        }));
        return {
          ...prev,
          staffAttendance: [...others, ...updated],
          activities: appendActivity(prev, `Updated staff attendance for ${date}`, 'Teachers'),
        };
      });
      notify(`Staff attendance saved for ${date}`);
    },
    [currentUser, notify]
  );

  // Student Attendance
  const saveClassAttendance = useCallback(
    (
      classId: string,
      date: string,
      records: { studentId: string; status: AttendanceStatus }[]
    ) => {
      setState((prev) => {
        const classLabel = prev.classes.find((c) => c.id === classId)?.label ?? classId;
        const others = prev.attendance.filter((a) => !(a.classId === classId && a.date === date));
        const newRecords = records.map((r) => ({
          id: `att-${date}-${r.studentId}`,
          studentId: r.studentId,
          classId,
          date,
          status: r.status,
          markedBy: currentUser?.name ?? 'Staff',
          updatedAt: new Date().toISOString(),
        }));
        return {
          ...prev,
          attendance: [...others, ...newRecords],
          activities: appendActivity(
            prev,
            `Saved attendance for ${classLabel} (${date})`,
            'Attendance'
          ),
        };
      });
      notify(`Attendance saved for ${date}`);
    },
    [currentUser, notify]
  );

  // Exams & Marks
  const addExamination = useCallback(
    (exam: Omit<Examination, 'id'>) => {
      const fullExam: Examination = { ...exam, id: uid('ex') };
      setState((prev) => ({
        ...prev,
        examinations: [fullExam, ...prev.examinations],
        activities: appendActivity(prev, `Created examination: ${exam.name}`, 'Academics'),
      }));
      notify(`Examination "${exam.name}" created`);
    },
    [currentUser, notify]
  );

  const updateExaminationStatus = useCallback(
    (examId: string, status: Examination['status']) => {
      setState((prev) => ({
        ...prev,
        examinations: prev.examinations.map((ex) => (ex.id === examId ? { ...ex, status } : ex)),
      }));
      notify('Examination status updated');
    },
    [notify]
  );

  const saveMarksBatch = useCallback(
    (
      examId: string,
      classId: string,
      subjectId: string,
      maxMarks: number,
      entries: { studentId: string; marksObtained: number; remarks?: string }[]
    ) => {
      setState((prev) => {
        const exam = prev.examinations.find((e) => e.id === examId);
        const subject = prev.subjects.find((s) => s.id === subjectId);
        const others = prev.marks.filter(
          (m) => !(m.examId === examId && m.classId === classId && m.subjectId === subjectId)
        );
        const added: MarkRecord[] = entries.map((e) => ({
          id: `mk-${examId}-${e.studentId}-${subjectId}`,
          examId,
          studentId: e.studentId,
          classId,
          subjectId,
          marksObtained: Math.max(0, Math.min(maxMarks, e.marksObtained)),
          maxMarks,
          remarks: e.remarks,
          updatedBy: currentUser?.name ?? 'Teacher',
          updatedAt: new Date().toISOString(),
        }));
        return {
          ...prev,
          marks: [...others, ...added],
          activities: appendActivity(
            prev,
            `Updated ${subject?.name ?? 'subject'} marks for ${exam?.name ?? 'exam'}`,
            'Academics'
          ),
        };
      });
      notify('Marks saved and grades recalculated');
    },
    [currentUser, notify]
  );

  const addSubject = useCallback(
    (name: string, code: string, maxMarks: number, passMarks: number) => {
      const subId = uid('sub');
      setState((prev) => ({
        ...prev,
        subjects: [...prev.subjects, { id: subId, name, code, maxMarks, passMarks }],
        examinations: prev.examinations.map((ex) => ({
          ...ex,
          subjectIds: [...ex.subjectIds, subId],
        })),
        activities: appendActivity(prev, `Added subject ${name} (${code})`, 'Academics'),
      }));
      notify(`Subject ${name} added`);
    },
    [currentUser, notify]
  );

  // Timetable
  const upsertTimetableEntry = useCallback(
    (entry: Omit<TimetableEntry, 'id'>) => {
      setState((prev) => {
        const filtered = prev.timetable.filter(
          (t) =>
            !(t.classId === entry.classId && t.day === entry.day && t.periodNo === entry.periodNo)
        );
        const nextEntry: TimetableEntry = {
          ...entry,
          id: `tt-${entry.classId}-${entry.day}-${entry.periodNo}`,
        };
        return {
          ...prev,
          timetable: [...filtered, nextEntry],
          activities: appendActivity(
            prev,
            `Updated timetable slot (${entry.day}, Period ${entry.periodNo})`,
            'Timetable'
          ),
        };
      });
      notify('Timetable period updated');
    },
    [currentUser, notify]
  );

  const addSubstitution = useCallback(
    (sub: Omit<SubstitutionEntry, 'id'>) => {
      const entry: SubstitutionEntry = { ...sub, id: uid('subt') };
      setState((prev) => ({
        ...prev,
        substitutions: [entry, ...prev.substitutions],
        activities: appendActivity(prev, `Assigned substitution for Period ${sub.periodNo} (${sub.date})`, 'Timetable'),
      }));
      notify('Teacher substitution scheduled');
    },
    [currentUser, notify]
  );

  const deleteSubstitution = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        substitutions: prev.substitutions.filter((s) => s.id !== id),
      }));
      notify('Substitution removed', 'info');
    },
    [notify]
  );

  // Fees
  const recordFeePayment = useCallback(
    (
      feeRecordId: string,
      amount: number,
      category: FeeCategory | 'Multiple',
      method: FeePayment['method'],
      date: string,
      reference?: string
    ): FeePayment | null => {
      const target = state.feeRecords.find((f) => f.id === feeRecordId);
      if (!target || amount <= 0) return null;
      const payment: FeePayment = {
        id: uid('pay'),
        receiptNo: `CMR-REC-${String(state.feePayments.length + 260101)}`,
        feeRecordId,
        studentId: target.studentId,
        amount,
        category,
        method,
        date,
        reference: reference?.trim() || `SIM${Math.floor(100000 + Math.random() * 899999)}`,
        collectedBy: currentUser?.name ?? 'Accounts Office',
      };
      setState((prev) => {
        const student = prev.students.find((s) => s.id === target.studentId);
        return {
          ...prev,
          feePayments: [payment, ...prev.feePayments],
          feeRecords: prev.feeRecords.map((rec) => {
            if (rec.id !== feeRecordId) return rec;
            const nextPaid = Math.min(rec.totalAmount, rec.paidAmount + amount);
            const nextStatus: FeeRecord['status'] =
              nextPaid >= rec.totalAmount ? 'Paid' : rec.status === 'Overdue' ? 'Overdue' : 'Pending';
            return { ...rec, paidAmount: nextPaid, status: nextStatus };
          }),
          activities: appendActivity(
            prev,
            `Recorded fee payment of ₹${amount.toLocaleString('en-IN')} for ${student?.name ?? 'student'}`,
            'Fees'
          ),
        };
      });
      notify(`Payment recorded · Receipt ${payment.receiptNo}`);
      return payment;
    },
    [state.feeRecords, state.feePayments.length, currentUser, notify]
  );

  const updateFeeRecordDue = useCallback(
    (feeRecordId: string, totalAmount: number, dueDate: string, status: FeeRecord['status']) => {
      setState((prev) => ({
        ...prev,
        feeRecords: prev.feeRecords.map((rec) =>
          rec.id === feeRecordId ? { ...rec, totalAmount, dueDate, status } : rec
        ),
      }));
      notify('Fee record updated');
    },
    [notify]
  );

  // Assignments
  const addAssignment = useCallback(
    (assignment: Omit<Assignment, 'id' | 'createdAt'>) => {
      const full: Assignment = {
        ...assignment,
        id: uid('asg'),
        createdAt: new Date().toISOString().slice(0, 10),
      };
      setState((prev) => ({
        ...prev,
        assignments: [full, ...prev.assignments],
        activities: appendActivity(prev, `Posted assignment: ${assignment.title}`, 'Assignments'),
      }));
      notify('Assignment published');
    },
    [currentUser, notify]
  );

  const deleteAssignment = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        assignments: prev.assignments.filter((a) => a.id !== id),
        submissions: prev.submissions.filter((s) => s.assignmentId !== id),
      }));
      notify('Assignment deleted', 'info');
    },
    [notify]
  );

  const submitAssignment = useCallback(
    (assignmentId: string, studentId: string, responseText: string) => {
      setState((prev) => {
        const existing = prev.submissions.find(
          (s) => s.assignmentId === assignmentId && s.studentId === studentId
        );
        const assignment = prev.assignments.find((a) => a.id === assignmentId);
        let nextSubmissions: AssignmentSubmission[];
        if (existing) {
          nextSubmissions = prev.submissions.map((s) =>
            s.id === existing.id
              ? { ...s, responseText, submittedAt: new Date().toISOString(), status: 'Submitted' }
              : s
          );
        } else {
          nextSubmissions = [
            {
              id: uid('sub'),
              assignmentId,
              studentId,
              responseText,
              submittedAt: new Date().toISOString(),
              status: 'Submitted',
            },
            ...prev.submissions,
          ];
        }
        return {
          ...prev,
          submissions: nextSubmissions,
          activities: appendActivity(
            prev,
            `Submitted response for "${assignment?.title ?? 'assignment'}"`,
            'Assignments'
          ),
        };
      });
      notify('Assignment submitted successfully');
    },
    [currentUser, notify]
  );

  const reviewSubmission = useCallback(
    (submissionId: string, teacherRemarks: string) => {
      setState((prev) => ({
        ...prev,
        submissions: prev.submissions.map((s) =>
          s.id === submissionId
            ? {
                ...s,
                status: 'Reviewed',
                teacherRemarks,
                reviewedAt: new Date().toISOString(),
              }
            : s
        ),
        activities: appendActivity(prev, 'Reviewed student assignment submission', 'Assignments'),
      }));
      notify('Submission marked as reviewed');
    },
    [currentUser, notify]
  );

  // Announcements
  const addAnnouncement = useCallback(
    (announcement: Omit<Announcement, 'id' | 'createdAt' | 'authorName' | 'authorRole'>) => {
      const full: Announcement = {
        ...announcement,
        id: uid('ann'),
        authorName: currentUser?.name ?? 'CMR School(kundanpally)',
        authorRole: currentUser?.role ?? 'admin',
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        announcements: [full, ...prev.announcements],
        activities: appendActivity(prev, `Published announcement: ${announcement.title}`, 'Announcements'),
      }));
      notify('Announcement published');
    },
    [currentUser, notify]
  );

  const deleteAnnouncement = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        announcements: prev.announcements.filter((a) => a.id !== id),
      }));
      notify('Announcement deleted', 'info');
    },
    [notify]
  );

  // Settings
  const updateSettings = useCallback(
    (settings: SchoolSettings) => {
      setState((prev) => ({
        ...prev,
        settings,
        activities: appendActivity(prev, 'Updated school branding and settings', 'Settings'),
      }));
      notify('School settings saved');
    },
    [currentUser, notify]
  );

  const resetDemoData = useCallback(() => {
    const fresh = resetERPState();
    setState(fresh);
    notify('Demonstration data restored to defaults', 'info');
  }, [notify]);

  return (
    <ERPContext.Provider
      value={{
        state,
        currentUser,
        activeNav,
        setActiveNav,
        toasts,
        dismissToast,
        notify,
        login,
        logout,
        addStudent,
        updateStudent,
        deleteStudent,
        promoteStudents,
        addTeacher,
        updateTeacher,
        deleteTeacher,
        saveStaffAttendance,
        saveClassAttendance,
        addExamination,
        updateExaminationStatus,
        saveMarksBatch,
        addSubject,
        upsertTimetableEntry,
        addSubstitution,
        deleteSubstitution,
        recordFeePayment,
        updateFeeRecordDue,
        addAssignment,
        deleteAssignment,
        submitAssignment,
        reviewSubmission,
        addAnnouncement,
        deleteAnnouncement,
        updateSettings,
        resetDemoData,
      }}
    >
      {children}
    </ERPContext.Provider>
  );
};

export function useERP() {
  const ctx = useContext(ERPContext);
  if (!ctx) throw new Error('useERP must be used within ERPProvider');
  return ctx;
}
