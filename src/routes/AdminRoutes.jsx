// src/routes/AdminRoutes.jsx
import React from 'react';
import { Routes, Route } from 'react-router-dom';
import AdminDashboard from '../pages/admin/Dashboard';
import Payments from '../pages/admin/Payments';
import Students from '../pages/admin/Students';
import Courses from '../pages/admin/Courses';
import Certificates from '../pages/admin/Certificates';

const AdminRoutes = () => {
  return (
    <Routes>
      <Route index element={<AdminDashboard />} />
      <Route path="payments" element={<Payments />} />
      <Route path="students" element={<Students />} />
      <Route path="courses" element={<Courses />} />
      <Route path="certificates" element={<Certificates />} />
    </Routes>
  );
};

export default AdminRoutes;