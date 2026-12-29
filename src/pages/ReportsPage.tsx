import React, { useMemo, useState } from 'react';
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
import { Award, ClipboardCheck, CreditCard, Download, GraduationCap, Printer } from 'lucide-react';
import { useERP } from '../context/ERPContext';
import {
  calculateAttendanceStats,
  calculateStudentExamSummary,
  exportToCSV,
  formatCurrency,
  getGradeColor,
} from '../services/storage';
import { RECENT_SCHOOL_DAYS } from '../data/seedData';
import { PrintLetterhead, SectionHeader, StatCard } from '../components/common/UI';

export const ReportsPage: React.FC = () => {
  const { state, notify } = useERP();
  const [classFilter, setClassFilter] = useState('all');
  const [examFilter, setExamFilter] = useState(
    state.examinations.find((e) => e.id === 'ex-mid')?.id || state.examinations[0]?.id || ''
  );

  const filteredStudents = useMemo(
    () =>
      classFilter === 'all'
        ? state.students
        : state.students.filter((s) => s.classId === classFilter),
    [state.students, classFilter]
  );

  const overallAttendance = useMemo(() => {
    const recs =
      classFilter === 'all'
        ? state.attendance
        : state.attendance.filter((a) => a.classId === classFilter);
    return calculateAttendanceStats(recs);
  }, [state.attendance, classFilter]);

  const feeStats = useMemo(() => {
    const recs =
      classFilter === 'all'
        ? state.feeRecords
        : state.feeRecords.filter((f) => f.classId === classFilter);
    const total = recs.reduce((s, r) => s + r.totalAmount, 0);
    const collected = recs.reduce((s, r) => s + r.paidAmount, 0);
    return { total, collected, pending: total - collected, pct: total > 0 ? Math.round((collected / total) * 100) : 0 };
  }, [state.feeRecords, classFilter]);

  const classStrengthData = useMemo(() => {
    return state.classes.map((c) => ({
      name: c.label.replace('Grade ', ''),
      students: state.students.filter((s) => s.classId === c.id).length,
      attendance: calculateAttendanceStats(state.attendance.filter((a) => a.classId === c.id)).percentage,
    }));
  }, [state.classes, state.students, state.attendance]);

  const monthlyTrend = useMemo(() => {
    const dates = [...new Set([...RECENT_SCHOOL_DAYS, ...state.attendance.map((a) => a.date)])].sort().slice(-14);
    return dates.map((d) => {
      const recs = state.attendance.filter(
        (a) => a.date === d && (classFilter === 'all' || a.classId === classFilter)
      );
      return {
        date: new Date(`${d}T00:00:00`).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }),
        rate: calculateAttendanceStats(recs).percentage,
      };
    });
  }, [state.attendance, classFilter]);

  const subjectPerformance = useMemo(() => {
    return state.subjects.map((sub) => {
      const mks = state.marks.filter(
        (m) =>
          m.examId === examFilter &&
          m.subjectId === sub.id &&
          (classFilter === 'all' || m.classId === classFilter)
      );
      const avg =
        mks.length > 0
          ? Math.round((mks.reduce((a, b) => a + (b.marksObtained / b.maxMarks) * 100, 0) / mks.length) * 10) / 10
          : 0;
      return {
        subject: sub.name.replace('Computer Science', 'CS').replace('Social Studies', 'Social'),
        average: avg,
      };
    });
  }, [state.subjects, state.marks, examFilter, classFilter]);

  const topPerformers = useMemo(() => {
    return filteredStudents
      .map((s) => {
        const mks = state.marks.filter((m) => m.examId === examFilter && m.studentId === s.id);
        return { student: s, ...calculateStudentExamSummary(mks), count: mks.length };
      })
      .filter((x) => x.count > 0)
      .sort((a, b) => b.percentage - a.percentage)
      .slice(0, 8);
  }, [filteredStudents, state.marks, examFilter]);

  const feeByClass = useMemo(() => {
    return state.classes.map((c) => {
      const recs = state.feeRecords.filter((f) => f.classId === c.id);
      return {
        label: c.label.replace('Grade ', ''),
        collected: Math.round(recs.reduce((s, r) => s + r.paidAmount, 0) / 1000),
        pending: Math.round(recs.reduce((s, r) => s + (r.totalAmount - r.paidAmount), 0) / 1000),
      };
    });
  }, [state.classes, state.feeRecords]);

  const handleExportSummary = () => {
    exportToCSV(
      'cmr_top_performers_report.csv',
      ['Rank', 'Admission No', 'Student', 'Class', 'Total Obtained', 'Max Marks', 'Percentage', 'Grade'],
      topPerformers.map((t, i) => [
        i + 1,
        t.student.admissionNo,
        t.student.name,
        state.classes.find((c) => c.id === t.student.classId)?.label || '',
        t.totalObtained,
        t.totalMax,
        `${t.percentage}%`,
        t.grade,
      ])
    );
    notify('Analytics report exported to CSV');
  };

  return (
    <div className="space-y-6 print-area">
      <div className="print-only">
        <PrintLetterhead settings={state.settings} documentTitle="School Analytics Report" />
      </div>

      <div className="no-print">
        <SectionHeader
          title="Reports & Analytics"
          subtitle="School-wide attendance, academic performance, student strength, and fee insights"
          actions={
            <>
              <select
                value={classFilter}
                onChange={(e) => setClassFilter(e.target.value)}
                aria-label="Filter reports by class"
                className="px-3 py-2 text-xs font-medium bg-white border border-[#E5E8EC] rounded-lg"
              >
                <option value="all">All Classes</option>
                {state.classes.map((c) => (
                  <option key={c.id} value={c.id}>{c.label}</option>
                ))}
              </select>
              <select
                value={examFilter}
                onChange={(e) => setExamFilter(e.target.value)}
                aria-label="Filter reports by examination"
                className="px-3 py-2 text-xs font-medium bg-white border border-[#E5E8EC] rounded-lg"
              >
                {state.examinations.map((ex) => (
                  <option key={ex.id} value={ex.id}>{ex.name}</option>
                ))}
              </select>
              <button
                type="button"
                onClick={handleExportSummary}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#202B36] bg-white border border-[#E5E8EC] hover:bg-[#F7F8FA] rounded-lg whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" />
                Export CSV
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#187A45] hover:bg-[#126136] rounded-lg whitespace-nowrap"
              >
                <Printer className="w-3.5 h-3.5" />
                Print Report
              </button>
            </>
          }
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard label="Students in Scope" value={filteredStudents.length} icon={<GraduationCap className="w-5 h-5" />} accent="green" />
        <StatCard label="Overall Attendance" value={`${overallAttendance.percentage}%`} sublabel={`${overallAttendance.total} attendance logs`} icon={<ClipboardCheck className="w-5 h-5" />} accent="green" />
        <StatCard label="Fee Collection Rate" value={`${feeStats.pct}%`} sublabel={`${formatCurrency(feeStats.collected)} collected`} icon={<CreditCard className="w-5 h-5" />} accent="orange" />
        <StatCard label="Top Score" value={topPerformers[0] ? `${topPerformers[0].percentage}%` : '—'} sublabel={topPerformers[0]?.student.name} icon={<Award className="w-5 h-5" />} accent="orange" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        <div className="bg-white rounded-xl border border-[#E5E8EC] p-5">
          <h3 className="text-sm font-bold text-[#202B36]">Attendance Trend</h3>
          <p className="text-xs text-[#6B7785] mb-4">Daily attendance rate across recorded sessions</p>
          <div className="h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyTrend} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EDF0F3" vertical={false} />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#5A6875' }} axisLine={false} tickLine={false} />
                <YAxis domain={[70, 100]} unit="%" tick={{ fontSize: 11, fill: '#5A6875' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: 10, border: '1px solid #E5E8EC', fontSize: 12 }} />
                <Area type="monotone" dataKey="rate" name="Attendance %" stroke="#187A45" fill="#E9F5EC" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-[#E5E8EC] p-5">
          <h3 className="text-sm font-bold text-[#202B36]">Subject-Wise Performance</h3>
          <p className="text-xs text-[#6B7785] mb-4">Average percentage by subject</p>
          <div className="h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={subjectPerformance} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EDF0F3" vertical={false} />
                <XAxis dataKey="subject" tick={{ fontSize: 11, fill: '#5A6875' }} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 100]} unit="%" tick={{ fontSize: 11, fill: '#5A6875' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: 10, border: '1px solid #E5E8EC', fontSize: 12 }} />
                <Bar dataKey="average" radius={[6, 6, 0, 0]} maxBarSize={36}>
                  {subjectPerformance.map((_, i) => (
                    <Cell key={i} fill={i % 2 === 0 ? '#187A45' : '#F28C28'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-[#E5E8EC] p-5">
          <h3 className="text-sm font-bold text-[#202B36]">Class-Wise Student Strength & Attendance</h3>
          <p className="text-xs text-[#6B7785] mb-4">Comparison across active sections</p>
          <div className="h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={classStrengthData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EDF0F3" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#5A6875' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#5A6875' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: 10, border: '1px solid #E5E8EC', fontSize: 12 }} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="attendance" name="Attendance %" fill="#187A45" radius={[4, 4, 0, 0]} maxBarSize={26} />
                <Bar dataKey="students" name="Students" fill="#F28C28" radius={[4, 4, 0, 0]} maxBarSize={26} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-[#E5E8EC] p-5">
          <h3 className="text-sm font-bold text-[#202B36]">Fee Collection Overview</h3>
          <p className="text-xs text-[#6B7785] mb-4">Collected vs pending balances (₹ thousands)</p>
          <div className="h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={feeByClass} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EDF0F3" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#5A6875' }} axisLine={false} tickLine={false} />
                <YAxis unit="k" tick={{ fontSize: 11, fill: '#5A6875' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: 10, border: '1px solid #E5E8EC', fontSize: 12 }} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="collected" name="Collected" fill="#187A45" radius={[4, 4, 0, 0]} maxBarSize={24} />
                <Bar dataKey="pending" name="Pending" fill="#F28C28" radius={[4, 4, 0, 0]} maxBarSize={24} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Top performers table */}
      <div className="bg-white rounded-xl border border-[#E5E8EC] overflow-hidden">
        <div className="p-5 border-b border-[#E5E8EC]">
          <h3 className="text-sm font-bold text-[#202B36]">Top-Performing Students</h3>
          <p className="text-xs text-[#6B7785]">
            Ranked by aggregate percentage in {state.examinations.find((e) => e.id === examFilter)?.name}
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[#E5E8EC] bg-[#FAFBFD] text-xs text-[#5A6875]">
                <th className="py-2.5 px-4 text-left font-semibold">Rank</th>
                <th className="py-2.5 px-4 text-left font-semibold">Student</th>
                <th className="py-2.5 px-4 text-left font-semibold">Class</th>
                <th className="py-2.5 px-4 text-right font-semibold">Marks</th>
                <th className="py-2.5 px-4 text-right font-semibold">Percentage</th>
                <th className="py-2.5 px-4 text-right font-semibold">Grade</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0F2F5]">
              {topPerformers.map((t, i) => (
                <tr key={t.student.id}>
                  <td className="py-3 px-4 font-mono font-bold text-xs text-[#5A6875]">#{i + 1}</td>
                  <td className="py-3 px-4 font-semibold text-[#202B36]">{t.student.name}</td>
                  <td className="py-3 px-4 text-xs text-[#5A6875]">
                    {state.classes.find((c) => c.id === t.student.classId)?.label}
                  </td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums text-xs">
                    {t.totalObtained}/{t.totalMax}
                  </td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums font-bold text-[#202B36]">
                    {t.percentage}%
                  </td>
                  <td className={`py-3 px-4 text-right font-mono font-bold ${getGradeColor(t.grade)}`}>
                    {t.grade}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
