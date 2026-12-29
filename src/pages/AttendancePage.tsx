import React, { useEffect, useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Check, Download, Save } from 'lucide-react';
import { useERP } from '../context/ERPContext';
import { AttendanceStatus } from '../types/erp';
import { TODAY_STR } from '../data/seedData';
import {
  calculateAttendanceStats,
  exportToCSV,
  formatDisplayDate,
} from '../services/storage';
import {
  Avatar,
  SectionHeader,
  StatCard,
  StatusBadge,
} from '../components/common/UI';

const StudentAttendanceView: React.FC = () => {
  const { state, currentUser, notify } = useERP();
  const student =
    state.students.find((s) => s.id === currentUser?.linkedStudentId) || state.students[0];
  const records = useMemo(
    () =>
      state.attendance
        .filter((a) => a.studentId === student.id)
        .sort((a, b) => b.date.localeCompare(a.date)),
    [state.attendance, student.id]
  );
  const stats = calculateAttendanceStats(records);
  const cls = state.classes.find((c) => c.id === student.classId);

  return (
    <div className="space-y-6">
      <SectionHeader
        title={currentUser?.role === 'parent' ? `${student.name}'s Attendance` : 'My Attendance'}
        subtitle={`${cls?.label} · Complete attendance history`}
        actions={
          <button
            type="button"
            onClick={() => {
              exportToCSV(
                `attendance_${student.admissionNo}.csv`,
                ['Date', 'Status', 'Marked By'],
                records.map((r) => [r.date, r.status, r.markedBy])
              );
              notify('Attendance history exported');
            }}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-[#202B36] bg-white border border-[#E5E8EC] hover:bg-[#F7F8FA] rounded-lg"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <StatCard label="Attendance Rate" value={`${stats.percentage}%`} icon={<Check className="w-5 h-5" />} accent="green" />
        <StatCard label="Days Present" value={stats.present} icon={<Check className="w-5 h-5" />} accent="green" />
        <StatCard label="Late Arrivals" value={stats.late} icon={<Check className="w-5 h-5" />} accent="orange" />
        <StatCard label="Days Absent" value={stats.absent} icon={<Check className="w-5 h-5" />} accent="neutral" />
      </div>

      <div className="bg-white rounded-xl border border-[#E5E8EC] overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[#E5E8EC] bg-[#FAFBFD] text-xs text-[#5A6875]">
              <th className="py-3 px-4 text-left font-semibold">Date</th>
              <th className="py-3 px-4 text-left font-semibold">Day</th>
              <th className="py-3 px-4 text-left font-semibold">Status</th>
              <th className="py-3 px-4 text-left font-semibold">Marked By</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F0F2F5]">
            {records.map((r) => {
              const dayName = new Date(`${r.date}T00:00:00`).toLocaleDateString('en-IN', { weekday: 'long' });
              return (
                <tr key={r.id}>
                  <td className="py-3 px-4 font-mono text-xs text-[#202B36]">{formatDisplayDate(r.date)}</td>
                  <td className="py-3 px-4 text-xs text-[#5A6875]">{dayName}</td>
                  <td className="py-3 px-4"><StatusBadge status={r.status} /></td>
                  <td className="py-3 px-4 text-xs text-[#5A6875]">{r.markedBy}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const StaffAttendanceView: React.FC = () => {
  const { state, currentUser, saveClassAttendance, notify } = useERP();
  const teacher = state.teachers.find((t) => t.id === currentUser?.linkedTeacherId);
  const allowedClasses =
    currentUser?.role === 'admin'
      ? state.classes
      : state.classes.filter((c) => teacher?.assignedClassIds.includes(c.id));

  const [tab, setTab] = useState<'mark' | 'reports'>('mark');
  const [selectedClassId, setSelectedClassId] = useState(allowedClasses[0]?.id || 'c-10a');
  const [selectedDate, setSelectedDate] = useState(TODAY_STR);

  const classStudents = useMemo(
    () =>
      state.students
        .filter((s) => s.classId === selectedClassId)
        .sort((a, b) => a.rollNo - b.rollNo),
    [state.students, selectedClassId]
  );

  const [draft, setDraft] = useState<Record<string, AttendanceStatus>>({});

  useEffect(() => {
    const next: Record<string, AttendanceStatus> = {};
    classStudents.forEach((s) => {
      const existing = state.attendance.find(
        (a) => a.studentId === s.id && a.classId === selectedClassId && a.date === selectedDate
      );
      next[s.id] = existing?.status ?? 'Present';
    });
    setDraft(next);
  }, [classStudents, state.attendance, selectedClassId, selectedDate]);

  const draftStats = useMemo(() => {
    const vals = Object.values(draft);
    return {
      present: vals.filter((v) => v === 'Present').length,
      late: vals.filter((v) => v === 'Late').length,
      absent: vals.filter((v) => v === 'Absent').length,
    };
  }, [draft]);

  const handleBulkMark = (status: AttendanceStatus) => {
    const next: Record<string, AttendanceStatus> = {};
    classStudents.forEach((s) => {
      next[s.id] = status;
    });
    setDraft(next);
  };

  const handleSave = () => {
    saveClassAttendance(
      selectedClassId,
      selectedDate,
      classStudents.map((s) => ({
        studentId: s.id,
        status: draft[s.id] ?? 'Present',
      }))
    );
  };

  const classReportData = useMemo(() => {
    return allowedClasses.map((cls) => {
      const recs = state.attendance.filter((a) => a.classId === cls.id);
      const stats = calculateAttendanceStats(recs);
      return {
        label: cls.label.replace('Grade ', ''),
        percentage: stats.percentage,
        present: stats.present,
        late: stats.late,
        absent: stats.absent,
        totalRecords: stats.total,
      };
    });
  }, [allowedClasses, state.attendance]);

  const handleExportReport = () => {
    const cls = state.classes.find((c) => c.id === selectedClassId);
    exportToCSV(
      `attendance_${cls?.label.replace(/\s+/g, '_')}_${selectedDate}.csv`,
      ['Roll No', 'Admission No', 'Student Name', 'Status on Date', 'Overall Attendance %'],
      classStudents.map((s) => {
        const overall = calculateAttendanceStats(state.attendance.filter((a) => a.studentId === s.id));
        return [s.rollNo, s.admissionNo, s.name, draft[s.id] || 'Present', `${overall.percentage}%`];
      })
    );
    notify('Attendance report exported to CSV');
  };

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Attendance Management"
        subtitle="Mark daily class attendance and review individual percentages"
        actions={
          <>
            <div className="inline-flex p-1 bg-[#EDF0F3] rounded-lg">
              <button
                type="button"
                onClick={() => setTab('mark')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                  tab === 'mark' ? 'bg-white text-[#202B36] shadow-xs' : 'text-[#5A6875]'
                }`}
              >
                Mark Daily
              </button>
              <button
                type="button"
                onClick={() => setTab('reports')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                  tab === 'reports' ? 'bg-white text-[#202B36] shadow-xs' : 'text-[#5A6875]'
                }`}
              >
                Class Reports
              </button>
            </div>
            <button
              type="button"
              onClick={handleExportReport}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-[#202B36] bg-white border border-[#E5E8EC] hover:bg-[#F7F8FA] rounded-lg whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              Export CSV
            </button>
          </>
        }
      />

      {tab === 'mark' ? (
        <>
          <div className="bg-white rounded-xl border border-[#E5E8EC] p-4 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <div>
                <label htmlFor="att-class" className="block text-[11px] font-semibold text-[#6B7785] mb-1">
                  Class & Section
                </label>
                <select
                  id="att-class"
                  value={selectedClassId}
                  onChange={(e) => setSelectedClassId(e.target.value)}
                  className="px-3 py-2 text-sm border border-[#E5E8EC] rounded-lg bg-white min-w-[160px]"
                >
                  {allowedClasses.map((c) => (
                    <option key={c.id} value={c.id}>{c.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="att-date" className="block text-[11px] font-semibold text-[#6B7785] mb-1">
                  Attendance Date
                </label>
                <input
                  id="att-date"
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="px-3 py-2 text-sm border border-[#E5E8EC] rounded-lg bg-white"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <span className="text-xs text-[#5A6875] tabular-nums mr-1">
                Present: <strong className="text-[#187A45]">{draftStats.present}</strong> · Late:{' '}
                <strong className="text-[#D97614]">{draftStats.late}</strong> · Absent:{' '}
                <strong className="text-[#B42318]">{draftStats.absent}</strong>
              </span>
              <button
                type="button"
                onClick={() => handleBulkMark('Present')}
                className="px-3 py-2 text-xs font-semibold text-[#187A45] bg-[#E9F5EC] hover:bg-[#D4ECDC] rounded-lg whitespace-nowrap"
              >
                Mark All Present
              </button>
              <button
                type="button"
                onClick={handleSave}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#187A45] hover:bg-[#126136] rounded-lg whitespace-nowrap"
              >
                <Save className="w-3.5 h-3.5" />
                Save Attendance
              </button>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-[#E5E8EC] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-[#E5E8EC] bg-[#FAFBFD] text-xs text-[#5A6875]">
                    <th className="py-3 px-4 text-left font-semibold w-16">Roll</th>
                    <th className="py-3 px-4 text-left font-semibold">Student</th>
                    <th className="py-3 px-4 text-left font-semibold">Admission No.</th>
                    <th className="py-3 px-4 text-left font-semibold">Mark Status</th>
                    <th className="py-3 px-4 text-right font-semibold">Overall %</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0F2F5]">
                  {classStudents.map((s) => {
                    const current = draft[s.id] ?? 'Present';
                    const overall = calculateAttendanceStats(
                      state.attendance.filter((a) => a.studentId === s.id)
                    );
                    return (
                      <tr key={s.id} className="hover:bg-[#FAFBFD]">
                        <td className="py-3 px-4 font-mono tabular-nums text-xs text-[#5A6875]">
                          {s.rollNo}
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-3">
                            <Avatar name={s.name} src={s.avatarUrl} size="sm" />
                            <span className="font-semibold text-[#202B36]">{s.name}</span>
                          </div>
                        </td>
                        <td className="py-3 px-4 font-mono text-xs text-[#5A6875]">{s.admissionNo}</td>
                        <td className="py-3 px-4">
                          <div className="inline-flex items-center gap-1 p-1 bg-[#F4F6F8] rounded-lg">
                            {(['Present', 'Absent', 'Late'] as AttendanceStatus[]).map((st) => {
                              const active = current === st;
                              const cls =
                                st === 'Present'
                                  ? 'bg-[#187A45] text-white'
                                  : st === 'Late'
                                  ? 'bg-[#F28C28] text-white'
                                  : 'bg-[#B42318] text-white';
                              return (
                                <button
                                  key={st}
                                  type="button"
                                  onClick={() => setDraft((prev) => ({ ...prev, [s.id]: st }))}
                                  className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                                    active ? cls : 'text-[#5A6875] hover:text-[#202B36]'
                                  }`}
                                >
                                  {st}
                                </button>
                              );
                            })}
                          </div>
                        </td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums text-xs font-semibold">
                          <span className={overall.percentage >= 85 ? 'text-[#187A45]' : overall.percentage >= 75 ? 'text-[#D97614]' : 'text-[#B42318]'}>
                            {overall.total > 0 ? `${overall.percentage}%` : '—'}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : (
        <div className="space-y-5">
          <div className="bg-white rounded-xl border border-[#E5E8EC] p-5">
            <h3 className="text-sm font-bold text-[#202B36] mb-1">Class-Wise Attendance Comparison</h3>
            <p className="text-xs text-[#6B7785] mb-4">Cumulative attendance percentage across recorded school days</p>
            <div className="h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={classReportData} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#EDF0F3" vertical={false} />
                  <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#5A6875' }} axisLine={false} tickLine={false} />
                  <YAxis domain={[70, 100]} unit="%" tick={{ fontSize: 11, fill: '#5A6875' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{ borderRadius: 10, border: '1px solid #E5E8EC', fontSize: 12 }}
                    formatter={(v: unknown) => [`${v}%`, 'Attendance']}
                  />
                  <Bar dataKey="percentage" fill="#187A45" radius={[6, 6, 0, 0]} maxBarSize={44} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-[#E5E8EC] overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#E5E8EC] bg-[#FAFBFD] text-xs text-[#5A6875]">
                  <th className="py-3 px-4 text-left font-semibold">Class</th>
                  <th className="py-3 px-4 text-right font-semibold">Total Logs</th>
                  <th className="py-3 px-4 text-right font-semibold">Present</th>
                  <th className="py-3 px-4 text-right font-semibold">Late</th>
                  <th className="py-3 px-4 text-right font-semibold">Absent</th>
                  <th className="py-3 px-4 text-right font-semibold">Rate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0F2F5]">
                {classReportData.map((row) => (
                  <tr key={row.label}>
                    <td className="py-3 px-4 font-semibold text-[#202B36]">Grade {row.label}</td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-[#5A6875]">{row.totalRecords}</td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-[#187A45]">{row.present}</td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-[#D97614]">{row.late}</td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-[#B42318]">{row.absent}</td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums font-bold text-[#202B36]">{row.percentage}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export const AttendancePage: React.FC = () => {
  const { currentUser } = useERP();
  const isStaff = currentUser?.role === 'admin' || currentUser?.role === 'teacher';
  return isStaff ? <StaffAttendanceView /> : <StudentAttendanceView />;
};
