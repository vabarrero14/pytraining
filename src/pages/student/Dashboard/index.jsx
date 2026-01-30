// src/pages/student/Dashboard/index.jsx - VERSIÓN ACTUALIZADA CON CERTIFICADOS
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../../hooks/useAuth';
import { studentService } from '../../../services/studentService';
import { courseService } from '../../../services/courseService';
import Loading from '../../../components/common/Loading';
import Button from '../../../components/common/Button';

const StudentDashboard = () => {
  const { currentUser, userData, logout } = useAuth();
  const [stats, setStats] = useState(null);
  const [enrollments, setEnrollments] = useState([]);
  const [recommendedCourses, setRecommendedCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadStudentData();
  }, []);

  const loadStudentData = async () => {
    setLoading(true);
    setError('');
    
    try {
      // Obtener estadísticas usando tu servicio existente
      const statsResult = await studentService.getStudentStats(currentUser.uid);
      if (statsResult.success) {
        setStats(statsResult.data);
      } else {
        setError(statsResult.error || 'Error al cargar estadísticas');
      }
      
      // Obtener inscripciones (cursos) usando tu servicio existente
      const enrollmentsResult = await studentService.getStudentEnrollments(currentUser.uid);
      if (enrollmentsResult.success) {
        setEnrollments(enrollmentsResult.data.slice(0, 4)); // Primeros 4 cursos
      }

      // Obtener cursos recomendados
      const recommendedResult = await courseService.getRecommendedCourses(currentUser.uid);
      if (recommendedResult.success) {
        setRecommendedCourses(recommendedResult.data.slice(0, 3));
      }
    } catch (err) {
      setError('Error al cargar datos: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const formatPrice = (price) => {
    if (!price || isNaN(price)) return '0 Gs.';
    return new Intl.NumberFormat('es-PY').format(price) + ' Gs.';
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
    } catch {
      return 'Fecha inválida';
    }
  };

  const formatProgress = (progress) => {
    if (progress === undefined || progress === null) return '0%';
    return `${Math.round(progress)}%`;
  };

  const getProgressColor = (progress) => {
    if (progress >= 100) return '#10b981'; // Verde - Completado
    if (progress >= 70) return '#3b82f6';  // Azul - Avanzado
    if (progress >= 30) return '#f59e0b';  // Naranja - En progreso
    return '#ef4444'; // Rojo - Iniciando
  };

  // Calcular certificados (cursos completados)
  const completedCoursesCount = enrollments.filter(e => e.progress >= 100).length;

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '3rem' }}>
        <Loading size="large" />
        <p style={{ color: '#64748b', marginTop: '1rem' }}>Cargando tu panel de estudiante...</p>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 1rem' }}>
      {/* Encabezado */}
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ margin: '0 0 0.5rem 0', color: '#1e293b' }}>
          👋 ¡Hola, {userData?.displayName || currentUser?.email || 'Estudiante'}!
        </h1>
        <p style={{ color: '#64748b', margin: 0 }}>
          Bienvenido a tu panel de aprendizaje de PYTRAINING
        </p>
      </div>

      {/* Mensaje de error */}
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
          gap: '0.5rem'
        }}>
          ⚠️ {error}
        </div>
      )}

      {/* Tarjetas de estadísticas - 5 TARJETAS AHORA */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
        gap: '1rem',
        marginBottom: '2rem'
      }}>
        {/* Tarjeta 1: Cursos */}
        <div style={{
          background: 'white',
          padding: '1.5rem',
          borderRadius: '12px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
          borderTop: '4px solid #3b82f6'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem' }}>
            <div style={{
              width: '48px',
              height: '48px',
              background: '#dbeafe',
              borderRadius: '10px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1.5rem'
            }}>
              🎓
            </div>
            <div>
              <div style={{ color: '#64748b', fontSize: '0.875rem' }}>Cursos Inscritos</div>
              <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#1e293b' }}>
                {stats?.totalEnrollments || enrollments.length || 0}
              </div>
            </div>
          </div>
          <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '0.5rem' }}>
            {stats?.activeEnrollments || 0} activos • {completedCoursesCount || 0} completados
          </div>
        </div>

        {/* Tarjeta 2: Progreso */}
        <div style={{
          background: 'white',
          padding: '1.5rem',
          borderRadius: '12px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
          borderTop: '4px solid #10b981'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem' }}>
            <div style={{
              width: '48px',
              height: '48px',
              background: '#d1fae5',
              borderRadius: '10px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1.5rem'
            }}>
              📈
            </div>
            <div>
              <div style={{ color: '#64748b', fontSize: '0.875rem' }}>Progreso Promedio</div>
              <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#1e293b' }}>
                {formatProgress(stats?.averageProgress)}
              </div>
            </div>
          </div>
          {/* Barra de progreso */}
          <div style={{
            height: '6px',
            background: '#e5e7eb',
            borderRadius: '3px',
            marginTop: '0.75rem',
            overflow: 'hidden'
          }}>
            <div style={{
              height: '100%',
              width: `${Math.min(stats?.averageProgress || 0, 100)}%`,
              background: '#10b981',
              borderRadius: '3px'
            }} />
          </div>
        </div>

        {/* Tarjeta 3: Inversión */}
        <div style={{
          background: 'white',
          padding: '1.5rem',
          borderRadius: '12px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
          borderTop: '4px solid #f59e0b'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem' }}>
            <div style={{
              width: '48px',
              height: '48px',
              background: '#fef3c7',
              borderRadius: '10px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1.5rem'
            }}>
              💰
            </div>
            <div>
              <div style={{ color: '#64748b', fontSize: '0.875rem' }}>Inversión Total</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 'bold', color: '#1e293b' }}>
                {formatPrice(stats?.totalAmount || 0)}
              </div>
            </div>
          </div>
          <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '0.5rem' }}>
            {stats?.totalPayments || 0} pagos realizados
          </div>
        </div>

        {/* Tarjeta 4: Certificados - NUEVA */}
        <div style={{
          background: 'white',
          padding: '1.5rem',
          borderRadius: '12px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
          borderTop: '4px solid #d4af37'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem' }}>
            <div style={{
              width: '48px',
              height: '48px',
              background: '#fef3c7',
              borderRadius: '10px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1.5rem'
            }}>
              🏆
            </div>
            <div>
              <div style={{ color: '#64748b', fontSize: '0.875rem' }}>Certificados</div>
              <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#1e293b' }}>
                {completedCoursesCount || 0}
              </div>
            </div>
          </div>
          <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '0.5rem' }}>
            <Link to="/student/certificates" style={{ color: '#d4af37', textDecoration: 'none', fontWeight: '500' }}>
              Ver mis certificados →
            </Link>
          </div>
        </div>

        {/* Tarjeta 5: Última actividad */}
        <div style={{
          background: 'white',
          padding: '1.5rem',
          borderRadius: '12px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
          borderTop: '4px solid #8b5cf6'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem' }}>
            <div style={{
              width: '48px',
              height: '48px',
              background: '#f3e8ff',
              borderRadius: '10px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1.5rem'
            }}>
              ⏰
            </div>
            <div>
              <div style={{ color: '#64748b', fontSize: '0.875rem' }}>Última Actividad</div>
              <div style={{ fontSize: '0.875rem', fontWeight: '500', color: '#1e293b' }}>
                {userData?.lastLoginAt ? formatDate(userData.lastLoginAt) : 'Hoy'}
              </div>
            </div>
          </div>
          <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '0.5rem' }}>
            Registrado: {formatDate(userData?.createdAt)}
          </div>
        </div>
      </div>

      {/* Sección de cursos recientes */}
      <div style={{
        background: 'white',
        borderRadius: '12px',
        padding: '1.5rem',
        boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
        marginBottom: '2rem'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <h2 style={{ margin: 0, color: '#1e293b' }}>📚 Tus Cursos</h2>
          <Link to="/student/courses" style={{
            textDecoration: 'none',
            color: '#3b82f6',
            fontSize: '0.875rem',
            fontWeight: '500',
            display: 'flex',
            alignItems: 'center',
            gap: '0.25rem'
          }}>
            Ver todos →
          </Link>
        </div>
        
        {enrollments.length > 0 ? (
          <div style={{ display: 'grid', gap: '1rem' }}>
            {enrollments.map((enrollment) => (
              <div key={enrollment.id} style={{
                padding: '1rem',
                border: '1px solid #e5e7eb',
                borderRadius: '8px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                transition: 'all 0.2s',
                ':hover': {
                  borderColor: '#d1d5db',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
                }
              }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: '500', color: '#1e293b', marginBottom: '0.25rem' }}>
                    {enrollment.course?.title || 'Curso no disponible'}
                  </div>
                  <div style={{ color: '#64748b', fontSize: '0.875rem' }}>
                    <span>Progreso: </span>
                    <span style={{ fontWeight: 'bold', color: getProgressColor(enrollment.progress || 0) }}>
                      {formatProgress(enrollment.progress)}
                    </span>
                    <span style={{ marginLeft: '1rem' }}>
                      Estado: 
                      <span style={{
                        marginLeft: '0.25rem',
                        padding: '0.125rem 0.375rem',
                        background: enrollment.status === 'active' ? '#d1fae5' : 
                                  enrollment.status === 'completed' ? '#dbeafe' : '#fef3c7',
                        color: enrollment.status === 'active' ? '#065f46' : 
                              enrollment.status === 'completed' ? '#1e40af' : '#92400e',
                        borderRadius: '4px',
                        fontSize: '0.75rem'
                      }}>
                        {enrollment.status === 'active' ? 'Activo' : 
                         enrollment.status === 'completed' ? 'Completado' : 'Pendiente'}
                      </span>
                    </span>
                  </div>
                </div>
                <Link to={`/student/courses/${enrollment.course?.id}`} style={{
                  padding: '0.5rem 1rem',
                  background: enrollment.progress >= 100 ? '#10b981' : '#3b82f6',
                  color: 'white',
                  textDecoration: 'none',
                  borderRadius: '6px',
                  fontSize: '0.875rem',
                  fontWeight: '500',
                  whiteSpace: 'nowrap',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem'
                }}>
                  {enrollment.progress >= 100 ? '🏆 Ver Certificado' : enrollment.progress > 0 ? '▶️ Continuar' : '🚀 Comenzar'}
                </Link>
              </div>
            ))}
          </div>
        ) : (
          <div style={{ textAlign: 'center', padding: '2rem', color: '#94a3b8' }}>
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📚</div>
            <p style={{ marginBottom: '0.5rem' }}>No estás inscrito en ningún curso aún.</p>
            <p style={{ fontSize: '0.875rem' }}>
              Visita el catálogo para encontrar cursos que se adapten a tus intereses.
            </p>
          </div>
        )}
      </div>

      {/* Sección de cursos recomendados (si hay) */}
      {recommendedCourses.length > 0 && (
        <div style={{
          background: 'white',
          borderRadius: '12px',
          padding: '1.5rem',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
          marginBottom: '2rem',
          border: '1px solid #e2e8f0'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <h2 style={{ margin: 0, color: '#1e293b' }}>🌟 Cursos Recomendados</h2>
            <span style={{ fontSize: '0.875rem', color: '#64748b', fontStyle: 'italic' }}>
              Basado en tus intereses
            </span>
          </div>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1rem' }}>
            {recommendedCourses.map((course) => (
              <div key={course.id} style={{
                padding: '1rem',
                border: '1px solid #e5e7eb',
                borderRadius: '8px',
                transition: 'all 0.2s',
                ':hover': {
                  borderColor: '#3b82f6',
                  boxShadow: '0 4px 6px rgba(59, 130, 246, 0.1)'
                }
              }}>
                <div style={{ fontWeight: '500', color: '#1e293b', marginBottom: '0.5rem' }}>
                  {course.title}
                </div>
                <div style={{ fontSize: '0.875rem', color: '#64748b', marginBottom: '0.75rem' }}>
                  {course.description?.substring(0, 80)}...
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                    👨‍🏫 {course.instructor || 'PYTRAINING'}
                  </div>
                  <button
                    onClick={() => alert('Funcionalidad en desarrollo: Inscribirse en curso')}
                    style={{
                      padding: '0.375rem 0.75rem',
                      background: '#f1f5f9',
                      color: '#475569',
                      border: '1px solid #e2e8f0',
                      borderRadius: '4px',
                      fontSize: '0.75rem',
                      fontWeight: '500',
                      cursor: 'pointer'
                    }}
                  >
                    Ver detalles
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Acciones rápidas - VERSIÓN MEJORADA */}
      <div style={{
        background: 'linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%)',
        borderRadius: '12px',
        padding: '1.5rem',
        border: '1px solid #bae6fd',
        marginBottom: '2rem'
      }}>
        <h3 style={{ margin: '0 0 1rem 0', color: '#0369a1' }}>🚀 Acciones Rápidas</h3>
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          <Link to="/student/courses" style={{
            padding: '0.75rem 1.5rem',
            background: '#3b82f6',
            color: 'white',
            textDecoration: 'none',
            borderRadius: '8px',
            fontWeight: '500',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem'
          }}>
            📚 Explorar cursos
          </Link>
          
          {/* ✅ Botón de certificados */}
          <Link to="/student/certificates" style={{
            padding: '0.75rem 1.5rem',
            background: 'linear-gradient(135deg, #d4af37 0%, #f7ef8a 100%)',
            color: '#654321',
            textDecoration: 'none',
            borderRadius: '8px',
            fontWeight: 'bold',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem'
          }}>
            🏆 Ver certificados
          </Link>
          
          <Link to="/student/profile" style={{
            padding: '0.75rem 1.5rem',
            background: 'white',
            color: '#374151',
            textDecoration: 'none',
            borderRadius: '8px',
            border: '1px solid #d1d5db',
            fontWeight: '500',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem'
          }}>
            👤 Ver mi perfil
          </Link>
          
          <button 
            onClick={() => alert('Funcionalidad en desarrollo: Contactar soporte')}
            style={{
              padding: '0.75rem 1.5rem',
              background: '#d1fae5',
              color: '#065f46',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              fontWeight: '500',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem'
            }}
          >
            📧 Contactar soporte
          </button>
          
          <Button 
            onClick={logout}
            variant="danger"
            style={{
              padding: '0.75rem 1.5rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem'
            }}
          >
            🚪 Cerrar sesión
          </Button>
        </div>
      </div>

      {/* Botón para recargar */}
      <div style={{ textAlign: 'center', marginTop: '2rem' }}>
        <button
          onClick={loadStudentData}
          style={{
            padding: '0.5rem 1rem',
            background: '#f1f5f9',
            border: '1px solid #e2e8f0',
            borderRadius: '6px',
            color: '#475569',
            cursor: 'pointer',
            fontSize: '0.875rem',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.5rem'
          }}
        >
          🔄 Actualizar datos
        </button>
      </div>
    </div>
  );
};

export default StudentDashboard;