// src/pages/student/CourseDetail/index.jsx - VERSIÓN COMPLETA CORREGIDA
import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../../hooks/useAuth';
import { courseService } from '../../../services/courseService';
import { studentService } from '../../../services/studentService';
import Loading from '../../../components/common/Loading';

const StudentCourseDetail = () => {
  const { courseId } = useParams();
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  
  const [course, setCourse] = useState(null);
  const [lessons, setLessons] = useState([]);
  const [enrollment, setEnrollment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [currentLesson, setCurrentLesson] = useState(null);

  // ========== DEBUGGING Y VALIDACIÓN ==========
  console.log('🔍 [StudentCourseDetail] courseId recibido:', courseId);
  console.log('🔍 [StudentCourseDetail] Tipo de courseId:', typeof courseId);
  console.log('🔍 [StudentCourseDetail] URL actual:', window.location.href);

  useEffect(() => {
    // Validación crítica
    if (!courseId || courseId === 'undefined' || courseId === 'null' || courseId === 'ERROR') {
      console.error('❌ ERROR CRÍTICO: courseId inválido o undefined');
      console.error('Valor recibido:', courseId);
      setError(`ID de curso inválido: ${courseId}`);
      setLoading(false);
      return;
    }

    console.log('✅ CourseId válido, cargando datos...');
    loadCourseData();
  }, [courseId]);

  const loadCourseData = async () => {
    setLoading(true);
    setError('');
    
    try {
      console.log('🔄 Cargando datos del curso:', courseId);
      
      // 1. Obtener información del curso
      const courseResult = await courseService.getCourseById(courseId);
      if (!courseResult.success) {
        throw new Error(courseResult.error || 'Curso no encontrado');
      }
      setCourse(courseResult.data);
      console.log('✅ Curso cargado:', courseResult.data.title);

      // 2. Obtener lecciones del curso
      const lessonsResult = await courseService.getCourseLessons(courseId);
      if (lessonsResult.success) {
        const sortedLessons = lessonsResult.data.sort((a, b) => a.order - b.order);
        setLessons(sortedLessons);
        console.log('✅ Lecciones cargadas:', sortedLessons.length);
        
        if (sortedLessons.length > 0) {
          setCurrentLesson(sortedLessons[0]); // Primera lección por defecto
        }
      }

      // 3. Obtener inscripción del estudiante
      if (currentUser && currentUser.uid) {
        const enrollmentsResult = await studentService.getStudentEnrollments(currentUser.uid);
        if (enrollmentsResult.success) {
          const studentEnrollment = enrollmentsResult.data.find(
            e => e.course?.id === courseId || e.courseId === courseId
          );
          setEnrollment(studentEnrollment || null);
          console.log('✅ Inscripción encontrada:', !!studentEnrollment);
        }
      }

    } catch (err) {
      console.error('❌ Error cargando curso:', err);
      setError('Error al cargar el curso: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleLessonSelect = (lesson) => {
    setCurrentLesson(lesson);
    // Scroll suave al contenido de la lección
    document.getElementById('lesson-content')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleMarkAsCompleted = async (lessonId) => {
    try {
      if (!currentUser || !currentUser.uid) {
        throw new Error('Usuario no autenticado');
      }
      
      const result = await courseService.markLessonAsCompleted(
        currentUser.uid, 
        courseId, 
        lessonId
      );
      
      if (result.success) {
        alert('✅ Lección marcada como completada');
        await loadCourseData(); // Recargar datos
      } else {
        throw new Error(result.error);
      }
    } catch (err) {
      console.error('Error marcando lección como completada:', err);
      setError('Error al actualizar el progreso: ' + err.message);
    }
  };

  const calculateProgress = () => {
    if (!lessons.length) return 0;
    const completedLessons = lessons.filter(l => l.completed).length;
    return Math.round((completedLessons / lessons.length) * 100);
  };

  const calculateStudentProgress = () => {
    if (!enrollment) return 0;
    return enrollment.progress || 0;
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '3rem' }}>
        <Loading size="large" />
        <p style={{ color: '#64748b', marginTop: '1rem' }}>
          Cargando contenido del curso...
        </p>
        <p style={{ color: '#94a3b8', fontSize: '0.875rem' }}>
          ID del curso: {courseId}
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ padding: '2rem', textAlign: 'center' }}>
        <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>⚠️</div>
        <h3 style={{ color: '#dc2626' }}>Error</h3>
        <p style={{ color: '#64748b', marginBottom: '1.5rem' }}>{error}</p>
        <p style={{ color: '#94a3b8', fontSize: '0.875rem', marginBottom: '1.5rem' }}>
          ID del curso: {courseId}
        </p>
        <Link to="/student/courses" style={{
          padding: '0.5rem 1rem',
          background: '#3b82f6',
          color: 'white',
          textDecoration: 'none',
          borderRadius: '6px'
        }}>
          ← Volver a mis cursos
        </Link>
      </div>
    );
  }

  if (!course) {
    return (
      <div style={{ padding: '2rem', textAlign: 'center' }}>
        <h3>Curso no encontrado</h3>
        <p>El curso que buscas no existe o no tienes acceso.</p>
        <p style={{ color: '#94a3b8', fontSize: '0.875rem' }}>
          ID buscado: {courseId}
        </p>
        <Link to="/student/courses">Volver a mis cursos</Link>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 1rem' }}>
      
      {/* Header del curso */}
      <div style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
          <Link to="/student/courses" style={{
            textDecoration: 'none',
            color: '#64748b',
            fontSize: '0.875rem'
          }}>
            ← Volver a mis cursos
          </Link>
          <span style={{
            fontSize: '0.75rem',
            background: '#f1f5f9',
            color: '#64748b',
            padding: '0.25rem 0.5rem',
            borderRadius: '4px',
            fontFamily: 'monospace'
          }}>
            ID: {courseId}
          </span>
        </div>
        
        <div style={{
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          borderRadius: '12px',
          padding: '2rem',
          color: 'white',
          marginBottom: '1.5rem'
        }}>
          <h1 style={{ margin: '0 0 0.5rem 0', fontSize: '1.875rem' }}>
            {course.title}
          </h1>
          <p style={{ margin: '0 0 1rem 0', opacity: 0.9 }}>
            {course.description || 'Sin descripción'}
          </p>
          
          <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap' }}>
            <div>
              <div style={{ fontSize: '0.875rem', opacity: 0.8 }}>Instructor</div>
              <div style={{ fontWeight: '500' }}>{course.instructor || 'PYTRAINING'}</div>
            </div>
            <div>
              <div style={{ fontSize: '0.875rem', opacity: 0.8 }}>Duración</div>
              <div style={{ fontWeight: '500' }}>{course.duration || 'Flexible'}</div>
            </div>
            <div>
              <div style={{ fontSize: '0.875rem', opacity: 0.8 }}>Lecciones</div>
              <div style={{ fontWeight: '500' }}>{lessons.length}</div>
            </div>
            <div>
              <div style={{ fontSize: '0.875rem', opacity: 0.8 }}>Tu progreso</div>
              <div style={{ fontWeight: '500' }}>{calculateStudentProgress()}%</div>
            </div>
          </div>
        </div>

        {/* Barra de progreso */}
        <div style={{
          height: '8px',
          background: '#e5e7eb',
          borderRadius: '4px',
          overflow: 'hidden',
          marginBottom: '0.5rem'
        }}>
          <div style={{
            height: '100%',
            width: `${calculateStudentProgress()}%`,
            background: '#10b981',
            borderRadius: '4px',
            transition: 'width 0.3s'
          }} />
        </div>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          fontSize: '0.875rem',
          color: '#64748b'
        }}>
          <span>{calculateStudentProgress()}% completado</span>
          <span>{lessons.filter(l => l.completed).length} de {lessons.length} lecciones</span>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '2rem', flexDirection: window.innerWidth < 768 ? 'column' : 'row' }}>
        
        {/* Panel de lecciones (sidebar) */}
        <div style={{
          flex: '0 0 300px',
          background: 'white',
          borderRadius: '12px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
          padding: '1.5rem',
          height: 'fit-content'
        }}>
          <h3 style={{ margin: '0 0 1rem 0', color: '#1e293b' }}>📖 Lecciones</h3>
          
          {lessons.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {lessons.map((lesson, index) => (
                <button
                  key={lesson.id}
                  onClick={() => handleLessonSelect(lesson)}
                  style={{
                    textAlign: 'left',
                    padding: '0.75rem 1rem',
                    background: currentLesson?.id === lesson.id ? '#f0f9ff' : 'transparent',
                    border: currentLesson?.id === lesson.id ? '1px solid #bae6fd' : '1px solid #e5e7eb',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    color: '#1e293b',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.75rem',
                    transition: 'all 0.2s'
                  }}
                >
                  <div style={{
                    width: '24px',
                    height: '24px',
                    borderRadius: '50%',
                    background: lesson.completed ? '#10b981' : '#e5e7eb',
                    color: lesson.completed ? 'white' : '#64748b',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '0.75rem',
                    fontWeight: 'bold'
                  }}>
                    {lesson.completed ? '✓' : index + 1}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: '0.875rem', fontWeight: '500' }}>
                      {lesson.title}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                      {lesson.duration || 'Sin duración'}
                    </div>
                  </div>
                  {lesson.isFree && (
                    <span style={{
                      fontSize: '0.75rem',
                      background: '#d1fae5',
                      color: '#065f46',
                      padding: '0.125rem 0.375rem',
                      borderRadius: '4px'
                    }}>
                      Gratis
                    </span>
                  )}
                </button>
              ))}
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '1rem', color: '#94a3b8' }}>
              <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>📚</div>
              <p>Este curso no tiene lecciones aún.</p>
              <p style={{ fontSize: '0.875rem', marginTop: '0.5rem' }}>
                Contacta al instructor para más información.
              </p>
            </div>
          )}
        </div>

        {/* Contenido de la lección actual */}
        <div style={{ flex: 1 }}>
          <div id="lesson-content" style={{
            background: 'white',
            borderRadius: '12px',
            boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
            padding: '2rem',
            minHeight: '400px'
          }}>
            {currentLesson ? (
              <>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
                  <div>
                    <h2 style={{ margin: '0 0 0.5rem 0', color: '#1e293b' }}>
                      {currentLesson.title}
                    </h2>
                    <div style={{ display: 'flex', gap: '1rem', color: '#64748b', fontSize: '0.875rem' }}>
                      <span>Lección {lessons.findIndex(l => l.id === currentLesson.id) + 1} de {lessons.length}</span>
                      {currentLesson.duration && <span>• {currentLesson.duration}</span>}
                    </div>
                  </div>
                  <button
                    onClick={() => handleMarkAsCompleted(currentLesson.id)}
                    style={{
                      padding: '0.5rem 1rem',
                      background: currentLesson.completed ? '#10b981' : '#3b82f6',
                      color: 'white',
                      border: 'none',
                      borderRadius: '6px',
                      cursor: 'pointer',
                      fontSize: '0.875rem',
                      fontWeight: '500'
                    }}
                  >
                    {currentLesson.completed ? '✓ Completada' : 'Marcar como completada'}
                  </button>
                </div>

                {/* Reproductor de video (si hay videoUrl) */}
                {currentLesson.videoUrl && (
                  <div style={{
                    background: '#000',
                    borderRadius: '8px',
                    overflow: 'hidden',
                    marginBottom: '1.5rem',
                    aspectRatio: '16/9'
                  }}>
                    <div style={{
                      width: '100%',
                      height: '100%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'white',
                      background: '#1e293b'
                    }}>
                      <div style={{ textAlign: 'center' }}>
                        <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🎬</div>
                        <p>Reproductor de video</p>
                        <p style={{ fontSize: '0.875rem', opacity: 0.8 }}>
                          URL: {currentLesson.videoUrl}
                        </p>
                        <button 
                          onClick={() => window.open(currentLesson.videoUrl, '_blank')}
                          style={{
                          marginTop: '1rem',
                          padding: '0.5rem 1rem',
                          background: '#3b82f6',
                          color: 'white',
                          border: 'none',
                          borderRadius: '4px',
                          cursor: 'pointer'
                        }}>
                          Ver video externo
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* Contenido de la lección */}
                <div style={{ marginBottom: '1.5rem' }}>
                  <h3 style={{ margin: '0 0 1rem 0', color: '#1e293b' }}>Contenido</h3>
                  <div style={{
                    background: '#f8fafc',
                    borderRadius: '8px',
                    padding: '1.5rem',
                    whiteSpace: 'pre-line',
                    lineHeight: '1.6'
                  }}>
                    {currentLesson.content || 'Esta lección no tiene contenido detallado.'}
                  </div>
                </div>

                {/* Materiales adjuntos */}
                {currentLesson.attachments && currentLesson.attachments.length > 0 && (
                  <div>
                    <h3 style={{ margin: '0 0 1rem 0', color: '#1e293b' }}>📎 Materiales</h3>
                    <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                      {currentLesson.attachments.map((attachment, idx) => (
                        <a
                          key={idx}
                          href={attachment.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.5rem',
                            padding: '0.75rem 1rem',
                            background: '#f1f5f9',
                            borderRadius: '6px',
                            textDecoration: 'none',
                            color: '#475569'
                          }}
                        >
                          <div style={{ fontSize: '1.25rem' }}>
                            {attachment.type === 'pdf' ? '📕' : 
                             attachment.type === 'doc' ? '📄' : '📎'}
                          </div>
                          <div>
                            <div style={{ fontWeight: '500', fontSize: '0.875rem' }}>
                              {attachment.name}
                            </div>
                            <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                              {attachment.type?.toUpperCase()} • Descargar
                            </div>
                          </div>
                        </a>
                      ))}
                    </div>
                  </div>
                )}

                {/* Navegación entre lecciones */}
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  marginTop: '2rem',
                  paddingTop: '1.5rem',
                  borderTop: '1px solid #e5e7eb'
                }}>
                  <button
                    onClick={() => {
                      const currentIndex = lessons.findIndex(l => l.id === currentLesson.id);
                      if (currentIndex > 0) {
                        handleLessonSelect(lessons[currentIndex - 1]);
                      }
                    }}
                    disabled={lessons.findIndex(l => l.id === currentLesson.id) === 0}
                    style={{
                      padding: '0.5rem 1rem',
                      background: '#f1f5f9',
                      color: '#475569',
                      border: '1px solid #e2e8f0',
                      borderRadius: '6px',
                      cursor: lessons.findIndex(l => l.id === currentLesson.id) === 0 ? 'not-allowed' : 'pointer',
                      opacity: lessons.findIndex(l => l.id === currentLesson.id) === 0 ? 0.5 : 1
                    }}
                  >
                    ← Lección anterior
                  </button>
                  
                  <button
                    onClick={() => {
                      const currentIndex = lessons.findIndex(l => l.id === currentLesson.id);
                      if (currentIndex < lessons.length - 1) {
                        handleLessonSelect(lessons[currentIndex + 1]);
                      }
                    }}
                    disabled={lessons.findIndex(l => l.id === currentLesson.id) === lessons.length - 1}
                    style={{
                      padding: '0.5rem 1rem',
                      background: '#3b82f6',
                      color: 'white',
                      border: 'none',
                      borderRadius: '6px',
                      cursor: lessons.findIndex(l => l.id === currentLesson.id) === lessons.length - 1 ? 'not-allowed' : 'pointer',
                      opacity: lessons.findIndex(l => l.id === currentLesson.id) === lessons.length - 1 ? 0.5 : 1
                    }}
                  >
                    Siguiente lección →
                  </button>
                </div>
              </>
            ) : (
              <div style={{ textAlign: 'center', padding: '2rem', color: '#94a3b8' }}>
                <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📖</div>
                <h3>Selecciona una lección</h3>
                <p>Elige una lección de la lista para comenzar a aprender.</p>
                {lessons.length === 0 && (
                  <p style={{ fontSize: '0.875rem', marginTop: '0.5rem', color: '#ef4444' }}>
                    Este curso aún no tiene lecciones disponibles.
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentCourseDetail;