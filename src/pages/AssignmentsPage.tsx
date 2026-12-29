import React, { useMemo, useState } from 'react';
import {
  BookOpenCheck,
  CheckCircle2,
  Plus,
  Send,
  Trash2,
} from 'lucide-react';
import { useERP } from '../context/ERPContext';
import { Assignment, AssignmentSubmission } from '../types/erp';
import { formatDisplayDate, formatRelativeTime } from '../services/storage';
import {
  Avatar,
  ConfirmDialog,
  EmptyState,
  Modal,
  SectionHeader,
  StatusBadge,
} from '../components/common/UI';

export const AssignmentsPage: React.FC = () => {
  const {
    state,
    currentUser,
    addAssignment,
    deleteAssignment,
    submitAssignment,
    reviewSubmission,
  } = useERP();

  const isStaff = currentUser?.role === 'admin' || currentUser?.role === 'teacher';
  const isStudent = currentUser?.role === 'student';
  const teacher = state.teachers.find((t) => t.id === currentUser?.linkedTeacherId);
  const linkedStudent = state.students.find((s) => s.id === currentUser?.linkedStudentId) || state.students[0];

  const allowedClasses =
    currentUser?.role === 'admin'
      ? state.classes
      : isStaff && teacher
      ? state.classes.filter((c) => teacher.assignedClassIds.includes(c.id))
      : state.classes.filter((c) => c.id === linkedStudent.classId);

  const visibleAssignments = useMemo(() => {
    if (currentUser?.role === 'admin') return state.assignments;
    if (isStaff && teacher) {
      return state.assignments.filter(
        (a) => a.teacherId === teacher.id || teacher.assignedClassIds.includes(a.classId)
      );
    }
    return state.assignments.filter((a) => a.classId === linkedStudent.classId);
  }, [state.assignments, currentUser?.role, isStaff, teacher, linkedStudent.classId]);

  const [createOpen, setCreateOpen] = useState(false);
  const [form, setForm] = useState({
    title: '',
    description: '',
    classId: allowedClasses[0]?.id || 'c-10a',
    subjectName: teacher?.subjects[0] || state.subjects[0]?.name || 'Mathematics',
    dueDate: '2027-01-10',
  });

  const [submitTarget, setSubmitTarget] = useState<Assignment | null>(null);
  const [responseText, setResponseText] = useState('');

  const [inspectTarget, setInspectTarget] = useState<Assignment | null>(null);
  const [reviewRemarks, setReviewRemarks] = useState<Record<string, string>>({});
  const [deleting, setDeleting] = useState<Assignment | null>(null);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.description.trim()) return;
    addAssignment({
      ...form,
      teacherId: teacher?.id || state.teachers[0]?.id || 't-1',
    });
    setCreateOpen(false);
    setForm({
      title: '',
      description: '',
      classId: allowedClasses[0]?.id || 'c-10a',
      subjectName: teacher?.subjects[0] || state.subjects[0]?.name || 'Mathematics',
      dueDate: '2027-01-10',
    });
  };

  const handleSubmitResponse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!submitTarget || !responseText.trim()) return;
    submitAssignment(submitTarget.id, linkedStudent.id, responseText.trim());
    setSubmitTarget(null);
    setResponseText('');
  };

  const handleReview = (sub: AssignmentSubmission) => {
    const text = (reviewRemarks[sub.id] ?? sub.teacherRemarks ?? '').trim();
    reviewSubmission(sub.id, text || 'Reviewed and accepted.');
  };

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Homework & Assignments"
        subtitle={
          isStaff
            ? 'Publish class assignments, track student submissions, and post feedback'
            : `Assignments and submission status for ${linkedStudent.name}`
        }
        actions={
          isStaff ? (
            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-white bg-[#187A45] hover:bg-[#126136] rounded-lg whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              New Assignment
            </button>
          ) : undefined
        }
      />

      {visibleAssignments.length === 0 ? (
        <EmptyState
          icon={<BookOpenCheck className="w-6 h-6" />}
          title="No assignments yet"
          description="Assignments posted for your classes will appear here."
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {visibleAssignments.map((asg) => {
            const cls = state.classes.find((c) => c.id === asg.classId);
            const author = state.teachers.find((t) => t.id === asg.teacherId);
            const asgSubs = state.submissions.filter((s) => s.assignmentId === asg.id);
            const mySub = asgSubs.find((s) => s.studentId === linkedStudent.id);
            const classCount = state.students.filter((s) => s.classId === asg.classId).length;
            const reviewedCount = asgSubs.filter((s) => s.status === 'Reviewed').length;

            return (
              <div
                key={asg.id}
                className="bg-white rounded-xl border border-[#E5E8EC] p-5 flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-[#187A45]">
                        {asg.subjectName} · {cls?.label}
                      </p>
                      <h3 className="text-base font-bold text-[#202B36] mt-0.5">{asg.title}</h3>
                    </div>
                    {isStaff ? (
                      <span className="text-xs font-mono font-semibold text-[#5A6875] whitespace-nowrap shrink-0">
                        {asgSubs.length}/{classCount} turned in
                      </span>
                    ) : (
                      <StatusBadge status={mySub?.status ?? 'Pending'} />
                    )}
                  </div>

                  <p className="text-sm text-[#4A5568] mt-2.5 leading-relaxed">
                    {asg.description}
                  </p>

                  {!isStaff && mySub && (
                    <div className="mt-3 p-3 rounded-lg bg-[#FAFBFD] border border-[#E5E8EC] text-xs space-y-1.5">
                      <p className="font-semibold text-[#202B36]">
                        Submitted response ({formatRelativeTime(mySub.submittedAt)}):
                      </p>
                      <p className="text-[#4A5568]">{mySub.responseText}</p>
                      {mySub.teacherRemarks && (
                        <p className="pt-1.5 border-t border-[#E5E8EC] text-[#187A45] font-medium">
                          Teacher Remark: "{mySub.teacherRemarks}"
                        </p>
                      )}
                    </div>
                  )}
                </div>

                <div className="pt-3 border-t border-[#F0F2F5] flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="text-[#6B7785]">
                    {author?.name || 'Faculty'} · Due {formatDisplayDate(asg.dueDate)}
                  </span>

                  <div className="flex items-center gap-2">
                    {isStaff ? (
                      <>
                        <button
                          type="button"
                          onClick={() => setInspectTarget(asg)}
                          className="px-3 py-1.5 font-semibold text-[#187A45] bg-[#E9F5EC] hover:bg-[#D5ECDC] rounded-lg whitespace-nowrap"
                        >
                          Review ({reviewedCount}/{asgSubs.length})
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleting(asg)}
                          className="w-8 h-8 rounded-lg flex items-center justify-center text-[#5A6875] hover:bg-[#FDECEC] hover:text-[#B42318]"
                          aria-label="Delete assignment"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </>
                    ) : isStudent ? (
                      <button
                        type="button"
                        onClick={() => {
                          setSubmitTarget(asg);
                          setResponseText(mySub?.responseText || '');
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 font-semibold text-white bg-[#187A45] hover:bg-[#126136] rounded-lg whitespace-nowrap"
                      >
                        <Send className="w-3 h-3" />
                        {mySub ? 'Update Response' : 'Submit Homework'}
                      </button>
                    ) : null}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create Assignment Modal */}
      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Create Assignment" size="md">
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#202B36] mb-1">Assignment Title *</label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. Trigonometry Worksheet 3"
              className="w-full px-3 py-2 text-sm border border-[#E5E8EC] rounded-lg"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#202B36] mb-1">Class</label>
              <select
                value={form.classId}
                onChange={(e) => setForm({ ...form, classId: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-[#E5E8EC] rounded-lg bg-white"
              >
                {allowedClasses.map((c) => (
                  <option key={c.id} value={c.id}>{c.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#202B36] mb-1">Subject</label>
              <select
                value={form.subjectName}
                onChange={(e) => setForm({ ...form, subjectName: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-[#E5E8EC] rounded-lg bg-white"
              >
                {state.subjects.map((s) => (
                  <option key={s.id} value={s.name}>{s.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#202B36] mb-1">Due Date</label>
              <input
                type="date"
                value={form.dueDate}
                onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-[#E5E8EC] rounded-lg"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#202B36] mb-1">Instructions / Description *</label>
            <textarea
              required
              rows={4}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-[#E5E8EC] rounded-lg"
              placeholder="Provide clear homework instructions and submission expectations..."
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setCreateOpen(false)} className="px-4 py-2 text-sm bg-[#F1F4F7] rounded-lg">
              Cancel
            </button>
            <button type="submit" className="px-4 py-2 text-sm font-semibold text-white bg-[#187A45] rounded-lg">
              Publish Assignment
            </button>
          </div>
        </form>
      </Modal>

      {/* Student Submission Modal */}
      <Modal
        open={Boolean(submitTarget)}
        onClose={() => setSubmitTarget(null)}
        title="Submit Homework Response"
        subtitle={submitTarget?.title}
        size="md"
      >
        <form onSubmit={handleSubmitResponse} className="space-y-4">
          <p className="text-xs text-[#5A6875] bg-[#FAFBFD] p-3 rounded-lg border border-[#E5E8EC]">
            {submitTarget?.description}
          </p>
          <div>
            <label className="block text-xs font-semibold text-[#202B36] mb-1">Your Answer / Response *</label>
            <textarea
              required
              rows={5}
              value={responseText}
              onChange={(e) => setResponseText(e.target.value)}
              placeholder="Type your completed homework response here..."
              className="w-full px-3 py-2 text-sm border border-[#E5E8EC] rounded-lg"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setSubmitTarget(null)} className="px-4 py-2 text-sm bg-[#F1F4F7] rounded-lg">
              Cancel
            </button>
            <button type="submit" className="px-4 py-2 text-sm font-semibold text-white bg-[#187A45] rounded-lg">
              Submit Response
            </button>
          </div>
        </form>
      </Modal>

      {/* Teacher Review Modal */}
      <Modal
        open={Boolean(inspectTarget)}
        onClose={() => setInspectTarget(null)}
        title="Review Submissions"
        subtitle={inspectTarget?.title}
        size="lg"
      >
        {inspectTarget && (
          <div className="space-y-4">
            {state.submissions.filter((s) => s.assignmentId === inspectTarget.id).length === 0 ? (
              <p className="text-sm text-[#6B7785] py-6 text-center">
                No student submissions received yet for this assignment.
              </p>
            ) : (
              state.submissions
                .filter((s) => s.assignmentId === inspectTarget.id)
                .map((sub) => {
                  const st = state.students.find((x) => x.id === sub.studentId);
                  return (
                    <div key={sub.id} className="p-4 rounded-xl border border-[#E5E8EC] space-y-3">
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5">
                          <Avatar name={st?.name || 'Student'} src={st?.avatarUrl} size="sm" />
                          <div>
                            <p className="text-sm font-semibold text-[#202B36]">{st?.name}</p>
                            <p className="text-[11px] text-[#6B7785]">
                              Submitted {formatRelativeTime(sub.submittedAt)}
                            </p>
                          </div>
                        </div>
                        <StatusBadge status={sub.status} />
                      </div>
                      <p className="text-sm text-[#4A5568] bg-[#FAFBFD] p-3 rounded-lg">
                        {sub.responseText}
                      </p>
                      <div className="flex flex-col sm:flex-row gap-2">
                        <input
                          type="text"
                          value={reviewRemarks[sub.id] ?? sub.teacherRemarks ?? ''}
                          onChange={(e) =>
                            setReviewRemarks((prev) => ({ ...prev, [sub.id]: e.target.value }))
                          }
                          placeholder="Add teacher remark..."
                          className="flex-1 px-3 py-2 text-xs border border-[#E5E8EC] rounded-lg"
                        />
                        <button
                          type="button"
                          onClick={() => handleReview(sub)}
                          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#187A45] hover:bg-[#126136] rounded-lg whitespace-nowrap"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          {sub.status === 'Reviewed' ? 'Update Remark' : 'Mark Reviewed'}
                        </button>
                      </div>
                    </div>
                  );
                })
            )}
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete Assignment"
        description={`Delete "${deleting?.title}" and all associated student submissions?`}
        onConfirm={() => deleting && deleteAssignment(deleting.id)}
        onCancel={() => setDeleting(null)}
      />
    </div>
  );
};
