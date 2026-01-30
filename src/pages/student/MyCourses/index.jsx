// src/pages/student/MyCourses/index.jsx - VERSIÓN COMPLETA CON CERTIFICADOS
import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../../hooks/useAuth';
import { studentService } from '../../../services/studentService';
import Loading from '../../../components/common/Loading';

const MyCourses = () => {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const [enrollments, setEnrollments] = useState([]);
  const [filteredEnrollments, setFilteredEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Estados para filtros
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');

  useEffect(() => {
    loadCourses();
  }, []);

  // Filtrar cursos cuando cambien los filtros
  useEffect(() => {
    filterCourses();
  }, [enrollments, searchTerm, statusFilter, categoryFilter]);

  const loadCourses = async () => {
    setLoading(true);
    setError('');
    
    try {
      console.log('🔄 Cargando cursos del estudiante:', currentUser?.uid);
      const result = await studentService.getStudentEnrollments(currentUser.uid);
      
      if (result.success) {
        setEnrollments(result.data);
        console.log('✅ Cursos cargados:', result.data.length);
        
        // Debug: mostrar estructura de datos
        if (result.data.length > 0) {
          console.log('📋 Estructura del primer enrollment:', result.data[0]);
          console.log('🔍 Course object:', result.data[0].course);
          console.log('🔍 Course ID (course?.id):', result.data[0].course?.id);
          console.log('🔍 Course ID (courseId):', result.data[0].courseId);
        }
      } else {
        console.error('❌ Error cargando cursos:', result.error);
        setError(result.error || 'Error al cargar cursos');
      }
    } catch (err) {
      console.error('❌ Excepción cargando cursos:', err);
      setError('Error al cargar cursos: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const filterCourses = () => {
    let filtered = [...enrollments];

    // Filtrar por búsqueda
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(enrollment =>
        enrollment.course?.title?.toLowerCase().includes(term) ||
        enrollment.course?.description?.toLowerCase().includes(term) ||
        enrollment.course?.instructor?.toLowerCase().includes(term)
      );
    }

    // Filtrar por estado
    if (statusFilter !== 'all') {
      filtered = filtered.filter(enrollment => {
        if (statusFilter === 'active') return enrollment.status === 'active';
        if (statusFilter === 'completed') return enrollment.status === 'completed';
        if (statusFilter === 'pending') return enrollment.progress === 0;
        if (statusFilter === 'in-progress') return enrollment.progress > 0 && enrollment.progress < 100;
        return true;
      });
    }

    // Filtrar por categoría
    if (categoryFilter !== 'all') {
      filtered = filtered.filter(enrollment => 
        enrollment.course?.category === categoryFilter
      );
    }

    setFilteredEnrollments(filtered);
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

  const getStatusLabel = (status, progress) => {
    if (status === 'completed') return 'Completado';
    if (progress >= 100) return 'Completado';
    if (progress > 0) return 'En progreso';
    return 'Pendiente';
  };

  const getStatusColor = (status, progress) => {
    if (status === 'completed' || progress >= 100) return '#10b981';
    if (progress > 0) return '#3b82f6';
    return '#6b7280';
  };

  const getCategoryLabel = (category) => {
    const labels = {
      'funcional': 'Entrenamiento Funcional',
      'cross': 'Cross Training',
      'preparacion': 'Preparación Física',
      'empresarial': 'Gimnasia Empresarial'
    };
    return labels[category] || category;
  };

  // Obtener categorías únicas de los cursos
  const categories = [...new Set(enrollments.map(e => e.course?.category).filter(Boolean))];

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '3rem' }}>
        <Loading size="large" />
        <p style={{ color: '#64748b', marginTop: '1rem' }}>Cargando tus cursos...</p>
      </div>
    );
  }

  // Debug final antes de renderizar
  console.log('=== DEBUG MyCourses antes de render ===');
  console.log('Total enrollments:', enrollments.length);
  console.log('Enrollments filtrados:', filteredEnrollments.length);
  
  if (filteredEnrollments.length > 0) {
    console.log('Primer enrollment filtrado:', filteredEnrollments[0]);
  }

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
      {/* Encabezado */}
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ margin: '0 0 0.5rem 0', color: '#1e293b' }}>📚 Mis Cursos</h1>
        <p style={{ color: '#64748b', margin: 0 }}>
          Gestiona tu aprendizaje y sigue tu progreso
        </p>
        <p style={{ fontSize: '0.875rem', color: '#94a3b8', marginTop: '0.25rem' }}>
          Total de cursos inscritos: {enrollments.length}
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
          marginBottom: '1.5rem'
        }}>
          ⚠️ {error}
        </div>
      )}

      {/* Filtros y búsqueda */}
      <div style={{
        background: 'white',
        borderRadius: '12px',
        padding: '1.5rem',
        boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
        marginBottom: '2rem'
      }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
          gap: '1rem',
          marginBottom: '1rem'
        }}>
          {/* Búsqueda */}
          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: '#374151' }}>
              🔍 Buscar curso
            </label>
            <input
              type="text"
              placeholder="Buscar por título, descripción o instructor..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{
                width: '100%',
                padding: '0.75rem',
                border: '1px solid #d1d5db',
                borderRadius: '8px',
                fontSize: '0.875rem'
              }}
            />
          </div>

          {/* Filtro por estado */}
          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: '#374151' }}>
              📊 Estado
            </label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              style={{
                width: '100%',
                padding: '0.75rem',
                border: '1px solid #d1d5db',
                borderRadius: '8px',
                fontSize: '0.875rem',
                background: 'white'
              }}
            >
              <option value="all">Todos los estados</option>
              <option value="active">Activos</option>
              <option value="in-progress">En progreso</option>
              <option value="completed">Completados</option>
              <option value="pending">Pendientes</option>
            </select>
          </div>

          {/* Filtro por categoría */}
          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: '#374151' }}>
              🏷️ Categoría
            </label>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              style={{
                width: '100%',
                padding: '0.75rem',
                border: '1px solid #d1d5db',
                borderRadius: '8px',
                fontSize: '0.875rem',
                background: 'white'
              }}
            >
              <option value="all">Todas las categorías</option>
              {categories.map(category => (
                <option key={category} value={category}>
                  {getCategoryLabel(category)}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ color: '#64748b', fontSize: '0.875rem' }}>
            {filteredEnrollments.length} cursos encontrados
          </div>
          <button
            onClick={() => {
              setSearchTerm('');
              setStatusFilter('all');
              setCategoryFilter('all');
            }}
            style={{
              padding: '0.5rem 1rem',
              background: '#f1f5f9',
              border: '1px solid #e2e8f0',
              borderRadius: '6px',
              color: '#475569',
              cursor: 'pointer',
              fontSize: '0.875rem'
            }}
          >
            🧹 Limpiar filtros
          </button>
        </div>
      </div>

      {/* Lista de cursos */}
      {filteredEnrollments.length > 0 ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {filteredEnrollments.map((enrollment) => {
            // Determinar el ID del curso de forma segura
            const courseId = enrollment.course?.id || enrollment.courseId;
            
            if (!courseId) {
              console.error('❌ Enrollment sin ID de curso:', enrollment);
              return null; // No renderizar si no tiene ID
            }
            
            return (
              <div
                key={enrollment.id}
                style={{
                  background: 'white',
                  borderRadius: '12px',
                  padding: '1.5rem',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
                  borderLeft: `4px solid ${getProgressColor(enrollment.progress || 0)}`
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
                      <h3 style={{ margin: 0, color: '#1e293b' }}>
                        {enrollment.course?.title || 'Curso sin título'}
                      </h3>
                      <span style={{
                        padding: '0.25rem 0.5rem',
                        background: getStatusColor(enrollment.status, enrollment.progress),
                        color: 'white',
                        borderRadius: '4px',
                        fontSize: '0.75rem',
                        fontWeight: '500'
                      }}>
                        {getStatusLabel(enrollment.status, enrollment.progress)}
                      </span>
                    </div>
                    
                    <p style={{ color: '#64748b', margin: '0 0 0.75rem 0', fontSize: '0.875rem' }}>
                      {enrollment.course?.description?.substring(0, 150)}...
                    </p>
                    
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', fontSize: '0.875rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: '#64748b' }}>
                        <span>🏷️</span>
                        <span>{getCategoryLabel(enrollment.course?.category)}</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: '#64748b' }}>
                        <span>🧑‍🏫</span>
                        <span>{enrollment.course?.instructor || 'Instructor no especificado'}</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: '#64748b' }}>
                        <span>📅</span>
                        <span>Inscrito: {formatDate(enrollment.enrolledAt)}</span>
                      </div>
                      {enrollment.course?.duration && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: '#64748b' }}>
                          <span>⏰</span>
                          <span>{enrollment.course.duration} horas</span>
                        </div>
                      )}
                    </div>
                  </div>
                  
                  {/* Progreso */}
                  <div style={{ textAlign: 'center', minWidth: '100px' }}>
                    <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: getProgressColor(enrollment.progress || 0) }}>
                      {formatProgress(enrollment.progress)}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '0.25rem' }}>
                      Progreso
                    </div>
                  </div>
                </div>

                {/* Barra de progreso */}
                <div style={{ marginBottom: '1.5rem' }}>
                  <div style={{
                    height: '6px',
                    background: '#e5e7eb',
                    borderRadius: '3px',
                    overflow: 'hidden'
                  }}>
                    <div style={{
                      height: '100%',
                      width: `${Math.min(enrollment.progress || 0, 100)}%`,
                      background: getProgressColor(enrollment.progress || 0),
                      borderRadius: '3px'
                    }} />
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.25rem' }}>
                    <span style={{ fontSize: '0.75rem', color: '#64748b' }}>0%</span>
                    <span style={{ fontSize: '0.75rem', color: '#64748b' }}>100%</span>
                  </div>
                </div>

                {/* Acciones - VERSIÓN CORREGIDA Y SEGURA */}
                <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                  {/* BOTÓN "VER DETALLES" - Versión segura */}
                  <Link
                    to={`/student/courses/${courseId}`}
                    style={{
                      padding: '0.5rem 1rem',
                      background: '#3b82f6',
                      color: 'white',
                      textDecoration: 'none',
                      borderRadius: '6px',
                      fontSize: '0.875rem',
                      fontWeight: '500',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem'
                    }}
                    onClick={() => {
                      console.log('🔗 Navegando a curso con ID:', courseId);
                      console.log('📦 Enrollment:', {
                        id: enrollment.id,
                        courseId: courseId,
                        course: enrollment.course,
                        status: enrollment.status,
                        progress: enrollment.progress
                      });
                    }}
                  >
                    📖 Ver detalles
                  </Link>
                  
                  <button
                    onClick={() => alert('Funcionalidad en desarrollo: Acceder directamente al curso')}
                    style={{
                      padding: '0.5rem 1rem',
                      background: '#f1f5f9',
                      color: '#374151',
                      border: '1px solid #e2e8f0',
                      borderRadius: '6px',
                      fontSize: '0.875rem',
                      fontWeight: '500',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem'
                    }}
                  >
                    {enrollment.progress > 0 ? '▶️ Continuar' : '🚀 Comenzar'}
                  </button>
                  
                  {/* ✅ BOTÓN DE CERTIFICADO ACTUALIZADO */}
                  {enrollment.progress >= 100 && (
                    <Link
                      to="/student/certificates"
                      style={{
                        padding: '0.5rem 1rem',
                        background: '#d1fae5',
                        color: '#065f46',
                        textDecoration: 'none',
                        borderRadius: '6px',
                        fontSize: '0.875rem',
                        fontWeight: '500',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem'
                      }}
                      onClick={(e) => {
                        console.log('🏆 Navegando a certificados del curso:', courseId);
                        // Opcional: guardar el cursoId en sessionStorage para filtrar
                        sessionStorage.setItem('lastCompletedCourse', courseId);
                      }}
                    >
                      🏆 Ver certificado
                    </Link>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div style={{
          background: 'white',
          borderRadius: '12px',
          padding: '3rem',
          textAlign: 'center',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
        }}>
          <div style={{ fontSize: '4rem', marginBottom: '1rem', color: '#cbd5e1' }}>
            📚
          </div>
          <h3 style={{ margin: '0 0 0.5rem 0', color: '#64748b' }}>
            {enrollments.length === 0 ? 'No tienes cursos inscritos' : 'No se encontraron cursos con los filtros aplicados'}
          </h3>
          <p style={{ color: '#94a3b8', marginBottom: '1.5rem' }}>
            {enrollments.length === 0 
              ? 'Explora nuestro catálogo de cursos para comenzar tu aprendizaje.' 
              : 'Intenta con otros filtros de búsqueda.'}
          </p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
            <button
              onClick={() => {
                setSearchTerm('');
                setStatusFilter('all');
                setCategoryFilter('all');
              }}
              style={{
                padding: '0.75rem 1.5rem',
                background: '#f1f5f9',
                border: '1px solid #e2e8f0',
                borderRadius: '8px',
                color: '#475569',
                cursor: 'pointer',
                fontWeight: '500'
              }}
            >
              🧹 Limpiar filtros
            </button>
            <Link to="/student" style={{
              padding: '0.75rem 1.5rem',
              background: '#3b82f6',
              color: 'white',
              textDecoration: 'none',
              borderRadius: '8px',
              fontWeight: '500'
            }}>
              🏠 Volver al Dashboard
            </Link>
          </div>
        </div>
      )}

      {/* Botón para recargar */}
      <div style={{ textAlign: 'center', marginTop: '2rem' }}>
        <button
          onClick={loadCourses}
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
          🔄 Actualizar lista
        </button>
        <p style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '0.5rem' }}>
          Última actualización: {new Date().toLocaleTimeString('es-PY')}
        </p>
      </div>
    </div>
  );
};

export default MyCourses;