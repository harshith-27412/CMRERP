import React, { useMemo } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ArrowRight,
  CalendarDays,
  ClipboardCheck,
  CreditCard,
  GraduationCap,
  Megaphone,
  UserPlus,
  Users,
} from 'lucide-react';
import { useERP } from '../context/ERPContext';
import {
  calculateAttendanceStats,
  formatCurrency,
  formatDisplayDate,
  formatRelativeTime,
} from '../services/storage';
import { RECENT_SCHOOL_DAYS, TODAY_STR } from '../data/seedData';
import { StatCard } from '../components/common/UI';

export const AdminDashboard: React.FC = () => {
  const { state, setActiveNav } = useERP();

  const latestDate = useMemo(() => {
    const dates = [...new Set(state.attendance.map((a) => a.date))].sort();
    return dates.includes(TODAY_STR) ? TODAY_STR : dates[dates.length - 1] || TODAY_STR;
  }, [state.attendance]);

  const todayStats = useMemo(() => {
    const dayRecords = state.attendance.filter((a) => a.date === latestDate);
    return calculateAttendanceStats(dayRecords);
  }, [state.attendance, latestDate]);

  const feeSummary = useMemo(() => {
    const total = state.feeRecords.reduce((s, r) => s + r.totalAmount, 0);
    const collected = state.feeRecords.reduce((s, r) => s + r.paidAmount, 0);
    const pending = total - collected;
    const pct = total > 0 ? Math.round((collected / total) * 100) : 0;
    const overdueCount = state.feeRecords.filter((r) => r.status === 'Overdue').length;
    return { total, collected, pending, pct, overdueCount };
  }, [state.feeRecords]);

  // Attendance trend across recent 10 school days
  const attendanceTrend = useMemo(() => {
    const dates = [...new Set([...RECENT_SCHOOL_DAYS, latestDate])].sort().slice(-10);
    return dates.map((date) => {
      const recs = state.attendance.filter((a) => a.date === date);
      const stats = calculateAttendanceStats(recs);
      const label = new Date(`${date}T00:00:00`).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
      });
      return {
        date: label,
        rate: stats.percentage,
        present: stats.present + stats.late,
        absent: stats.absent,
      };
    });
  }, [state.attendance, latestDate]);

  // Subject-wise academic performance for latest completed exam
  const subjectPerformance = useMemo(() => {
    const completed = state.examinations.filter((e) => e.status === 'Completed');
    const exam = completed[completed.length - 1] || state.examinations[0];
    if (!exam) return [];
    return state.subjects.map((sub) => {
      const subMarks = state.marks.filter((m) => m.examId === exam.id && m.subjectId === sub.id);
      const avg =
        subMarks.length > 0
          ? Math.round(
              (subMarks.reduce((s, m) => s + (m.marksObtained / m.maxMarks) * 100, 0) /
                subMarks.length) *
                10
            ) / 10
          : 0;
      return {
        subject: sub.name.replace('Computer Science', 'Comp. Sci').replace('Social Studies', 'Social St.'),
        average: avg,
      };
    });
  }, [state.examinations, state.subjects, state.marks]);

  // Class-wise fee collection overview
  const feeByClass = useMemo(() => {
    return state.classes.map((cls) => {
      const recs = state.feeRecords.filter((f) => f.classId === cls.id);
      const collected = recs.reduce((s, r) => s + r.paidAmount, 0);
      const pending = recs.reduce((s, r) => s + (r.totalAmount - r.paidAmount), 0);
      return {
        classLabel: cls.label.replace('Grade ', ''),
        collected: Math.round(collected / 1000),
        pending: Math.round(pending / 1000),
      };
    });
  }, [state.classes, state.feeRecords]);

  const upcomingEvents = useMemo(() => {
    const examItems = state.examinations
      .filter((e) => e.status !== 'Completed')
      .map((e) => ({
        id: e.id,
        title: e.name,
        meta: `${e.type} · Scheduled`,
        date: e.startDate,
        kind: 'Exam' as const,
      }));
    const annEvents = state.announcements
      .filter((a) => Boolean(a.eventDate))
      .map((a) => ({
        id: a.id,
        title: a.title,
        meta: `${a.category} · ${a.audience}`,
        date: a.eventDate!,
        kind: a.category,
      }));
    return [...examItems, ...annEvents]
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(0, 5);
  }, [state.examinations, state.announcements]);

  const activeTeachersCount = state.teachers.filter((t) => t.status === 'Active').length;

  return (
    <div className="space-y-6">
      {/* Compact Welcome & Quick Actions Banner */}
      <div className="bg-white rounded-xl border border-[#E5E8EC] p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-[#187A45] uppercase tracking-wider">
            Principal Overview · {state.settings.academicYear}
          </p>
          <h2 className="mt-1 text-xl sm:text-2xl font-extrabold tracking-tight text-[#202B36]">
            Good day, {state.settings.principalName}
          </h2>
          <p className="mt-1 text-sm text-[#5A6875]">
            Attendance snapshot for {formatDisplayDate(latestDate)}: {todayStats.present} present, {todayStats.late} late, {todayStats.absent} absent.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setActiveNav('students')}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-white bg-[#187A45] hover:bg-[#126136] rounded-lg transition-colors whitespace-nowrap"
          >
            <UserPlus className="w-3.5 h-3.5" />
            Add Student
          </button>
          <button
            type="button"
            onClick={() => setActiveNav('teachers')}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-[#202B36] bg-[#F4F6F8] hover:bg-[#E5E8EC] rounded-lg transition-colors whitespace-nowrap"
          >
            <Users className="w-3.5 h-3.5" />
            Add Teacher
          </button>
          <button
            type="button"
            onClick={() => setActiveNav('attendance')}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-[#B85D09] bg-[#FFF2E4] hover:bg-[#FDE4C8] rounded-lg transition-colors whitespace-nowrap"
          >
            <ClipboardCheck className="w-3.5 h-3.5" />
            Mark Attendance
          </button>
          <button
            type="button"
            onClick={() => setActiveNav('announcements')}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-[#202B36] border border-[#E5E8EC] bg-white hover:bg-[#F7F8FA] rounded-lg transition-colors whitespace-nowrap"
          >
            <Megaphone className="w-3.5 h-3.5" />
            Announce
          </button>
        </div>
      </div>

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          label="Total Students"
          value={state.students.length}
          sublabel={`${state.classes.length} classes & sections active`}
          icon={<GraduationCap className="w-5 h-5" />}
          accent="green"
          onClick={() => setActiveNav('students')}
        />
        <StatCard
          label="Teachers & Staff"
          value={state.teachers.length}
          sublabel={`${activeTeachersCount} active · ${state.teachers.length - activeTeachersCount} on leave`}
          icon={<Users className="w-5 h-5" />}
          accent="orange"
          onClick={() => setActiveNav('teachers')}
        />
        <StatCard
          label="Today's Attendance"
          value={`${todayStats.percentage}%`}
          sublabel={`${todayStats.present + todayStats.late} present · ${todayStats.absent} absent`}
          icon={<ClipboardCheck className="w-5 h-5" />}
          accent="green"
          onClick={() => setActiveNav('attendance')}
        />
        <StatCard
          label="Fees Collected"
          value={formatCurrency(feeSummary.collected)}
          sublabel={`${feeSummary.pct}% of total · ${feeSummary.overdueCount} overdue`}
          icon={<CreditCard className="w-5 h-5" />}
          accent="orange"
          onClick={() => setActiveNav('fees')}
        />
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-7 bg-white rounded-xl border border-[#E5E8EC] p-5">
          <div className="flex items-center justify-between gap-3 mb-4">
            <div>
              <h3 className="text-sm font-bold text-[#202B36]">Attendance Trend</h3>
              <p className="text-xs text-[#6B7785]">Daily attendance percentage across recent school days</p>
            </div>
            <button
              type="button"
              onClick={() => setActiveNav('reports')}
              className="text-xs font-semibold text-[#187A45] hover:underline whitespace-nowrap"
            >
              Full report
            </button>
          </div>
          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={attendanceTrend} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                <defs>
                  <linearGradient id="attGreen" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#187A45" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#187A45" stopOpacity={0.01} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#EDF0F3" vertical={false} />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#5A6875' }} axisLine={false} tickLine={false} />
                <YAxis domain={[70, 100]} tick={{ fontSize: 11, fill: '#5A6875' }} axisLine={false} tickLine={false} unit="%" />
                <Tooltip
                  contentStyle={{
                    borderRadius: 10,
                    border: '1px solid #E5E8EC',
                    fontSize: 12,
                    boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="rate"
                  name="Attendance %"
                  stroke="#187A45"
                  strokeWidth={2.2}
                  fill="url(#attGreen)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="xl:col-span-5 bg-white rounded-xl border border-[#E5E8EC] p-5">
          <div className="flex items-center justify-between gap-3 mb-4">
            <div>
              <h3 className="text-sm font-bold text-[#202B36]">Academic Performance</h3>
              <p className="text-xs text-[#6B7785]">Average score by subject (latest completed exam)</p>
            </div>
            <button
              type="button"
              onClick={() => setActiveNav('exams')}
              className="text-xs font-semibold text-[#187A45] hover:underline whitespace-nowrap"
            >
              View marks
            </button>
          </div>
          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={subjectPerformance} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EDF0F3" vertical={false} />
                <XAxis dataKey="subject" tick={{ fontSize: 11, fill: '#5A6875' }} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#5A6875' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    borderRadius: 10,
                    border: '1px solid #E5E8EC',
                    fontSize: 12,
                  }}
                  formatter={(v: unknown) => [`${v}%`, 'Average']}
                />
                <Bar dataKey="average" radius={[6, 6, 0, 0]} maxBarSize={36}>
                  {subjectPerformance.map((_, idx) => (
                    <Cell key={idx} fill={idx % 2 === 0 ? '#187A45' : '#F28C28'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Bottom Row: Fee Chart + Upcoming + Announcements + Activity */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-5 bg-white rounded-xl border border-[#E5E8EC] p-5">
          <div className="flex items-center justify-between gap-3 mb-4">
            <div>
              <h3 className="text-sm font-bold text-[#202B36]">Fee Collection by Class</h3>
              <p className="text-xs text-[#6B7785]">Collected vs pending balance (in ₹ thousands)</p>
            </div>
            <span className="text-xs font-semibold text-[#202B36] tabular-nums">
              Due: {formatCurrency(feeSummary.pending)}
            </span>
          </div>
          <div className="h-[240px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={feeByClass} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EDF0F3" vertical={false} />
                <XAxis dataKey="classLabel" tick={{ fontSize: 11, fill: '#5A6875' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#5A6875' }} axisLine={false} tickLine={false} unit="k" />
                <Tooltip
                  contentStyle={{ borderRadius: 10, border: '1px solid #E5E8EC', fontSize: 12 }}
                  formatter={(v: unknown) => [`₹${v}k`, '']}
                />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="collected" name="Collected" fill="#187A45" radius={[4, 4, 0, 0]} maxBarSize={24} />
                <Bar dataKey="pending" name="Pending" fill="#F28C28" radius={[4, 4, 0, 0]} maxBarSize={24} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="xl:col-span-4 bg-white rounded-xl border border-[#E5E8EC] p-5 flex flex-col">
          <div className="flex items-center justify-between gap-2 mb-4">
            <h3 className="text-sm font-bold text-[#202B36]">Upcoming Exams & Events</h3>
            <CalendarDays className="w-4 h-4 text-[#6B7785]" />
          </div>
          <div className="divide-y divide-[#F0F2F5] flex-1">
            {upcomingEvents.map((ev) => (
              <div key={ev.id} className="py-3 first:pt-0 last:pb-0 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#202B36] truncate">{ev.title}</p>
                  <p className="text-[11px] text-[#6B7785] mt-0.5">{ev.meta}</p>
                </div>
                <span className="text-[11px] font-medium font-mono text-[#D97614] whitespace-nowrap shrink-0">
                  {formatDisplayDate(ev.date)}
                </span>
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setActiveNav('announcements')}
            className="mt-4 pt-3 border-t border-[#F0F2F5] inline-flex items-center gap-1.5 text-xs font-semibold text-[#187A45] hover:underline"
          >
            Manage announcements & events
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="xl:col-span-3 bg-white rounded-xl border border-[#E5E8EC] p-5 flex flex-col">
          <h3 className="text-sm font-bold text-[#202B36] mb-4">Recent Activity</h3>
          <div className="divide-y divide-[#F0F2F5] flex-1">
            {state.activities.slice(0, 5).map((act) => (
              <div key={act.id} className="py-2.5 first:pt-0 last:pb-0">
                <p className="text-xs text-[#202B36] leading-snug">{act.action}</p>
                <p className="text-[11px] text-[#6B7785] mt-1">
                  {act.actor} · {formatRelativeTime(act.timestamp)}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
