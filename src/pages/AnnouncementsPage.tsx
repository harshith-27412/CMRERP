import React, { useMemo, useState } from 'react';
import { CalendarDays, Megaphone, Plus, Trash2 } from 'lucide-react';
import { useERP } from '../context/ERPContext';
import { Announcement, AnnouncementAudience, AnnouncementCategory } from '../types/erp';
import { formatDisplayDate, formatRelativeTime } from '../services/storage';
import { ConfirmDialog, EmptyState, Modal, SectionHeader } from '../components/common/UI';

export const AnnouncementsPage: React.FC = () => {
  const { state, currentUser, addAnnouncement, deleteAnnouncement } = useERP();
  const canPost = currentUser?.role === 'admin' || currentUser?.role === 'teacher';
  const isAdmin = currentUser?.role === 'admin';

  const [catFilter, setCatFilter] = useState<'all' | AnnouncementCategory>('all');
  const [createOpen, setCreateOpen] = useState(false);
  const [deleting, setDeleting] = useState<Announcement | null>(null);

  const [form, setForm] = useState({
    title: '',
    content: '',
    category: (isAdmin ? 'Notice' : 'Class Update') as AnnouncementCategory,
    audience: (isAdmin ? 'All' : 'Students') as AnnouncementAudience,
    classId: '',
    eventDate: '',
  });

  const visible = useMemo(() => {
    return state.announcements
      .filter((a) => {
        if (isAdmin) return true;
        if (a.audience === 'All') return true;
        if (currentUser?.role === 'teacher') return a.audience === 'Teachers' || a.authorName === currentUser.name;
        if (currentUser?.role === 'student') return a.audience === 'Students';
        if (currentUser?.role === 'parent') return a.audience === 'Parents' || a.audience === 'Students';
        return false;
      })
      .filter((a) => (catFilter === 'all' ? true : a.category === catFilter));
  }, [state.announcements, isAdmin, currentUser, catFilter]);

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.content.trim()) return;
    addAnnouncement({
      title: form.title.trim(),
      content: form.content.trim(),
      category: form.category,
      audience: form.audience,
      classId: form.classId || undefined,
      eventDate: form.eventDate || undefined,
    });
    setCreateOpen(false);
    setForm({
      title: '',
      content: '',
      category: isAdmin ? 'Notice' : 'Class Update',
      audience: isAdmin ? 'All' : 'Students',
      classId: '',
      eventDate: '',
    });
  };

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Announcements & Notifications"
        subtitle="School notices, examination schedules, holidays, and upcoming campus events"
        actions={
          canPost ? (
            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-white bg-[#187A45] hover:bg-[#126136] rounded-lg whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              Publish Announcement
            </button>
          ) : undefined
        }
      />

      {/* Category filter bar */}
      <div className="flex flex-wrap gap-1.5">
        {(['all', 'Notice', 'Event', 'Exam', 'Holiday', 'Class Update'] as const).map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCatFilter(cat)}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap ${
              catFilter === cat
                ? 'bg-[#E9F5EC] border-[#187A45] text-[#187A45]'
                : 'bg-white border-[#E5E8EC] text-[#5A6875] hover:text-[#202B36]'
            }`}
          >
            {cat === 'all' ? 'All Updates' : cat}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <EmptyState
          icon={<Megaphone className="w-6 h-6" />}
          title="No announcements found"
          description="Try selecting a different category filter."
        />
      ) : (
        <div className="space-y-3">
          {visible.map((ann) => {
            const cls = ann.classId ? state.classes.find((c) => c.id === ann.classId) : null;
            const canDelete = isAdmin || ann.authorName === currentUser?.name;
            return (
              <article
                key={ann.id}
                className="bg-white rounded-xl border border-[#E5E8EC] p-5"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-[#5A6875]">
                      <span className={ann.category === 'Exam' || ann.category === 'Holiday' ? 'text-[#B85D09] font-semibold' : 'text-[#187A45] font-semibold'}>
                        {ann.category}
                      </span>
                      {' · '}
                      <span>Audience: {ann.audience}</span>
                      {cls ? ` · ${cls.label}` : ''}
                      {' · '}
                      <span>{formatRelativeTime(ann.createdAt)}</span>
                    </p>
                    <h3 className="mt-1 text-base font-bold text-[#202B36]">{ann.title}</h3>
                  </div>

                  {canDelete && (
                    <button
                      type="button"
                      onClick={() => setDeleting(ann)}
                      className="w-8 h-8 rounded-lg flex items-center justify-center text-[#6B7785] hover:bg-[#FDECEC] hover:text-[#B42318] shrink-0"
                      aria-label={`Delete ${ann.title}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>

                <p className="mt-2.5 text-sm text-[#4A5568] leading-relaxed max-w-4xl">
                  {ann.content}
                </p>

                <div className="mt-4 pt-3 border-t border-[#F0F2F5] flex flex-wrap items-center justify-between gap-2 text-xs text-[#6B7785]">
                  <span>Published by {ann.authorName}</span>
                  {ann.eventDate && (
                    <span className="inline-flex items-center gap-1.5 font-mono font-medium text-[#B85D09]">
                      <CalendarDays className="w-3.5 h-3.5" />
                      Date: {formatDisplayDate(ann.eventDate)}
                    </span>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Publish Announcement" size="md">
        <form onSubmit={handlePublish} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#202B36] mb-1">Title *</label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. Parent-Teacher Conference Schedule"
              className="w-full px-3 py-2 text-sm border border-[#E5E8EC] rounded-lg"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#202B36] mb-1">Category</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value as AnnouncementCategory })}
                className="w-full px-3 py-2 text-sm border border-[#E5E8EC] rounded-lg bg-white"
              >
                <option value="Notice">Notice</option>
                <option value="Event">Event</option>
                <option value="Exam">Exam</option>
                <option value="Holiday">Holiday</option>
                <option value="Class Update">Class Update</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#202B36] mb-1">Audience</label>
              <select
                value={form.audience}
                onChange={(e) => setForm({ ...form, audience: e.target.value as AnnouncementAudience })}
                className="w-full px-3 py-2 text-sm border border-[#E5E8EC] rounded-lg bg-white"
              >
                <option value="All">All</option>
                <option value="Students">Students</option>
                <option value="Parents">Parents</option>
                <option value="Teachers">Teachers</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#202B36] mb-1">Event / Notice Date</label>
              <input
                type="date"
                value={form.eventDate}
                onChange={(e) => setForm({ ...form, eventDate: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-[#E5E8EC] rounded-lg"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#202B36] mb-1">Class (Optional)</label>
            <select
              value={form.classId}
              onChange={(e) => setForm({ ...form, classId: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-[#E5E8EC] rounded-lg bg-white"
            >
              <option value="">All Classes (School-Wide)</option>
              {state.classes.map((c) => (
                <option key={c.id} value={c.id}>{c.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#202B36] mb-1">Message Content *</label>
            <textarea
              required
              rows={4}
              value={form.content}
              onChange={(e) => setForm({ ...form, content: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-[#E5E8EC] rounded-lg"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setCreateOpen(false)} className="px-4 py-2 text-sm bg-[#F1F4F7] rounded-lg">
              Cancel
            </button>
            <button type="submit" className="px-4 py-2 text-sm font-semibold text-white bg-[#187A45] rounded-lg">
              Publish
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete Announcement"
        description={`Delete "${deleting?.title}" from the announcement feed?`}
        onConfirm={() => deleting && deleteAnnouncement(deleting.id)}
        onCancel={() => setDeleting(null)}
      />
    </div>
  );
};
