// src/routes/PublicRoutes.jsx
import React from 'react';
import { Routes, Route } from 'react-router-dom';

// Páginas públicas
import LandingPage from '../pages/public/LandingPage';
import Login from '../pages/public/Login';
import Register from '../pages/public/Register';

const PublicRoutes = () => {
  return (
    <Routes>
      <Route index element={<LandingPage />} />
      <Route path="login" element={<Login />} />
      <Route path="register" element={<Register />} />
      
      {/* Páginas de información pública */}
      <Route path="about" element={
        <div style={{ padding: '3rem', textAlign: 'center' }}>
          <h1>Acerca de PYTRAINING</h1>
          <p>Información sobre la plataforma</p>
        </div>
      } />
      
      <Route path="courses" element={
        <div style={{ padding: '3rem', textAlign: 'center' }}>
          <h1>Cursos Disponibles</h1>
          <p>Catálogo de cursos públicos</p>
        </div>
      } />
    </Routes>
  );
};

export default PublicRoutes;