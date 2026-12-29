import React, { useState } from 'react';
import {
  ArrowRight,
  Eye,
  EyeOff,
  GraduationCap,
  ShieldCheck,
  UserCheck,
  Users,
} from 'lucide-react';
import { useERP } from '../context/ERPContext';
import { CAMPUS_HERO_IMAGE } from '../data/seedData';
import { CMRLogo } from '../components/common/UI';
import { UserRole } from '../types/erp';

const ROLE_META: {
  role: UserRole;
  label: string;
  desc: string;
  username: string;
  email: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    role: 'admin',
    label: 'Admin / Principal',
    desc: 'Full school administration & analytics',
    username: 'admin',
    email: 'principal@cmrhigh.edu',
    icon: ShieldCheck,
  },
  {
    role: 'teacher',
    label: 'Teacher',
    desc: 'Attendance, marks & assigned classes',
    username: 'teacher',
    email: 'ananya.deshmukh@cmrhigh.edu',
    icon: UserCheck,
  },
  {
    role: 'student',
    label: 'Student',
    desc: 'Attendance, timetable, results & homework',
    username: 'student',
    email: 'aarav.sharma@student.cmrhigh.edu',
    icon: GraduationCap,
  },
  {
    role: 'parent',
    label: 'Parent',
    desc: "Monitor child's progress, fees & notices",
    username: 'parent',
    email: 'rajesh.sharma@example.com',
    icon: Users,
  },
];

export const LoginPage: React.FC = () => {
  const { state, login } = useERP();
  const [selectedRole, setSelectedRole] = useState<UserRole>('admin');
  const [identifier, setIdentifier] = useState('principal@cmrhigh.edu');
  const [password, setPassword] = useState('demo');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const handleSelectRole = (role: UserRole) => {
    setSelectedRole(role);
    const meta = ROLE_META.find((m) => m.role === role);
    if (meta) {
      setIdentifier(meta.email);
      setPassword('demo');
      setError('');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifier.trim() || !password) {
      setError('Please enter your email/username and password.');
      return;
    }
    const res = login(identifier, password);
    if (!res.ok) {
      setError(res.error || 'Authentication failed.');
    }
  };

  const handleQuickDemoLogin = (email: string) => {
    setError('');
    const res = login(email, 'demo');
    if (!res.ok) setError(res.error || 'Demo login failed.');
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#F7F8FA]">
      {/* Left Architectural Campus Hero Panel */}
      <div className="relative lg:w-[50%] xl:w-[54%] min-h-[280px] lg:min-h-screen overflow-hidden bg-[#187A45] flex flex-col justify-between p-8 sm:p-12">
        {!heroImgFailed && (
          <img
            src={CAMPUS_HERO_IMAGE}
            alt="CMR School(kundanpally) campus architecture"
            onError={() => setHeroImgFailed(true)}
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover"
          />
        )}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(160deg, rgba(24, 122, 69, 0.86) 0%, rgba(18, 68, 43, 0.78) 55%, rgba(217, 118, 20, 0.82) 100%)',
          }}
        />

        {/* Brand mark */}
        <div className="relative z-10 flex items-center gap-3.5">
          <CMRLogo size={46} logoDataUrl={state.settings.logoDataUrl} />
          <div>
            <p className="text-lg font-extrabold tracking-tight text-white">
              {state.settings.name}
            </p>
            <p className="text-xs font-medium text-white/85">{state.settings.motto}</p>
          </div>
        </div>

        {/* Bottom editorial headline */}
        <div className="relative z-10 max-w-lg mt-12 lg:mt-0">
          <h1
            className="text-3xl sm:text-4xl xl:text-[42px] font-extrabold text-white leading-[1.15] tracking-tight"
            style={{ textWrap: 'balance' }}
          >
            Unified academic & campus operations in one platform.
          </h1>
          <p className="mt-4 text-sm sm:text-base text-white/90 leading-relaxed">
            Manage admissions, daily attendance, examinations, report cards, timetables, fee receipts, and parent communication across {state.settings.name}.
          </p>

          <div className="mt-8 grid grid-cols-3 gap-6 pt-6 border-t border-white/25">
            <div>
              <p className="text-2xl font-bold text-white tabular-nums">
                {state.students.length}
              </p>
              <p className="text-xs text-white/80 mt-0.5">Demo Students</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-white tabular-nums">
                {state.teachers.length}
              </p>
              <p className="text-xs text-white/80 mt-0.5">Faculty & Staff</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-white tabular-nums">
                {state.classes.length}
              </p>
              <p className="text-xs text-white/80 mt-0.5">Active Sections</p>
            </div>
          </div>
        </div>
      </div>

      {/* Right Authentication Form Panel */}
      <div className="flex-1 flex flex-col justify-center px-6 py-10 sm:px-12 lg:px-14 xl:px-20 bg-white">
        <div className="w-full max-w-md mx-auto">
          <div className="mb-7">
            <p className="text-xs font-semibold text-[#187A45] uppercase tracking-wider">
              School ERP Portal
            </p>
            <h2 className="mt-1.5 text-2xl sm:text-3xl font-extrabold tracking-tight text-[#202B36]">
              Sign in to your account
            </h2>
            <p className="mt-1.5 text-sm text-[#5A6875]">
              Select a role below or enter your CMR School(kundanpally) credentials.
            </p>
          </div>

          {/* Role switcher segmented grid */}
          <div className="grid grid-cols-2 gap-2.5 mb-6" role="group" aria-label="Role selection">
            {ROLE_META.map((item) => {
              const Icon = item.icon;
              const active = selectedRole === item.role;
              return (
                <button
                  key={item.role}
                  type="button"
                  onClick={() => handleSelectRole(item.role)}
                  className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl border text-left transition-all ${
                    active
                      ? 'border-[#187A45] bg-[#E9F5EC] text-[#187A45]'
                      : 'border-[#E5E8EC] bg-white text-[#4A5568] hover:border-[#CBD2D9]'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="text-xs font-semibold whitespace-nowrap truncate">
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="login-identifier"
                className="block text-xs font-semibold text-[#202B36] mb-1.5"
              >
                Email or Username
              </label>
              <input
                id="login-identifier"
                type="text"
                value={identifier}
                onChange={(e) => {
                  setIdentifier(e.target.value);
                  setError('');
                }}
                placeholder="principal@cmrhigh.edu"
                autoComplete="username"
                className="w-full px-3.5 py-2.5 text-sm bg-[#F7F8FA] border border-[#E5E8EC] rounded-xl text-[#202B36] focus:bg-white focus:border-[#187A45] transition-colors"
              />
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-xs font-semibold text-[#202B36] mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setError('');
                  }}
                  placeholder="Enter password"
                  autoComplete="current-password"
                  className="w-full pl-3.5 pr-11 py-2.5 text-sm bg-[#F7F8FA] border border-[#E5E8EC] rounded-xl text-[#202B36] focus:bg-white focus:border-[#187A45] transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  className="absolute inset-y-0 right-0 w-10 flex items-center justify-center text-[#6B7785] hover:text-[#202B36]"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {error && (
              <p className="text-xs font-medium text-[#B42318] bg-[#FDECEC] px-3 py-2 rounded-lg">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 text-sm font-semibold text-white bg-[#187A45] hover:bg-[#126136] rounded-xl transition-colors shadow-xs"
            >
              Sign In to Portal
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Simulated demo accounts notice */}
          <div className="mt-8 pt-6 border-t border-[#E5E8EC]">
            <div className="flex items-center justify-between gap-2 mb-3">
              <p className="text-xs font-semibold text-[#202B36]">
                Quick Demo Accounts
              </p>
              <span className="text-[11px] font-medium text-[#B85D09]">
                Simulated authentication · Password: demo
              </span>
            </div>

            <div className="divide-y divide-[#F0F2F5] border border-[#E5E8EC] rounded-xl overflow-hidden bg-[#FAFBFD]">
              {ROLE_META.map((item) => (
                <div
                  key={item.role}
                  className="flex items-center justify-between gap-3 px-3.5 py-2.5"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#202B36] truncate">
                      {item.label}
                    </p>
                    <p className="text-[11px] text-[#6B7785] font-mono truncate">
                      {item.username} / {item.email}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleQuickDemoLogin(item.email)}
                    className="px-2.5 py-1 text-xs font-semibold text-[#187A45] bg-[#E9F5EC] hover:bg-[#D5ECDC] rounded-md transition-colors whitespace-nowrap shrink-0"
                  >
                    Enter
                  </button>
                </div>
              ))}
            </div>

            <p className="mt-4 text-[11px] text-[#6B7785] leading-relaxed">
              This prototype uses simulated local authentication and fictional demonstration records stored in your browser. Architecture is ready for Firebase or Supabase integration.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
