// src/components/admin/CourseDetail.jsx - VERSIÓN CORREGIDA
import React, { useState, useEffect } from 'react';
import { lessonService } from '../../services/courseService';
import Loading from '../common/Loading';
import Button from '../common/Button';

const CourseDetail = ({ 
  course, 
  onClose, 
  onEdit,
  onToggleStatus,
  onDelete 
}) => {
  const [lessons, setLessons] = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [showLessonForm, setShowLessonForm] = useState(false);
  const [lessonForm, setLessonForm] = useState({
    title: '',
    description: '',
    content: '',
    videoUrl: '',
    duration: '',
    isFree: false
  });

  useEffect(() => {
    if (course) {
      loadCourseDetails();
    }
  }, [course]);

  const loadCourseDetails = async () => {
    setLoading(true);
    try {
      // Cargar lecciones
      const lessonsResult = await lessonService.getCourseLessons(course.id);
      if (lessonsResult.success) {
        setLessons(lessonsResult.data);
      }

      // Cargar estadísticas (en un sistema real, esto vendría de un servicio)
      setStats({
        totalEnrollments: course.enrolledStudents || 0,
        activeEnrollments: course.enrolledStudents || 0,
        completedEnrollments: 0,
        completionRate: 0,
        averageRating: 4.5
      });

    } catch (error) {
      console.error('Error loading course details:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateLesson = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const result = await lessonService.createLesson(course.id, lessonForm);
      if (result.success) {
        alert('✅ Lección creada exitosamente');
        setShowLessonForm(false);
        setLessonForm({
          title: '',
          description: '',
          content: '',
          videoUrl: '',
          duration: '',
          isFree: false
        });
        await loadCourseDetails();
      } else {
        alert('❌ Error al crear lección: ' + result.error);
      }
    } catch (error) {
      alert('❌ Error: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteLesson = async (lessonId) => {
    if (!window.confirm('¿Estás seguro de eliminar esta lección?')) return;
    
    setLoading(true);
    try {
      const result = await lessonService.deleteLesson(lessonId, course.id);
      if (result.success) {
        alert('✅ Lección eliminada exitosamente');
        await loadCourseDetails();
      }
    } catch (error) {
      alert('❌ Error: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const formatPrice = (price) => {
    if (!price) return '0 Gs.';
    return new Intl.NumberFormat('es-PY').format(price) + ' Gs.';
  };

  const formatDuration = (hours) => {
    if (!hours) return 'No especificado';
    return `${hours} ${hours === 1 ? 'hora' : 'horas'}`;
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

  const renderStars = (rating) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;
    
    for (let i = 0; i < 5; i++) {
      if (i < fullStars) {
        stars.push(<span key={i} style={{ color: '#fbbf24' }}>★</span>);
      } else if (i === fullStars && hasHalfStar) {
        stars.push(<span key={i} style={{ color: '#fbbf24' }}>⭐</span>);
      } else {
        stars.push(<span key={i} style={{ color: '#d1d5db' }}>☆</span>);
      }
    }
    return stars;
  };

  // Función segura para mostrar objetivos
  const renderObjectives = () => {
    if (!course.objectives) {
      return <p style={{ color: '#94a3b8', fontStyle: 'italic' }}>No se especificaron objetivos</p>;
    }
    
    if (typeof course.objectives === 'string') {
      const objectivesList = course.objectives.split('\n').filter(obj => obj.trim());
      if (objectivesList.length === 0) {
        return <p style={{ color: '#94a3b8', fontStyle: 'italic' }}>No se especificaron objetivos</p>;
      }
      return (
        <ul style={{ color: '#64748b', paddingLeft: '1.5rem', lineHeight: '1.6' }}>
          {objectivesList.map((obj, idx) => (
            <li key={idx}>{obj}</li>
          ))}
        </ul>
      );
    }
    
    if (Array.isArray(course.objectives)) {
      if (course.objectives.length === 0) {
        return <p style={{ color: '#94a3b8', fontStyle: 'italic' }}>No se especificaron objetivos</p>;
      }
      return (
        <ul style={{ color: '#64748b', paddingLeft: '1.5rem', lineHeight: '1.6' }}>
          {course.objectives.map((obj, idx) => (
            <li key={idx}>{obj}</li>
          ))}
        </ul>
      );
    }
    
    return <p style={{ color: '#94a3b8', fontStyle: 'italic' }}>No se especificaron objetivos</p>;
  };

  if (!course) return null;

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'rgba(0, 0, 0, 0.5)',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      zIndex: 1000,
      padding: '2rem'
    }}>
      <div style={{
        background: 'white',
        borderRadius: '12px',
        width: '100%',
        maxWidth: '1000px',
        maxHeight: '90vh',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column'
      }}>
        {/* Header */}
        <div style={{
          padding: '1.5rem 2rem',
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          color: 'white',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <div>
            <h2 style={{ margin: 0, fontSize: '1.5rem' }}>
              📚 {course.title}
            </h2>
            <p style={{ margin: '0.25rem 0 0 0', opacity: 0.9, fontSize: '0.875rem' }}>
              Detalles del curso
            </p>
          </div>
          <button
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              color: 'white',
              fontSize: '1.5rem',
              cursor: 'pointer',
              padding: '0.5rem'
            }}
          >
            ×
          </button>
        </div>

        {/* Contenido */}
        <div style={{ flex: 1, overflow: 'auto', padding: '2rem' }}>
          {loading ? (
            <div style={{ textAlign: 'center', padding: '3rem' }}>
              <Loading size="large" />
              <p style={{ color: '#64748b', marginTop: '1rem' }}>Cargando detalles del curso...</p>
            </div>
          ) : (
            <>
              {/* Pestañas */}
              <div style={{
                display: 'flex',
                borderBottom: '1px solid #e5e7eb',
                marginBottom: '2rem'
              }}>
                {['overview', 'lessons', 'students', 'stats'].map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    style={{
                      padding: '0.75rem 1.5rem',
                      background: 'none',
                      border: 'none',
                      borderBottom: `3px solid ${activeTab === tab ? '#3b82f6' : 'transparent'}`,
                      color: activeTab === tab ? '#3b82f6' : '#64748b',
                      fontWeight: activeTab === tab ? '600' : '400',
                      cursor: 'pointer',
                      fontSize: '0.875rem'
                    }}
                  >
                    {tab === 'overview' && '📋 Resumen'}
                    {tab === 'lessons' && '📖 Lecciones'}
                    {tab === 'students' && '👥 Estudiantes'}
                    {tab === 'stats' && '📊 Estadísticas'}
                  </button>
                ))}
              </div>

              {/* Contenido de pestañas */}
              {activeTab === 'overview' && (
                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>
                  {/* Información principal */}
                  <div>
                    <h3 style={{ color: '#1e293b', marginBottom: '1rem' }}>Información del Curso</h3>
                    
                    <div style={{ marginBottom: '1.5rem' }}>
                      <h4 style={{ color: '#475569', marginBottom: '0.5rem' }}>Descripción</h4>
                      <p style={{ color: '#64748b', lineHeight: '1.6' }}>{course.description || 'Sin descripción'}</p>
                    </div>

                    <div style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(2, 1fr)',
                      gap: '1rem',
                      marginBottom: '1.5rem'
                    }}>
                      <div>
                        <h4 style={{ color: '#475569', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Categoría</h4>
                        <div style={{
                          padding: '0.5rem 0.75rem',
                          background: '#f0f9ff',
                          borderRadius: '6px',
                          color: '#0369a1',
                          fontSize: '0.875rem',
                          display: 'inline-block'
                        }}>
                          {getCategoryLabel(course.category)}
                        </div>
                      </div>

                      <div>
                        <h4 style={{ color: '#475569', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Precio</h4>
                        <div style={{
                          padding: '0.5rem 0.75rem',
                          background: '#d1fae5',
                          borderRadius: '6px',
                          color: '#065f46',
                          fontSize: '0.875rem',
                          fontWeight: 'bold',
                          display: 'inline-block'
                        }}>
                          {formatPrice(course.price)}
                        </div>
                      </div>

                      <div>
                        <h4 style={{ color: '#475569', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Duración</h4>
                        <div style={{ color: '#475569', fontSize: '0.875rem' }}>
                          {formatDuration(course.duration)}
                        </div>
                      </div>

                      <div>
                        <h4 style={{ color: '#475569', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Instructor</h4>
                        <div style={{ color: '#475569', fontSize: '0.875rem' }}>
                          {course.instructor || 'No especificado'}
                        </div>
                      </div>
                    </div>

                    <div>
                      <h4 style={{ color: '#475569', marginBottom: '0.5rem' }}>Objetivos del Curso</h4>
                      {renderObjectives()}
                    </div>
                  </div>

                  {/* Sidebar con información adicional */}
                  <div>
                    <div style={{
                      background: '#f8fafc',
                      borderRadius: '8px',
                      padding: '1.5rem',
                      marginBottom: '1.5rem'
                    }}>
                      <h4 style={{ color: '#1e293b', marginBottom: '1rem' }}>Estado del Curso</h4>
                      
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
                        <div style={{
                          width: '12px',
                          height: '12px',
                          background: course.isActive ? '#10b981' : '#ef4444',
                          borderRadius: '50%'
                        }} />
                        <span style={{ color: course.isActive ? '#065f46' : '#dc2626', fontWeight: '500' }}>
                          {course.isActive ? 'Activo' : 'Inactivo'}
                        </span>
                      </div>

                      <div style={{ marginBottom: '0.75rem' }}>
                        <span style={{ color: '#64748b', fontSize: '0.875rem' }}>Fecha de creación:</span>
                        <div style={{ color: '#475569', fontSize: '0.875rem' }}>
                          {course.createdAt?.toDate ? 
                            course.createdAt.toDate().toLocaleDateString('es-PY') : 
                            'Fecha no disponible'}
                        </div>
                      </div>

                      <div style={{ marginBottom: '1.5rem' }}>
                        <span style={{ color: '#64748b', fontSize: '0.875rem' }}>Última actualización:</span>
                        <div style={{ color: '#475569', fontSize: '0.875rem' }}>
                          {course.updatedAt?.toDate ? 
                            course.updatedAt.toDate().toLocaleDateString('es-PY') : 
                            'Fecha no disponible'}
                        </div>
                      </div>

                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <button
                          onClick={() => onToggleStatus(course.id, !course.isActive)}
                          style={{
                            padding: '0.5rem 1rem',
                            background: course.isActive ? '#fef3c7' : '#d1fae5',
                            color: course.isActive ? '#92400e' : '#065f46',
                            border: 'none',
                            borderRadius: '6px',
                            cursor: 'pointer',
                            fontSize: '0.875rem',
                            fontWeight: '500'
                          }}
                        >
                          {course.isActive ? '🚫 Desactivar' : '✅ Activar'}
                        </button>
                        <button
                          onClick={() => {
                            if (window.confirm('¿Estás seguro de eliminar este curso?')) {
                              onDelete(course.id);
                            }
                          }}
                          style={{
                            padding: '0.5rem 1rem',
                            background: '#fee2e2',
                            color: '#dc2626',
                            border: 'none',
                            borderRadius: '6px',
                            cursor: 'pointer',
                            fontSize: '0.875rem',
                            fontWeight: '500'
                          }}
                        >
                          🗑️ Eliminar
                        </button>
                      </div>
                    </div>

                    {stats && (
                      <div style={{
                        background: '#f8fafc',
                        borderRadius: '8px',
                        padding: '1.5rem'
                      }}>
                        <h4 style={{ color: '#1e293b', marginBottom: '1rem' }}>Resumen Estadístico</h4>
                        
                        <div style={{ marginBottom: '0.75rem' }}>
                          <span style={{ color: '#64748b', fontSize: '0.875rem' }}>Total inscritos:</span>
                          <div style={{ color: '#475569', fontSize: '1.25rem', fontWeight: 'bold' }}>
                            {stats.totalEnrollments}
                          </div>
                        </div>

                        <div style={{ marginBottom: '0.75rem' }}>
                          <span style={{ color: '#64748b', fontSize: '0.875rem' }}>Lecciones:</span>
                          <div style={{ color: '#475569', fontSize: '1.25rem', fontWeight: 'bold' }}>
                            {course.lessonsCount || 0}
                          </div>
                        </div>

                        <div style={{ marginBottom: '0.75rem' }}>
                          <span style={{ color: '#64748b', fontSize: '0.875rem' }}>Duración total:</span>
                          <div style={{ color: '#475569', fontSize: '1.25rem', fontWeight: 'bold' }}>
                            {formatDuration(course.duration)}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {activeTab === 'lessons' && (
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                    <h3 style={{ color: '#1e293b' }}>Lecciones del Curso</h3>
                    <button
                      onClick={() => setShowLessonForm(true)}
                      style={{
                        padding: '0.5rem 1rem',
                        background: '#3b82f6',
                        color: 'white',
                        border: 'none',
                        borderRadius: '6px',
                        cursor: 'pointer',
                        fontSize: '0.875rem',
                        fontWeight: '500',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem'
                      }}
                    >
                      + Agregar Lección
                    </button>
                  </div>

                  {lessons.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '3rem', color: '#94a3b8' }}>
                      <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📖</div>
                      <p>No hay lecciones en este curso.</p>
                      <button
                        onClick={() => setShowLessonForm(true)}
                        style={{
                          marginTop: '1rem',
                          padding: '0.75rem 1.5rem',
                          background: '#3b82f6',
                          color: 'white',
                          border: 'none',
                          borderRadius: '8px',
                          cursor: 'pointer',
                          fontWeight: '500'
                        }}
                      >
                        Crear primera lección
                      </button>
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                      {lessons.map((lesson, index) => (
                        <div
                          key={lesson.id}
                          style={{
                            padding: '1rem 1.25rem',
                            background: index % 2 === 0 ? 'white' : '#f8fafc',
                            border: '1px solid #e5e7eb',
                            borderRadius: '8px',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center'
                          }}
                        >
                          <div style={{ flex: 1 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                              <div style={{
                                width: '32px',
                                height: '32px',
                                background: '#3b82f6',
                                color: 'white',
                                borderRadius: '6px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontWeight: 'bold',
                                fontSize: '0.875rem'
                              }}>
                                {index + 1}
                              </div>
                              <div>
                                <div style={{ fontWeight: '500', color: '#1e293b' }}>
                                  {lesson.title}
                                </div>
                                <div style={{ fontSize: '0.875rem', color: '#64748b', marginTop: '0.25rem' }}>
                                  {lesson.duration ? `${lesson.duration} min` : 'Duración no especificada'}
                                  {lesson.isFree && (
                                    <span style={{
                                      marginLeft: '0.5rem',
                                      padding: '0.125rem 0.375rem',
                                      background: '#d1fae5',
                                      color: '#065f46',
                                      borderRadius: '4px',
                                      fontSize: '0.75rem'
                                    }}>
                                      Gratis
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                          
                          <div style={{ display: 'flex', gap: '0.5rem' }}>
                            <button
                              onClick={() => alert('Editar lección - Función en desarrollo')}
                              style={{
                                padding: '0.375rem 0.75rem',
                                background: '#f1f5f9',
                                border: '1px solid #e2e8f0',
                                borderRadius: '4px',
                                color: '#475569',
                                cursor: 'pointer',
                                fontSize: '0.75rem'
                              }}
                            >
                              Editar
                            </button>
                            <button
                              onClick={() => handleDeleteLesson(lesson.id)}
                              style={{
                                padding: '0.375rem 0.75rem',
                                background: '#fee2e2',
                                border: '1px solid #fecaca',
                                borderRadius: '4px',
                                color: '#dc2626',
                                cursor: 'pointer',
                                fontSize: '0.75rem'
                              }}
                            >
                              Eliminar
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Modal para crear lección */}
                  {showLessonForm && (
                    <div style={{
                      position: 'fixed',
                      top: 0,
                      left: 0,
                      right: 0,
                      bottom: 0,
                      background: 'rgba(0, 0, 0, 0.5)',
                      display: 'flex',
                      justifyContent: 'center',
                      alignItems: 'center',
                      zIndex: 2000
                    }}>
                      <div style={{
                        background: 'white',
                        borderRadius: '12px',
                        width: '100%',
                        maxWidth: '500px',
                        maxHeight: '90vh',
                        overflow: 'auto'
                      }}>
                        <div style={{
                          padding: '1.5rem',
                          borderBottom: '1px solid #e5e7eb',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center'
                        }}>
                          <h3 style={{ margin: 0, color: '#1e293b' }}>➕ Agregar Nueva Lección</h3>
                          <button
                            onClick={() => setShowLessonForm(false)}
                            style={{
                              background: 'none',
                              border: 'none',
                              fontSize: '1.5rem',
                              color: '#64748b',
                              cursor: 'pointer'
                            }}
                          >
                            ×
                          </button>
                        </div>

                        <form onSubmit={handleCreateLesson} style={{ padding: '1.5rem' }}>
                          <div style={{ marginBottom: '1rem' }}>
                            <label style={{ display: 'block', marginBottom: '0.5rem', color: '#374151' }}>
                              Título de la lección *
                            </label>
                            <input
                              type="text"
                              required
                              value={lessonForm.title}
                              onChange={(e) => setLessonForm({...lessonForm, title: e.target.value})}
                              style={{
                                width: '100%',
                                padding: '0.75rem',
                                border: '1px solid #d1d5db',
                                borderRadius: '8px'
                              }}
                            />
                          </div>

                          <div style={{ marginBottom: '1rem' }}>
                            <label style={{ display: 'block', marginBottom: '0.5rem', color: '#374151' }}>
                              Descripción
                            </label>
                            <textarea
                              value={lessonForm.description}
                              onChange={(e) => setLessonForm({...lessonForm, description: e.target.value})}
                              rows={3}
                              style={{
                                width: '100%',
                                padding: '0.75rem',
                                border: '1px solid #d1d5db',
                                borderRadius: '8px',
                                resize: 'vertical'
                              }}
                            />
                          </div>

                          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                            <div>
                              <label style={{ display: 'block', marginBottom: '0.5rem', color: '#374151' }}>
                                Duración (minutos)
                              </label>
                              <input
                                type="number"
                                value={lessonForm.duration}
                                onChange={(e) => setLessonForm({...lessonForm, duration: e.target.value})}
                                style={{
                                  width: '100%',
                                  padding: '0.75rem',
                                  border: '1px solid #d1d5db',
                                  borderRadius: '8px'
                                }}
                              />
                            </div>

                            <div>
                              <label style={{ display: 'block', marginBottom: '0.5rem', color: '#374151' }}>
                                ¿Es gratuita?
                              </label>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <input
                                  type="checkbox"
                                  checked={lessonForm.isFree}
                                  onChange={(e) => setLessonForm({...lessonForm, isFree: e.target.checked})}
                                  style={{ width: '20px', height: '20px' }}
                                />
                                <span style={{ color: '#64748b' }}>Sí, esta lección es gratuita</span>
                              </div>
                            </div>
                          </div>

                          <div style={{ marginBottom: '1.5rem' }}>
                            <label style={{ display: 'block', marginBottom: '0.5rem', color: '#374151' }}>
                              URL del video (opcional)
                            </label>
                            <input
                              type="url"
                              value={lessonForm.videoUrl}
                              onChange={(e) => setLessonForm({...lessonForm, videoUrl: e.target.value})}
                              placeholder="https://www.youtube.com/watch?v=..."
                              style={{
                                width: '100%',
                                padding: '0.75rem',
                                border: '1px solid #d1d5db',
                                borderRadius: '8px'
                              }}
                            />
                          </div>

                          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
                            <button
                              type="button"
                              onClick={() => setShowLessonForm(false)}
                              style={{
                                padding: '0.75rem 1.5rem',
                                background: 'none',
                                border: '1px solid #d1d5db',
                                borderRadius: '8px',
                                color: '#374151',
                                cursor: 'pointer'
                              }}
                            >
                              Cancelar
                            </button>
                            <button
                              type="submit"
                              disabled={loading}
                              style={{
                                padding: '0.75rem 1.5rem',
                                background: loading ? '#94a3b8' : '#3b82f6',
                                border: 'none',
                                borderRadius: '8px',
                                color: 'white',
                                cursor: loading ? 'not-allowed' : 'pointer'
                              }}
                            >
                              {loading ? 'Creando...' : 'Crear Lección'}
                            </button>
                          </div>
                        </form>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'students' && (
                <div>
                  <h3 style={{ color: '#1e293b', marginBottom: '1.5rem' }}>Estudiantes Inscritos</h3>
                  
                  {stats && stats.totalEnrollments > 0 ? (
                    <div style={{
                      background: '#f8fafc',
                      borderRadius: '8px',
                      padding: '1.5rem',
                      textAlign: 'center'
                    }}>
                      <div style={{ fontSize: '4rem', color: '#cbd5e1', marginBottom: '1rem' }}>👥</div>
                      <h4 style={{ color: '#475569', marginBottom: '0.5rem' }}>
                        {stats.totalEnrollments} estudiantes inscritos
                      </h4>
                      <p style={{ color: '#94a3b8' }}>
                        Módulo de gestión de estudiantes en desarrollo. Próximamente podrás ver:
                      </p>
                      <ul style={{
                        color: '#64748b',
                        textAlign: 'left',
                        maxWidth: '400px',
                        margin: '1rem auto',
                        paddingLeft: '1.5rem'
                      }}>
                        <li>Lista completa de estudiantes</li>
                        <li>Progreso individual</li>
                        <li>Calificaciones</li>
                        <li>Estadísticas de participación</li>
                      </ul>
                      <button
                        onClick={() => alert('Funcionalidad en desarrollo')}
                        style={{
                          marginTop: '1rem',
                          padding: '0.75rem 1.5rem',
                          background: '#3b82f6',
                          color: 'white',
                          border: 'none',
                          borderRadius: '8px',
                          cursor: 'pointer',
                          fontWeight: '500'
                        }}
                      >
                        Ver lista completa
                      </button>
                    </div>
                  ) : (
                    <div style={{
                      background: '#f8fafc',
                      borderRadius: '8px',
                      padding: '3rem',
                      textAlign: 'center',
                      color: '#94a3b8'
                    }}>
                      <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>👤</div>
                      <h4 style={{ marginBottom: '0.5rem' }}>No hay estudiantes inscritos</h4>
                      <p>Ningún estudiante se ha inscrito en este curso aún.</p>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'stats' && (
                <div>
                  <h3 style={{ color: '#1e293b', marginBottom: '1.5rem' }}>Estadísticas Detalladas</h3>
                  
                  {stats ? (
                    <div style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
                      gap: '1.5rem'
                    }}>
                      {/* Tarjetas de estadísticas */}
                      {[
                        { 
                          title: 'Total Inscritos', 
                          value: stats.totalEnrollments, 
                          icon: '👥', 
                          color: '#3b82f6',
                          description: 'Estudiantes que se han inscrito'
                        },
                        { 
                          title: 'Lecciones', 
                          value: course.lessonsCount || 0, 
                          icon: '📚', 
                          color: '#10b981',
                          description: 'Lecciones en el curso'
                        },
                        { 
                          title: 'Duración Total', 
                          value: formatDuration(course.duration), 
                          icon: '⏰', 
                          color: '#8b5cf6',
                          description: 'Horas de contenido'
                        },
                        { 
                          title: 'Estado', 
                          value: course.isActive ? 'Activo' : 'Inactivo', 
                          icon: course.isActive ? '✅' : '❌', 
                          color: course.isActive ? '#10b981' : '#ef4444',
                          description: course.isActive ? 'Curso disponible' : 'Curso no disponible'
                        }
                      ].map((stat, index) => (
                        <div
                          key={index}
                          style={{
                            background: 'white',
                            borderRadius: '12px',
                            padding: '1.5rem',
                            border: '1px solid #e5e7eb',
                            textAlign: 'center'
                          }}
                        >
                          <div style={{
                            fontSize: '2.5rem',
                            marginBottom: '1rem'
                          }}>
                            {stat.icon}
                          </div>
                          <div style={{
                            fontSize: stat.title === 'Duración Total' ? '1.25rem' : '2rem',
                            fontWeight: 'bold',
                            color: stat.color,
                            marginBottom: '0.5rem'
                          }}>
                            {stat.value}
                          </div>
                          <div style={{
                            fontSize: '0.875rem',
                            color: '#64748b',
                            marginBottom: '0.5rem'
                          }}>
                            {stat.title}
                          </div>
                          <div style={{
                            fontSize: '0.75rem',
                            color: '#94a3b8'
                          }}>
                            {stat.description}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div style={{ textAlign: 'center', padding: '3rem', color: '#94a3b8' }}>
                      <Loading size="medium" />
                      <p style={{ marginTop: '1rem' }}>Cargando estadísticas...</p>
                    </div>
                  )}

                  {/* Información adicional */}
                  <div style={{
                    background: '#f0f9ff',
                    borderRadius: '8px',
                    padding: '1.5rem',
                    marginTop: '2rem',
                    border: '1px solid #bae6fd'
                  }}>
                    <h4 style={{ color: '#0369a1', marginBottom: '1rem' }}>📊 Análisis del Curso</h4>
                    <p style={{ color: '#0c4a6e', lineHeight: '1.6' }}>
                      Las estadísticas de este curso se actualizan automáticamente cada vez que un estudiante:
                    </p>
                    <ul style={{ color: '#0c4a6e', paddingLeft: '1.5rem', marginTop: '0.5rem' }}>
                      <li>Se inscribe en el curso</li>
                      <li>Completa una lección</li>
                      <li>Finaliza todo el curso</li>
                      <li>Califica el contenido</li>
                    </ul>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer con acciones */}
        <div style={{
          padding: '1.5rem 2rem',
          borderTop: '1px solid #e5e7eb',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
            <div style={{
              width: '10px',
              height: '10px',
              background: course.isActive ? '#10b981' : '#ef4444',
              borderRadius: '50%'
            }} />
            <span style={{ color: '#64748b', fontSize: '0.875rem' }}>
              Curso {course.isActive ? 'activo' : 'inactivo'}
            </span>
          </div>

          <div style={{ display: 'flex', gap: '1rem' }}>
            <button
              onClick={onClose}
              style={{
                padding: '0.75rem 1.5rem',
                background: 'none',
                border: '1px solid #d1d5db',
                borderRadius: '8px',
                color: '#374151',
                cursor: 'pointer'
              }}
            >
              Cerrar
            </button>
            <button
              onClick={() => {
                onEdit(course);
                onClose();
              }}
              style={{
                padding: '0.75rem 1.5rem',
                background: '#3b82f6',
                border: 'none',
                borderRadius: '8px',
                color: 'white',
                cursor: 'pointer',
                fontWeight: '500'
              }}
            >
              ✏️ Editar Curso
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CourseDetail;