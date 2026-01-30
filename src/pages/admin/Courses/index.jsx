// src/pages/admin/Courses/index.jsx
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../../hooks/useAuth';
import { courseService } from '../../../services/courseService';
// O si necesitas ambas:
import CourseForm from '../../../components/admin/CourseForm';
import CourseDetail from '../../../components/admin/CourseDetail';
import Loading from '../../../components/common/Loading';
import Button from '../../../components/common/Button';
import SelectInput from '../../../components/common/Form/SelectInput';

const Courses = () => {
  const { currentUser } = useAuth();
  const [courses, setCourses] = useState([]);
  const [filteredCourses, setFilteredCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  
  // Estados para modales y vistas
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState(null);
  
  // Estados para filtros
  const [filters, setFilters] = useState({
    search: '',
    category: '',
    status: 'all'
  });
  
  // Opciones para filtros
  const categoryOptions = [
    { value: '', label: 'Todas las categorías' },
    { value: 'funcional', label: 'Entrenamiento Funcional' },
    { value: 'cross', label: 'Cross Training' },
    { value: 'preparacion', label: 'Preparación Física' },
    { value: 'empresarial', label: 'Gimnasia Empresarial' }
  ];
  
  const statusOptions = [
    { value: 'all', label: 'Todos los estados' },
    { value: 'active', label: 'Activos' },
    { value: 'inactive', label: 'Inactivos' }
  ];

  // Cargar cursos al inicio
  useEffect(() => {
    loadCourses();
  }, []);

  // Filtrar cursos cuando cambien los filtros
  useEffect(() => {
    filterCourses();
  }, [courses, filters]);

  const loadCourses = async () => {
    setLoading(true);
    setError('');
    
    try {
      const result = await courseService.getAllCourses();
      
      if (result.success) {
        setCourses(result.data);
      } else {
        setError(result.error || 'Error al cargar cursos');
      }
    } catch (error) {
      setError('Error al cargar cursos: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const filterCourses = () => {
    let filtered = [...courses];
    
    // Filtrar por búsqueda
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      filtered = filtered.filter(course =>
        course.title.toLowerCase().includes(searchLower) ||
        course.description.toLowerCase().includes(searchLower) ||
        course.instructor.toLowerCase().includes(searchLower)
      );
    }
    
    // Filtrar por categoría
    if (filters.category) {
      filtered = filtered.filter(course => course.category === filters.category);
    }
    
    // Filtrar por estado
    if (filters.status === 'active') {
      filtered = filtered.filter(course => course.isActive);
    } else if (filters.status === 'inactive') {
      filtered = filtered.filter(course => !course.isActive);
    }
    
    setFilteredCourses(filtered);
  };

  const handleCreateCourse = async (courseData) => {
    setLoading(true);
    
    try {
      const result = await courseService.createCourse(courseData);
      
      if (result.success) {
        setSuccessMessage('✅ Curso creado exitosamente');
        setShowCreateModal(false);
        await loadCourses(); // Recargar lista
        
        // Auto-ocultar mensaje de éxito después de 3 segundos
        setTimeout(() => setSuccessMessage(''), 3000);
      } else {
        setError(result.error || 'Error al crear curso');
      }
    } catch (error) {
      setError('Error al crear curso: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateCourse = async (courseId, updates) => {
    setLoading(true);
    
    try {
      const result = await courseService.updateCourse(courseId, updates);
      
      if (result.success) {
        setSuccessMessage('✅ Curso actualizado exitosamente');
        setShowEditModal(false);
        await loadCourses(); // Recargar lista
        
        setTimeout(() => setSuccessMessage(''), 3000);
      } else {
        setError(result.error || 'Error al actualizar curso');
      }
    } catch (error) {
      setError('Error al actualizar curso: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteCourse = async (courseId) => {
    if (!window.confirm('¿Estás seguro de desactivar este curso? Los estudiantes no podrán inscribirse, pero los ya inscritos mantendrán acceso.')) {
      return;
    }
    
    setLoading(true);
    
    try {
      const result = await courseService.deleteCourse(courseId);
      
      if (result.success) {
        setSuccessMessage('✅ Curso desactivado exitosamente');
        await loadCourses(); // Recargar lista
        
        setTimeout(() => setSuccessMessage(''), 3000);
      } else {
        setError(result.error || 'Error al desactivar curso');
      }
    } catch (error) {
      setError('Error al desactivar curso: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleCourseStatus = async (courseId, isActive) => {
    setLoading(true);
    
    try {
      const result = await courseService.toggleCourseStatus(courseId, isActive);
      
      if (result.success) {
        setSuccessMessage(`✅ Curso ${isActive ? 'activado' : 'desactivado'} exitosamente`);
        await loadCourses(); // Recargar lista
        
        setTimeout(() => setSuccessMessage(''), 3000);
      } else {
        setError(result.error || 'Error al cambiar estado del curso');
      }
    } catch (error) {
      setError('Error al cambiar estado del curso: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetails = (course) => {
    setSelectedCourse(course);
    setShowDetailModal(true);
  };

  const handleEditCourse = (course) => {
    setSelectedCourse(course);
    setShowEditModal(true);
  };

  const formatPrice = (price) => {
    if (!price) return '0 Gs.';
    return new Intl.NumberFormat('es-PY').format(price) + ' Gs.';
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

  if (loading && courses.length === 0) {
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
              📚 Gestión de Cursos
            </h1>
            <p style={{ margin: '0.25rem 0 0 0', color: '#64748b', fontSize: '0.875rem' }}>
              Crea y administra los cursos de PYTRAINING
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
              onClick={() => setShowCreateModal(true)}
              variant="primary"
              style={{
                padding: '0.5rem 1.5rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem'
              }}
            >
              <span>+</span> Crear Nuevo Curso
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
            gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', 
            gap: '1rem',
            marginBottom: '1rem'
          }}>
            {/* Buscador */}
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: '#374151' }}>
                🔍 Buscar cursos
              </label>
              <input
                type="text"
                placeholder="Buscar por título, descripción o instructor..."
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
            
            {/* Filtro por categoría */}
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: '#374151' }}>
                🏷️ Categoría
              </label>
              <SelectInput
                value={filters.category}
                onChange={(e) => setFilters({ ...filters, category: e.target.value })}
                options={categoryOptions}
                placeholder="Seleccionar categoría..."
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
              {filteredCourses.length} cursos encontrados
            </div>
            <Button
              onClick={loadCourses}
              variant="outline"
              style={{
                padding: '0.5rem 1rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem'
              }}
            >
              🔄 Actualizar lista
            </Button>
          </div>
        </div>

        {/* Listado de cursos */}
        <div style={{
          background: 'white',
          borderRadius: '12px',
          overflow: 'hidden',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
        }}>
          {filteredCourses.length > 0 ? (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ background: '#f8fafc' }}>
                    <th style={{ padding: '1rem', textAlign: 'left', color: '#64748b', fontWeight: '500', fontSize: '0.875rem', width: '40%' }}>
                      📝 Curso
                    </th>
                    <th style={{ padding: '1rem', textAlign: 'left', color: '#64748b', fontWeight: '500', fontSize: '0.875rem' }}>
                      🏷️ Categoría
                    </th>
                    <th style={{ padding: '1rem', textAlign: 'left', color: '#64748b', fontWeight: '500', fontSize: '0.875rem' }}>
                      📊 Estadísticas
                    </th>
                    <th style={{ padding: '1rem', textAlign: 'left', color: '#64748b', fontWeight: '500', fontSize: '0.875rem' }}>
                      💰 Precio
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
                  {filteredCourses.map((course, index) => (
                    <tr 
                      key={course.id} 
                      style={{ 
                        borderBottom: '1px solid #e2e8f0',
                        background: index % 2 === 0 ? 'white' : '#fafafa'
                      }}
                    >
                      <td style={{ padding: '1rem' }}>
                        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem' }}>
                          <div style={{
                            width: '60px',
                            height: '60px',
                            borderRadius: '8px',
                            overflow: 'hidden',
                            flexShrink: 0
                          }}>
                            <img 
                              src={course.thumbnail} 
                              alt={course.title}
                              style={{
                                width: '100%',
                                height: '100%',
                                objectFit: 'cover'
                              }}
                            />
                          </div>
                          <div>
                            <div style={{ fontWeight: '500', color: '#1e293b', marginBottom: '0.25rem' }}>
                              {course.title}
                            </div>
                            <div style={{ fontSize: '0.875rem', color: '#64748b', marginBottom: '0.25rem' }}>
                              {course.description?.substring(0, 80)}...
                            </div>
                            <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                              🧑‍🏫 {course.instructor} • 📚 {course.lessonsCount || 0} lecciones • ⏰ {course.duration || 0} horas
                            </div>
                          </div>
                        </div>
                      </td>
                      <td style={{ padding: '1rem' }}>
                        <span style={{
                          padding: '0.25rem 0.75rem',
                          background: '#e0f2fe',
                          color: '#0369a1',
                          borderRadius: '12px',
                          fontSize: '0.75rem',
                          fontWeight: '500',
                          display: 'inline-block'
                        }}>
                          {getCategoryLabel(course.category)}
                        </span>
                      </td>
                      <td style={{ padding: '1rem', color: '#64748b', fontSize: '0.875rem' }}>
                        <div>👥 {course.enrolledStudents || 0} estudiantes</div>
                        <div>📚 {course.lessonsCount || 0} lecciones</div>
                      </td>
                      <td style={{ padding: '1rem', fontWeight: 'bold', color: '#10b981' }}>
                        {formatPrice(course.price)}
                      </td>
                      <td style={{ padding: '1rem' }}>
                        <div style={{
                          padding: '0.25rem 0.75rem',
                          background: course.isActive ? '#d1fae5' : '#fecaca',
                          color: course.isActive ? '#065f46' : '#dc2626',
                          borderRadius: '12px',
                          fontSize: '0.75rem',
                          fontWeight: '500',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.25rem'
                        }}>
                          {course.isActive ? '✅ Activo' : '❌ Inactivo'}
                        </div>
                      </td>
                      <td style={{ padding: '1rem' }}>
                        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                          <button
                            onClick={() => handleViewDetails(course)}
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
                            👁️ Detalles
                          </button>
                          <button
                            onClick={() => handleEditCourse(course)}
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
                            ✏️ Editar
                          </button>
                          {course.isActive ? (
                            <button
                              onClick={() => handleToggleCourseStatus(course.id, false)}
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
                              onClick={() => handleToggleCourseStatus(course.id, true)}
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
              <div style={{ fontSize: '4rem', marginBottom: '1rem', opacity: 0.5 }}>📚</div>
              <h3 style={{ margin: '0 0 0.5rem 0', color: '#64748b' }}>
                No hay cursos disponibles
              </h3>
              <p style={{ margin: 0, maxWidth: '500px', margin: '0 auto 1.5rem' }}>
                {filters.search || filters.category || filters.status !== 'all' 
                  ? 'No se encontraron cursos con los filtros aplicados.' 
                  : 'Comienza creando el primer curso para tu plataforma.'}
              </p>
              <Button
                onClick={() => setShowCreateModal(true)}
                variant="primary"
                style={{
                  padding: '0.75rem 2rem',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.5rem'
                }}
              >
                + Crear Primer Curso
              </Button>
            </div>
          )}
        </div>

        {/* Resumen estadístico */}
        {courses.length > 0 && (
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
                  📚
                </div>
                <div>
                  <h4 style={{ margin: '0 0 0.25rem 0', color: '#64748b', fontSize: '0.875rem' }}>
                    Total de Cursos
                  </h4>
                  <p style={{ margin: 0, fontSize: '1.5rem', fontWeight: 'bold', color: '#10b981' }}>
                    {courses.length}
                  </p>
                </div>
              </div>
              <p style={{ margin: '0.5rem 0 0 0', fontSize: '0.75rem', color: '#94a3b8' }}>
                {courses.filter(c => c.isActive).length} activos • {courses.filter(c => !c.isActive).length} inactivos
              </p>
            </div>
            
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
                    Estudiantes Totales
                  </h4>
                  <p style={{ margin: 0, fontSize: '1.5rem', fontWeight: 'bold', color: '#3b82f6' }}>
                    {courses.reduce((sum, course) => sum + (course.enrolledStudents || 0), 0)}
                  </p>
                </div>
              </div>
              <p style={{ margin: '0.5rem 0 0 0', fontSize: '0.75rem', color: '#94a3b8' }}>
                En todos los cursos
              </p>
            </div>
            
            <div style={{
              background: 'white',
              padding: '1.5rem',
              borderRadius: '12px',
              boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
              borderTop: '4px solid #f59e0b'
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
                    Valor Total
                  </h4>
                  <p style={{ margin: 0, fontSize: '1.5rem', fontWeight: 'bold', color: '#f59e0b' }}>
                    {formatPrice(courses.reduce((sum, course) => sum + (course.price || 0), 0))}
                  </p>
                </div>
              </div>
              <p style={{ margin: '0.5rem 0 0 0', fontSize: '0.75rem', color: '#94a3b8' }}>
                Suma de precios de todos los cursos
              </p>
            </div>
          </div>
        )}
      </main>

      {/* Modal para crear curso */}
      {showCreateModal && (
        <CourseForm
          mode="create"
          onSubmit={handleCreateCourse}
          onClose={() => setShowCreateModal(false)}
          loading={loading}
        />
      )}

      {/* Modal para editar curso */}
      {showEditModal && selectedCourse && (
        <CourseForm
          mode="edit"
          course={selectedCourse}
          onSubmit={(updates) => handleUpdateCourse(selectedCourse.id, updates)}
          onClose={() => setShowEditModal(false)}
          loading={loading}
        />
      )}

      {/* Modal para ver detalles del curso */}
      {showDetailModal && selectedCourse && (
        <CourseDetail
          course={selectedCourse}
          onClose={() => setShowDetailModal(false)}
          onEdit={() => {
            setShowDetailModal(false);
            setShowEditModal(true);
          }}
        />
      )}
    </div>
  );
};

export default Courses;