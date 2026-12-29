import React, { useMemo, useState } from 'react';
import {
  Check,
  Edit2,
  Eye,
  Plus,
  Search,
  Trash2,
  Users,
} from 'lucide-react';
import { useERP } from '../context/ERPContext';
import { AttendanceStatus, Teacher } from '../types/erp';
import { TODAY_STR } from '../data/seedData';
import { formatDisplayDate } from '../services/storage';
import {
  Avatar,
  ConfirmDialog,
  EmptyState,
  Modal,
  SectionHeader,
  StatusBadge,
} from '../components/common/UI';

const EMPTY_TEACHER: Omit<Teacher, 'id'> = {
  teacherId: '',
  name: '',
  roleTitle: '',
  department: 'Mathematics',
  qualification: '',
  experienceYears: 5,
  email: '',
  phone: '',
  joiningDate: new Date().toISOString().slice(0, 10),
  subjects: ['Mathematics'],
  assignedClassIds: ['c-10a'],
  status: 'Active',
};

export const TeachersPage: React.FC = () => {
  const { state, addTeacher, updateTeacher, deleteTeacher, saveStaffAttendance } = useERP();

  const [tab, setTab] = useState<'directory' | 'attendance'>('directory');
  const [query, setQuery] = useState('');
  const [deptFilter, setDeptFilter] = useState('all');

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Teacher | null>(null);
  const [form, setForm] = useState<Omit<Teacher, 'id'>>(EMPTY_TEACHER);
  const [formError, setFormError] = useState('');

  const [viewing, setViewing] = useState<Teacher | null>(null);
  const [deleting, setDeleting] = useState<Teacher | null>(null);

  // Staff attendance state
  const [attDate, setAttDate] = useState(TODAY_STR);
  const initialDraft = useMemo(() => {
    const map: Record<string, { status: AttendanceStatus; note: string }> = {};
    state.teachers.forEach((t) => {
      const existing = state.staffAttendance.find((e) => e.date === attDate && e.teacherId === t.id);
      map[t.id] = {
        status: existing?.status ?? (t.status === 'On Leave' ? 'Absent' : 'Present'),
        note: existing?.note ?? '',
      };
    });
    return map;
  }, [state.teachers, state.staffAttendance, attDate]);

  const [attDraft, setAttDraft] = useState(initialDraft);

  const departments = useMemo(
    () => [...new Set(state.teachers.map((t) => t.department))],
    [state.teachers]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.teachers
      .filter((t) => (deptFilter === 'all' ? true : t.department === deptFilter))
      .filter(
        (t) =>
          !q ||
          t.name.toLowerCase().includes(q) ||
          t.teacherId.toLowerCase().includes(q) ||
          t.subjects.some((s) => s.toLowerCase().includes(q))
      );
  }, [state.teachers, deptFilter, query]);

  const openAdd = () => {
    setEditing(null);
    setForm({
      ...EMPTY_TEACHER,
      teacherId: `CMR-T-${101 + state.teachers.length}`,
    });
    setFormError('');
    setFormOpen(true);
  };

  const openEdit = (t: Teacher) => {
    setEditing(t);
    setForm({
      teacherId: t.teacherId,
      name: t.name,
      roleTitle: t.roleTitle,
      department: t.department,
      qualification: t.qualification,
      experienceYears: t.experienceYears,
      email: t.email,
      phone: t.phone,
      joiningDate: t.joiningDate,
      avatarUrl: t.avatarUrl,
      subjects: [...t.subjects],
      assignedClassIds: [...t.assignedClassIds],
      classTeacherOfId: t.classTeacherOfId,
      status: t.status,
    });
    setFormError('');
    setFormOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.teacherId.trim() || !form.email.trim()) {
      setFormError('Name, Teacher ID, and email are required.');
      return;
    }
    if (editing) {
      updateTeacher({ ...editing, ...form });
    } else {
      addTeacher(form);
    }
    setFormOpen(false);
  };

  const toggleClassAlloc = (classId: string) => {
    setForm((prev) => ({
      ...prev,
      assignedClassIds: prev.assignedClassIds.includes(classId)
        ? prev.assignedClassIds.filter((c) => c !== classId)
        : [...prev.assignedClassIds, classId],
    }));
  };

  const toggleSubjectAlloc = (subName: string) => {
    setForm((prev) => ({
      ...prev,
      subjects: prev.subjects.includes(subName)
        ? prev.subjects.filter((s) => s !== subName)
        : [...prev.subjects, subName],
    }));
  };

  const handleDateChange = (newDate: string) => {
    setAttDate(newDate);
    const map: Record<string, { status: AttendanceStatus; note: string }> = {};
    state.teachers.forEach((t) => {
      const existing = state.staffAttendance.find((e) => e.date === newDate && e.teacherId === t.id);
      map[t.id] = {
        status: existing?.status ?? 'Present',
        note: existing?.note ?? '',
      };
    });
    setAttDraft(map);
  };

  const handleSaveStaffAttendance = () => {
    saveStaffAttendance(
      attDate,
      state.teachers.map((t) => ({
        teacherId: t.id,
        status: attDraft[t.id]?.status ?? 'Present',
        note: attDraft[t.id]?.note ?? '',
      }))
    );
  };

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Teachers & Staff Management"
        subtitle={`${state.teachers.length} faculty & staff members across ${departments.length} departments`}
        actions={
          <>
            <div className="inline-flex items-center p-1 bg-[#EDF0F3] rounded-lg">
              <button
                type="button"
                onClick={() => setTab('directory')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                  tab === 'directory' ? 'bg-white text-[#202B36] shadow-xs' : 'text-[#5A6875]'
                }`}
              >
                Directory
              </button>
              <button
                type="button"
                onClick={() => setTab('attendance')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                  tab === 'attendance' ? 'bg-white text-[#202B36] shadow-xs' : 'text-[#5A6875]'
                }`}
              >
                Staff Attendance
              </button>
            </div>
            <button
              type="button"
              onClick={openAdd}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-white bg-[#187A45] hover:bg-[#126136] rounded-lg transition-colors whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Teacher
            </button>
          </>
        }
      />

      {tab === 'directory' ? (
        <>
          <div className="bg-white rounded-xl border border-[#E5E8EC] p-4 flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#8792A2] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search faculty by name, ID, or subject..."
                className="w-full pl-9 pr-3 py-2 text-sm bg-[#F7F8FA] border border-[#E5E8EC] rounded-lg text-[#202B36] focus:bg-white focus:border-[#187A45]"
              />
            </div>
            <select
              value={deptFilter}
              onChange={(e) => setDeptFilter(e.target.value)}
              aria-label="Filter by department"
              className="px-3 py-2 text-sm bg-[#F7F8FA] border border-[#E5E8EC] rounded-lg sm:w-52"
            >
              <option value="all">All Departments</option>
              {departments.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>

          {filtered.length === 0 ? (
            <EmptyState
              icon={<Users className="w-6 h-6" />}
              title="No teachers matched"
              description="Adjust your search or department filter."
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {filtered.map((t) => {
                const classLabels = t.assignedClassIds
                  .map((id) => state.classes.find((c) => c.id === id)?.label.replace('Grade ', ''))
                  .filter(Boolean);
                return (
                  <div
                    key={t.id}
                    className="bg-white rounded-xl border border-[#E5E8EC] p-5 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <Avatar name={t.name} src={t.avatarUrl} size="md" />
                          <div className="min-w-0">
                            <h3 className="text-sm font-bold text-[#202B36] truncate">{t.name}</h3>
                            <p className="text-xs text-[#6B7785] truncate">{t.teacherId} · {t.department}</p>
                          </div>
                        </div>
                        <StatusBadge status={t.status} />
                      </div>

                      <div className="mt-4 pt-3 border-t border-[#F0F2F5] space-y-1.5 text-xs">
                        <p className="text-[#4A5568]">
                          <span className="text-[#6B7785]">Role:</span> {t.roleTitle}
                        </p>
                        <p className="text-[#4A5568]">
                          <span className="text-[#6B7785]">Subjects:</span> {t.subjects.join(', ') || '—'}
                        </p>
                        <p className="text-[#4A5568]">
                          <span className="text-[#6B7785]">Classes:</span> {classLabels.join(', ') || '—'}
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-[#F0F2F5] flex items-center justify-between gap-2">
                      <span className="text-[11px] text-[#6B7785] truncate">{t.phone}</span>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => setViewing(t)}
                          className="w-8 h-8 rounded-lg flex items-center justify-center text-[#5A6875] hover:bg-[#E9F5EC] hover:text-[#187A45]"
                          aria-label={`View ${t.name}`}
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEdit(t)}
                          className="w-8 h-8 rounded-lg flex items-center justify-center text-[#5A6875] hover:bg-[#FFF2E4] hover:text-[#D97614]"
                          aria-label={`Edit ${t.name}`}
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleting(t)}
                          className="w-8 h-8 rounded-lg flex items-center justify-center text-[#5A6875] hover:bg-[#FDECEC] hover:text-[#B42318]"
                          aria-label={`Delete ${t.name}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      ) : (
        <div className="bg-white rounded-xl border border-[#E5E8EC] overflow-hidden">
          <div className="p-4 border-b border-[#E5E8EC] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="flex items-center gap-3">
              <label htmlFor="staff-att-date" className="text-xs font-semibold text-[#202B36]">
                Date
              </label>
              <input
                id="staff-att-date"
                type="date"
                value={attDate}
                onChange={(e) => handleDateChange(e.target.value)}
                className="px-3 py-1.5 text-sm border border-[#E5E8EC] rounded-lg"
              />
            </div>
            <button
              type="button"
              onClick={handleSaveStaffAttendance}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#187A45] hover:bg-[#126136] rounded-lg whitespace-nowrap"
            >
              <Check className="w-3.5 h-3.5" />
              Save Staff Attendance
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#E5E8EC] bg-[#FAFBFD] text-xs text-[#5A6875]">
                  <th className="py-3 px-4 text-left font-semibold">Faculty Member</th>
                  <th className="py-3 px-4 text-left font-semibold">Department</th>
                  <th className="py-3 px-4 text-left font-semibold">Attendance Status</th>
                  <th className="py-3 px-4 text-left font-semibold">Remarks</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0F2F5]">
                {state.teachers.map((t) => {
                  const row = attDraft[t.id] ?? { status: 'Present' as AttendanceStatus, note: '' };
                  return (
                    <tr key={t.id}>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <Avatar name={t.name} src={t.avatarUrl} size="sm" />
                          <div>
                            <p className="font-semibold text-[#202B36]">{t.name}</p>
                            <p className="text-xs text-[#6B7785] font-mono">{t.teacherId}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-xs text-[#4A5568]">{t.department}</td>
                      <td className="py-3 px-4">
                        <div className="inline-flex items-center gap-1 p-1 bg-[#F4F6F8] rounded-lg">
                          {(['Present', 'Absent', 'Late'] as AttendanceStatus[]).map((st) => {
                            const active = row.status === st;
                            const activeClass =
                              st === 'Present'
                                ? 'bg-[#187A45] text-white'
                                : st === 'Late'
                                ? 'bg-[#F28C28] text-white'
                                : 'bg-[#B42318] text-white';
                            return (
                              <button
                                key={st}
                                type="button"
                                onClick={() =>
                                  setAttDraft((prev) => ({
                                    ...prev,
                                    [t.id]: { ...row, status: st },
                                  }))
                                }
                                className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors ${
                                  active ? activeClass : 'text-[#5A6875] hover:text-[#202B36]'
                                }`}
                              >
                                {st}
                              </button>
                            );
                          })}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <input
                          type="text"
                          value={row.note}
                          onChange={(e) =>
                            setAttDraft((prev) => ({
                              ...prev,
                              [t.id]: { ...row, note: e.target.value },
                            }))
                          }
                          placeholder="Optional note..."
                          className="w-full max-w-xs px-2.5 py-1.5 text-xs border border-[#E5E8EC] rounded-lg"
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add/Edit Modal */}
      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editing ? 'Edit Faculty Profile' : 'Add Teacher / Staff Member'}
        size="lg"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#202B36] mb-1">Full Name *</label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-[#E5E8EC] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#202B36] mb-1">Teacher ID *</label>
              <input
                type="text"
                value={form.teacherId}
                onChange={(e) => setForm({ ...form, teacherId: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-[#E5E8EC] rounded-lg font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#202B36] mb-1">Role / Designation</label>
              <input
                type="text"
                value={form.roleTitle}
                onChange={(e) => setForm({ ...form, roleTitle: e.target.value })}
                placeholder="e.g. Senior Physics Faculty"
                className="w-full px-3 py-2 text-sm border border-[#E5E8EC] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#202B36] mb-1">Department</label>
              <input
                type="text"
                value={form.department}
                onChange={(e) => setForm({ ...form, department: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-[#E5E8EC] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#202B36] mb-1">Status</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value as Teacher['status'] })}
                className="w-full px-3 py-2 text-sm border border-[#E5E8EC] rounded-lg bg-white"
              >
                <option value="Active">Active</option>
                <option value="On Leave">On Leave</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#202B36] mb-1">Email *</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-[#E5E8EC] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#202B36] mb-1">Phone</label>
              <input
                type="text"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-[#E5E8EC] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#202B36] mb-1">Qualification</label>
              <input
                type="text"
                value={form.qualification}
                onChange={(e) => setForm({ ...form, qualification: e.target.value })}
                placeholder="e.g. M.Sc., B.Ed."
                className="w-full px-3 py-2 text-sm border border-[#E5E8EC] rounded-lg"
              />
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold text-[#202B36] mb-2">Assigned Subjects</p>
            <div className="flex flex-wrap gap-2">
              {state.subjects.map((sub) => {
                const active = form.subjects.includes(sub.name);
                return (
                  <button
                    key={sub.id}
                    type="button"
                    onClick={() => toggleSubjectAlloc(sub.name)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
                      active
                        ? 'bg-[#E9F5EC] border-[#187A45] text-[#187A45]'
                        : 'bg-white border-[#E5E8EC] text-[#5A6875]'
                    }`}
                  >
                    {sub.name}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold text-[#202B36] mb-2">Assigned Classes</p>
            <div className="flex flex-wrap gap-2">
              {state.classes.map((cls) => {
                const active = form.assignedClassIds.includes(cls.id);
                return (
                  <button
                    key={cls.id}
                    type="button"
                    onClick={() => toggleClassAlloc(cls.id)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
                      active
                        ? 'bg-[#FFF2E4] border-[#F28C28] text-[#B85D09]'
                        : 'bg-white border-[#E5E8EC] text-[#5A6875]'
                    }`}
                  >
                    {cls.label}
                  </button>
                );
              })}
            </div>
          </div>

          {formError && (
            <p className="text-xs font-medium text-[#B42318] bg-[#FDECEC] px-3 py-2 rounded-lg">
              {formError}
            </p>
          )}

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="px-4 py-2 text-sm font-medium text-[#334155] bg-[#F1F4F7] rounded-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-sm font-semibold text-white bg-[#187A45] hover:bg-[#126136] rounded-lg"
            >
              {editing ? 'Save Changes' : 'Add Teacher'}
            </button>
          </div>
        </form>
      </Modal>

      {/* View Modal */}
      <Modal
        open={Boolean(viewing)}
        onClose={() => setViewing(null)}
        title="Faculty Profile"
        size="md"
      >
        {viewing && (
          <div className="space-y-4">
            <div className="flex items-center gap-4 pb-4 border-b border-[#E5E8EC]">
              <Avatar name={viewing.name} src={viewing.avatarUrl} size="xl" />
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="text-lg font-bold text-[#202B36]">{viewing.name}</h4>
                  <StatusBadge status={viewing.status} />
                </div>
                <p className="text-sm text-[#5A6875]">{viewing.roleTitle}</p>
                <p className="text-xs text-[#6B7785] font-mono mt-0.5">{viewing.teacherId}</p>
              </div>
            </div>
            <dl className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <dt className="text-xs text-[#6B7785]">Department</dt>
                <dd className="font-medium text-[#202B36]">{viewing.department}</dd>
              </div>
              <div>
                <dt className="text-xs text-[#6B7785]">Qualification</dt>
                <dd className="font-medium text-[#202B36]">{viewing.qualification}</dd>
              </div>
              <div>
                <dt className="text-xs text-[#6B7785]">Experience</dt>
                <dd className="font-medium text-[#202B36] tabular-nums">{viewing.experienceYears} years</dd>
              </div>
              <div>
                <dt className="text-xs text-[#6B7785]">Joined</dt>
                <dd className="font-medium text-[#202B36]">{formatDisplayDate(viewing.joiningDate)}</dd>
              </div>
              <div>
                <dt className="text-xs text-[#6B7785]">Email</dt>
                <dd className="font-medium text-[#202B36] truncate">{viewing.email}</dd>
              </div>
              <div>
                <dt className="text-xs text-[#6B7785]">Phone</dt>
                <dd className="font-medium text-[#202B36] tabular-nums">{viewing.phone}</dd>
              </div>
            </dl>
            <div className="pt-3 border-t border-[#F0F2F5] text-sm">
              <p className="text-xs text-[#6B7785] mb-1">Subjects & Assigned Classes</p>
              <p className="font-medium text-[#202B36]">
                {viewing.subjects.join(', ')}
              </p>
              <p className="text-xs text-[#5A6875] mt-1">
                {viewing.assignedClassIds
                  .map((id) => state.classes.find((c) => c.id === id)?.label)
                  .join(' · ')}
              </p>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Remove Faculty Member"
        description={`Remove ${deleting?.name} (${deleting?.teacherId}) from the staff directory?`}
        onConfirm={() => deleting && deleteTeacher(deleting.id)}
        onCancel={() => setDeleting(null)}
      />
    </div>
  );
};
