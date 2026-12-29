import { createInitialState } from '../data/seedData';
import { AttendanceRecord, ERPState, MarkRecord } from '../types/erp';

/**
 * Storage Repository Layer
 * ------------------------
 * Currently persists demo state in browser localStorage.
 * To migrate to Firebase Firestore or Supabase later, replace
 * loadERPState / saveERPState and the mutation dispatchers in
 * ERPContext with async cloud repository calls.
 */
const STORAGE_KEY = 'cmr_high_school_erp_v1';
const SESSION_KEY = 'cmr_high_school_session_v1';

export function uid(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function loadERPState(): ERPState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const fresh = createInitialState();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
      return fresh;
    }
    const parsed = JSON.parse(raw) as ERPState;
    if (!parsed || !Array.isArray(parsed.students) || !Array.isArray(parsed.users)) {
      const fresh = createInitialState();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
      return fresh;
    }
    if (parsed.settings?.name === 'CMR High School') {
      parsed.settings.name = 'CMR School(kundanpally)';
      parsed.settings.motto = 'Explore to Invent';
      localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
    }
    return parsed;
  } catch {
    return createInitialState();
  }
}

export function saveERPState(state: ERPState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota issues in restricted environments
  }
}

export function resetERPState(): ERPState {
  const fresh = createInitialState();
  saveERPState(fresh);
  return fresh;
}

export function loadSessionUserId(): string | null {
  try {
    return localStorage.getItem(SESSION_KEY);
  } catch {
    return null;
  }
}

export function saveSessionUserId(userId: string | null): void {
  try {
    if (userId) {
      localStorage.setItem(SESSION_KEY, userId);
    } else {
      localStorage.removeItem(SESSION_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

// Academic calculation helpers
export function calculateGrade(percentage: number): string {
  if (percentage >= 90) return 'A+';
  if (percentage >= 80) return 'A';
  if (percentage >= 70) return 'B+';
  if (percentage >= 60) return 'B';
  if (percentage >= 50) return 'C';
  if (percentage >= 35) return 'D';
  return 'F';
}

export function getGradeColor(grade: string): string {
  if (grade === 'A+' || grade === 'A') return 'text-[#187A45]';
  if (grade === 'B+' || grade === 'B') return 'text-[#D97614]';
  if (grade === 'C' || grade === 'D') return 'text-amber-700';
  return 'text-red-700';
}

export function calculateAttendanceStats(records: AttendanceRecord[]) {
  const total = records.length;
  const present = records.filter((r) => r.status === 'Present').length;
  const late = records.filter((r) => r.status === 'Late').length;
  const absent = records.filter((r) => r.status === 'Absent').length;
  const effectivePresent = present + late * 0.5;
  const percentage = total > 0 ? Math.round(((present + late) / total) * 1000) / 10 : 0;
  const strictPercentage = total > 0 ? Math.round((effectivePresent / total) * 1000) / 10 : 0;
  return { total, present, late, absent, percentage, strictPercentage };
}

export function calculateStudentExamSummary(marks: MarkRecord[]) {
  if (marks.length === 0) {
    return { totalObtained: 0, totalMax: 0, percentage: 0, grade: '-', passed: true };
  }
  const totalObtained = marks.reduce((sum, m) => sum + m.marksObtained, 0);
  const totalMax = marks.reduce((sum, m) => sum + m.maxMarks, 0);
  const percentage = totalMax > 0 ? Math.round((totalObtained / totalMax) * 1000) / 10 : 0;
  const grade = calculateGrade(percentage);
  const passed = marks.every((m) => (m.marksObtained / m.maxMarks) * 100 >= 35);
  return { totalObtained, totalMax, percentage, grade, passed };
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDisplayDate(dateStr: string): string {
  if (!dateStr) return '—';
  const d = new Date(dateStr.includes('T') ? dateStr : `${dateStr}T00:00:00`);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function formatRelativeTime(isoStr: string): string {
  const d = new Date(isoStr);
  if (Number.isNaN(d.getTime())) return isoStr;
  const diffMin = Math.floor((Date.now() - d.getTime()) / 60000);
  if (diffMin < 1) return 'Just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  return formatDisplayDate(isoStr);
}

export function exportToCSV(filename: string, headers: string[], rows: (string | number)[][]): void {
  const escape = (val: string | number) => {
    const str = String(val ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const csv = [headers.map(escape).join(','), ...rows.map((r) => r.map(escape).join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename.endsWith('.csv') ? filename : `${filename}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
