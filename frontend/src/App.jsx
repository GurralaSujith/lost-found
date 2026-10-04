import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';

// Route Guards & Layouts
import ProtectedRoute from './components/ProtectedRoute';
import AdminRoute from './components/AdminRoute';
import UserLayout from './components/UserLayout';
import AdminLayout from './components/admin/AdminLayout';

// Public Auth Pages
import Login from './pages/Login';
import Register from './pages/Register';

// User Pages
import Dashboard from './pages/Dashboard';
import ItemExplorer from './pages/ItemExplorer';
import ItemDetails from './pages/ItemDetails';
import ReportItem from './pages/ReportItem';
import MatchesPage from './pages/MatchesPage';
import ClaimsPage from './pages/ClaimsPage';
import NotificationsPage from './pages/NotificationsPage';
import ProfilePage from './pages/ProfilePage';
import GuidelinesPage from './pages/GuidelinesPage';
import SettingsPage from './pages/SettingsPage';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminUsers from './pages/admin/AdminUsers';
import AdminReports from './pages/admin/AdminReports';
import AdminClaims from './pages/admin/AdminClaims';
import AdminAuditLogs from './pages/admin/AdminAuditLogs';

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Public Auth Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* User Protected Routes with UserLayout */}
          <Route
            element={
              <ProtectedRoute>
                <UserLayout />
              </ProtectedRoute>
            }
          >
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/items" element={<ItemExplorer />} />
            <Route path="/items/:id" element={<ItemDetails />} />
            <Route path="/report" element={<ReportItem />} />
            <Route path="/matches" element={<MatchesPage />} />
            <Route path="/claims" element={<ClaimsPage />} />
            <Route path="/notifications" element={<NotificationsPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/activity" element={<ProfilePage />} />
            <Route path="/guidelines" element={<GuidelinesPage />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Route>

          {/* Admin Protected Routes with AdminLayout */}
          <Route
            path="/admin"
            element={
              <AdminRoute>
                <AdminLayout />
              </AdminRoute>
            }
          >
            <Route index element={<AdminDashboard />} />
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="users" element={<AdminUsers />} />
            <Route path="items" element={<AdminReports defaultType="all" pageTitle="All Item Reports" />} />
            <Route path="reports" element={<AdminReports defaultType="all" pageTitle="All Item Reports" />} />
            <Route path="lost-reports" element={<AdminReports defaultType="lost" pageTitle="Lost Item Inquiries" />} />
            <Route path="found-reports" element={<AdminReports defaultType="found" pageTitle="Found Item Registry" />} />
            <Route path="claims" element={<AdminClaims />} />
            <Route path="audit-logs" element={<AdminAuditLogs />} />
          </Route>

          {/* Catch-all redirect */}
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}
