import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import LandingPage from './pages/LandingPage';
import PatientDashboard from './pages/PatientDashboard';
import DoctorDashboard from './pages/DoctorDashboard';
import AdminDashboard from './pages/AdminDashboard';
import StaffDashboard from './pages/StaffDashboard';
import SymptomChecker from './pages/SymptomChecker';
import Emergency from './pages/Emergency';
import Medicines from './pages/Medicines';
import Records from './pages/Records';

const App = () => {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route path="/patient-dashboard" element={<PatientDashboard />} />

      <Route element={<ProtectedRoute allowedRoles={['patient', 'admin']} />}>
        <Route element={<Layout />}>
          <Route path="/symptom-checker" element={<SymptomChecker />} />
          <Route path="/records" element={<Records />} />
          <Route path="/medicines" element={<Medicines />} />
          <Route path="/emergency" element={<Emergency />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute allowedRoles={['doctor']} />}>
        <Route path="/doctor-dashboard" element={<DoctorDashboard />} />
      </Route>

      <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
        <Route path="/admin-dashboard" element={<AdminDashboard />} />
      </Route>

      <Route element={<ProtectedRoute allowedRoles={['nurse']} />}>
        <Route path="/nurse-dashboard" element={<StaffDashboard />} />
      </Route>

      <Route path="/" element={<LandingPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default App;
