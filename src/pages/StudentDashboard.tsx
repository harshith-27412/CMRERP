import React, { useMemo } from 'react';
import {
  ArrowRight,
  Award,
  BookOpenCheck,
  CalendarClock,
  ClipboardCheck,
} from 'lucide-react';
import { useERP } from '../context/ERPContext';
import { DEMO_DAYS_MAP } from '../data/seedData';
import {
  calculateAttendanceStats,
  calculateStudentExamSummary,
  formatDisplayDate,
} from '../services/storage';
import { Avatar, StatCard, StatusBadge } from '../components/common/UI';

export const StudentDashboard: React.FC = () => {
  const { state, currentUser, setActiveNav } = useERP();
  const student = state.students.find((s) => s.id === currentUser?.linkedStudentId) || state.students[0];
  const studentClass = state.classes.find((c) => c.id === student.classId);

  const attStats = useMemo(() => {
    const records = state.attendance.filter((a) => a.studentId === student.id);
    return calculateAttendanceStats(records);
  }, [state.attendance, student.id]);

  const latestExam = useMemo(() => {
    const completed = state.examinations.filter((e) => e.status === 'Completed');
    return completed[completed.length - 1] || state.examinations[0];
  }, [state.examinations]);

  const examSummary = useMemo(() => {
    if (!latestExam) return null;
    const myMarks = state.marks.filter(
      (m) => m.examId === latestExam.id && m.studentId === student.id
    );
    return {
      ...calculateStudentExamSummary(myMarks),
      marks: myMarks,
    };
  }, [latestExam, state.marks, student.id]);

  const myAssignments = useMemo(() => {
    return state.assignments
      .filter((a) => a.classId === student.classId)
      .map((a) => {
        const sub = state.submissions.find(
          (s) => s.assignmentId === a.id && s.studentId === student.id
        );
        return { ...a, submission: sub, status: sub?.status ?? 'Pending' as const };
      });
  }, [state.assignments, state.submissions, student.classId]);

  const pendingHomework = myAssignments.filter((a) => a.status === 'Pending').length;

  const todayName = useMemo(() => {
    const idx = new Date().getDay();
    return idx === 0 ? 'Monday' : DEMO_DAYS_MAP[idx - 1] || 'Monday';
  }, []);

  const todayClasses = useMemo(() => {
    return state.timetable
      .filter((t) => t.classId === student.classId && t.day === todayName)
      .sort((a, b) => a.periodNo - b.periodNo);
  }, [state.timetable, student.classId, todayName]);

  const notices = useMemo(() => {
    return state.announcements
      .filter(
        (a) =>
          (a.audience === 'All' || a.audience === 'Students') &&
          (!a.classId || a.classId === student.classId)
      )
      .slice(0, 4);
  }, [state.announcements, student.classId]);

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl border border-[#E5E8EC] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-4">
          <Avatar name={student.name} src={student.avatarUrl} size="lg" />
          <div>
            <p className="text-xs font-semibold text-[#187A45] uppercase tracking-wider">
              Student Portal · {student.admissionNo}
            </p>
            <h2 className="mt-0.5 text-xl sm:text-2xl font-extrabold tracking-tight text-[#202B36]">
              {student.name}
            </h2>
            <p className="text-sm text-[#5A6875]">
              {studentClass?.label} · Roll No. {student.rollNo} · Room {studentClass?.room}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setActiveNav('exams')}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#187A45] hover:bg-[#126136] rounded-lg transition-colors whitespace-nowrap self-start sm:self-center"
        >
          View Report Card
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          label="Attendance Rate"
          value={`${attStats.percentage}%`}
          sublabel={`${attStats.present} present · ${attStats.late} late · ${attStats.absent} absent`}
          icon={<ClipboardCheck className="w-5 h-5" />}
          accent="green"
          onClick={() => setActiveNav('attendance')}
        />
        <StatCard
          label="Latest Exam Score"
          value={examSummary ? `${examSummary.percentage}%` : '—'}
          sublabel={latestExam ? `${latestExam.name} · Grade ${examSummary?.grade}` : 'No exam'}
          icon={<Award className="w-5 h-5" />}
          accent="orange"
          onClick={() => setActiveNav('exams')}
        />
        <StatCard
          label="Pending Homework"
          value={pendingHomework}
          sublabel={`${myAssignments.length} total assigned`}
          icon={<BookOpenCheck className="w-5 h-5" />}
          accent="orange"
          onClick={() => setActiveNav('assignments')}
        />
        <StatCard
          label="Today's Periods"
          value={todayClasses.length}
          sublabel={todayName}
          icon={<CalendarClock className="w-5 h-5" />}
          accent="neutral"
          onClick={() => setActiveNav('timetable')}
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-6 bg-white rounded-xl border border-[#E5E8EC] p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-[#202B36]">Today's Timetable ({todayName})</h3>
            <button
              type="button"
              onClick={() => setActiveNav('timetable')}
              className="text-xs font-semibold text-[#187A45] hover:underline"
            >
              Full week
            </button>
          </div>
          <div className="divide-y divide-[#F0F2F5]">
            {todayClasses.map((entry) => {
              const pt = state.timetablePeriods.find((p) => p.periodNo === entry.periodNo);
              const t = state.teachers.find((tr) => tr.id === entry.teacherId);
              return (
                <div key={entry.id} className="py-2.5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="text-[11px] font-mono font-semibold text-[#5A6875] w-24 shrink-0">
                      {pt?.startTime} – {pt?.endTime}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#202B36] truncate">{entry.subjectName}</p>
                      <p className="text-xs text-[#6B7785] truncate">{t?.name}</p>
                    </div>
                  </div>
                  <span className="text-xs text-[#6B7785] shrink-0">Rm {entry.room}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="xl:col-span-6 space-y-5">
          <div className="bg-white rounded-xl border border-[#E5E8EC] p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold text-[#202B36]">Homework Tracker</h3>
              <button
                type="button"
                onClick={() => setActiveNav('assignments')}
                className="text-xs font-semibold text-[#187A45] hover:underline"
              >
                Open all
              </button>
            </div>
            <div className="divide-y divide-[#F0F2F5]">
              {myAssignments.slice(0, 3).map((a) => (
                <div key={a.id} className="py-2.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#202B36] truncate">{a.title}</p>
                    <p className="text-[11px] text-[#6B7785]">
                      {a.subjectName} · Due {formatDisplayDate(a.dueDate)}
                    </p>
                  </div>
                  <StatusBadge status={a.status} />
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-xl border border-[#E5E8EC] p-5">
            <h3 className="text-sm font-bold text-[#202B36] mb-3">Recent Notices</h3>
            <div className="divide-y divide-[#F0F2F5]">
              {notices.slice(0, 3).map((n) => (
                <div key={n.id} className="py-2.5 first:pt-0 last:pb-0">
                  <p className="text-xs font-semibold text-[#202B36]">{n.title}</p>
                  <p className="text-[11px] text-[#6B7785] mt-0.5">
                    {n.category} · {formatDisplayDate(n.createdAt)}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
