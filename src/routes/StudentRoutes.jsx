// src/routes/StudentRoutes.jsx - ACTUALIZADO
import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import Loading from '../components/common/Loading';

// Páginas del Estudiante
import StudentDashboard from '../pages/student/Dashboard';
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

// Ruta protegida para estudiante
const StudentRoute = ({ children }) => {
  const { currentUser, userData, loading } = useAuth();

  if (loading) {
    return <LoadingScreen />;
  }

  if (!currentUser) {
    return <Navigate to="/login" />;
  }

  if (userData?.role !== 'student' && userData?.role !== 'admin') {
    return <Navigate to="/" />;
  }

  return children;
};

const StudentRoutes = () => {
  return (
    <StudentRoute>
      <Routes>
        {/* Dashboard principal */}
        <Route index element={<StudentDashboard />} />
        
        {/* Mis cursos (próximamente) */}
        <Route path="courses" element={
          <div style={{ padding: '3rem', textAlign: 'center' }}>
            <h1>📚 Mis Cursos</h1>
            <p>Módulo en desarrollo</p>
          </div>
        } />
        
        {/* Perfil (próximamente) */}
        <Route path="profile" element={
          <div style={{ padding: '3rem', textAlign: 'center' }}>
            <h1>👤 Mi Perfil</h1>
            <p>Módulo en desarrollo</p>
          </div>
        } />
        
        {/* Certificados (próximamente) */}
        <Route path="certificates" element={
          <div style={{ padding: '3rem', textAlign: 'center' }}>
            <h1>🏆 Mis Certificados</h1>
            <p>Módulo en desarrollo</p>
          </div>
        } />
        
        {/* Ruta por defecto - redirigir al dashboard */}
        <Route path="*" element={<Navigate to="/student" replace />} />
      </Routes>
    </StudentRoute>
  );
};

export default StudentRoutes;