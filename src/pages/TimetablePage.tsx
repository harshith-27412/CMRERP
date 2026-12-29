import React, { useMemo, useState } from 'react';
import { CalendarClock, Edit2, Plus, Trash2 } from 'lucide-react';
import { useERP } from '../context/ERPContext';
import { DEMO_DAYS_MAP, TODAY_STR } from '../data/seedData';
import { TimetableEntry } from '../types/erp';
import { formatDisplayDate } from '../services/storage';
import { Modal, SectionHeader } from '../components/common/UI';

export const TimetablePage: React.FC = () => {
  const { state, currentUser, upsertTimetableEntry, addSubstitution, deleteSubstitution } = useERP();
  const isAdmin = currentUser?.role === 'admin';
  const isTeacher = currentUser?.role === 'teacher';

  const linkedTeacher = state.teachers.find((t) => t.id === currentUser?.linkedTeacherId);
  const linkedStudent = state.students.find((s) => s.id === currentUser?.linkedStudentId);

  const defaultClassId =
    (currentUser?.role === 'student' || currentUser?.role === 'parent') && linkedStudent
      ? linkedStudent.classId
      : isTeacher && linkedTeacher?.assignedClassIds[0]
      ? linkedTeacher.assignedClassIds[0]
      : state.classes[0]?.id || 'c-10a';

  const [selectedClassId, setSelectedClassId] = useState(defaultClassId);
  const [viewMode, setViewMode] = useState<'weekly' | 'today' | 'substitutions'>('weekly');

  const todayName = useMemo(() => {
    const idx = new Date().getDay();
    return idx === 0 ? 'Monday' : DEMO_DAYS_MAP[idx - 1] || 'Monday';
  }, []);

  const [editingSlot, setEditingSlot] = useState<{
    day: TimetableEntry['day'];
    periodNo: number;
    subjectName: string;
    teacherId: string;
    room: string;
  } | null>(null);

  const [subModalOpen, setSubModalOpen] = useState(false);
  const [subForm, setSubForm] = useState({
    date: TODAY_STR,
    classId: selectedClassId,
    periodNo: 1,
    originalTeacherId: state.teachers[0]?.id || 't-1',
    substituteTeacherId: state.teachers[1]?.id || 't-2',
    subjectName: 'Mathematics',
    reason: 'Faculty leave',
  });

  const handleSaveSlot = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSlot) return;
    upsertTimetableEntry({
      classId: selectedClassId,
      day: editingSlot.day,
      periodNo: editingSlot.periodNo,
      subjectName: editingSlot.subjectName,
      teacherId: editingSlot.teacherId,
      room: editingSlot.room,
    });
    setEditingSlot(null);
  };

  const handleAddSub = (e: React.FormEvent) => {
    e.preventDefault();
    addSubstitution(subForm);
    setSubModalOpen(false);
  };

  const todayEntries = useMemo(() => {
    if (isTeacher && linkedTeacher) {
      return state.timetable
        .filter((t) => t.teacherId === linkedTeacher.id && t.day === todayName)
        .sort((a, b) => a.periodNo - b.periodNo);
    }
    return state.timetable
      .filter((t) => t.classId === selectedClassId && t.day === todayName)
      .sort((a, b) => a.periodNo - b.periodNo);
  }, [state.timetable, isTeacher, linkedTeacher, selectedClassId, todayName]);

  const canSwitchClass = isAdmin || isTeacher;

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Timetable & Schedules"
        subtitle={
          isTeacher
            ? `Weekly schedule & today's periods for ${linkedTeacher?.name}`
            : `Weekly class timetable for ${state.classes.find((c) => c.id === selectedClassId)?.label}`
        }
        actions={
          <>
            <div className="inline-flex p-1 bg-[#EDF0F3] rounded-lg">
              <button
                type="button"
                onClick={() => setViewMode('weekly')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                  viewMode === 'weekly' ? 'bg-white text-[#202B36] shadow-xs' : 'text-[#5A6875]'
                }`}
              >
                Weekly Grid
              </button>
              <button
                type="button"
                onClick={() => setViewMode('today')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                  viewMode === 'today' ? 'bg-white text-[#202B36] shadow-xs' : 'text-[#5A6875]'
                }`}
              >
                Today ({todayName})
              </button>
              {(isAdmin || isTeacher) && (
                <button
                  type="button"
                  onClick={() => setViewMode('substitutions')}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                    viewMode === 'substitutions' ? 'bg-white text-[#202B36] shadow-xs' : 'text-[#5A6875]'
                  }`}
                >
                  Substitutions
                </button>
              )}
            </div>
            {isAdmin && (
              <button
                type="button"
                onClick={() => setSubModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#187A45] hover:bg-[#126136] rounded-lg whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Substitution
              </button>
            )}
          </>
        }
      />

      {canSwitchClass && viewMode === 'weekly' && (
        <div className="bg-white rounded-xl border border-[#E5E8EC] p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <label htmlFor="tt-class" className="text-xs font-semibold text-[#202B36]">Class:</label>
            <select
              id="tt-class"
              value={selectedClassId}
              onChange={(e) => setSelectedClassId(e.target.value)}
              className="px-3 py-1.5 text-sm border border-[#E5E8EC] rounded-lg bg-white"
            >
              {state.classes.map((c) => (
                <option key={c.id} value={c.id}>{c.label}</option>
              ))}
            </select>
          </div>
          {isAdmin && (
            <p className="text-xs text-[#6B7785]">Click any period cell to edit subject, teacher, or room.</p>
          )}
        </div>
      )}

      {viewMode === 'weekly' && (
        <div className="bg-white rounded-xl border border-[#E5E8EC] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs min-w-[880px]">
              <thead>
                <tr className="border-b border-[#E5E8EC] bg-[#FAFBFD] text-[#5A6875]">
                  <th className="py-3 px-3 text-left font-semibold w-28">Period / Time</th>
                  {DEMO_DAYS_MAP.map((day) => (
                    <th
                      key={day}
                      className={`py-3 px-3 text-left font-semibold ${
                        day === todayName ? 'text-[#187A45] bg-[#E9F5EC]/60' : ''
                      }`}
                    >
                      {day}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0F2F5]">
                {state.timetablePeriods.map((period) => {
                  if (period.isBreak) {
                    return (
                      <tr key={period.label} className="bg-[#FFF2E4]/65">
                        <td className="py-2 px-3 font-mono font-semibold text-[#B85D09]">
                          {period.startTime}–{period.endTime}
                        </td>
                        <td
                          colSpan={6}
                          className="py-2 px-3 text-center font-semibold text-[#B85D09] tracking-wide"
                        >
                          {period.label}
                        </td>
                      </tr>
                    );
                  }

                  return (
                    <tr key={period.periodNo}>
                      <td className="py-3 px-3 align-top border-r border-[#F0F2F5]">
                        <p className="font-semibold text-[#202B36]">{period.label}</p>
                        <p className="font-mono text-[11px] text-[#6B7785] mt-0.5">
                          {period.startTime}–{period.endTime}
                        </p>
                      </td>
                      {DEMO_DAYS_MAP.map((day) => {
                        const slot = state.timetable.find(
                          (t) =>
                            t.classId === selectedClassId &&
                            t.day === day &&
                            t.periodNo === period.periodNo
                        );
                        const teacher = state.teachers.find((tr) => tr.id === slot?.teacherId);
                        if (!slot) {
                          return (
                            <td key={day} className="py-3 px-3 text-[#A0AEC0] text-center align-middle">
                              —
                            </td>
                          );
                        }
                        return (
                          <td
                            key={day}
                            className={`p-2 align-top ${day === todayName ? 'bg-[#E9F5EC]/25' : ''}`}
                          >
                            <button
                              type="button"
                              disabled={!isAdmin}
                              onClick={() =>
                                isAdmin &&
                                setEditingSlot({
                                  day,
                                  periodNo: period.periodNo,
                                  subjectName: slot.subjectName,
                                  teacherId: slot.teacherId,
                                  room: slot.room,
                                })
                              }
                              className={`w-full text-left p-2.5 rounded-lg border border-transparent transition-colors ${
                                isAdmin ? 'hover:border-[#CBD2D9] hover:bg-[#F7F8FA] cursor-pointer group' : 'cursor-default'
                              }`}
                            >
                              <div className="flex items-start justify-between gap-1">
                                <p className="font-semibold text-[#202B36] leading-tight">
                                  {slot.subjectName}
                                </p>
                                {isAdmin && (
                                  <Edit2 className="w-3 h-3 text-[#8792A2] opacity-0 group-hover:opacity-100 shrink-0" />
                                )}
                              </div>
                              <p className="text-[11px] text-[#5A6875] mt-1 truncate">
                                {teacher?.name || 'TBA'}
                              </p>
                              <p className="text-[10px] font-mono text-[#6B7785] mt-0.5">
                                Rm {slot.room}
                              </p>
                            </button>
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {viewMode === 'today' && (
        <div className="bg-white rounded-xl border border-[#E5E8EC] divide-y divide-[#F0F2F5]">
          {todayEntries.length === 0 ? (
            <div className="p-10 text-center text-sm text-[#6B7785]">
              <CalendarClock className="w-8 h-8 mx-auto mb-2 text-[#8792A2]" />
              No classes scheduled for {todayName}.
            </div>
          ) : (
            todayEntries.map((slot) => {
              const pt = state.timetablePeriods.find((p) => p.periodNo === slot.periodNo);
              const t = state.teachers.find((tr) => tr.id === slot.teacherId);
              const cls = state.classes.find((c) => c.id === slot.classId);
              return (
                <div key={slot.id} className="p-4 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <span className="text-xs font-mono font-semibold text-[#187A45] bg-[#E9F5EC] px-3 py-1.5 rounded-lg whitespace-nowrap">
                      P{slot.periodNo} · {pt?.startTime}–{pt?.endTime}
                    </span>
                    <div>
                      <p className="text-sm font-bold text-[#202B36]">{slot.subjectName}</p>
                      <p className="text-xs text-[#5A6875]">
                        {cls?.label} · {t?.name}
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-mono text-[#5A6875]">Room {slot.room}</span>
                </div>
              );
            })
          )}
        </div>
      )}

      {viewMode === 'substitutions' && (
        <div className="bg-white rounded-xl border border-[#E5E8EC] overflow-hidden">
          {state.substitutions.length === 0 ? (
            <p className="p-8 text-sm text-[#6B7785] text-center">No teacher substitutions scheduled.</p>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#E5E8EC] bg-[#FAFBFD] text-xs text-[#5A6875]">
                  <th className="py-3 px-4 text-left font-semibold">Date</th>
                  <th className="py-3 px-4 text-left font-semibold">Class & Period</th>
                  <th className="py-3 px-4 text-left font-semibold">Subject</th>
                  <th className="py-3 px-4 text-left font-semibold">Original Teacher</th>
                  <th className="py-3 px-4 text-left font-semibold">Substitute</th>
                  <th className="py-3 px-4 text-left font-semibold">Reason</th>
                  {isAdmin && <th className="py-3 px-4 text-right font-semibold">Action</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0F2F5]">
                {state.substitutions.map((s) => {
                  const cls = state.classes.find((c) => c.id === s.classId);
                  const orig = state.teachers.find((t) => t.id === s.originalTeacherId);
                  const sub = state.teachers.find((t) => t.id === s.substituteTeacherId);
                  return (
                    <tr key={s.id}>
                      <td className="py-3 px-4 font-mono text-xs">{formatDisplayDate(s.date)}</td>
                      <td className="py-3 px-4 font-medium">{cls?.label} · P{s.periodNo}</td>
                      <td className="py-3 px-4">{s.subjectName}</td>
                      <td className="py-3 px-4 text-[#5A6875]">{orig?.name}</td>
                      <td className="py-3 px-4 font-semibold text-[#187A45]">{sub?.name}</td>
                      <td className="py-3 px-4 text-xs text-[#6B7785]">{s.reason}</td>
                      {isAdmin && (
                        <td className="py-3 px-4 text-right">
                          <button
                            type="button"
                            onClick={() => deleteSubstitution(s.id)}
                            className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-[#5A6875] hover:bg-[#FDECEC] hover:text-[#B42318]"
                            aria-label="Remove substitution"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* Edit Slot Modal */}
      <Modal
        open={Boolean(editingSlot)}
        onClose={() => setEditingSlot(null)}
        title={editingSlot ? `Edit ${editingSlot.day} · Period ${editingSlot.periodNo}` : ''}
        size="sm"
      >
        {editingSlot && (
          <form onSubmit={handleSaveSlot} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#202B36] mb-1">Subject</label>
              <select
                value={editingSlot.subjectName}
                onChange={(e) => setEditingSlot({ ...editingSlot, subjectName: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-[#E5E8EC] rounded-lg bg-white"
              >
                {state.subjects.map((sub) => (
                  <option key={sub.id} value={sub.name}>{sub.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#202B36] mb-1">Teacher</label>
              <select
                value={editingSlot.teacherId}
                onChange={(e) => setEditingSlot({ ...editingSlot, teacherId: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-[#E5E8EC] rounded-lg bg-white"
              >
                {state.teachers.map((t) => (
                  <option key={t.id} value={t.id}>{t.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#202B36] mb-1">Room</label>
              <input
                type="text"
                value={editingSlot.room}
                onChange={(e) => setEditingSlot({ ...editingSlot, room: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-[#E5E8EC] rounded-lg"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setEditingSlot(null)} className="px-4 py-2 text-sm bg-[#F1F4F7] rounded-lg">
                Cancel
              </button>
              <button type="submit" className="px-4 py-2 text-sm font-semibold text-white bg-[#187A45] rounded-lg">
                Save Period
              </button>
            </div>
          </form>
        )}
      </Modal>

      {/* Substitution Modal */}
      <Modal open={subModalOpen} onClose={() => setSubModalOpen(false)} title="Assign Teacher Substitution" size="md">
        <form onSubmit={handleAddSub} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#202B36] mb-1">Date</label>
              <input
                type="date"
                value={subForm.date}
                onChange={(e) => setSubForm({ ...subForm, date: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-[#E5E8EC] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#202B36] mb-1">Period</label>
              <select
                value={subForm.periodNo}
                onChange={(e) => setSubForm({ ...subForm, periodNo: Number(e.target.value) })}
                className="w-full px-3 py-2 text-sm border border-[#E5E8EC] rounded-lg bg-white"
              >
                {[1, 2, 3, 4, 5, 6, 7].map((p) => (
                  <option key={p} value={p}>Period {p}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#202B36] mb-1">Class</label>
              <select
                value={subForm.classId}
                onChange={(e) => setSubForm({ ...subForm, classId: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-[#E5E8EC] rounded-lg bg-white"
              >
                {state.classes.map((c) => (
                  <option key={c.id} value={c.id}>{c.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#202B36] mb-1">Subject</label>
              <select
                value={subForm.subjectName}
                onChange={(e) => setSubForm({ ...subForm, subjectName: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-[#E5E8EC] rounded-lg bg-white"
              >
                {state.subjects.map((s) => (
                  <option key={s.id} value={s.name}>{s.name}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#202B36] mb-1">Original Teacher</label>
              <select
                value={subForm.originalTeacherId}
                onChange={(e) => setSubForm({ ...subForm, originalTeacherId: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-[#E5E8EC] rounded-lg bg-white"
              >
                {state.teachers.map((t) => (
                  <option key={t.id} value={t.id}>{t.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#202B36] mb-1">Substitute Teacher</label>
              <select
                value={subForm.substituteTeacherId}
                onChange={(e) => setSubForm({ ...subForm, substituteTeacherId: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-[#E5E8EC] rounded-lg bg-white"
              >
                {state.teachers.map((t) => (
                  <option key={t.id} value={t.id}>{t.name}</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#202B36] mb-1">Reason</label>
            <input
              type="text"
              value={subForm.reason}
              onChange={(e) => setSubForm({ ...subForm, reason: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-[#E5E8EC] rounded-lg"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setSubModalOpen(false)} className="px-4 py-2 text-sm bg-[#F1F4F7] rounded-lg">
              Cancel
            </button>
            <button type="submit" className="px-4 py-2 text-sm font-semibold text-white bg-[#187A45] rounded-lg">
              Schedule Substitution
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
