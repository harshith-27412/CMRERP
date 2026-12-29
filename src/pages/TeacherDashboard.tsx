import React, { useMemo } from 'react';
import {
  ArrowRight,
  BookOpenCheck,
  CalendarClock,
  ClipboardCheck,
  FileText,
  GraduationCap,
} from 'lucide-react';
import { useERP } from '../context/ERPContext';
import { DEMO_DAYS_MAP, TODAY_STR } from '../data/seedData';
import { formatDisplayDate } from '../services/storage';
import { StatCard } from '../components/common/UI';

export const TeacherDashboard: React.FC = () => {
  const { state, currentUser, setActiveNav } = useERP();
  const teacher = state.teachers.find((t) => t.id === currentUser?.linkedTeacherId) || state.teachers[0];

  const assignedClasses = useMemo(
    () => state.classes.filter((c) => teacher.assignedClassIds.includes(c.id)),
    [state.classes, teacher]
  );

  const myStudentsCount = useMemo(
    () => state.students.filter((s) => teacher.assignedClassIds.includes(s.classId)).length,
    [state.students, teacher]
  );

  const pendingReviews = useMemo(() => {
    const myAsgIds = state.assignments
      .filter((a) => a.teacherId === teacher.id || teacher.assignedClassIds.includes(a.classId))
      .map((a) => a.id);
    return state.submissions.filter(
      (s) => myAsgIds.includes(s.assignmentId) && s.status === 'Submitted'
    ).length;
  }, [state.assignments, state.submissions, teacher]);

  const todayName = useMemo(() => {
    const idx = new Date().getDay();
    return idx === 0 ? 'Monday' : DEMO_DAYS_MAP[idx - 1] || 'Monday';
  }, []);

  const todaySchedule = useMemo(() => {
    return state.timetable
      .filter((t) => t.teacherId === teacher.id && t.day === todayName)
      .sort((a, b) => a.periodNo - b.periodNo);
  }, [state.timetable, teacher.id, todayName]);

  const myAnnouncements = useMemo(() => {
    return state.announcements
      .filter((a) => a.audience === 'All' || a.audience === 'Teachers' || a.authorName === teacher.name)
      .slice(0, 4);
  }, [state.announcements, teacher.name]);

  const periodTime = (pNo: number) =>
    state.timetablePeriods.find((p) => p.periodNo === pNo);

  return (
    <div className="space-y-6">
      {/* Header banner */}
      <div className="bg-white rounded-xl border border-[#E5E8EC] p-5 sm:p-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#187A45] uppercase tracking-wider">
            Faculty Workspace · {teacher.department}
          </p>
          <h2 className="mt-1 text-xl sm:text-2xl font-extrabold tracking-tight text-[#202B36]">
            Welcome, {teacher.name}
          </h2>
          <p className="mt-1 text-sm text-[#5A6875]">
            {teacher.roleTitle} · Subjects: {teacher.subjects.join(', ')}
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => setActiveNav('attendance')}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-white bg-[#187A45] hover:bg-[#126136] rounded-lg transition-colors whitespace-nowrap"
          >
            <ClipboardCheck className="w-3.5 h-3.5" />
            Mark Attendance
          </button>
          <button
            type="button"
            onClick={() => setActiveNav('exams')}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-[#B85D09] bg-[#FFF2E4] hover:bg-[#FDE4C8] rounded-lg transition-colors whitespace-nowrap"
          >
            <FileText className="w-3.5 h-3.5" />
            Enter Marks
          </button>
          <button
            type="button"
            onClick={() => setActiveNav('assignments')}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-[#202B36] bg-[#F4F6F8] hover:bg-[#E5E8EC] rounded-lg transition-colors whitespace-nowrap"
          >
            <BookOpenCheck className="w-3.5 h-3.5" />
            New Assignment
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          label="Assigned Classes"
          value={assignedClasses.length}
          sublabel={assignedClasses.map((c) => c.label.replace('Grade ', '')).join(', ')}
          icon={<CalendarClock className="w-5 h-5" />}
          accent="green"
          onClick={() => setActiveNav('timetable')}
        />
        <StatCard
          label="Students Taught"
          value={myStudentsCount}
          sublabel="Across assigned sections"
          icon={<GraduationCap className="w-5 h-5" />}
          accent="neutral"
          onClick={() => setActiveNav('students')}
        />
        <StatCard
          label="Pending Reviews"
          value={pendingReviews}
          sublabel="Submitted homework awaiting remarks"
          icon={<BookOpenCheck className="w-5 h-5" />}
          accent="orange"
          onClick={() => setActiveNav('assignments')}
        />
        <StatCard
          label="Periods Today"
          value={todaySchedule.length}
          sublabel={`${todayName} · ${formatDisplayDate(TODAY_STR)}`}
          icon={<ClipboardCheck className="w-5 h-5" />}
          accent="green"
          onClick={() => setActiveNav('timetable')}
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Today's schedule */}
        <div className="xl:col-span-7 bg-white rounded-xl border border-[#E5E8EC] p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-[#202B36]">Today's Teaching Schedule ({todayName})</h3>
              <p className="text-xs text-[#6B7785]">Classes and rooms assigned to you</p>
            </div>
            <button
              type="button"
              onClick={() => setActiveNav('timetable')}
              className="text-xs font-semibold text-[#187A45] hover:underline whitespace-nowrap"
            >
              Weekly view
            </button>
          </div>
          {todaySchedule.length === 0 ? (
            <p className="text-sm text-[#6B7785] py-8 text-center">No scheduled periods for {todayName}.</p>
          ) : (
            <div className="divide-y divide-[#F0F2F5]">
              {todaySchedule.map((entry) => {
                const cls = state.classes.find((c) => c.id === entry.classId);
                const pt = periodTime(entry.periodNo);
                return (
                  <div key={entry.id} className="py-3 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-4 min-w-0">
                      <span className="text-xs font-mono font-semibold text-[#187A45] bg-[#E9F5EC] px-2.5 py-1 rounded-md whitespace-nowrap">
                        P{entry.periodNo} · {pt?.startTime}–{pt?.endTime}
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#202B36] truncate">{entry.subjectName}</p>
                        <p className="text-xs text-[#6B7785]">
                          {cls?.label} · Room {entry.room}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveNav('attendance')}
                      className="text-xs font-semibold text-[#D97614] hover:underline whitespace-nowrap shrink-0"
                    >
                      Attendance
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Notices */}
        <div className="xl:col-span-5 bg-white rounded-xl border border-[#E5E8EC] p-5 flex flex-col">
          <h3 className="text-sm font-bold text-[#202B36] mb-4">Staff & School Announcements</h3>
          <div className="divide-y divide-[#F0F2F5] flex-1">
            {myAnnouncements.map((ann) => (
              <div key={ann.id} className="py-3 first:pt-0 last:pb-0">
                <p className="text-xs font-semibold text-[#202B36]">{ann.title}</p>
                <p className="text-xs text-[#5A6875] mt-1 line-clamp-2">{ann.content}</p>
                <p className="text-[11px] text-[#6B7785] mt-1.5">
                  {ann.category} · {formatDisplayDate(ann.createdAt)}
                </p>
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setActiveNav('announcements')}
            className="mt-4 pt-3 border-t border-[#F0F2F5] inline-flex items-center gap-1.5 text-xs font-semibold text-[#187A45] hover:underline"
          >
            Post class update
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
