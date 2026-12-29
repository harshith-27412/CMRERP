import React, { useMemo, useState } from 'react';
import {
  BarChart3,
  Bell,
  BookOpenCheck,
  CalendarClock,
  ClipboardCheck,
  CreditCard,
  FileText,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Settings,
  Users,
  X,
} from 'lucide-react';
import { useERP } from '../../context/ERPContext';
import { NavSection, UserRole } from '../../types/erp';
import { Avatar, CMRLogo } from '../common/UI';
import { formatRelativeTime } from '../../services/storage';

interface NavItem {
  id: NavSection;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_BY_ROLE: Record<UserRole, NavItem[]> = {
  admin: [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'students', label: 'Students', icon: GraduationCap },
    { id: 'teachers', label: 'Teachers & Staff', icon: Users },
    { id: 'attendance', label: 'Attendance', icon: ClipboardCheck },
    { id: 'exams', label: 'Academics & Exams', icon: FileText },
    { id: 'timetable', label: 'Timetable', icon: CalendarClock },
    { id: 'fees', label: 'Fees', icon: CreditCard },
    { id: 'assignments', label: 'Assignments', icon: BookOpenCheck },
    { id: 'announcements', label: 'Announcements', icon: Megaphone },
    { id: 'reports', label: 'Reports & Analytics', icon: BarChart3 },
    { id: 'settings', label: 'Settings', icon: Settings },
  ],
  teacher: [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'attendance', label: 'Attendance', icon: ClipboardCheck },
    { id: 'exams', label: 'Marks & Exams', icon: FileText },
    { id: 'timetable', label: 'My Timetable', icon: CalendarClock },
    { id: 'assignments', label: 'Assignments', icon: BookOpenCheck },
    { id: 'students', label: 'My Students', icon: GraduationCap },
    { id: 'announcements', label: 'Announcements', icon: Megaphone },
  ],
  student: [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'attendance', label: 'My Attendance', icon: ClipboardCheck },
    { id: 'exams', label: 'Results & Reports', icon: FileText },
    { id: 'timetable', label: 'Timetable', icon: CalendarClock },
    { id: 'assignments', label: 'Homework', icon: BookOpenCheck },
    { id: 'announcements', label: 'Announcements', icon: Megaphone },
  ],
  parent: [
    { id: 'dashboard', label: 'Parent Portal', icon: LayoutDashboard },
    { id: 'attendance', label: 'Attendance', icon: ClipboardCheck },
    { id: 'exams', label: 'Results & Reports', icon: FileText },
    { id: 'fees', label: 'Fees & Receipts', icon: CreditCard },
    { id: 'timetable', label: 'Timetable', icon: CalendarClock },
    { id: 'assignments', label: 'Assignments', icon: BookOpenCheck },
    { id: 'announcements', label: 'Announcements', icon: Megaphone },
  ],
};

const ROLE_LABEL: Record<UserRole, string> = {
  admin: 'Admin / Principal',
  teacher: 'Faculty',
  student: 'Student',
  parent: 'Parent',
};

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { state, currentUser, activeNav, setActiveNav, logout } = useERP();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [quickQuery, setQuickQuery] = useState('');

  if (!currentUser) return null;

  const navItems = NAV_BY_ROLE[currentUser.role];
  const currentItem = navItems.find((n) => n.id === activeNav) ?? navItems[0];

  const relevantAnnouncements = useMemo(() => {
    return state.announcements
      .filter((a) => {
        if (currentUser.role === 'admin') return true;
        if (a.audience === 'All') return true;
        if (currentUser.role === 'teacher' && a.audience === 'Teachers') return true;
        if (currentUser.role === 'student' && a.audience === 'Students') return true;
        if (currentUser.role === 'parent' && (a.audience === 'Parents' || a.audience === 'Students')) {
          return true;
        }
        return false;
      })
      .slice(0, 5);
  }, [state.announcements, currentUser.role]);

  const handleQuickSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = quickQuery.trim().toLowerCase();
    if (!q) return;
    const matchNav = navItems.find((item) => item.label.toLowerCase().includes(q));
    if (matchNav) {
      setActiveNav(matchNav.id);
      setQuickQuery('');
      return;
    }
    if (currentUser.role === 'admin' || currentUser.role === 'teacher') {
      setActiveNav('students');
    } else {
      setActiveNav('announcements');
    }
  };

  const renderSidebarContent = (isMobile = false) => (
    <div className="flex flex-col h-full bg-white border-r border-[#E5E8EC]">
      {/* Brand header */}
      <div
        className={`flex items-center gap-3 h-16 px-4 border-b border-[#E5E8EC] shrink-0 ${
          collapsed && !isMobile ? 'justify-center px-2' : ''
        }`}
      >
        <CMRLogo size={36} logoDataUrl={state.settings.logoDataUrl} />
        {(!collapsed || isMobile) && (
          <div className="min-w-0 flex-1">
            <p className="text-sm font-extrabold tracking-tight text-[#202B36] truncate">
              {state.settings.name}
            </p>
            <p className="text-[11px] font-medium text-[#187A45] truncate">
              School Management ERP
            </p>
          </div>
        )}
        {isMobile && (
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-[#5A6875] hover:bg-[#F1F4F7]"
            aria-label="Close navigation menu"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Navigation list */}
      <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1" aria-label="Primary navigation">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeNav === item.id;
          return (
            <button
              key={item.id}
              type="button"
              title={collapsed && !isMobile ? item.label : undefined}
              onClick={() => {
                setActiveNav(item.id);
                setMobileOpen(false);
              }}
              className={`w-full flex items-center gap-3 rounded-lg text-sm font-medium transition-colors duration-150 whitespace-nowrap ${
                collapsed && !isMobile ? 'justify-center px-2 py-2.5' : 'px-3 py-2.5'
              } ${
                isActive
                  ? 'bg-[#E9F5EC] text-[#187A45]'
                  : 'text-[#4A5568] hover:bg-[#F4F6F8] hover:text-[#202B36]'
              }`}
            >
              <Icon
                className={`w-[18px] h-[18px] shrink-0 ${
                  isActive ? 'text-[#187A45]' : 'text-[#6B7785]'
                }`}
              />
              {(!collapsed || isMobile) && <span className="truncate">{item.label}</span>}
            </button>
          );
        })}
      </nav>

      {/* Bottom user & collapse controls */}
      <div className="p-3 border-t border-[#E5E8EC] shrink-0 space-y-2">
        {!isMobile && (
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-[#5A6875] hover:bg-[#F4F6F8] hover:text-[#202B36] transition-colors ${
              collapsed ? 'justify-center px-2' : ''
            }`}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? (
              <PanelLeftOpen className="w-4 h-4 shrink-0" />
            ) : (
              <>
                <PanelLeftClose className="w-4 h-4 shrink-0" />
                <span className="whitespace-nowrap">Collapse Sidebar</span>
              </>
            )}
          </button>
        )}

        <button
          type="button"
          onClick={logout}
          className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-[#B42318] hover:bg-[#FDECEC] transition-colors ${
            collapsed && !isMobile ? 'justify-center px-2' : ''
          }`}
          title={collapsed && !isMobile ? 'Sign Out' : undefined}
        >
          <LogOut className="w-4 h-4 shrink-0" />
          {(!collapsed || isMobile) && <span className="whitespace-nowrap">Sign Out</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F7F8FA]">
      {/* Desktop fixed sidebar */}
      <aside
        className={`hidden lg:block fixed inset-y-0 left-0 z-30 transition-[width] duration-200 no-print ${
          collapsed ? 'w-[72px]' : 'w-[252px]'
        }`}
      >
        {renderSidebarContent(false)}
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden bg-[#0F172A]/40 no-print"
          onClick={() => setMobileOpen(false)}
        >
          <aside className="w-[264px] h-full" onClick={(e) => e.stopPropagation()}>
            {renderSidebarContent(true)}
          </aside>
        </div>
      )}

      {/* Main area */}
      <div
        className={`flex-1 flex flex-col min-w-0 transition-[padding] duration-200 ${
          collapsed ? 'lg:pl-[72px]' : 'lg:pl-[252px]'
        }`}
      >
        {/* Top bar */}
        <header className="sticky top-0 z-20 h-16 bg-white/95 backdrop-blur border-b border-[#E5E8EC] px-4 sm:px-6 flex items-center justify-between gap-4 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden w-9 h-9 rounded-lg flex items-center justify-center text-[#4A5568] hover:bg-[#F1F4F7] shrink-0"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="text-base sm:text-lg font-bold tracking-tight text-[#202B36] truncate whitespace-nowrap">
                {currentItem.label}
              </h1>
              <p className="hidden sm:block text-xs text-[#6B7785] truncate whitespace-nowrap">
                {state.settings.name} · Academic Year {state.settings.academicYear}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Quick jump search */}
            <form onSubmit={handleQuickSearchSubmit} className="hidden md:flex items-center relative">
              <Search className="w-4 h-4 text-[#8792A2] absolute left-3 pointer-events-none" />
              <input
                type="text"
                value={quickQuery}
                onChange={(e) => setQuickQuery(e.target.value)}
                placeholder="Jump to module..."
                aria-label="Jump to module"
                className="w-48 lg:w-56 pl-9 pr-3 py-1.5 text-sm bg-[#F7F8FA] border border-[#E5E8EC] rounded-lg text-[#202B36] placeholder:text-[#8792A2] focus:bg-white focus:border-[#187A45]"
              />
            </form>

            {/* Notifications popover */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((o) => !o)}
                className="relative w-9 h-9 rounded-lg flex items-center justify-center text-[#4A5568] hover:bg-[#F1F4F7] transition-colors"
                aria-label="View notifications"
              >
                <Bell className="w-[18px] h-[18px]" />
                {relevantAnnouncements.length > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#F28C28]" />
                )}
              </button>

              {notifOpen && (
                <>
                  <div
                    className="fixed inset-0 z-10"
                    onClick={() => setNotifOpen(false)}
                  />
                  <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white border border-[#E5E8EC] rounded-xl shadow-xl z-20 overflow-hidden">
                    <div className="flex items-center justify-between px-4 py-3 border-b border-[#E5E8EC]">
                      <span className="text-sm font-semibold text-[#202B36]">Notifications</span>
                      <button
                        type="button"
                        onClick={() => {
                          setNotifOpen(false);
                          setActiveNav('announcements');
                        }}
                        className="text-xs font-medium text-[#187A45] hover:underline whitespace-nowrap"
                      >
                        View all
                      </button>
                    </div>
                    <div className="divide-y divide-[#F0F2F5] max-h-80 overflow-y-auto">
                      {relevantAnnouncements.length === 0 ? (
                        <p className="p-5 text-sm text-[#6B7785] text-center">No recent notices.</p>
                      ) : (
                        relevantAnnouncements.map((ann) => (
                          <button
                            key={ann.id}
                            type="button"
                            onClick={() => {
                              setNotifOpen(false);
                              setActiveNav('announcements');
                            }}
                            className="w-full text-left px-4 py-3 hover:bg-[#F7F8FA] transition-colors"
                          >
                            <p className="text-xs font-semibold text-[#202B36] line-clamp-1">
                              {ann.title}
                            </p>
                            <p className="text-[11px] text-[#6B7785] mt-1">
                              {ann.category} · {formatRelativeTime(ann.createdAt)}
                            </p>
                          </button>
                        ))
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Profile summary */}
            <div className="flex items-center gap-2.5 pl-2 sm:pl-3 border-l border-[#E5E8EC]">
              <Avatar name={currentUser.name} src={currentUser.avatarUrl} size="sm" />
              <div className="hidden sm:block text-left leading-tight">
                <p className="text-xs font-semibold text-[#202B36] whitespace-nowrap">
                  {currentUser.name}
                </p>
                <p className="text-[11px] text-[#6B7785] whitespace-nowrap">
                  {ROLE_LABEL[currentUser.role]}
                </p>
              </div>
              <button
                type="button"
                onClick={logout}
                className="sm:ml-1 w-8 h-8 rounded-lg flex items-center justify-center text-[#5A6875] hover:bg-[#FDECEC] hover:text-[#B42318] transition-colors"
                title="Logout"
                aria-label="Logout"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </header>

        {/* Main workspace viewport */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
};
