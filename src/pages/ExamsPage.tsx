import React, { useEffect, useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Award, Plus, Printer, Save } from 'lucide-react';
import { useERP } from '../context/ERPContext';
import { Examination, Student } from '../types/erp';
import {
  calculateGrade,
  calculateStudentExamSummary,
  formatDisplayDate,
  getGradeColor,
} from '../services/storage';
import {
  Avatar,
  Modal,
  PrintLetterhead,
  SectionHeader,
  StatusBadge,
} from '../components/common/UI';

const ReportCardModal: React.FC<{
  student: Student | null;
  examId: string;
  onClose: () => void;
}> = ({ student, examId, onClose }) => {
  const { state } = useERP();
  if (!student) return null;

  const exam = state.examinations.find((e) => e.id === examId) || state.examinations[0];
  const cls = state.classes.find((c) => c.id === student.classId);
  const classTeacher = state.teachers.find((t) => t.id === cls?.classTeacherId);
  const studentMarks = state.marks.filter((m) => m.examId === exam?.id && m.studentId === student.id);
  const summary = calculateStudentExamSummary(studentMarks);

  return (
    <Modal
      open={Boolean(student)}
      onClose={onClose}
      title="Printable Report Card"
      subtitle={`${student.name} · ${exam?.name}`}
      size="lg"
      printable
    >
      <div className="print-area">
        <PrintLetterhead settings={state.settings} documentTitle="Progress Report Card" />

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 rounded-xl bg-[#FAFBFD] border border-[#E5E8EC] text-xs mb-5">
          <div>
            <p className="text-[#6B7785]">Student Name</p>
            <p className="font-bold text-[#202B36] mt-0.5">{student.name}</p>
          </div>
          <div>
            <p className="text-[#6B7785]">Admission No.</p>
            <p className="font-mono font-semibold text-[#202B36] mt-0.5">{student.admissionNo}</p>
          </div>
          <div>
            <p className="text-[#6B7785]">Class & Roll</p>
            <p className="font-semibold text-[#202B36] mt-0.5">{cls?.label} · Roll {student.rollNo}</p>
          </div>
          <div>
            <p className="text-[#6B7785]">Examination</p>
            <p className="font-semibold text-[#202B36] mt-0.5">{exam?.name}</p>
          </div>
        </div>

        <table className="w-full text-sm border border-[#E5E8EC] rounded-lg overflow-hidden">
          <thead>
            <tr className="bg-[#E9F5EC] text-[#146539] text-xs">
              <th className="py-2.5 px-4 text-left font-semibold border-b border-[#D2E8D8]">Subject</th>
              <th className="py-2.5 px-4 text-right font-semibold border-b border-[#D2E8D8]">Max Marks</th>
              <th className="py-2.5 px-4 text-right font-semibold border-b border-[#D2E8D8]">Marks Obtained</th>
              <th className="py-2.5 px-4 text-right font-semibold border-b border-[#D2E8D8]">Grade</th>
              <th className="py-2.5 px-4 text-left font-semibold border-b border-[#D2E8D8]">Remarks</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5E8EC]">
            {studentMarks.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-6 text-center text-sm text-[#6B7785]">
                  No marks recorded for this examination.
                </td>
              </tr>
            ) : (
              studentMarks.map((m) => {
                const sub = state.subjects.find((s) => s.id === m.subjectId);
                const g = calculateGrade((m.marksObtained / m.maxMarks) * 100);
                return (
                  <tr key={m.id}>
                    <td className="py-2.5 px-4 font-medium text-[#202B36]">{sub?.name}</td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums text-[#5A6875]">{m.maxMarks}</td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums font-bold text-[#202B36]">{m.marksObtained}</td>
                    <td className={`py-2.5 px-4 text-right font-mono font-bold ${getGradeColor(g)}`}>{g}</td>
                    <td className="py-2.5 px-4 text-xs text-[#5A6875]">{m.remarks || '—'}</td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>

        {studentMarks.length > 0 && (
          <div className="mt-5 grid grid-cols-3 gap-4 p-4 rounded-xl bg-[#FFF2E4] border border-[#F5D6B2]">
            <div>
              <p className="text-[11px] font-semibold text-[#B85D09]">Grand Total</p>
              <p className="text-lg font-bold font-mono tabular-nums text-[#202B36]">
                {summary.totalObtained} / {summary.totalMax}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-semibold text-[#B85D09]">Overall Percentage</p>
              <p className="text-lg font-bold font-mono tabular-nums text-[#202B36]">
                {summary.percentage}%
              </p>
            </div>
            <div>
              <p className="text-[11px] font-semibold text-[#B85D09]">Result & Grade</p>
              <p className="text-lg font-bold text-[#187A45]">
                {summary.passed ? 'PASS' : 'NEEDS IMPROVEMENT'} · {summary.grade}
              </p>
            </div>
          </div>
        )}

        <div className="mt-10 pt-4 grid grid-cols-3 gap-6 text-center text-xs text-[#5A6875]">
          <div>
            <div className="border-t border-[#CBD2D9] pt-2 font-semibold text-[#202B36]">
              {classTeacher?.name || 'Class Teacher'}
            </div>
            <p className="text-[11px]">Class Teacher</p>
          </div>
          <div>
            <div className="border-t border-[#CBD2D9] pt-2 font-semibold text-[#202B36]">
              {student.parentName}
            </div>
            <p className="text-[11px]">Parent / Guardian</p>
          </div>
          <div>
            <div className="border-t border-[#CBD2D9] pt-2 font-semibold text-[#202B36]">
              {state.settings.principalName}
            </div>
            <p className="text-[11px]">Principal</p>
          </div>
        </div>
      </div>

      <div className="mt-6 flex justify-end gap-2.5 no-print">
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2 text-sm font-medium bg-[#F1F4F7] text-[#334155] rounded-lg"
        >
          Close
        </button>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-[#187A45] hover:bg-[#126136] rounded-lg"
        >
          <Printer className="w-4 h-4" />
          Print Report Card
        </button>
      </div>
    </Modal>
  );
};

const StudentExamsView: React.FC = () => {
  const { state, currentUser } = useERP();
  const [selectedExamId, setSelectedExamId] = useState(
    state.examinations.find((e) => e.id === 'ex-mid')?.id || state.examinations[0]?.id || ''
  );
  const [reportStudent, setReportStudent] = useState<Student | null>(null);

  const student =
    state.students.find((s) => s.id === currentUser?.linkedStudentId) || state.students[0];
  const studentClass = state.classes.find((c) => c.id === student.classId);

  const examSummaries = state.examinations.map((ex) => {
    const mks = state.marks.filter((m) => m.examId === ex.id && m.studentId === student.id);
    return { exam: ex, marks: mks, summary: calculateStudentExamSummary(mks) };
  });

  const activeBundle =
    examSummaries.find((b) => b.exam.id === selectedExamId) || examSummaries[0];

  return (
    <div className="space-y-6">
      <SectionHeader
        title={currentUser?.role === 'parent' ? `${student.name}'s Results` : 'Examination Results & Report Cards'}
        subtitle={`${studentClass?.label} · Academic Year ${state.settings.academicYear}`}
        actions={
          <button
            type="button"
            onClick={() => setReportStudent(student)}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#187A45] hover:bg-[#126136] rounded-lg whitespace-nowrap"
          >
            <Printer className="w-3.5 h-3.5" />
            Printable Report Card
          </button>
        }
      />

      <div className="flex flex-wrap gap-2">
        {examSummaries.map(({ exam, summary }) => (
          <button
            key={exam.id}
            type="button"
            onClick={() => setSelectedExamId(exam.id)}
            className={`px-4 py-2.5 rounded-xl border text-left transition-colors ${
              activeBundle?.exam.id === exam.id
                ? 'border-[#187A45] bg-[#E9F5EC] text-[#187A45]'
                : 'border-[#E5E8EC] bg-white text-[#4A5568]'
            }`}
          >
            <p className="text-xs font-bold">{exam.name}</p>
            <p className="text-[11px] opacity-80 tabular-nums">
              {summary.totalMax > 0 ? `${summary.percentage}% · Grade ${summary.grade}` : exam.status}
            </p>
          </button>
        ))}
      </div>

      {activeBundle && (
        <div className="bg-white rounded-xl border border-[#E5E8EC] overflow-hidden">
          <div className="p-5 border-b border-[#E5E8EC] flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-bold text-[#202B36]">{activeBundle.exam.name}</h3>
              <p className="text-xs text-[#6B7785]">
                {activeBundle.exam.type} · {formatDisplayDate(activeBundle.exam.startDate)} – {formatDisplayDate(activeBundle.exam.endDate)}
              </p>
            </div>
            {activeBundle.summary.totalMax > 0 && (
              <div className="flex items-center gap-6 text-right">
                <div>
                  <p className="text-[11px] text-[#6B7785]">Total</p>
                  <p className="text-lg font-bold font-mono tabular-nums text-[#202B36]">
                    {activeBundle.summary.totalObtained}/{activeBundle.summary.totalMax}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-[#6B7785]">Percentage</p>
                  <p className="text-lg font-bold font-mono tabular-nums text-[#187A45]">
                    {activeBundle.summary.percentage}% ({activeBundle.summary.grade})
                  </p>
                </div>
              </div>
            )}
          </div>

          {activeBundle.marks.length === 0 ? (
            <p className="p-8 text-sm text-[#6B7785] text-center">
              Marks have not been published for this examination yet.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-[#E5E8EC] bg-[#FAFBFD] text-xs text-[#5A6875]">
                    <th className="py-3 px-4 text-left font-semibold">Subject</th>
                    <th className="py-3 px-4 text-right font-semibold">Max Marks</th>
                    <th className="py-3 px-4 text-right font-semibold">Obtained</th>
                    <th className="py-3 px-4 text-right font-semibold">Grade</th>
                    <th className="py-3 px-4 text-left font-semibold">Remarks</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0F2F5]">
                  {activeBundle.marks.map((m) => {
                    const sub = state.subjects.find((s) => s.id === m.subjectId);
                    const pct = Math.round((m.marksObtained / m.maxMarks) * 100);
                    const grade = calculateGrade(pct);
                    return (
                      <tr key={m.id}>
                        <td className="py-3 px-4 font-semibold text-[#202B36]">{sub?.name}</td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums text-[#5A6875]">{m.maxMarks}</td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums font-bold text-[#202B36]">{m.marksObtained}</td>
                        <td className={`py-3 px-4 text-right font-mono font-bold ${getGradeColor(grade)}`}>{grade}</td>
                        <td className="py-3 px-4 text-xs text-[#5A6875]">{m.remarks || '—'}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      <ReportCardModal
        student={reportStudent}
        examId={activeBundle?.exam.id || selectedExamId}
        onClose={() => setReportStudent(null)}
      />
    </div>
  );
};

const StaffExamsView: React.FC = () => {
  const { state, currentUser, addExamination, saveMarksBatch, addSubject, notify } = useERP();
  const isAdmin = currentUser?.role === 'admin';
  const teacher = state.teachers.find((t) => t.id === currentUser?.linkedTeacherId);
  const allowedClasses = isAdmin
    ? state.classes
    : state.classes.filter((c) => teacher?.assignedClassIds.includes(c.id));

  const [tab, setTab] = useState<'marks' | 'analytics' | 'exams'>('marks');
  const [selectedExamId, setSelectedExamId] = useState(
    state.examinations.find((e) => e.id === 'ex-mid')?.id || state.examinations[0]?.id || ''
  );
  const [selectedClassId, setSelectedClassId] = useState(allowedClasses[0]?.id || 'c-10a');
  const [selectedSubjectId, setSelectedSubjectId] = useState(state.subjects[0]?.id || 'sub-math');
  const [reportStudent, setReportStudent] = useState<Student | null>(null);

  const classStudents = useMemo(
    () =>
      state.students
        .filter((s) => s.classId === selectedClassId)
        .sort((a, b) => a.rollNo - b.rollNo),
    [state.students, selectedClassId]
  );

  const activeSubject = state.subjects.find((s) => s.id === selectedSubjectId) || state.subjects[0];
  const [marksDraft, setMarksDraft] = useState<Record<string, { score: string; remarks: string }>>({});

  useEffect(() => {
    const next: Record<string, { score: string; remarks: string }> = {};
    classStudents.forEach((s) => {
      const existing = state.marks.find(
        (m) =>
          m.examId === selectedExamId &&
          m.classId === selectedClassId &&
          m.subjectId === selectedSubjectId &&
          m.studentId === s.id
      );
      next[s.id] = {
        score: existing ? String(existing.marksObtained) : '',
        remarks: existing?.remarks ?? '',
      };
    });
    setMarksDraft(next);
  }, [classStudents, state.marks, selectedExamId, selectedClassId, selectedSubjectId]);

  const handleSaveMarks = () => {
    const entries = classStudents
      .filter((s) => marksDraft[s.id]?.score !== '')
      .map((s) => ({
        studentId: s.id,
        marksObtained: Math.max(0, Math.min(activeSubject.maxMarks, Number(marksDraft[s.id].score) || 0)),
        remarks: marksDraft[s.id].remarks,
      }));
    if (entries.length === 0) {
      notify('Enter marks for at least one student', 'error');
      return;
    }
    saveMarksBatch(selectedExamId, selectedClassId, selectedSubjectId, activeSubject.maxMarks, entries);
  };

  const classLeaderboard = useMemo(() => {
    return classStudents
      .map((s) => {
        const mks = state.marks.filter((m) => m.examId === selectedExamId && m.studentId === s.id);
        return { student: s, ...calculateStudentExamSummary(mks), count: mks.length };
      })
      .filter((item) => item.count > 0)
      .sort((a, b) => b.percentage - a.percentage);
  }, [classStudents, state.marks, selectedExamId]);

  const subjectChartData = useMemo(() => {
    return state.subjects.map((sub) => {
      const mks = state.marks.filter(
        (m) => m.examId === selectedExamId && m.classId === selectedClassId && m.subjectId === sub.id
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
  }, [state.subjects, state.marks, selectedExamId, selectedClassId]);

  const [examModalOpen, setExamModalOpen] = useState(false);
  const [examForm, setExamForm] = useState({
    name: '',
    type: 'Unit Test' as Examination['type'],
    startDate: '2027-01-20',
    endDate: '2027-01-25',
  });
  const [subjectModalOpen, setSubjectModalOpen] = useState(false);
  const [subjectForm, setSubjectForm] = useState({ name: '', code: '', maxMarks: 100, passMarks: 35 });

  const handleCreateExam = (e: React.FormEvent) => {
    e.preventDefault();
    if (!examForm.name.trim()) return;
    addExamination({
      name: examForm.name.trim(),
      type: examForm.type,
      academicYear: state.settings.academicYear,
      startDate: examForm.startDate,
      endDate: examForm.endDate,
      status: 'Scheduled',
      classIds: state.classes.map((c) => c.id),
      subjectIds: state.subjects.map((s) => s.id),
    });
    setExamModalOpen(false);
    setExamForm({ name: '', type: 'Unit Test', startDate: '2027-01-20', endDate: '2027-01-25' });
  };

  const handleCreateSubject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subjectForm.name.trim() || !subjectForm.code.trim()) return;
    addSubject(
      subjectForm.name.trim(),
      subjectForm.code.trim().toUpperCase(),
      Number(subjectForm.maxMarks) || 100,
      Number(subjectForm.passMarks) || 35
    );
    setSubjectModalOpen(false);
    setSubjectForm({ name: '', code: '', maxMarks: 100, passMarks: 35 });
  };

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Examinations & Marks Management"
        subtitle="Enter student marks, compute grades automatically, and print official report cards"
        actions={
          <>
            <div className="inline-flex p-1 bg-[#EDF0F3] rounded-lg">
              <button
                type="button"
                onClick={() => setTab('marks')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                  tab === 'marks' ? 'bg-white text-[#202B36] shadow-xs' : 'text-[#5A6875]'
                }`}
              >
                Marks Entry
              </button>
              <button
                type="button"
                onClick={() => setTab('analytics')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                  tab === 'analytics' ? 'bg-white text-[#202B36] shadow-xs' : 'text-[#5A6875]'
                }`}
              >
                Toppers & Report Cards
              </button>
              {isAdmin && (
                <button
                  type="button"
                  onClick={() => setTab('exams')}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                    tab === 'exams' ? 'bg-white text-[#202B36] shadow-xs' : 'text-[#5A6875]'
                  }`}
                >
                  Exams & Subjects
                </button>
              )}
            </div>
            {isAdmin && (
              <button
                type="button"
                onClick={() => setExamModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#187A45] hover:bg-[#126136] rounded-lg whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" />
                New Exam
              </button>
            )}
          </>
        }
      />

      <div className="bg-white rounded-xl border border-[#E5E8EC] p-4 flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-wrap items-end gap-3">
          <div>
            <label className="block text-[11px] font-semibold text-[#6B7785] mb-1">Examination</label>
            <select
              value={selectedExamId}
              onChange={(e) => setSelectedExamId(e.target.value)}
              className="px-3 py-2 text-sm border border-[#E5E8EC] rounded-lg bg-white min-w-[190px]"
            >
              {state.examinations.map((ex) => (
                <option key={ex.id} value={ex.id}>{ex.name} ({ex.type})</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-[#6B7785] mb-1">Class</label>
            <select
              value={selectedClassId}
              onChange={(e) => setSelectedClassId(e.target.value)}
              className="px-3 py-2 text-sm border border-[#E5E8EC] rounded-lg bg-white min-w-[140px]"
            >
              {allowedClasses.map((c) => (
                <option key={c.id} value={c.id}>{c.label}</option>
              ))}
            </select>
          </div>
          {tab === 'marks' && (
            <div>
              <label className="block text-[11px] font-semibold text-[#6B7785] mb-1">Subject</label>
              <select
                value={selectedSubjectId}
                onChange={(e) => setSelectedSubjectId(e.target.value)}
                className="px-3 py-2 text-sm border border-[#E5E8EC] rounded-lg bg-white min-w-[170px]"
              >
                {state.subjects.map((s) => (
                  <option key={s.id} value={s.id}>{s.name} (Max {s.maxMarks})</option>
                ))}
              </select>
            </div>
          )}
        </div>

        {tab === 'marks' && (
          <button
            type="button"
            onClick={handleSaveMarks}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#187A45] hover:bg-[#126136] rounded-lg whitespace-nowrap"
          >
            <Save className="w-3.5 h-3.5" />
            Save Marks
          </button>
        )}
      </div>

      {tab === 'marks' && (
        <div className="bg-white rounded-xl border border-[#E5E8EC] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#E5E8EC] bg-[#FAFBFD] text-xs text-[#5A6875]">
                  <th className="py-3 px-4 text-left font-semibold w-16">Roll</th>
                  <th className="py-3 px-4 text-left font-semibold">Student</th>
                  <th className="py-3 px-4 text-left font-semibold w-40">
                    Marks (/{activeSubject?.maxMarks})
                  </th>
                  <th className="py-3 px-4 text-right font-semibold w-24">Grade</th>
                  <th className="py-3 px-4 text-left font-semibold">Teacher Remarks</th>
                  <th className="py-3 px-4 text-right font-semibold">Report Card</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0F2F5]">
                {classStudents.map((s) => {
                  const row = marksDraft[s.id] ?? { score: '', remarks: '' };
                  const num = Number(row.score);
                  const grade =
                    row.score !== '' && !Number.isNaN(num)
                      ? calculateGrade((num / activeSubject.maxMarks) * 100)
                      : '—';
                  return (
                    <tr key={s.id} className="hover:bg-[#FAFBFD]">
                      <td className="py-3 px-4 font-mono text-xs text-[#5A6875]">{s.rollNo}</td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <Avatar name={s.name} src={s.avatarUrl} size="sm" />
                          <span className="font-semibold text-[#202B36]">{s.name}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <input
                          type="number"
                          min={0}
                          max={activeSubject.maxMarks}
                          value={row.score}
                          onChange={(e) =>
                            setMarksDraft((prev) => ({
                              ...prev,
                              [s.id]: { ...row, score: e.target.value },
                            }))
                          }
                          placeholder="0–100"
                          className="w-24 px-2.5 py-1.5 text-sm font-mono tabular-nums border border-[#E5E8EC] rounded-lg"
                        />
                      </td>
                      <td className={`py-3 px-4 text-right font-mono font-bold ${grade !== '—' ? getGradeColor(grade) : 'text-[#8792A2]'}`}>
                        {grade}
                      </td>
                      <td className="py-3 px-4">
                        <input
                          type="text"
                          value={row.remarks}
                          onChange={(e) =>
                            setMarksDraft((prev) => ({
                              ...prev,
                              [s.id]: { ...row, remarks: e.target.value },
                            }))
                          }
                          placeholder="Optional remark"
                          className="w-full max-w-xs px-2.5 py-1.5 text-xs border border-[#E5E8EC] rounded-lg"
                        />
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => setReportStudent(s)}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold text-[#187A45] bg-[#E9F5EC] hover:bg-[#D5ECDC] rounded-md whitespace-nowrap"
                        >
                          <Printer className="w-3.5 h-3.5" />
                          Report
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'analytics' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
          <div className="xl:col-span-7 bg-white rounded-xl border border-[#E5E8EC] overflow-hidden">
            <div className="p-5 border-b border-[#E5E8EC] flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-[#202B36]">Class Leaderboard & Toppers</h3>
                <p className="text-xs text-[#6B7785]">Click Print to generate a student's official report card</p>
              </div>
              <Award className="w-5 h-5 text-[#F28C28]" />
            </div>
            {classLeaderboard.length === 0 ? (
              <p className="p-8 text-sm text-[#6B7785] text-center">No marks recorded for this examination yet.</p>
            ) : (
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-[#E5E8EC] bg-[#FAFBFD] text-xs text-[#5A6875]">
                    <th className="py-2.5 px-4 text-left font-semibold">Rank</th>
                    <th className="py-2.5 px-4 text-left font-semibold">Student</th>
                    <th className="py-2.5 px-4 text-right font-semibold">Total</th>
                    <th className="py-2.5 px-4 text-right font-semibold">%</th>
                    <th className="py-2.5 px-4 text-right font-semibold">Grade</th>
                    <th className="py-2.5 px-4 text-right font-semibold">Card</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0F2F5]">
                  {classLeaderboard.map((row, idx) => (
                    <tr key={row.student.id}>
                      <td className="py-3 px-4 font-mono font-bold text-xs text-[#5A6875]">#{idx + 1}</td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2.5">
                          <Avatar name={row.student.name} src={row.student.avatarUrl} size="xs" />
                          <span className="font-semibold text-[#202B36]">{row.student.name}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-xs text-[#4A5568]">
                        {row.totalObtained}/{row.totalMax}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums font-bold text-[#202B36]">
                        {row.percentage}%
                      </td>
                      <td className={`py-3 px-4 text-right font-mono font-bold ${getGradeColor(row.grade)}`}>
                        {row.grade}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => setReportStudent(row.student)}
                          className="text-xs font-semibold text-[#187A45] hover:underline"
                        >
                          Print
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          <div className="xl:col-span-5 bg-white rounded-xl border border-[#E5E8EC] p-5">
            <h3 className="text-sm font-bold text-[#202B36] mb-1">Subject Averages</h3>
            <p className="text-xs text-[#6B7785] mb-4">Mean score percentage by subject for selected class</p>
            <div className="h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={subjectChartData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#EDF0F3" vertical={false} />
                  <XAxis dataKey="subject" tick={{ fontSize: 11, fill: '#5A6875' }} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 100]} unit="%" tick={{ fontSize: 11, fill: '#5A6875' }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ borderRadius: 10, border: '1px solid #E5E8EC', fontSize: 12 }} />
                  <Bar dataKey="average" radius={[6, 6, 0, 0]} maxBarSize={36}>
                    {subjectChartData.map((_, i) => (
                      <Cell key={i} fill={i % 2 === 0 ? '#187A45' : '#F28C28'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {tab === 'exams' && isAdmin && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="bg-white rounded-xl border border-[#E5E8EC] p-5">
            <h3 className="text-sm font-bold text-[#202B36] mb-4">Examinations</h3>
            <div className="divide-y divide-[#F0F2F5]">
              {state.examinations.map((ex) => (
                <div key={ex.id} className="py-3 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-[#202B36]">{ex.name}</p>
                    <p className="text-xs text-[#6B7785]">
                      {ex.type} · {formatDisplayDate(ex.startDate)} – {formatDisplayDate(ex.endDate)}
                    </p>
                  </div>
                  <StatusBadge status={ex.status} />
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-xl border border-[#E5E8EC] p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-[#202B36]">Subjects & Max Marks</h3>
              <button
                type="button"
                onClick={() => setSubjectModalOpen(true)}
                className="text-xs font-semibold text-[#187A45] hover:underline"
              >
                + Add Subject
              </button>
            </div>
            <div className="divide-y divide-[#F0F2F5]">
              {state.subjects.map((sub) => (
                <div key={sub.id} className="py-2.5 flex items-center justify-between text-sm">
                  <div>
                    <span className="font-semibold text-[#202B36]">{sub.name}</span>
                    <span className="ml-2 text-xs font-mono text-[#6B7785]">{sub.code}</span>
                  </div>
                  <span className="text-xs font-mono tabular-nums text-[#4A5568]">
                    Max {sub.maxMarks} · Pass {sub.passMarks}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <Modal open={examModalOpen} onClose={() => setExamModalOpen(false)} title="Create Examination" size="sm">
        <form onSubmit={handleCreateExam} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#202B36] mb-1">Exam Name *</label>
            <input
              type="text"
              required
              value={examForm.name}
              onChange={(e) => setExamForm({ ...examForm, name: e.target.value })}
              placeholder="e.g. Unit Test 2"
              className="w-full px-3 py-2 text-sm border border-[#E5E8EC] rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#202B36] mb-1">Exam Type</label>
            <select
              value={examForm.type}
              onChange={(e) => setExamForm({ ...examForm, type: e.target.value as Examination['type'] })}
              className="w-full px-3 py-2 text-sm border border-[#E5E8EC] rounded-lg bg-white"
            >
              <option value="Unit Test">Unit Test</option>
              <option value="Mid-Term">Mid-Term</option>
              <option value="Final Exam">Final Exam</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#202B36] mb-1">Start Date</label>
              <input
                type="date"
                value={examForm.startDate}
                onChange={(e) => setExamForm({ ...examForm, startDate: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-[#E5E8EC] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#202B36] mb-1">End Date</label>
              <input
                type="date"
                value={examForm.endDate}
                onChange={(e) => setExamForm({ ...examForm, endDate: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-[#E5E8EC] rounded-lg"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setExamModalOpen(false)} className="px-4 py-2 text-sm font-medium bg-[#F1F4F7] rounded-lg">
              Cancel
            </button>
            <button type="submit" className="px-4 py-2 text-sm font-semibold text-white bg-[#187A45] rounded-lg">
              Create Exam
            </button>
          </div>
        </form>
      </Modal>

      <Modal open={subjectModalOpen} onClose={() => setSubjectModalOpen(false)} title="Add Subject" size="sm">
        <form onSubmit={handleCreateSubject} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#202B36] mb-1">Subject Name *</label>
            <input
              type="text"
              required
              value={subjectForm.name}
              onChange={(e) => setSubjectForm({ ...subjectForm, name: e.target.value })}
              placeholder="e.g. Sanskrit"
              className="w-full px-3 py-2 text-sm border border-[#E5E8EC] rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#202B36] mb-1">Subject Code *</label>
            <input
              type="text"
              required
              value={subjectForm.code}
              onChange={(e) => setSubjectForm({ ...subjectForm, code: e.target.value })}
              placeholder="e.g. SAN107"
              className="w-full px-3 py-2 text-sm border border-[#E5E8EC] rounded-lg font-mono"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#202B36] mb-1">Max Marks</label>
              <input
                type="number"
                value={subjectForm.maxMarks}
                onChange={(e) => setSubjectForm({ ...subjectForm, maxMarks: Number(e.target.value) })}
                className="w-full px-3 py-2 text-sm border border-[#E5E8EC] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#202B36] mb-1">Pass Marks</label>
              <input
                type="number"
                value={subjectForm.passMarks}
                onChange={(e) => setSubjectForm({ ...subjectForm, passMarks: Number(e.target.value) })}
                className="w-full px-3 py-2 text-sm border border-[#E5E8EC] rounded-lg"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setSubjectModalOpen(false)} className="px-4 py-2 text-sm font-medium bg-[#F1F4F7] rounded-lg">
              Cancel
            </button>
            <button type="submit" className="px-4 py-2 text-sm font-semibold text-white bg-[#187A45] rounded-lg">
              Add Subject
            </button>
          </div>
        </form>
      </Modal>

      <ReportCardModal
        student={reportStudent}
        examId={selectedExamId}
        onClose={() => setReportStudent(null)}
      />
    </div>
  );
};

export const ExamsPage: React.FC = () => {
  const { currentUser } = useERP();
  const isStaff = currentUser?.role === 'admin' || currentUser?.role === 'teacher';
  return isStaff ? <StaffExamsView /> : <StudentExamsView />;
};
