import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import DashboardLayout from './layouts/DashboardLayout';
import Loader from './components/Loader';

// Public Pages
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';

// Customer Pages
import CustomerDashboard from './pages/customer/Dashboard';
import CustomerAccounts from './pages/customer/Accounts';
import CustomerTransfers from './pages/customer/Transfers';
import CustomerBeneficiaries from './pages/customer/Beneficiaries';
import CustomerTransactions from './pages/customer/Transactions';
import Profile from './pages/customer/Profile';

// Admin Pages
import AdminDashboard from './pages/admin/Dashboard';
import AdminCustomers from './pages/admin/Customers';
import AdminAccounts from './pages/admin/Accounts';
import AdminTransactions from './pages/admin/Transactions';

// Route Guard Component
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading } = useAuth();
  
  if (loading) {
    return <Loader fullScreen />;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    // Redirect to respective authorized dashboard
    return <Navigate to={user.role === 'ROLE_ADMIN' ? '/admin/dashboard' : '/dashboard'} replace />;
  }

  return children;
};

// Fallback Route Redirector
const DashboardHomeRedirect = () => {
  const { user, loading } = useAuth();
  
  if (loading) return <Loader fullScreen />;
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={user.role === 'ROLE_ADMIN' ? '/admin/dashboard' : '/dashboard'} replace />;
};

function AppRoutes() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Authenticated Dashboard Routes */}
      <Route element={<DashboardLayout />}>
        {/* Profile page - accessed by both Customer and Admin */}
        <Route 
          path="/profile" 
          element={
            <ProtectedRoute allowedRoles={['ROLE_CUSTOMER', 'ROLE_ADMIN']}>
              <Profile />
            </ProtectedRoute>
          } 
        />

        {/* Customer-Only Routes */}
        <Route 
          path="/dashboard" 
          element={
            <ProtectedRoute allowedRoles={['ROLE_CUSTOMER']}>
              <CustomerDashboard />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/accounts" 
          element={
            <ProtectedRoute allowedRoles={['ROLE_CUSTOMER']}>
              <CustomerAccounts />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/transfers" 
          element={
            <ProtectedRoute allowedRoles={['ROLE_CUSTOMER']}>
              <CustomerTransfers />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/beneficiaries" 
          element={
            <ProtectedRoute allowedRoles={['ROLE_CUSTOMER']}>
              <CustomerBeneficiaries />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/transactions" 
          element={
            <ProtectedRoute allowedRoles={['ROLE_CUSTOMER']}>
              <CustomerTransactions />
            </ProtectedRoute>
          } 
        />

        {/* Admin-Only Routes */}
        <Route 
          path="/admin/dashboard" 
          element={
            <ProtectedRoute allowedRoles={['ROLE_ADMIN']}>
              <AdminDashboard />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/admin/customers" 
          element={
            <ProtectedRoute allowedRoles={['ROLE_ADMIN']}>
              <AdminCustomers />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/admin/accounts" 
          element={
            <ProtectedRoute allowedRoles={['ROLE_ADMIN']}>
              <AdminAccounts />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/admin/transactions" 
          element={
            <ProtectedRoute allowedRoles={['ROLE_ADMIN']}>
              <AdminTransactions />
            </ProtectedRoute>
          } 
        />
      </Route>

      {/* Wildcard Fallback */}
      <Route path="*" element={<DashboardHomeRedirect />} />
    </Routes>
  );
}

function App() {
  return (
    <Router>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </Router>
  );
}

export default App;
