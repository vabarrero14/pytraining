// src/routes/StudentRoutes.jsx - VERSIÓN COMPLETA CON CERTIFICADOS REALES
import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import Loading from '../components/common/Loading';

// Páginas del Estudiante
import StudentDashboard from '../pages/student/Dashboard';
import MyCourses from '../pages/student/MyCourses';
import StudentCourseDetail from '../pages/student/CourseDetail';
import Certificates from '../pages/student/Certificates'; // ✅ NUEVO: Componente real de certificados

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
        
        {/* Mis cursos */}
        <Route path="courses" element={<MyCourses />} />
        
        {/* Detalle de curso */}
        <Route path="courses/:courseId" element={<StudentCourseDetail />} />
        
        {/* Perfil (placeholder - mantener por ahora) */}
        <Route path="profile" element={
          <div style={{ 
            padding: '3rem', 
            textAlign: 'center',
            background: 'white',
            borderRadius: '12px',
            maxWidth: '800px',
            margin: '0 auto',
            boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
          }}>
            <h1 style={{ color: '#1e293b', marginBottom: '1rem' }}>👤 Mi Perfil</h1>
            <p style={{ color: '#64748b', marginBottom: '1.5rem' }}>
              Módulo en desarrollo. Próximamente podrás:
            </p>
            <ul style={{ 
              textAlign: 'left', 
              color: '#64748b',
              maxWidth: '400px',
              margin: '0 auto',
              paddingLeft: '1.5rem'
            }}>
              <li>📝 Editar tu información personal</li>
              <li>🔐 Cambiar tu contraseña</li>
              <li>📧 Actualizar tu email</li>
              <li>📱 Configurar notificaciones</li>
              <li>📄 Ver tu historial de aprendizaje</li>
            </ul>
          </div>
        } />
        
        {/* ✅ CERTIFICADOS - AHORA CON COMPONENTE REAL */}
        <Route path="certificates" element={<Certificates />} />
        
        {/* Ruta por defecto - redirigir al dashboard */}
        <Route path="*" element={<Navigate to="/student" replace />} />
      </Routes>
    </StudentRoute>
  );
};

export default StudentRoutes;