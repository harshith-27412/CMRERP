import React, { useMemo } from 'react';
import {
  ArrowRight,
  Award,
  BookOpenCheck,
  ClipboardCheck,
  CreditCard,
} from 'lucide-react';
import { useERP } from '../context/ERPContext';
import {
  calculateAttendanceStats,
  calculateStudentExamSummary,
  formatCurrency,
  formatDisplayDate,
} from '../services/storage';
import { Avatar, StatCard, StatusBadge } from '../components/common/UI';

export const ParentDashboard: React.FC = () => {
  const { state, currentUser, setActiveNav } = useERP();
  const child = state.students.find((s) => s.id === currentUser?.linkedStudentId) || state.students[0];
  const childClass = state.classes.find((c) => c.id === child.classId);
  const classTeacher = state.teachers.find((t) => t.id === childClass?.classTeacherId);

  const attStats = useMemo(() => {
    const records = state.attendance.filter((a) => a.studentId === child.id);
    return calculateAttendanceStats(records);
  }, [state.attendance, child.id]);

  const latestExam = useMemo(() => {
    const completed = state.examinations.filter((e) => e.status === 'Completed');
    return completed[completed.length - 1] || state.examinations[0];
  }, [state.examinations]);

  const examSummary = useMemo(() => {
    if (!latestExam) return null;
    const childMarks = state.marks.filter(
      (m) => m.examId === latestExam.id && m.studentId === child.id
    );
    return { ...calculateStudentExamSummary(childMarks), marks: childMarks };
  }, [latestExam, state.marks, child.id]);

  const feeRecord = state.feeRecords.find((f) => f.studentId === child.id);
  const feeBalance = feeRecord ? Math.max(0, feeRecord.totalAmount - feeRecord.paidAmount) : 0;

  const childAssignments = useMemo(() => {
    return state.assignments
      .filter((a) => a.classId === child.classId)
      .map((a) => {
        const sub = state.submissions.find(
          (s) => s.assignmentId === a.id && s.studentId === child.id
        );
        return { ...a, sub, status: sub?.status ?? ('Pending' as const) };
      });
  }, [state.assignments, state.submissions, child.classId]);

  const teacherRemarks = childAssignments.filter((a) => a.sub?.teacherRemarks);

  const notices = useMemo(() => {
    return state.announcements
      .filter((a) => a.audience === 'All' || a.audience === 'Parents' || a.audience === 'Students')
      .slice(0, 4);
  }, [state.announcements]);

  return (
    <div className="space-y-6">
      {/* Linked child header */}
      <div className="bg-white rounded-xl border border-[#E5E8EC] p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="flex items-center gap-4">
          <Avatar name={child.name} src={child.avatarUrl} size="lg" />
          <div>
            <p className="text-xs font-semibold text-[#187A45] uppercase tracking-wider">
              Parent Portal · Linked Ward
            </p>
            <h2 className="mt-0.5 text-xl sm:text-2xl font-extrabold tracking-tight text-[#202B36]">
              {child.name}
            </h2>
            <p className="text-sm text-[#5A6875]">
              {childClass?.label} · Roll No. {child.rollNo} · Adm. {child.admissionNo}
              {classTeacher ? ` · Class Teacher: ${classTeacher.name}` : ''}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setActiveNav('exams')}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-white bg-[#187A45] hover:bg-[#126136] rounded-lg transition-colors whitespace-nowrap"
          >
            Report Card
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setActiveNav('fees')}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-[#B85D09] bg-[#FFF2E4] hover:bg-[#FDE4C8] rounded-lg transition-colors whitespace-nowrap"
          >
            Fees & Receipts
          </button>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          label="Child's Attendance"
          value={`${attStats.percentage}%`}
          sublabel={`${attStats.present + attStats.late} of ${attStats.total} school days`}
          icon={<ClipboardCheck className="w-5 h-5" />}
          accent="green"
          onClick={() => setActiveNav('attendance')}
        />
        <StatCard
          label="Academic Score"
          value={examSummary ? `${examSummary.percentage}%` : '—'}
          sublabel={latestExam ? `${latestExam.name} · Grade ${examSummary?.grade}` : '—'}
          icon={<Award className="w-5 h-5" />}
          accent="green"
          onClick={() => setActiveNav('exams')}
        />
        <StatCard
          label="Pending Fee Balance"
          value={formatCurrency(feeBalance)}
          sublabel={feeRecord ? `Status: ${feeRecord.status}` : 'No fee record'}
          icon={<CreditCard className="w-5 h-5" />}
          accent={feeBalance > 0 ? 'orange' : 'green'}
          onClick={() => setActiveNav('fees')}
        />
        <StatCard
          label="Homework Updates"
          value={`${childAssignments.filter((a) => a.status !== 'Pending').length}/${childAssignments.length}`}
          sublabel="Submitted or reviewed"
          icon={<BookOpenCheck className="w-5 h-5" />}
          accent="neutral"
          onClick={() => setActiveNav('assignments')}
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Subject-wise marks snapshot */}
        <div className="xl:col-span-6 bg-white rounded-xl border border-[#E5E8EC] p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-[#202B36]">
                {latestExam?.name || 'Latest Exam'} Performance
              </h3>
              <p className="text-xs text-[#6B7785]">Subject-wise marks for {child.name}</p>
            </div>
            <button
              type="button"
              onClick={() => setActiveNav('exams')}
              className="text-xs font-semibold text-[#187A45] hover:underline"
            >
              Printable card
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#E5E8EC] text-xs text-[#5A6875]">
                  <th className="py-2 text-left font-semibold">Subject</th>
                  <th className="py-2 text-right font-semibold">Marks</th>
                  <th className="py-2 text-right font-semibold">Remarks</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0F2F5]">
                {(examSummary?.marks || []).map((m) => {
                  const sub = state.subjects.find((s) => s.id === m.subjectId);
                  return (
                    <tr key={m.id}>
                      <td className="py-2.5 font-medium text-[#202B36]">{sub?.name}</td>
                      <td className="py-2.5 text-right font-mono tabular-nums font-semibold text-[#202B36]">
                        {m.marksObtained}/{m.maxMarks}
                      </td>
                      <td className="py-2.5 text-right text-xs text-[#5A6875]">
                        {m.remarks || '—'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Teacher remarks & announcements */}
        <div className="xl:col-span-6 space-y-5">
          <div className="bg-white rounded-xl border border-[#E5E8EC] p-5">
            <h3 className="text-sm font-bold text-[#202B36] mb-3">Teacher Remarks & Progress</h3>
            {teacherRemarks.length === 0 ? (
              <p className="text-sm text-[#6B7785]">No remarks posted yet.</p>
            ) : (
              <div className="space-y-3">
                {teacherRemarks.map((item) => (
                  <div key={item.id} className="pb-3 border-b border-[#F0F2F5] last:border-0 last:pb-0">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-semibold text-[#202B36]">{item.title}</p>
                      <StatusBadge status={item.status} />
                    </div>
                    <p className="text-xs text-[#4A5568] mt-1">"{item.sub?.teacherRemarks}"</p>
                    <p className="text-[11px] text-[#6B7785] mt-1">{item.subjectName}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white rounded-xl border border-[#E5E8EC] p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold text-[#202B36]">School Announcements</h3>
              <button
                type="button"
                onClick={() => setActiveNav('announcements')}
                className="text-xs font-semibold text-[#187A45] hover:underline"
              >
                All notices
              </button>
            </div>
            <div className="divide-y divide-[#F0F2F5]">
              {notices.map((n) => (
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
