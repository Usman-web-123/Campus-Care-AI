import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/auth/ProtectedRoute';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import StudentDashboard from './pages/student/StudentDashboard';
import AiAssistantPage from './pages/student/AiAssistantPage';
import MyTicketsPage from './pages/student/MyTicketsPage';
import TicketDetailPage from './pages/student/TicketDetailPage';
import DepartmentsPage from './pages/student/DepartmentsPage';
import NotificationsPage from './pages/student/NotificationsPage';
import ProfilePage from './pages/student/ProfilePage';
import StaffDashboard from './pages/staff/StaffDashboard';
import AdminDashboard from './pages/admin/AdminDashboard';
import CampusPulsePage from './pages/intelligence/CampusPulsePage';
import EligibilityCheckerPage from './pages/intelligence/EligibilityCheckerPage';
import PolicyImpactPage from './pages/intelligence/PolicyImpactPage';
import DeadlineConflictsPage from './pages/intelligence/DeadlineConflictsPage';
import CampusResourcesPage from './pages/intelligence/CampusResourcesPage';
import VisitorTracker from './components/common/VisitorTracker';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <VisitorTracker />
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Student Routes */}
          <Route
            path="/student/dashboard"
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <StudentDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/assistant"
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <AiAssistantPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/tickets"
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <MyTicketsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/tickets/:id"
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <TicketDetailPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/departments"
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <DepartmentsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/notifications"
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <NotificationsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/profile"
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <ProfilePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/pulse"
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <CampusPulsePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/eligibility"
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <EligibilityCheckerPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/policies"
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <PolicyImpactPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/deadlines"
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <DeadlineConflictsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/resources"
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <CampusResourcesPage />
              </ProtectedRoute>
            }
          />

          {/* Staff Routes */}
          <Route
            path="/staff/dashboard"
            element={
              <ProtectedRoute allowedRoles={['staff']}>
                <StaffDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/staff/analytics"
            element={
              <ProtectedRoute allowedRoles={['staff']}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/staff/departments"
            element={
              <ProtectedRoute allowedRoles={['staff']}>
                <DepartmentsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/staff/pulse"
            element={
              <ProtectedRoute allowedRoles={['staff']}>
                <CampusPulsePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/staff/policies"
            element={
              <ProtectedRoute allowedRoles={['staff']}>
                <PolicyImpactPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/staff/deadlines"
            element={
              <ProtectedRoute allowedRoles={['staff']}>
                <DeadlineConflictsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/staff/resources"
            element={
              <ProtectedRoute allowedRoles={['staff']}>
                <CampusResourcesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/staff/notifications"
            element={
              <ProtectedRoute allowedRoles={['staff']}>
                <NotificationsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/staff/profile"
            element={
              <ProtectedRoute allowedRoles={['staff']}>
                <ProfilePage />
              </ProtectedRoute>
            }
          />

          {/* Admin Routes */}
          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/departments"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <DepartmentsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/pulse"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <CampusPulsePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/policies"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <PolicyImpactPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/deadlines"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <DeadlineConflictsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/resources"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <CampusResourcesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/notifications"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <NotificationsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/profile"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <ProfilePage />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
