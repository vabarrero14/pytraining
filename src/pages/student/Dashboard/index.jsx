// src/pages/student/Dashboard/index.jsx
import React from 'react';
import { useAuth } from '../../../hooks/useAuth';
import Button from '../../../components/common/Button';

const StudentDashboard = () => {
  const { currentUser, userData, logout } = useAuth();

  return (
    <div style={{ padding: '2rem' }}>
      <h1>Panel de Estudiante</h1>
      <p>Bienvenido, {userData?.displayName || currentUser?.email}</p>
      <Button onClick={logout}>Cerrar sesión</Button>
    </div>
  );
};

export default StudentDashboard;