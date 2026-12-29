import React, { useMemo, useState } from 'react';
import {
  ArrowUpDown,
  Download,
  Edit2,
  Eye,
  GraduationCap,
  Plus,
  Search,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import { useERP } from '../context/ERPContext';
import { Student } from '../types/erp';
import {
  calculateAttendanceStats,
  exportToCSV,
  formatDisplayDate,
} from '../services/storage';
import {
  Avatar,
  ConfirmDialog,
  EmptyState,
  Modal,
  SectionHeader,
  StatusBadge,
} from '../components/common/UI';

const EMPTY_FORM: Omit<Student, 'id' | 'previousRecords'> = {
  admissionNo: '',
  rollNo: 1,
  name: '',
  dob: '2012-05-15',
  gender: 'Male',
  classId: 'c-10a',
  grade: '10',
  section: 'A',
  email: '',
  phone: '',
  address: '',
  admissionDate: new Date().toISOString().slice(0, 10),
  bloodGroup: 'O+',
  parentName: '',
  parentRelation: 'Father',
  parentPhone: '',
  parentEmail: '',
  emergencyContact: '',
  status: 'Active',
};

export const StudentsPage: React.FC = () => {
  const {
    state,
    currentUser,
    addStudent,
    updateStudent,
    deleteStudent,
    promoteStudents,
    notify,
  } = useERP();

  const isAdmin = currentUser?.role === 'admin';
  const teacher = state.teachers.find((t) => t.id === currentUser?.linkedTeacherId);

  const visibleStudents = useMemo(() => {
    if (isAdmin) return state.students;
    if (currentUser?.role === 'teacher' && teacher) {
      return state.students.filter((s) => teacher.assignedClassIds.includes(s.classId));
    }
    return [];
  }, [state.students, isAdmin, currentUser?.role, teacher]);

  const [query, setQuery] = useState('');
  const [classFilter, setClassFilter] = useState('all');
  const [sortBy, setSortBy] = useState<'name' | 'rollNo' | 'admissionNo'>('name');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');

  const [formOpen, setFormOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');

  const [viewingStudent, setViewingStudent] = useState<Student | null>(null);
  const [deletingStudent, setDeletingStudent] = useState<Student | null>(null);

  const [promoteOpen, setPromoteOpen] = useState(false);
  const [promoteSourceClass, setPromoteSourceClass] = useState('c-9a');
  const [promoteTargetClass, setPromoteTargetClass] = useState('c-10a');
  const [selectedPromoteIds, setSelectedPromoteIds] = useState<string[]>([]);

  const allowedClasses = useMemo(() => {
    if (isAdmin) return state.classes;
    if (currentUser?.role === 'teacher' && teacher) {
      return state.classes.filter((c) => teacher.assignedClassIds.includes(c.id));
    }
    return [];
  }, [state.classes, isAdmin, currentUser?.role, teacher]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return visibleStudents
      .filter((s) => (classFilter === 'all' ? true : s.classId === classFilter))
      .filter(
        (s) =>
          !q ||
          s.name.toLowerCase().includes(q) ||
          s.admissionNo.toLowerCase().includes(q) ||
          s.parentName.toLowerCase().includes(q)
      )
      .sort((a, b) => {
        let cmp = 0;
        if (sortBy === 'rollNo') cmp = a.rollNo - b.rollNo;
        else cmp = String(a[sortBy]).localeCompare(String(b[sortBy]));
        return sortDir === 'asc' ? cmp : -cmp;
      });
  }, [visibleStudents, classFilter, query, sortBy, sortDir]);

  const toggleSort = (field: 'name' | 'rollNo' | 'admissionNo') => {
    if (sortBy === field) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(field);
      setSortDir('asc');
    }
  };

  const openAddModal = () => {
    setEditingStudent(null);
    const nextNum = String(state.students.length + 1).padStart(3, '0');
    setForm({
      ...EMPTY_FORM,
      admissionNo: `CMR2026${nextNum}`,
      rollNo: state.students.filter((s) => s.classId === 'c-10a').length + 1,
    });
    setFormError('');
    setFormOpen(true);
  };

  const openEditModal = (s: Student) => {
    setEditingStudent(s);
    setForm({
      admissionNo: s.admissionNo,
      rollNo: s.rollNo,
      name: s.name,
      dob: s.dob,
      gender: s.gender,
      classId: s.classId,
      grade: s.grade,
      section: s.section,
      email: s.email,
      phone: s.phone,
      address: s.address,
      admissionDate: s.admissionDate,
      bloodGroup: s.bloodGroup,
      parentName: s.parentName,
      parentRelation: s.parentRelation,
      parentPhone: s.parentPhone,
      parentEmail: s.parentEmail,
      emergencyContact: s.emergencyContact,
      status: s.status,
    });
    setFormError('');
    setFormOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.admissionNo.trim() || !form.parentName.trim()) {
      setFormError('Student name, admission number, and parent/guardian name are required.');
      return;
    }
    const cls = state.classes.find((c) => c.id === form.classId);
    const payload = {
      ...form,
      grade: cls?.grade ?? form.grade,
      section: cls?.section ?? form.section,
      rollNo: Number(form.rollNo) || 1,
    };

    if (editingStudent) {
      updateStudent({
        ...editingStudent,
        ...payload,
      });
    } else {
      addStudent({
        ...payload,
        previousRecords: [],
      });
    }
    setFormOpen(false);
  };

  const handleExport = () => {
    exportToCSV(
      'cmr_students_directory.csv',
      ['Admission No', 'Roll No', 'Name', 'Class', 'Gender', 'DOB', 'Parent Name', 'Parent Phone', 'Status'],
      filtered.map((s) => [
        s.admissionNo,
        s.rollNo,
        s.name,
        state.classes.find((c) => c.id === s.classId)?.label || `${s.grade}-${s.section}`,
        s.gender,
        s.dob,
        s.parentName,
        s.parentPhone,
        s.status,
      ])
    );
    notify('Student directory exported to CSV');
  };

  const openPromoteModal = () => {
    const src = 'c-9a';
    setPromoteSourceClass(src);
    setPromoteTargetClass('c-10a');
    setSelectedPromoteIds(state.students.filter((s) => s.classId === src).map((s) => s.id));
    setPromoteOpen(true);
  };

  const handlePromoteSubmit = () => {
    if (selectedPromoteIds.length === 0) {
      notify('Select at least one student to promote', 'error');
      return;
    }
    if (promoteSourceClass === promoteTargetClass) {
      notify('Choose a different target class', 'error');
      return;
    }
    promoteStudents(selectedPromoteIds, promoteTargetClass, state.settings.academicYear);
    setPromoteOpen(false);
  };

  const sourceStudentsForPromote = state.students.filter((s) => s.classId === promoteSourceClass);

  return (
    <div className="space-y-5">
      <SectionHeader
        title={isAdmin ? 'Student Management' : 'My Assigned Students'}
        subtitle={`${filtered.length} student record${filtered.length === 1 ? '' : 's'} shown`}
        actions={
          <>
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-[#202B36] bg-white border border-[#E5E8EC] hover:bg-[#F7F8FA] rounded-lg transition-colors whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              Export CSV
            </button>
            {isAdmin && (
              <>
                <button
                  type="button"
                  onClick={openPromoteModal}
                  className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-[#B85D09] bg-[#FFF2E4] hover:bg-[#FDE4C8] rounded-lg transition-colors whitespace-nowrap"
                >
                  <TrendingUp className="w-3.5 h-3.5" />
                  Promote Students
                </button>
                <button
                  type="button"
                  onClick={openAddModal}
                  className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-white bg-[#187A45] hover:bg-[#126136] rounded-lg transition-colors whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Student
                </button>
              </>
            )}
          </>
        }
      />

      {/* Filter Toolbar */}
      <div className="bg-white rounded-xl border border-[#E5E8EC] p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#8792A2] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by student name, admission no., or parent..."
            className="w-full pl-9 pr-3 py-2 text-sm bg-[#F7F8FA] border border-[#E5E8EC] rounded-lg text-[#202B36] focus:bg-white focus:border-[#187A45]"
          />
        </div>
        <select
          value={classFilter}
          onChange={(e) => setClassFilter(e.target.value)}
          aria-label="Filter by class"
          className="px-3 py-2 text-sm bg-[#F7F8FA] border border-[#E5E8EC] rounded-lg text-[#202B36] focus:bg-white focus:border-[#187A45] sm:w-48"
        >
          <option value="all">All Classes</option>
          {allowedClasses.map((c) => (
            <option key={c.id} value={c.id}>
              {c.label}
            </option>
          ))}
        </select>
      </div>

      {/* Table */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={<GraduationCap className="w-6 h-6" />}
          title="No students found"
          description="Try adjusting your search or class filter, or add a new student record."
          action={
            isAdmin ? (
              <button
                type="button"
                onClick={openAddModal}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#187A45] rounded-lg hover:bg-[#126136]"
              >
                Add First Student
              </button>
            ) : undefined
          }
        />
      ) : (
        <div className="bg-white rounded-xl border border-[#E5E8EC] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#E5E8EC] bg-[#FAFBFD] text-xs text-[#5A6875]">
                  <th className="py-3 px-4 text-left font-semibold">
                    <button
                      type="button"
                      onClick={() => toggleSort('name')}
                      className="inline-flex items-center gap-1 hover:text-[#202B36]"
                    >
                      Student
                      <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>
                  <th className="py-3 px-4 text-left font-semibold">
                    <button
                      type="button"
                      onClick={() => toggleSort('admissionNo')}
                      className="inline-flex items-center gap-1 hover:text-[#202B36]"
                    >
                      Adm. No
                      <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>
                  <th className="py-3 px-4 text-left font-semibold">Class</th>
                  <th className="py-3 px-4 text-right font-semibold">
                    <button
                      type="button"
                      onClick={() => toggleSort('rollNo')}
                      className="inline-flex items-center gap-1 hover:text-[#202B36]"
                    >
                      Roll
                      <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>
                  <th className="py-3 px-4 text-left font-semibold">Guardian & Contact</th>
                  <th className="py-3 px-4 text-right font-semibold">Attendance</th>
                  <th className="py-3 px-4 text-left font-semibold">Status</th>
                  <th className="py-3 px-4 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0F2F5]">
                {filtered.map((s) => {
                  const cls = state.classes.find((c) => c.id === s.classId);
                  const att = calculateAttendanceStats(
                    state.attendance.filter((a) => a.studentId === s.id)
                  );
                  return (
                    <tr key={s.id} className="hover:bg-[#FAFBFD] transition-colors">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3 min-w-[180px]">
                          <Avatar name={s.name} src={s.avatarUrl} size="sm" />
                          <div className="min-w-0">
                            <p className="font-semibold text-[#202B36] truncate">{s.name}</p>
                            <p className="text-xs text-[#6B7785] truncate">{s.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 font-mono text-xs text-[#4A5568] whitespace-nowrap">
                        {s.admissionNo}
                      </td>
                      <td className="py-3 px-4 text-[#202B36] whitespace-nowrap">
                        {cls?.label ?? `Grade ${s.grade}-${s.section}`}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-[#202B36]">
                        {s.rollNo}
                      </td>
                      <td className="py-3 px-4 min-w-[160px]">
                        <p className="text-xs font-medium text-[#202B36]">{s.parentName}</p>
                        <p className="text-xs text-[#6B7785] tabular-nums">{s.parentPhone}</p>
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-xs font-semibold text-[#202B36]">
                        {att.total > 0 ? `${att.percentage}%` : '—'}
                      </td>
                      <td className="py-3 px-4">
                        <StatusBadge status={s.status} />
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => setViewingStudent(s)}
                            className="w-8 h-8 rounded-lg flex items-center justify-center text-[#5A6875] hover:bg-[#E9F5EC] hover:text-[#187A45]"
                            title="View profile"
                            aria-label={`View ${s.name}`}
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          {isAdmin && (
                            <>
                              <button
                                type="button"
                                onClick={() => openEditModal(s)}
                                className="w-8 h-8 rounded-lg flex items-center justify-center text-[#5A6875] hover:bg-[#FFF2E4] hover:text-[#D97614]"
                                title="Edit student"
                                aria-label={`Edit ${s.name}`}
                              >
                                <Edit2 className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeletingStudent(s)}
                                className="w-8 h-8 rounded-lg flex items-center justify-center text-[#5A6875] hover:bg-[#FDECEC] hover:text-[#B42318]"
                                title="Delete student"
                                aria-label={`Delete ${s.name}`}
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add/Edit Student Modal */}
      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editingStudent ? 'Edit Student Record' : 'Add New Student'}
        subtitle="Complete student, class, and parent/guardian details"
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
                placeholder="e.g. Rohan Sharma"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#202B36] mb-1">Admission No. *</label>
              <input
                type="text"
                value={form.admissionNo}
                onChange={(e) => setForm({ ...form, admissionNo: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-[#E5E8EC] rounded-lg font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#202B36] mb-1">Class & Section</label>
              <select
                value={form.classId}
                onChange={(e) => setForm({ ...form, classId: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-[#E5E8EC] rounded-lg bg-white"
              >
                {state.classes.map((c) => (
                  <option key={c.id} value={c.id}>{c.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#202B36] mb-1">Roll No.</label>
              <input
                type="number"
                min={1}
                value={form.rollNo}
                onChange={(e) => setForm({ ...form, rollNo: Number(e.target.value) })}
                className="w-full px-3 py-2 text-sm border border-[#E5E8EC] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#202B36] mb-1">Gender</label>
              <select
                value={form.gender}
                onChange={(e) => setForm({ ...form, gender: e.target.value as Student['gender'] })}
                className="w-full px-3 py-2 text-sm border border-[#E5E8EC] rounded-lg bg-white"
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#202B36] mb-1">Date of Birth</label>
              <input
                type="date"
                value={form.dob}
                onChange={(e) => setForm({ ...form, dob: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-[#E5E8EC] rounded-lg"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#202B36] mb-1">Student Email</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-[#E5E8EC] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#202B36] mb-1">Student Phone</label>
              <input
                type="text"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-[#E5E8EC] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#202B36] mb-1">Admission Date</label>
              <input
                type="date"
                value={form.admissionDate}
                onChange={(e) => setForm({ ...form, admissionDate: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-[#E5E8EC] rounded-lg"
              />
            </div>
          </div>

          <div className="pt-2 border-t border-[#F0F2F5] grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#202B36] mb-1">Parent / Guardian Name *</label>
              <input
                type="text"
                value={form.parentName}
                onChange={(e) => setForm({ ...form, parentName: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-[#E5E8EC] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#202B36] mb-1">Parent Phone</label>
              <input
                type="text"
                value={form.parentPhone}
                onChange={(e) => setForm({ ...form, parentPhone: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-[#E5E8EC] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#202B36] mb-1">Parent Email</label>
              <input
                type="email"
                value={form.parentEmail}
                onChange={(e) => setForm({ ...form, parentEmail: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-[#E5E8EC] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#202B36] mb-1">Emergency Contact</label>
              <input
                type="text"
                value={form.emergencyContact}
                onChange={(e) => setForm({ ...form, emergencyContact: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-[#E5E8EC] rounded-lg"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#202B36] mb-1">Residential Address</label>
            <input
              type="text"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-[#E5E8EC] rounded-lg"
            />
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
              className="px-4 py-2 text-sm font-medium text-[#334155] bg-[#F1F4F7] hover:bg-[#E5E8EC] rounded-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-sm font-semibold text-white bg-[#187A45] hover:bg-[#126136] rounded-lg"
            >
              {editingStudent ? 'Save Changes' : 'Add Student'}
            </button>
          </div>
        </form>
      </Modal>

      {/* View Student Profile Modal */}
      <Modal
        open={Boolean(viewingStudent)}
        onClose={() => setViewingStudent(null)}
        title="Student Profile"
        subtitle={viewingStudent ? `${viewingStudent.admissionNo} · ${state.classes.find((c) => c.id === viewingStudent.classId)?.label}` : ''}
        size="lg"
      >
        {viewingStudent && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center gap-4 pb-5 border-b border-[#E5E8EC]">
              <Avatar name={viewingStudent.name} src={viewingStudent.avatarUrl} size="xl" />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <h4 className="text-xl font-bold text-[#202B36]">{viewingStudent.name}</h4>
                  <StatusBadge status={viewingStudent.status} />
                </div>
                <p className="text-sm text-[#5A6875] mt-1">
                  {state.classes.find((c) => c.id === viewingStudent.classId)?.label} · Roll No. {viewingStudent.rollNo} · Blood Group {viewingStudent.bloodGroup || '—'}
                </p>
                <p className="text-xs text-[#6B7785] mt-1">
                  Admitted on {formatDisplayDate(viewingStudent.admissionDate)} · DOB {formatDisplayDate(viewingStudent.dob)}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
              <div>
                <h5 className="text-xs font-bold text-[#187A45] uppercase tracking-wider mb-2.5">
                  Student Details
                </h5>
                <dl className="space-y-2">
                  <div className="flex justify-between gap-2">
                    <dt className="text-[#6B7785]">Gender</dt>
                    <dd className="font-medium text-[#202B36]">{viewingStudent.gender}</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-[#6B7785]">Email</dt>
                    <dd className="font-medium text-[#202B36] truncate">{viewingStudent.email || '—'}</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-[#6B7785]">Phone</dt>
                    <dd className="font-medium text-[#202B36] tabular-nums">{viewingStudent.phone || '—'}</dd>
                  </div>
                  <div>
                    <dt className="text-[#6B7785]">Address</dt>
                    <dd className="font-medium text-[#202B36] mt-0.5">{viewingStudent.address || '—'}</dd>
                  </div>
                </dl>
              </div>

              <div>
                <h5 className="text-xs font-bold text-[#D97614] uppercase tracking-wider mb-2.5">
                  Parent / Guardian
                </h5>
                <dl className="space-y-2">
                  <div className="flex justify-between gap-2">
                    <dt className="text-[#6B7785]">Name</dt>
                    <dd className="font-medium text-[#202B36]">
                      {viewingStudent.parentName} ({viewingStudent.parentRelation})
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-[#6B7785]">Phone</dt>
                    <dd className="font-medium text-[#202B36] tabular-nums">{viewingStudent.parentPhone || '—'}</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-[#6B7785]">Email</dt>
                    <dd className="font-medium text-[#202B36] truncate">{viewingStudent.parentEmail || '—'}</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-[#6B7785]">Emergency Contact</dt>
                    <dd className="font-medium text-[#202B36] tabular-nums">{viewingStudent.emergencyContact || '—'}</dd>
                  </div>
                </dl>
              </div>
            </div>

            <div className="pt-4 border-t border-[#E5E8EC]">
              <h5 className="text-xs font-bold text-[#202B36] uppercase tracking-wider mb-3">
                Previous Academic Records
              </h5>
              {viewingStudent.previousRecords.length === 0 ? (
                <p className="text-sm text-[#6B7785]">No archived academic years yet.</p>
              ) : (
                <div className="divide-y divide-[#F0F2F5] border border-[#E5E8EC] rounded-lg overflow-hidden">
                  {viewingStudent.previousRecords.map((rec, i) => (
                    <div key={i} className="p-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs">
                      <div>
                        <p className="font-semibold text-[#202B36]">
                          {rec.academicYear} · {rec.classLabel}
                        </p>
                        <p className="text-[#5A6875] mt-0.5">{rec.remarks}</p>
                      </div>
                      <span className="font-mono font-bold text-[#187A45] whitespace-nowrap">
                        {rec.percentage}% ({rec.grade})
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>

      {/* Promote Students Modal */}
      <Modal
        open={promoteOpen}
        onClose={() => setPromoteOpen(false)}
        title="Promote Students to Next Academic Year"
        subtitle="Archive current year records and move selected students to a target class"
        size="md"
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#202B36] mb-1">From Class</label>
              <select
                value={promoteSourceClass}
                onChange={(e) => {
                  const id = e.target.value;
                  setPromoteSourceClass(id);
                  setSelectedPromoteIds(state.students.filter((s) => s.classId === id).map((s) => s.id));
                }}
                className="w-full px-3 py-2 text-sm border border-[#E5E8EC] rounded-lg bg-white"
              >
                {state.classes.map((c) => (
                  <option key={c.id} value={c.id}>{c.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#202B36] mb-1">Promote To</label>
              <select
                value={promoteTargetClass}
                onChange={(e) => setPromoteTargetClass(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#E5E8EC] rounded-lg bg-white"
              >
                {state.classes.map((c) => (
                  <option key={c.id} value={c.id}>{c.label}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="border border-[#E5E8EC] rounded-lg divide-y divide-[#F0F2F5] max-h-60 overflow-y-auto">
            {sourceStudentsForPromote.length === 0 ? (
              <p className="p-4 text-sm text-[#6B7785] text-center">No students in selected class.</p>
            ) : (
              sourceStudentsForPromote.map((s) => {
                const checked = selectedPromoteIds.includes(s.id);
                return (
                  <label key={s.id} className="flex items-center gap-3 px-3.5 py-2.5 text-sm cursor-pointer hover:bg-[#FAFBFD]">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() =>
                        setSelectedPromoteIds((prev) =>
                          prev.includes(s.id) ? prev.filter((id) => id !== s.id) : [...prev, s.id]
                        )
                      }
                      className="rounded border-[#CBD2D9] accent-[#187A45]"
                    />
                    <span className="font-medium text-[#202B36] flex-1">{s.name}</span>
                    <span className="text-xs font-mono text-[#6B7785]">{s.admissionNo}</span>
                  </label>
                );
              })
            )}
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setPromoteOpen(false)}
              className="px-4 py-2 text-sm font-medium text-[#334155] bg-[#F1F4F7] rounded-lg"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handlePromoteSubmit}
              className="px-4 py-2 text-sm font-semibold text-white bg-[#187A45] hover:bg-[#126136] rounded-lg"
            >
              Promote {selectedPromoteIds.length} Student(s)
            </button>
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        open={Boolean(deletingStudent)}
        title="Remove Student Record"
        description={`Are you sure you want to remove ${deletingStudent?.name} (${deletingStudent?.admissionNo})? Associated attendance, marks, and fee records in this demo will also be removed.`}
        onConfirm={() => deletingStudent && deleteStudent(deletingStudent.id)}
        onCancel={() => setDeletingStudent(null)}
      />
    </div>
  );
};
