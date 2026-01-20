// src/pages/admin/Students/index.jsx
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../../hooks/useAuth';
import { studentService } from '../../../services/studentService';
import StudentDetail from '../../../components/admin/StudentDetail';
import Loading from '../../../components/common/Loading';
import Button from '../../../components/common/Button';
import SelectInput from '../../../components/common/Form/SelectInput';

const Students = () => {
  const { currentUser } = useAuth();
  const [students, setStudents] = useState([]);
  const [filteredStudents, setFilteredStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  
  // Estados para modales
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  
  // Estados para filtros
  const [filters, setFilters] = useState({
    search: '',
    status: 'all'
  });
  
  // Opciones para filtros
  const statusOptions = [
    { value: 'all', label: 'Todos los estados' },
    { value: 'active', label: 'Activos' },
    { value: 'inactive', label: 'Inactivos' }
  ];

  // Cargar estudiantes al inicio
  useEffect(() => {
    loadStudents();
  }, []);

  // Filtrar estudiantes cuando cambien los filtros
  useEffect(() => {
    filterStudents();
  }, [students, filters]);

  const loadStudents = async () => {
    setLoading(true);
    setError('');
    
    try {
      const result = await studentService.getAllStudents();
      
      if (result.success) {
        setStudents(result.data);
      } else {
        setError(result.error || 'Error al cargar estudiantes');
      }
    } catch (error) {
      setError('Error al cargar estudiantes: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const filterStudents = () => {
    let filtered = [...students];
    
    // Filtrar por búsqueda
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      filtered = filtered.filter(student =>
        student.displayName?.toLowerCase().includes(searchLower) ||
        student.email?.toLowerCase().includes(searchLower) ||
        student.phoneNumber?.toLowerCase().includes(searchLower)
      );
    }
    
    // Filtrar por estado
    if (filters.status === 'active') {
      filtered = filtered.filter(student => student.isActive !== false);
    } else if (filters.status === 'inactive') {
      filtered = filtered.filter(student => student.isActive === false);
    }
    
    setFilteredStudents(filtered);
  };

  const handleViewDetails = async (student) => {
    setLoading(true);
    
    try {
      const result = await studentService.getStudent(student.id);
      
      if (result.success) {
        setSelectedStudent(result.data);
        setShowDetailModal(true);
      } else {
        setError(result.error || 'Error al cargar detalles del estudiante');
      }
    } catch (error) {
      setError('Error al cargar detalles: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleStatus = async (studentId, isActive) => {
    setLoading(true);
    
    try {
      const result = await studentService.toggleStudentStatus(studentId, isActive);
      
      if (result.success) {
        setSuccessMessage(`✅ Estudiante ${isActive ? 'activado' : 'desactivado'} exitosamente`);
        
        // Actualizar lista localmente
        setStudents(prev => prev.map(s => 
          s.id === studentId ? { ...s, isActive } : s
        ));
        
        setTimeout(() => setSuccessMessage(''), 3000);
      } else {
        setError(result.error || 'Error al cambiar estado del estudiante');
      }
    } catch (error) {
      setError('Error al cambiar estado: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSendNotification = async (studentId) => {
    const message = prompt('Ingresa el mensaje para el estudiante:');
    
    if (!message) return;
    
    setLoading(true);
    
    try {
      const result = await studentService.sendNotification(studentId, {
        title: 'Notificación del Administrador',
        message: message,
        type: 'admin_notification'
      });
      
      if (result.success) {
        setSuccessMessage('✅ Notificación enviada exitosamente');
        setTimeout(() => setSuccessMessage(''), 3000);
      } else {
        setError(result.error || 'Error al enviar notificación');
      }
    } catch (error) {
      setError('Error al enviar notificación: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (timestamp) => {
    if (!timestamp) return 'N/A';
    
    try {
      const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
      return new Intl.DateTimeFormat('es-PY', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
      }).format(date);
    } catch (error) {
      return 'Fecha inválida';
    }
  };

  const formatPrice = (price) => {
    if (!price) return '0 Gs.';
    return new Intl.NumberFormat('es-PY').format(price) + ' Gs.';
  };

  if (loading && students.length === 0) {
    return (
      <div style={{ 
        minHeight: '100vh',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        background: '#f8fafc'
      }}>
        <Loading size="large" />
      </div>
    );
  }

  return (
    <div style={{ 
      minHeight: '100vh', 
      background: '#f8fafc',
      fontFamily: "'Inter', 'Segoe UI', sans-serif"
    }}>
      {/* Header */}
      <header style={{
        background: 'white',
        boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
        padding: '1rem 2rem'
      }}>
        <div style={{
          maxWidth: '1400px',
          margin: '0 auto',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <div>
            <h1 style={{ margin: 0, fontSize: '1.5rem', color: '#1e293b' }}>
              👥 Gestión de Estudiantes
            </h1>
            <p style={{ margin: '0.25rem 0 0 0', color: '#64748b', fontSize: '0.875rem' }}>
              Administra los estudiantes de PYTRAINING
            </p>
          </div>
          <div style={{ display: 'flex', gap: '1rem' }}>
            <Link 
              to="/admin"
              style={{
                padding: '0.5rem 1rem',
                background: 'none',
                border: '1px solid #e2e8f0',
                borderRadius: '6px',
                textDecoration: 'none',
                color: '#64748b',
                fontSize: '0.875rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem'
              }}
            >
              ← Volver al Dashboard
            </Link>
            <Button
              onClick={loadStudents}
              variant="outline"
              style={{
                padding: '0.5rem 1rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem'
              }}
            >
              🔄 Actualizar
            </Button>
          </div>
        </div>
      </header>

      <main style={{ maxWidth: '1400px', margin: '0 auto', padding: '2rem' }}>
        {/* Mensajes de éxito/error */}
        {successMessage && (
          <div style={{
            background: '#d1fae5',
            border: '1px solid #a7f3d0',
            color: '#065f46',
            padding: '1rem',
            borderRadius: '8px',
            marginBottom: '1.5rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem'
          }}>
            <span style={{ fontSize: '1.25rem' }}>✅</span>
            {successMessage}
          </div>
        )}
        
        {error && (
          <div style={{
            background: '#fef2f2',
            border: '1px solid #fecaca',
            color: '#dc2626',
            padding: '1rem',
            borderRadius: '8px',
            marginBottom: '1.5rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem'
          }}>
            <span style={{ fontSize: '1.25rem' }}>❌</span>
            {error}
          </div>
        )}

        {/* Filtros */}
        <div style={{
          background: 'white',
          borderRadius: '12px',
          padding: '1.5rem',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
          marginBottom: '1.5rem'
        }}>
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', 
            gap: '1rem',
            marginBottom: '1rem'
          }}>
            {/* Buscador */}
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: '#374151' }}>
                🔍 Buscar estudiantes
              </label>
              <input
                type="text"
                placeholder="Buscar por nombre, email o teléfono..."
                value={filters.search}
                onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  border: '1px solid #d1d5db',
                  borderRadius: '8px',
                  fontSize: '1rem'
                }}
              />
            </div>
            
            {/* Filtro por estado */}
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: '#374151' }}>
                📊 Estado
              </label>
              <SelectInput
                value={filters.status}
                onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                options={statusOptions}
                placeholder="Seleccionar estado..."
              />
            </div>
          </div>
          
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ color: '#64748b', fontSize: '0.875rem' }}>
              {filteredStudents.length} estudiantes encontrados
            </div>
            <Button
              onClick={() => {
                setFilters({ search: '', status: 'all' });
              }}
              variant="outline"
              style={{
                padding: '0.5rem 1rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem'
              }}
            >
              🧹 Limpiar filtros
            </Button>
          </div>
        </div>

        {/* Listado de estudiantes */}
        <div style={{
          background: 'white',
          borderRadius: '12px',
          overflow: 'hidden',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
        }}>
          {filteredStudents.length > 0 ? (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ background: '#f8fafc' }}>
                    <th style={{ padding: '1rem', textAlign: 'left', color: '#64748b', fontWeight: '500', fontSize: '0.875rem' }}>
                      👤 Estudiante
                    </th>
                    <th style={{ padding: '1rem', textAlign: 'left', color: '#64748b', fontWeight: '500', fontSize: '0.875rem' }}>
                      📧 Contacto
                    </th>
                    <th style={{ padding: '1rem', textAlign: 'left', color: '#64748b', fontWeight: '500', fontSize: '0.875rem' }}>
                      📊 Estadísticas
                    </th>
                    <th style={{ padding: '1rem', textAlign: 'left', color: '#64748b', fontWeight: '500', fontSize: '0.875rem' }}>
                      📅 Registro
                    </th>
                    <th style={{ padding: '1rem', textAlign: 'left', color: '#64748b', fontWeight: '500', fontSize: '0.875rem' }}>
                      📊 Estado
                    </th>
                    <th style={{ padding: '1rem', textAlign: 'left', color: '#64748b', fontWeight: '500', fontSize: '0.875rem' }}>
                      ⚡ Acciones
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filteredStudents.map((student, index) => (
                    <tr 
                      key={student.id} 
                      style={{ 
                        borderBottom: '1px solid #e2e8f0',
                        background: index % 2 === 0 ? 'white' : '#fafafa'
                      }}
                    >
                      <td style={{ padding: '1rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                          <div style={{
                            width: '48px',
                            height: '48px',
                            borderRadius: '50%',
                            background: '#dbeafe',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: '#1e40af',
                            fontSize: '1.25rem',
                            fontWeight: 'bold'
                          }}>
                            {student.displayName ? student.displayName.charAt(0).toUpperCase() : 'U'}
                          </div>
                          <div>
                            <div style={{ fontWeight: '500', color: '#1e293b', marginBottom: '0.25rem' }}>
                              {student.displayName || 'Sin nombre'}
                            </div>
                            <div style={{ fontSize: '0.875rem', color: '#64748b' }}>
                              ID: {student.id.substring(0, 8)}...
                            </div>
                          </div>
                        </div>
                      </td>
                      <td style={{ padding: '1rem' }}>
                        <div style={{ marginBottom: '0.25rem' }}>
                          <span style={{ color: '#475569', fontSize: '0.875rem' }}>📧</span>
                          <span style={{ marginLeft: '0.5rem', color: '#475569' }}>{student.email}</span>
                        </div>
                        {student.phoneNumber && (
                          <div>
                            <span style={{ color: '#475569', fontSize: '0.875rem' }}>📞</span>
                            <span style={{ marginLeft: '0.5rem', color: '#475569', fontSize: '0.875rem' }}>
                              {student.phoneNumber}
                            </span>
                          </div>
                        )}
                      </td>
                      <td style={{ padding: '1rem', color: '#64748b', fontSize: '0.875rem' }}>
                        <div>🎓 {student.stats?.totalEnrollments || 0} cursos</div>
                        <div>💰 {formatPrice(student.stats?.totalAmount || 0)}</div>
                        <div>📈 {Math.round(student.stats?.averageProgress || 0)}% progreso</div>
                      </td>
                      <td style={{ padding: '1rem', color: '#64748b', fontSize: '0.875rem' }}>
                        {formatDate(student.createdAt)}
                      </td>
                      <td style={{ padding: '1rem' }}>
                        <div style={{
                          padding: '0.25rem 0.75rem',
                          background: student.isActive !== false ? '#d1fae5' : '#fecaca',
                          color: student.isActive !== false ? '#065f46' : '#dc2626',
                          borderRadius: '12px',
                          fontSize: '0.75rem',
                          fontWeight: '500',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.25rem'
                        }}>
                          {student.isActive !== false ? '✅ Activo' : '❌ Inactivo'}
                        </div>
                      </td>
                      <td style={{ padding: '1rem' }}>
                        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                          <button
                            onClick={() => handleViewDetails(student)}
                            style={{
                              padding: '0.25rem 0.75rem',
                              background: '#dbeafe',
                              color: '#1e40af',
                              border: 'none',
                              borderRadius: '4px',
                              cursor: 'pointer',
                              fontSize: '0.75rem',
                              fontWeight: '500',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '0.25rem'
                            }}
                          >
                            👁️ Ver
                          </button>
                          {student.isActive !== false ? (
                            <button
                              onClick={() => handleToggleStatus(student.id, false)}
                              style={{
                                padding: '0.25rem 0.75rem',
                                background: '#fecaca',
                                color: '#dc2626',
                                border: 'none',
                                borderRadius: '4px',
                                cursor: 'pointer',
                                fontSize: '0.75rem',
                                fontWeight: '500',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.25rem'
                              }}
                            >
                              🚫 Desactivar
                            </button>
                          ) : (
                            <button
                              onClick={() => handleToggleStatus(student.id, true)}
                              style={{
                                padding: '0.25rem 0.75rem',
                                background: '#d1fae5',
                                color: '#065f46',
                                border: 'none',
                                borderRadius: '4px',
                                cursor: 'pointer',
                                fontSize: '0.75rem',
                                fontWeight: '500',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.25rem'
                              }}
                            >
                              ✅ Activar
                            </button>
                          )}
                          <button
                            onClick={() => handleSendNotification(student.id)}
                            style={{
                              padding: '0.25rem 0.75rem',
                              background: '#fef3c7',
                              color: '#92400e',
                              border: 'none',
                              borderRadius: '4px',
                              cursor: 'pointer',
                              fontSize: '0.75rem',
                              fontWeight: '500',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '0.25rem'
                            }}
                          >
                            📧 Notificar
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div style={{ 
              padding: '4rem 2rem', 
              textAlign: 'center',
              color: '#94a3b8'
            }}>
              <div style={{ fontSize: '4rem', marginBottom: '1rem', opacity: 0.5 }}>👥</div>
              <h3 style={{ margin: '0 0 0.5rem 0', color: '#64748b' }}>
                No hay estudiantes registrados
              </h3>
              <p style={{ margin: 0, maxWidth: '500px', margin: '0 auto 1.5rem' }}>
                {filters.search || filters.status !== 'all' 
                  ? 'No se encontraron estudiantes con los filtros aplicados.' 
                  : 'Aún no hay estudiantes registrados en la plataforma.'}
              </p>
              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
                <Button
                  onClick={() => setFilters({ search: '', status: 'all' })}
                  variant="outline"
                >
                  🧹 Limpiar filtros
                </Button>
                <Link to="/admin">
                  <Button variant="primary">
                    ← Volver al Dashboard
                  </Button>
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* Resumen estadístico */}
        {students.length > 0 && (
          <div style={{
            marginTop: '2rem',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
            gap: '1rem'
          }}>
            <div style={{
              background: 'white',
              padding: '1.5rem',
              borderRadius: '12px',
              boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
              borderTop: '4px solid #3b82f6'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem' }}>
                <div style={{
                  width: '40px',
                  height: '40px',
                  background: '#dbeafe',
                  borderRadius: '10px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#1e40af',
                  fontSize: '1.25rem'
                }}>
                  👥
                </div>
                <div>
                  <h4 style={{ margin: '0 0 0.25rem 0', color: '#64748b', fontSize: '0.875rem' }}>
                    Total Estudiantes
                  </h4>
                  <p style={{ margin: 0, fontSize: '1.5rem', fontWeight: 'bold', color: '#3b82f6' }}>
                    {students.length}
                  </p>
                </div>
              </div>
              <p style={{ margin: '0.5rem 0 0 0', fontSize: '0.75rem', color: '#94a3b8' }}>
                {students.filter(s => s.isActive !== false).length} activos
              </p>
            </div>
            
            <div style={{
              background: 'white',
              padding: '1.5rem',
              borderRadius: '12px',
              boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
              borderTop: '4px solid #10b981'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem' }}>
                <div style={{
                  width: '40px',
                  height: '40px',
                  background: '#d1fae5',
                  borderRadius: '10px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#065f46',
                  fontSize: '1.25rem'
                }}>
                  🎓
                </div>
                <div>
                  <h4 style={{ margin: '0 0 0.25rem 0', color: '#64748b', fontSize: '0.875rem' }}>
                    Inscripciones Totales
                  </h4>
                  <p style={{ margin: 0, fontSize: '1.5rem', fontWeight: 'bold', color: '#10b981' }}>
                    {students.reduce((sum, s) => sum + (s.stats?.totalEnrollments || 0), 0)}
                  </p>
                </div>
              </div>
              <p style={{ margin: '0.5rem 0 0 0', fontSize: '0.75rem', color: '#94a3b8' }}>
                Promedio: {Math.round(students.reduce((sum, s) => sum + (s.stats?.totalEnrollments || 0), 0) / students.length)} por estudiante
              </p>
            </div>
            
            <div style={{
              background: 'white',
              padding: '1.5rem',
              borderRadius: '12px',
              boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
              borderTop: '4px solid #f59e0b'  // ✅ CORRECTO
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem' }}>
                <div style={{
                  width: '40px',
                  height: '40px',
                  background: '#fef3c7',
                  borderRadius: '10px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#92400e',
                  fontSize: '1.25rem'
                }}>
                  💰
                </div>
                <div>
                  <h4 style={{ margin: '0 0 0.25rem 0', color: '#64748b', fontSize: '0.875rem' }}>
                    Ingresos Totales
                  </h4>
                  <p style={{ margin: 0, fontSize: '1.5rem', fontWeight: 'bold', color: '#f59e0b' }}>
                    {formatPrice(students.reduce((sum, s) => sum + (s.stats?.totalAmount || 0), 0))}
                  </p>
                </div>
              </div>
              <p style={{ margin: '0.5rem 0 0 0', fontSize: '0.75rem', color: '#94a3b8' }}>
                De todos los estudiantes
              </p>
            </div>
            
            <div style={{
              background: 'white',
              padding: '1.5rem',
              borderRadius: '12px',
              boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
              borderTop: '4px solid #8b5cf6'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem' }}>
                <div style={{
                  width: '40px',
                  height: '40px',
                  background: '#f3e8ff',
                  borderRadius: '10px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#7c3aed',
                  fontSize: '1.25rem'
                }}>
                  📈
                </div>
                <div>
                  <h4 style={{ margin: '0 0 0.25rem 0', color: '#64748b', fontSize: '0.875rem' }}>
                    Progreso Promedio
                  </h4>
                  <p style={{ margin: 0, fontSize: '1.5rem', fontWeight: 'bold', color: '#8b5cf6' }}>
                    {Math.round(students.reduce((sum, s) => sum + (s.stats?.averageProgress || 0), 0) / students.length)}%
                  </p>
                </div>
              </div>
              <p style={{ margin: '0.5rem 0 0 0', fontSize: '0.75rem', color: '#94a3b8' }}>
                En todos los cursos
              </p>
            </div>
          </div>
        )}
      </main>

      {/* Modal para ver detalles del estudiante */}
      {showDetailModal && selectedStudent && (
        <StudentDetail
          student={selectedStudent}
          onClose={() => setShowDetailModal(false)}
          onToggleStatus={(isActive) => handleToggleStatus(selectedStudent.id, isActive)}
        />
      )}
    </div>
  );
};

export default Students;