import React, { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Info,
  X,
} from 'lucide-react';
import { useERP } from '../../context/ERPContext';
import { AttendanceStatus, AssignmentStatus, FeeStatus, SchoolSettings } from '../../types/erp';

export const DEFAULT_CMR_LOGO = '/assets/aistudio/images_4c4008aa.png';

export const CMRLogo: React.FC<{
  size?: number;
  logoDataUrl?: string;
  className?: string;
}> = ({ size = 40, logoDataUrl, className = '' }) => {
  const [imgErr, setImgErr] = useState(false);
  const src = logoDataUrl || DEFAULT_CMR_LOGO;

  if (!imgErr) {
    return (
      <img
        src={src}
        alt="CMR School(kundanpally) logo"
        style={{ width: size, height: size }}
        className={`rounded-xl object-contain bg-white border border-[#E5E8EC] p-0.5 shrink-0 ${className}`}
        onError={() => setImgErr(true)}
        referrerPolicy="no-referrer"
      />
    );
  }

  return (
    <div
      style={{ width: size, height: size }}
      className={`rounded-xl cmr-gradient flex items-center justify-center text-white font-extrabold shrink-0 shadow-xs ${className}`}
      aria-label="CMR School(kundanpally) logo fallback"
    >
      <span style={{ fontSize: Math.max(10, Math.round(size * 0.28)) }}>CMR</span>
    </div>
  );
};

export const Avatar: React.FC<{
  name: string;
  src?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}> = ({ name, src, size = 'md', className = '' }) => {
  const [errored, setErrored] = useState(false);

  const initials = name
    .replace(/^(Dr\.|Mr\.|Mrs\.|Ms\.)\s+/i, '')
    .split(/\s+/)
    .slice(0, 2)
    .map((n) => n[0]?.toUpperCase() || '')
    .join('');

  const sizeClass = {
    xs: 'w-7 h-7 text-[11px]',
    sm: 'w-8 h-8 text-xs',
    md: 'w-10 h-10 text-sm',
    lg: 'w-14 h-14 text-base',
    xl: 'w-20 h-20 text-xl',
  }[size];

  const isGreen = name.length % 2 === 0;
  const fallbackBg = isGreen
    ? 'bg-[#E9F5EC] text-[#187A45]'
    : 'bg-[#FFF2E4] text-[#C4660B]';

  if (src && !errored) {
    return (
      <img
        src={src}
        alt={name}
        onError={() => setErrored(true)}
        referrerPolicy="no-referrer"
        className={`${sizeClass} rounded-full object-cover object-top shrink-0 border border-[#E5E8EC] bg-white ${className}`}
      />
    );
  }

  return (
    <div
      className={`${sizeClass} ${fallbackBg} rounded-full flex items-center justify-center font-semibold shrink-0 select-none ${className}`}
      aria-label={name}
    >
      {initials || 'CM'}
    </div>
  );
};

export const StatusBadge: React.FC<{
  status: AttendanceStatus | FeeStatus | AssignmentStatus | 'Active' | 'Promoted' | 'Inactive' | 'On Leave' | 'Scheduled' | 'Ongoing' | 'Completed';
}> = ({ status }) => {
  const map: Record<string, string> = {
    Present: 'bg-[#E9F5EC] text-[#146539]',
    Paid: 'bg-[#E9F5EC] text-[#146539]',
    Reviewed: 'bg-[#E9F5EC] text-[#146539]',
    Active: 'bg-[#E9F5EC] text-[#146539]',
    Completed: 'bg-[#E9F5EC] text-[#146539]',
    Promoted: 'bg-[#E9F5EC] text-[#146539]',
    Late: 'bg-[#FFF2E4] text-[#B85D09]',
    Pending: 'bg-[#FFF2E4] text-[#B85D09]',
    Submitted: 'bg-[#EAF2FB] text-[#1D4E89]',
    Scheduled: 'bg-[#EAF2FB] text-[#1D4E89]',
    Ongoing: 'bg-[#FFF2E4] text-[#B85D09]',
    'On Leave': 'bg-[#FFF2E4] text-[#B85D09]',
    Absent: 'bg-[#FDECEC] text-[#B42318]',
    Overdue: 'bg-[#FDECEC] text-[#B42318]',
    Inactive: 'bg-[#F1F3F5] text-[#5A6875]',
  };
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 ${
        map[status] || 'bg-[#F1F3F5] text-[#5A6875]'
      }`}
    >
      {status}
    </span>
  );
};

export const StatCard: React.FC<{
  label: string;
  value: string | number;
  sublabel?: string;
  icon: React.ReactNode;
  accent?: 'green' | 'orange' | 'neutral';
  onClick?: () => void;
}> = ({ label, value, sublabel, icon, accent = 'neutral', onClick }) => {
  const iconTone = {
    green: 'bg-[#E9F5EC] text-[#187A45]',
    orange: 'bg-[#FFF2E4] text-[#D97614]',
    neutral: 'bg-[#F1F4F7] text-[#334155]',
  }[accent];

  const Tag = onClick ? 'button' : 'div';
  return (
    <Tag
      onClick={onClick}
      type={onClick ? 'button' : undefined}
      className={`w-full text-left bg-white rounded-xl border border-[#E5E8EC] p-5 shadow-[0_1px_2px_rgba(32,43,54,0.03)] transition-all duration-150 ${
        onClick ? 'hover:border-[#CBD2D9] hover:shadow-[0_4px_12px_rgba(32,43,54,0.06)]' : ''
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-[#5A6875] truncate">{label}</p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-[#202B36] tabular-nums">
            {value}
          </p>
          {sublabel && (
            <p className="mt-1.5 text-xs text-[#6B7785] truncate">{sublabel}</p>
          )}
        </div>
        <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${iconTone}`}>
          {icon}
        </div>
      </div>
    </Tag>
  );
};

export const SectionHeader: React.FC<{
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
}> = ({ title, subtitle, actions }) => (
  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
    <div className="min-w-0">
      <h2 className="text-xl font-bold tracking-tight text-[#202B36]">{title}</h2>
      {subtitle && <p className="mt-0.5 text-sm text-[#5A6875]">{subtitle}</p>}
    </div>
    {actions && <div className="flex items-center flex-wrap gap-2.5 shrink-0">{actions}</div>}
  </div>
);

export const EmptyState: React.FC<{
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}> = ({ icon, title, description, action }) => (
  <div className="flex flex-col items-center justify-center text-center py-14 px-6 bg-white rounded-xl border border-[#E5E8EC]">
    <div className="w-12 h-12 rounded-xl bg-[#F1F4F7] text-[#5A6875] flex items-center justify-center mb-4">
      {icon}
    </div>
    <h3 className="text-base font-semibold text-[#202B36]">{title}</h3>
    <p className="mt-1.5 text-sm text-[#5A6875] max-w-md">{description}</p>
    {action && <div className="mt-5">{action}</div>}
  </div>
);

export const Modal: React.FC<{
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  children: React.ReactNode;
  printable?: boolean;
}> = ({ open, onClose, title, subtitle, size = 'md', children, printable = false }) => {
  if (!open) return null;

  const widthClass = {
    sm: 'max-w-md',
    md: 'max-w-xl',
    lg: 'max-w-3xl',
    xl: 'max-w-5xl',
  }[size];

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F172A]/45 backdrop-blur-[2px] overflow-y-auto ${
        printable ? 'print-modal-backdrop' : 'no-print'
      }`}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className={`relative w-full ${widthClass} bg-white rounded-2xl border border-[#E5E8EC] shadow-xl my-auto max-h-[92vh] flex flex-col ${
          printable ? 'print-modal-content' : ''
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-[#E5E8EC] shrink-0 no-print">
          <div className="min-w-0">
            <h3 className="text-base font-bold text-[#202B36] truncate">{title}</h3>
            {subtitle && <p className="text-xs text-[#5A6875] mt-0.5 truncate">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-[#5A6875] hover:bg-[#F1F4F7] hover:text-[#202B36] transition-colors shrink-0"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-6 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
};

export const ConfirmDialog: React.FC<{
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}> = ({ open, title, description, confirmLabel = 'Delete', onConfirm, onCancel }) => (
  <Modal open={open} onClose={onCancel} title={title} size="sm">
    <p className="text-sm text-[#4A5568] leading-relaxed">{description}</p>
    <div className="mt-6 flex items-center justify-end gap-2.5">
      <button
        type="button"
        onClick={onCancel}
        className="px-4 py-2 text-sm font-medium text-[#334155] bg-[#F1F4F7] hover:bg-[#E5E8EC] rounded-lg transition-colors whitespace-nowrap"
      >
        Cancel
      </button>
      <button
        type="button"
        onClick={() => {
          onConfirm();
          onCancel();
        }}
        className="px-4 py-2 text-sm font-medium text-white bg-[#B42318] hover:bg-[#912018] rounded-lg transition-colors whitespace-nowrap"
      >
        {confirmLabel}
      </button>
    </div>
  </Modal>
);

export const PrintLetterhead: React.FC<{
  settings: SchoolSettings;
  documentTitle: string;
}> = ({ settings, documentTitle }) => (
  <div className="mb-6 pb-4 border-b-2 border-[#187A45]">
    <div className="h-1.5 w-full cmr-gradient rounded-full mb-4" />
    <div className="flex items-center justify-between gap-4">
      <div className="flex items-center gap-4">
        <CMRLogo size={56} logoDataUrl={settings.logoDataUrl} />
        <div>
          <h1 className="text-xl font-extrabold tracking-tight text-[#202B36]">
            {settings.name}
          </h1>
          <p className="text-xs font-medium text-[#187A45]">{settings.motto}</p>
          <p className="text-[11px] text-[#5A6875] mt-0.5">{settings.address}</p>
          <p className="text-[11px] text-[#5A6875]">
            {settings.affiliation} · {settings.phone} · {settings.email}
          </p>
        </div>
      </div>
      <div className="text-right shrink-0">
        <p className="text-xs font-semibold text-[#D97614] uppercase tracking-wide">
          {documentTitle}
        </p>
        <p className="text-xs text-[#5A6875] mt-1 tabular-nums">
          Session: {settings.academicYear}
        </p>
      </div>
    </div>
  </div>
);

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useERP();
  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-5 right-5 z-[60] flex flex-col gap-2 max-w-sm w-full pointer-events-none no-print">
      {toasts.map((t) => {
        const icon =
          t.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-[#187A45] shrink-0" />
          ) : t.type === 'error' ? (
            <AlertCircle className="w-4 h-4 text-[#B42318] shrink-0" />
          ) : (
            <Info className="w-4 h-4 text-[#D97614] shrink-0" />
          );
        return (
          <div
            key={t.id}
            className="pointer-events-auto flex items-center justify-between gap-3 bg-white border border-[#E5E8EC] shadow-lg rounded-xl px-4 py-3 text-sm text-[#202B36]"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              {icon}
              <span className="font-medium truncate">{t.title}</span>
            </div>
            <button
              type="button"
              onClick={() => dismissToast(t.id)}
              className="text-[#6B7785] hover:text-[#202B36] shrink-0"
              aria-label="Dismiss notification"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
