import React, { useRef, useState } from 'react';
import { Database, RotateCcw, Save, Upload } from 'lucide-react';
import { useERP } from '../context/ERPContext';
import { CMRLogo, ConfirmDialog, SectionHeader } from '../components/common/UI';

export const SettingsPage: React.FC = () => {
  const { state, updateSettings, resetDemoData, notify } = useERP();
  const [form, setForm] = useState(state.settings);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1.5 * 1024 * 1024) {
      notify('Please choose an image smaller than 1.5 MB', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      setForm((prev) => ({ ...prev, logoDataUrl: dataUrl }));
      notify('Logo preview updated — click Save Settings to apply');
    };
    reader.readAsDataURL(file);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    updateSettings(form);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <SectionHeader
        title="School Settings & Branding"
        subtitle="Configure school details, official crest logo, and demonstration storage"
      />

      <form onSubmit={handleSave} className="bg-white rounded-xl border border-[#E5E8EC] p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center gap-5 pb-5 border-b border-[#E5E8EC]">
          <CMRLogo size={72} logoDataUrl={form.logoDataUrl} />
          <div>
            <h3 className="text-sm font-bold text-[#202B36]">Official School Logo</h3>
            <p className="text-xs text-[#6B7785] mt-0.5">
              Currently displaying the official CMR School(kundanpally) logo. You can upload a different PNG or SVG image to update the sidebar, login page, welcome screen, report cards, and fee receipts.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                onChange={handleLogoUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#187A45] bg-[#E9F5EC] hover:bg-[#D5ECDC] rounded-lg"
              >
                <Upload className="w-3.5 h-3.5" />
                Upload Logo
              </button>
              {form.logoDataUrl && (
                <button
                  type="button"
                  onClick={() => setForm((prev) => ({ ...prev, logoDataUrl: undefined }))}
                  className="px-3 py-1.5 text-xs font-semibold text-[#5A6875] bg-[#F1F4F7] hover:bg-[#E5E8EC] rounded-lg"
                >
                  Restore Default Crest
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#202B36] mb-1">School Name *</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-[#E5E8EC] rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#202B36] mb-1">Academic Year</label>
            <input
              type="text"
              value={form.academicYear}
              onChange={(e) => setForm({ ...form, academicYear: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-[#E5E8EC] rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#202B36] mb-1">Motto</label>
            <input
              type="text"
              value={form.motto}
              onChange={(e) => setForm({ ...form, motto: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-[#E5E8EC] rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#202B36] mb-1">Principal Name</label>
            <input
              type="text"
              value={form.principalName}
              onChange={(e) => setForm({ ...form, principalName: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-[#E5E8EC] rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#202B36] mb-1">Affiliation Details</label>
            <input
              type="text"
              value={form.affiliation}
              onChange={(e) => setForm({ ...form, affiliation: e.target.value })}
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
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-[#202B36] mb-1">Campus Address</label>
            <input
              type="text"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-[#E5E8EC] rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#202B36] mb-1">Office Email</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-[#E5E8EC] rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#202B36] mb-1">Website</label>
            <input
              type="text"
              value={form.website}
              onChange={(e) => setForm({ ...form, website: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-[#E5E8EC] rounded-lg"
            />
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#187A45] hover:bg-[#126136] rounded-lg"
          >
            <Save className="w-4 h-4" />
            Save Settings
          </button>
        </div>
      </form>

      {/* Architecture & Demo Storage */}
      <div className="bg-white rounded-xl border border-[#E5E8EC] p-6 space-y-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-lg bg-[#FFF2E4] text-[#D97614] flex items-center justify-center shrink-0">
            <Database className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-[#202B36]">Storage & Future Cloud Integration</h3>
            <p className="text-xs text-[#5A6875] mt-1 leading-relaxed">
              This prototype stores all fictional demonstration records in browser <code className="font-mono text-[#202B36]">localStorage</code> via a dedicated repository layer (<code className="font-mono text-[#202B36]">src/services/storage.ts</code>). When moving to production, replace the repository functions and simulated auth calls with Firebase Authentication & Firestore or Supabase for multi-user access and real-time sync.
            </p>
          </div>
        </div>

        <div className="pt-4 border-t border-[#F0F2F5] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <p className="text-xs text-[#6B7785]">
            Restore all students, teachers, marks, attendance, fees, and announcements to initial demo values.
          </p>
          <button
            type="button"
            onClick={() => setResetConfirmOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#B42318] bg-[#FDECEC] hover:bg-[#FAD6D4] rounded-lg whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Demo Data
          </button>
        </div>
      </div>

      <ConfirmDialog
        open={resetConfirmOpen}
        title="Reset Demonstration Data"
        description="This will restore all records in your browser to the original fictional CMR School(kundanpally) dataset. Any unsaved demo changes will be replaced."
        confirmLabel="Reset Data"
        onConfirm={resetDemoData}
        onCancel={() => setResetConfirmOpen(false)}
      />
    </div>
  );
};
