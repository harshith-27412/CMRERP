/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { ERPProvider, useERP } from './context/ERPContext';
import { AppShell } from './components/layout/AppShell';
import { ToastContainer } from './components/common/UI';
import { WelcomeScreen } from './components/common/WelcomeScreen';
import { LoginPage } from './pages/LoginPage';
import { AdminDashboard } from './pages/AdminDashboard';
import { TeacherDashboard } from './pages/TeacherDashboard';
import { StudentDashboard } from './pages/StudentDashboard';
import { ParentDashboard } from './pages/ParentDashboard';
import { StudentsPage } from './pages/StudentsPage';
import { TeachersPage } from './pages/TeachersPage';
import { AttendancePage } from './pages/AttendancePage';
import { ExamsPage } from './pages/ExamsPage';
import { TimetablePage } from './pages/TimetablePage';
import { FeesPage } from './pages/FeesPage';
import { AssignmentsPage } from './pages/AssignmentsPage';
import { AnnouncementsPage } from './pages/AnnouncementsPage';
import { ReportsPage } from './pages/ReportsPage';
import { SettingsPage } from './pages/SettingsPage';

const WorkspaceRouter: React.FC = () => {
  const { currentUser, activeNav } = useERP();

  if (!currentUser) {
    return <LoginPage />;
  }

  const renderPage = () => {
    if (activeNav === 'dashboard') {
      if (currentUser.role === 'admin') return <AdminDashboard />;
      if (currentUser.role === 'teacher') return <TeacherDashboard />;
      if (currentUser.role === 'student') return <StudentDashboard />;
      return <ParentDashboard />;
    }

    switch (activeNav) {
      case 'students':
        return currentUser.role === 'admin' || currentUser.role === 'teacher' ? (
          <StudentsPage />
        ) : (
          <StudentDashboard />
        );
      case 'teachers':
        return currentUser.role === 'admin' ? <TeachersPage /> : currentUser.role === 'teacher' ? <TeacherDashboard /> : <StudentDashboard />;
      case 'attendance':
        return <AttendancePage />;
      case 'exams':
        return <ExamsPage />;
      case 'timetable':
        return <TimetablePage />;
      case 'fees':
        return currentUser.role === 'admin' || currentUser.role === 'parent' ? (
          <FeesPage />
        ) : currentUser.role === 'teacher' ? (
          <TeacherDashboard />
        ) : (
          <StudentDashboard />
        );
      case 'assignments':
        return <AssignmentsPage />;
      case 'announcements':
        return <AnnouncementsPage />;
      case 'reports':
        return currentUser.role === 'admin' ? <ReportsPage /> : <TeacherDashboard />;
      case 'settings':
        return currentUser.role === 'admin' ? <SettingsPage /> : <TeacherDashboard />;
      default:
        return <AdminDashboard />;
    }
  };

  return <AppShell>{renderPage()}</AppShell>;
};

export default function App() {
  const [showWelcome, setShowWelcome] = useState(true);

  return (
    <ERPProvider>
      {showWelcome && <WelcomeScreen onComplete={() => setShowWelcome(false)} />}
      <WorkspaceRouter />
      <ToastContainer />
    </ERPProvider>
  );
}
