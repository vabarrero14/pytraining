// src/components/admin/CourseDetail.jsx - VERSIÓN CORREGIDA PARA MODAL
import React, { useState, useEffect } from 'react';
import { courseService } from '../../services/courseService';
import Loading from '../common/Loading';
import Button from '../common/Button';
import LessonManager from './LessonManager';

const CourseDetail = ({ course: initialCourse, onClose, onEdit }) => {
  const [course, setCourse] = useState(initialCourse);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('info');
  const [editMode, setEditMode] = useState(false);
  const [courseForm, setCourseForm] = useState({
    title: '',
    description: '',
    category: '',
    instructor: '',
    duration: '',
    price: 0,
    isActive: true,
    isFree: false
  });

  // ========== DEBUGGING ==========
  console.log('🔍 [Admin CourseDetail] Prop course recibido:', initialCourse);
  console.log('🔍 [Admin CourseDetail] ID del curso:', initialCourse?.id);

  useEffect(() => {
    if (initialCourse && initialCourse.id) {
      console.log('✅ Curso recibido por props');
      // Si ya tenemos el curso completo, usarlo directamente
      if (initialCourse.title && initialCourse.description) {
        setCourse(initialCourse);
        setCourseForm({
          title: initialCourse.title || '',
          description: initialCourse.description || '',
          category: initialCourse.category || '',
          instructor: initialCourse.instructor || '',
          duration: initialCourse.duration || '',
          price: initialCourse.price || 0,
          isActive: initialCourse.isActive !== false,
          isFree: initialCourse.isFree || false
        });
      } else {
        // Si solo tenemos el ID, cargar el curso
        loadCourse();
      }
    } else {
      console.error('❌ ERROR: CourseDetail recibió un curso sin ID');
      setError('Error: Curso sin ID válido');
    }
  }, [initialCourse]);

  const loadCourse = async () => {
    if (!initialCourse?.id) return;
    
    setLoading(true);
    try {
      const result = await courseService.getCourseById(initialCourse.id);
      if (result.success) {
        setCourse(result.data);
        setCourseForm({
          title: result.data.title || '',
          description: result.data.description || '',
          category: result.data.category || '',
          instructor: result.data.instructor || '',
          duration: result.data.duration || '',
          price: result.data.price || 0,
          isActive: result.data.isActive !== false,
          isFree: result.data.isFree || false
        });
      } else {
        setError(result.error);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleFormChange = (e) => {
    const { name, value, type, checked } = e.target;
    setCourseForm(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked :
              type === 'number' ? parseFloat(value) || 0 : value
    }));
  };

  const handleSaveCourse = async () => {
    if (!initialCourse?.id) return;
    
    try {
      const result = await courseService.updateCourse(initialCourse.id, courseForm);
      if (result.success) {
        await loadCourse();
        setEditMode(false);
      } else {
        setError(result.error);
      }
    } catch (err) {
      setError(err.message);
    }
  };

  const handleToggleStatus = async () => {
    if (!initialCourse?.id) return;
    
    try {
      const newStatus = !course.isActive;
      const result = await courseService.updateCourse(initialCourse.id, { isActive: newStatus });
      if (result.success) {
        await loadCourse();
      } else {
        setError(result.error);
      }
    } catch (err) {
      setError(err.message);
    }
  };

  // Si estamos cargando
  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '3rem' }}>
        <Loading size="large" />
        <p style={{ color: '#64748b', marginTop: '1rem' }}>Cargando curso...</p>
      </div>
    );
  }

  // Si hay error o no hay curso
  if (error || !course) {
    return (
      <div style={{ padding: '2rem', textAlign: 'center' }}>
        <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>⚠️</div>
        <h3 style={{ color: '#dc2626' }}>Error</h3>
        <p style={{ color: '#64748b', marginBottom: '1.5rem' }}>
          {error || 'Curso no encontrado'}
        </p>
        <Button onClick={onClose}>
          ← Volver a cursos
        </Button>
      </div>
    );
  }

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'rgba(0,0,0,0.5)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000,
      padding: '1rem'
    }}>
      <div style={{
        maxWidth: '1200px',
        width: '100%',
        maxHeight: '90vh',
        background: 'white',
        borderRadius: '12px',
        overflow: 'auto'
      }}>
        {/* Header del modal */}
        <div style={{
          padding: '1.5rem',
          borderBottom: '1px solid #e5e7eb',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <div>
            <h2 style={{ margin: 0, color: '#1e293b' }}>Detalles del Curso</h2>
            <p style={{ margin: '0.25rem 0 0 0', color: '#64748b', fontSize: '0.875rem' }}>
              ID: {course.id}
            </p>
          </div>
          <button
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              fontSize: '1.5rem',
              cursor: 'pointer',
              color: '#64748b'
            }}
          >
            ×
          </button>
        </div>

        {/* Contenido principal */}
        <div style={{ padding: '0 1rem 2rem 1rem' }}>
          {/* Header del curso */}
          <div style={{ marginBottom: '2rem' }}>
            <div style={{
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              borderRadius: '12px',
              padding: '2rem',
              color: 'white',
              marginBottom: '1.5rem'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  {editMode ? (
                    <input
                      type="text"
                      name="title"
                      value={courseForm.title}
                      onChange={handleFormChange}
                      style={{
                        fontSize: '1.875rem',
                        fontWeight: 'bold',
                        background: 'rgba(255,255,255,0.1)',
                        border: '1px solid rgba(255,255,255,0.3)',
                        color: 'white',
                        padding: '0.5rem',
                        borderRadius: '6px',
                        width: '100%',
                        marginBottom: '0.5rem'
                      }}
                    />
                  ) : (
                    <h1 style={{ margin: '0 0 0.5rem 0', fontSize: '1.875rem' }}>
                      {course.title}
                    </h1>
                  )}
                  {editMode ? (
                    <textarea
                      name="description"
                      value={courseForm.description}
                      onChange={handleFormChange}
                      rows="2"
                      style={{
                        background: 'rgba(255,255,255,0.1)',
                        border: '1px solid rgba(255,255,255,0.3)',
                        color: 'white',
                        padding: '0.5rem',
                        borderRadius: '6px',
                        width: '100%',
                        resize: 'vertical'
                      }}
                      placeholder="Descripción del curso"
                    />
                  ) : (
                    <p style={{ margin: '0 0 1rem 0', opacity: 0.9 }}>
                      {course.description || 'Sin descripción'}
                    </p>
                  )}
                </div>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  {editMode ? (
                    <>
                      <Button onClick={() => { setEditMode(false); loadCourse(); }} variant="outline" style={{ background: 'rgba(255,255,255,0.2)' }}>
                        Cancelar
                      </Button>
                      <Button onClick={handleSaveCourse} variant="primary">
                        💾 Guardar
                      </Button>
                    </>
                  ) : (
                    <>
                      <Button onClick={() => setEditMode(true)} variant="outline" style={{ background: 'rgba(255,255,255,0.2)' }}>
                        ✏️ Editar
                      </Button>
                      <Button onClick={handleToggleStatus} variant={course.isActive ? "danger" : "success"}>
                        {course.isActive ? '❌ Desactivar' : '✅ Activar'}
                      </Button>
                    </>
                  )}
                </div>
              </div>

              {/* Estadísticas */}
              <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap', marginTop: '1rem' }}>
                <div>
                  <div style={{ fontSize: '0.875rem', opacity: 0.8 }}>Inscripciones</div>
                  <div style={{ fontWeight: '500' }}>{course.stats?.totalEnrollments || 0}</div>
                </div>
                <div>
                  <div style={{ fontSize: '0.875rem', opacity: 0.8 }}>Lecciones</div>
                  <div style={{ fontWeight: '500' }}>{course.lessons?.length || 0}</div>
                </div>
                <div>
                  <div style={{ fontSize: '0.875rem', opacity: 0.8 }}>Progreso promedio</div>
                  <div style={{ fontWeight: '500' }}>{Math.round(course.stats?.averageProgress || 0)}%</div>
                </div>
                <div>
                  <div style={{ fontSize: '0.875rem', opacity: 0.8 }}>Ingresos</div>
                  <div style={{ fontWeight: '500' }}>${(course.stats?.totalRevenue || 0).toFixed(2)}</div>
                </div>
              </div>
            </div>
          </div>

          {/* Pestañas */}
          <div style={{ marginBottom: '1.5rem' }}>
            <div style={{
              display: 'flex',
              borderBottom: '1px solid #e5e7eb',
              gap: '0.5rem'
            }}>
              <button
                onClick={() => setActiveTab('info')}
                style={{
                  padding: '0.75rem 1.5rem',
                  background: activeTab === 'info' ? '#3b82f6' : 'transparent',
                  color: activeTab === 'info' ? 'white' : '#64748b',
                  border: 'none',
                  borderBottom: activeTab === 'info' ? '2px solid #3b82f6' : 'none',
                  cursor: 'pointer',
                  fontWeight: '500',
                  borderRadius: '6px 6px 0 0'
                }}
              >
                📋 Información del Curso
              </button>
              <button
                onClick={() => setActiveTab('lessons')}
                style={{
                  padding: '0.75rem 1.5rem',
                  background: activeTab === 'lessons' ? '#3b82f6' : 'transparent',
                  color: activeTab === 'lessons' ? 'white' : '#64748b',
                  border: 'none',
                  borderBottom: activeTab === 'lessons' ? '2px solid #3b82f6' : 'none',
                  cursor: 'pointer',
                  fontWeight: '500',
                  borderRadius: '6px 6px 0 0'
                }}
              >
                📖 Gestión de Lecciones ({course.lessons?.length || 0})
              </button>
            </div>
          </div>

          {/* Contenido según pestaña activa */}
          {activeTab === 'info' ? (
            <div style={{
              background: 'white',
              borderRadius: '12px',
              padding: '2rem',
              boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
            }}>
              <h3 style={{ margin: '0 0 1.5rem 0', color: '#1e293b' }}>📋 Detalles del Curso</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
                {/* Información básica */}
                <div>
                  <h4 style={{ margin: '0 0 1rem 0', color: '#374151' }}>Información básica</h4>
                  <div style={{ marginBottom: '1rem' }}>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: '#374151' }}>
                      Categoría
                    </label>
                    {editMode ? (
                      <input
                        type="text"
                        name="category"
                        value={courseForm.category}
                        onChange={handleFormChange}
                        style={{
                          width: '100%',
                          padding: '0.75rem',
                          border: '1px solid #d1d5db',
                          borderRadius: '8px',
                          fontSize: '0.875rem'
                        }}
                      />
                    ) : (
                      <div style={{ color: '#64748b' }}>{course.category || 'No especificada'}</div>
                    )}
                  </div>
                  <div style={{ marginBottom: '1rem' }}>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: '#374151' }}>
                      Instructor
                    </label>
                    {editMode ? (
                      <input
                        type="text"
                        name="instructor"
                        value={courseForm.instructor}
                        onChange={handleFormChange}
                        style={{
                          width: '100%',
                          padding: '0.75rem',
                          border: '1px solid #d1d5db',
                          borderRadius: '8px',
                          fontSize: '0.875rem'
                        }}
                      />
                    ) : (
                      <div style={{ color: '#64748b' }}>{course.instructor || 'No especificado'}</div>
                    )}
                  </div>
                  <div style={{ marginBottom: '1rem' }}>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: '#374151' }}>
                      Duración
                    </label>
                    {editMode ? (
                      <input
                        type="text"
                        name="duration"
                        value={courseForm.duration}
                        onChange={handleFormChange}
                        style={{
                          width: '100%',
                          padding: '0.75rem',
                          border: '1px solid #d1d5db',
                          borderRadius: '8px',
                          fontSize: '0.875rem'
                        }}
                        placeholder="Ej: 30 horas"
                      />
                    ) : (
                      <div style={{ color: '#64748b' }}>{course.duration || 'Flexible'}</div>
                    )}
                  </div>
                  <div style={{ marginBottom: '1rem' }}>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: '#374151' }}>
                      Precio
                    </label>
                    {editMode ? (
                      <input
                        type="number"
                        name="price"
                        value={courseForm.price}
                        onChange={handleFormChange}
                        min="0"
                        step="0.01"
                        style={{
                          width: '100%',
                          padding: '0.75rem',
                          border: '1px solid #d1d5db',
                          borderRadius: '8px',
                          fontSize: '0.875rem'
                        }}
                      />
                    ) : (
                      <div style={{ color: '#64748b' }}>
                        {course.isFree ? 'Gratis' : `$${course.price?.toFixed(2) || '0.00'}`}
                      </div>
                    )}
                  </div>
                  {editMode && (
                    <div style={{ marginBottom: '1rem' }}>
                      <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                        <input
                          type="checkbox"
                          name="isFree"
                          checked={courseForm.isFree}
                          onChange={handleFormChange}
                          style={{ width: '1rem', height: '1rem' }}
                        />
                        <span style={{ color: '#374151' }}>¿Curso gratuito?</span>
                      </label>
                    </div>
                  )}
                </div>

                {/* Estadísticas y metadatos */}
                <div>
                  <h4 style={{ margin: '0 0 1rem 0', color: '#374151' }}>Estadísticas</h4>
                  <div style={{
                    background: '#f8fafc',
                    borderRadius: '8px',
                    padding: '1.5rem',
                    marginBottom: '1.5rem'
                  }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                      <div>
                        <div style={{ fontSize: '0.875rem', color: '#64748b' }}>Total inscritos</div>
                        <div style={{ fontSize: '1.25rem', fontWeight: 'bold', color: '#1e293b' }}>
                          {course.stats?.totalEnrollments || 0}
                        </div>
                      </div>
                      <div>
                        <div style={{ fontSize: '0.875rem', color: '#64748b' }}>Activos</div>
                        <div style={{ fontSize: '1.25rem', fontWeight: 'bold', color: '#10b981' }}>
                          {course.stats?.activeEnrollments || 0}
                        </div>
                      </div>
                      <div>
                        <div style={{ fontSize: '0.875rem', color: '#64748b' }}>Completados</div>
                        <div style={{ fontSize: '1.25rem', fontWeight: 'bold', color: '#8b5cf6' }}>
                          {course.stats?.completedEnrollments || 0}
                        </div>
                      </div>
                      <div>
                        <div style={{ fontSize: '0.875rem', color: '#64748b' }}>Ingresos totales</div>
                        <div style={{ fontSize: '1.25rem', fontWeight: 'bold', color: '#f59e0b' }}>
                          ${(course.stats?.totalRevenue || 0).toFixed(2)}
                        </div>
                      </div>
                    </div>
                  </div>

                  <h4 style={{ margin: '0 0 1rem 0', color: '#374151' }}>Metadatos</h4>
                  <div style={{ color: '#64748b', fontSize: '0.875rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                      <span>Estado:</span>
                      <span style={{
                        color: course.isActive ? '#10b981' : '#ef4444',
                        fontWeight: '500'
                      }}>
                        {course.isActive ? '✅ Activo' : '❌ Inactivo'}
                      </span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                      <span>ID del curso:</span>
                      <span style={{ fontFamily: 'monospace' }}>{course.id}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                      <span>Creado:</span>
                      <span>{course.createdAt ? new Date(course.createdAt.seconds * 1000).toLocaleDateString('es-PY') : 'N/A'}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                      <span>Actualizado:</span>
                      <span>{course.updatedAt ? new Date(course.updatedAt.seconds * 1000).toLocaleDateString('es-PY') : 'N/A'}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Acciones adicionales */}
              {!editMode && (
                <div style={{
                  marginTop: '2rem',
                  paddingTop: '1.5rem',
                  borderTop: '1px solid #e5e7eb',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}>
                  <div>
                    <h4 style={{ margin: '0 0 0.5rem 0', color: '#374151' }}>Acciones del curso</h4>
                    <p style={{ color: '#64748b', fontSize: '0.875rem', margin: 0 }}>
                      Administra las lecciones, inscripciones y más
                    </p>
                  </div>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <Button onClick={() => setActiveTab('lessons')} variant="primary">
                      📖 Gestionar lecciones
                    </Button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            /* Pestaña de lecciones */
            <div>
              <LessonManager
                courseId={course.id}
                courseTitle={course.title}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CourseDetail;