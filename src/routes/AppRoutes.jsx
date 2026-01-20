// src/routes/AppRoutes.jsx - ACTUALIZADO
import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import Loading from '../components/common/Loading';

// Rutas públicas
import PublicRoutes from './PublicRoutes';
// Rutas protegidas
import AdminRoutes from './AdminRoutes';
import StudentRoutes from './StudentRoutes';

// Componente de carga
const LoadingScreen = () => (
  <div style={{
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    height: '100vh',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
  }}>
    <Loading size="large" color="white" />
  </div>
);

const AppRoutes = () => {
  const { currentUser, userData, loading } = useAuth();

  if (loading) {
    return <LoadingScreen />;
  }

  return (
    <Routes>
      {/* Rutas públicas */}
      <Route path="/*" element={<PublicRoutes />} />
      
      {/* Rutas de administrador */}
      <Route 
        path="/admin/*" 
        element={
          currentUser && userData?.role === 'admin' ? 
            <AdminRoutes /> : 
            <Navigate to="/login" />
        } 
      />
      
      {/* Rutas de estudiante */}
      <Route 
        path="/student/*" 
        element={
          currentUser && (userData?.role === 'student' || userData?.role === 'admin') ? 
            <StudentRoutes /> : 
            <Navigate to="/login" />
        } 
      />
      
      {/* Redirección por defecto */}
      <Route 
        path="*" 
        element={
          currentUser ? 
            (userData?.role === 'admin' ? 
              <Navigate to="/admin" /> : 
              <Navigate to="/student" />) 
            : <Navigate to="/" />
        } 
      />
    </Routes>
  );
};

export default AppRoutes;