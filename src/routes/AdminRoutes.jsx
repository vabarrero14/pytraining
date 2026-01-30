// src/routes/AdminRoutes.jsx - RUTAS COMPLETAS DEL ADMIN
import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import Loading from '../components/common/Loading';

// Páginas del Admin
import AdminDashboard from '../pages/admin/Dashboard';
import Payments from '../pages/admin/Payments';
// Importaremos más páginas después

// Componente de carga
const LoadingScreen = () => (
  <div style={{
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    height: '100vh',
    background: '#f8fafc'
  }}>
    <Loading size="large" />
  </div>
);

// Ruta protegida para admin
const AdminRoute = ({ children }) => {
  const { currentUser, userData, loading } = useAuth();

  if (loading) {
    return <LoadingScreen />;
  }

  if (!currentUser) {
    return <Navigate to="/login" />;
  }

  if (userData?.role !== 'admin') {
    return <Navigate to="/student" />;
  }

  return children;
};

const AdminRoutes = () => {
  return (
    <AdminRoute>
      <Routes>
        {/* Dashboard principal */}
        <Route index element={<AdminDashboard />} />
        
        {/* Sistema de pagos */}
        <Route path="payments" element={<Payments />} />
        
        {/* Gestión de cursos (próximamente) */}
        <Route path="courses" element={
          <div style={{ padding: '3rem', textAlign: 'center' }}>
            <h1>🎓 Gestión de Cursos</h1>
            <p>Módulo en desarrollo</p>
          </div>
        } />
        
        {/* Gestión de estudiantes (próximamente) */}
        <Route path="students" element={
          <div style={{ padding: '3rem', textAlign: 'center' }}>
            <h1>👥 Gestión de Estudiantes</h1>
            <p>Módulo en desarrollo</p>
          </div>
        } />
        
        {/* Certificados (próximamente) */}
        <Route path="certificates" element={
          <div style={{ padding: '3rem', textAlign: 'center' }}>
            <h1>🏆 Certificados</h1>
            <p>Módulo en desarrollo</p>
          </div>
        } />
        
        {/* Ruta por defecto - redirigir al dashboard */}
        <Route path="*" element={<Navigate to="/admin" replace />} />
      </Routes>
    </AdminRoute>
  );
};

export default AdminRoutes;