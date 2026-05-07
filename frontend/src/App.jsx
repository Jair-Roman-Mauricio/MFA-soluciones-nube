import React from 'react';
import { Routes, Route, Navigate } from 'react-router';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import MFAVerifyPage from './pages/MFAVerifyPage';
import MFASetupPage from './pages/MFASetupPage';
import RolesPage from './pages/RolesPage';
import UsersPage from './pages/UsersPage';
import TiendasPage from './pages/TiendasPage';
import ProductsPage from './pages/ProductsPage';
import ReportsPage from './pages/ReportsPage';
import AuditLogPage from './pages/AuditLogPage';
import DashboardPage from './pages/DashboardPage';
import ProtectedRoute from './components/guards/ProtectedRoute';
import { RoleProtectedRoute } from './components/guards/RoleGuard';

function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/mfa/verify" element={<MFAVerifyPage />} />
      
      {/* Protected Routes */}
      <Route element={<ProtectedRoute />}>
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/mfa/setup" element={<MFASetupPage />} />
        
        {/* Phase 2: RBAC */}
        <Route path="/roles" element={
          <RoleProtectedRoute allowedRoles={['Admin', 'Auditor']}>
            <RolesPage />
          </RoleProtectedRoute>
        } />
        <Route path="/users" element={
          <RoleProtectedRoute allowedRoles={['Admin', 'Auditor']}>
            <UsersPage />
          </RoleProtectedRoute>
        } />
        <Route path="/tiendas" element={
          <RoleProtectedRoute allowedRoles={['Admin', 'Auditor']}>
            <TiendasPage />
          </RoleProtectedRoute>
        } />

        {/* Phase 3: ABAC */}
        <Route path="/products" element={
          <RoleProtectedRoute allowedRoles={['Admin', 'Gerente', 'Empleado', 'Auditor']}>
            <ProductsPage />
          </RoleProtectedRoute>
        } />
        <Route path="/reports" element={
          <RoleProtectedRoute allowedRoles={['Admin', 'Gerente', 'Auditor']}>
            <ReportsPage />
          </RoleProtectedRoute>
        } />
        <Route path="/audit" element={
          <RoleProtectedRoute allowedRoles={['Admin', 'Auditor']}>
            <AuditLogPage />
          </RoleProtectedRoute>
        } />
      </Route>
    </Routes>
  );
}

export default App;
