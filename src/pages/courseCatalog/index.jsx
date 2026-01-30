// src/pages/CourseCatalog/index.jsx - VERSIÓN COMPLETA CON INSCRIPCIÓN
import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { courseService } from '../../services/courseService';
import enrollmentService from '../../services/enrollmentService';
import Loading from '../../components/common/Loading';

const CourseCatalog = () => {
  const { currentUser, userData } = useAuth();
  const navigate = useNavigate();
  const [courses, setCourses] = useState([]);
  const [filteredCourses, setFilteredCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [enrollingCourseId, setEnrollingCourseId] = useState(null);
  const [userEnrollments, setUserEnrollments] = useState([]);
  
  // Estados para filtros
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [levelFilter, setLevelFilter] = useState('all');
  const [priceFilter, setPriceFilter] = useState('all');
  
  // Obtener categorías únicas
  const categories = [...new Set(courses.map(c => c.category).filter(Boolean))];
  const levels = ['principiante', 'intermedio', 'avanzado'];

  useEffect(() => {
    loadCourses();
    if (currentUser) {
      loadUserEnrollments();
    }
  }, [currentUser]);

  // Filtrar cursos cuando cambien los filtros
  useEffect(() => {
    filterCourses();
  }, [courses, searchTerm, categoryFilter, levelFilter, priceFilter]);

  const loadCourses = async () => {
    setLoading(true);
    try {
      const result = await courseService.getAllCourses({ status: 'active' });
      if (result.success) {
        setCourses(result.data);
      } else {
        setError(result.error || 'Error al cargar cursos');
      }
    } catch (err) {
      setError('Error al cargar cursos: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const loadUserEnrollments = async () => {
    try {
      const result = await enrollmentService.getStudentEnrollments(currentUser.uid);
      if (result.success) {
        setUserEnrollments(result.data);
      }
    } catch (err) {
      console.error('Error cargando inscripciones:', err);
    }
  };

  // Verificar si el usuario ya está inscrito en un curso
  const isUserEnrolled = (courseId) => {
    return userEnrollments.some(enrollment => enrollment.courseId === courseId);
  };

  // Obtener progreso del usuario en un curso
  const getUserProgress = (courseId) => {
    const enrollment = userEnrollments.find(e => e.courseId === courseId);
    return enrollment ? enrollment.progress : 0;
  };

  const filterCourses = () => {
    let filtered = [...courses];

    // Filtrar por búsqueda
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(course =>
        course.title?.toLowerCase().includes(term) ||
        course.description?.toLowerCase().includes(term) ||
        course.instructor?.toLowerCase().includes(term)
      );
    }

    // Filtrar por categoría
    if (categoryFilter !== 'all') {
      filtered = filtered.filter(course => course.category === categoryFilter);
    }

    // Filtrar por nivel
    if (levelFilter !== 'all') {
      filtered = filtered.filter(course => course.level === levelFilter);
    }

    // Filtrar por precio
    if (priceFilter === 'free') {
      filtered = filtered.filter(course => course.isFree === true);
    } else if (priceFilter === 'paid') {
      filtered = filtered.filter(course => course.isFree !== true);
    }

    setFilteredCourses(filtered);
  };

  const handleEnrollClick = async (courseId) => {
    if (!currentUser) {
      // Redirigir a login con retorno al catálogo
      navigate(`/login?redirect=/courses`);
      return;
    }

    // Si ya está inscrito, redirigir al curso
    if (isUserEnrolled(courseId)) {
      navigate(`/student/courses/${courseId}`);
      return;
    }

    // Si es estudiante o admin, procesar inscripción
    if (userData?.role === 'student' || userData?.role === 'admin') {
      try {
        setEnrollingCourseId(courseId);
        
        const result = await enrollmentService.enrollStudent(
          currentUser.uid, 
          courseId
        );

        if (result.success) {
          // Actualizar lista de inscripciones
          await loadUserEnrollments();
          
          // Mostrar mensaje y redirigir
          alert('🎉 ¡Inscripción exitosa! Ahora puedes acceder al curso.');
          navigate(`/student/courses/${courseId}`);
        } else {
          if (result.error.includes('Ya estás inscrito')) {
            navigate(`/student/courses/${courseId}`);
          } else {
            alert(`❌ ${result.error}`);
          }
        }
      } catch (error) {
        alert('❌ Error al inscribirse: ' + error.message);
      } finally {
        setEnrollingCourseId(null);
      }
    }
  };

  const handleQuickEnroll = async (courseId) => {
    if (!currentUser) {
      navigate(`/login?redirect=/courses`);
      return;
    }

    if (isUserEnrolled(courseId)) {
      navigate(`/student/courses/${courseId}`);
      return;
    }

    // Mostrar confirmación rápida
    if (window.confirm('¿Deseas inscribirte en este curso?')) {
      await handleEnrollClick(courseId);
    }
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

  const getLevelLabel = (level) => {
    const labels = {
      'principiante': 'Principiante',
      'intermedio': 'Intermedio',
      'avanzado': 'Avanzado'
    };
    return labels[level] || level;
  };

  const formatPrice = (price, isFree) => {
    if (isFree) return 'Gratis';
    if (!price) return 'Consultar precio';
    return new Intl.NumberFormat('es-PY', {
      style: 'currency',
      currency: 'PYG'
    }).format(price);
  };

  const getLevelColor = (level) => {
    const colors = {
      'principiante': '#10b981',
      'intermedio': '#f59e0b',
      'avanzado': '#ef4444'
    };
    return colors[level] || '#64748b';
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '3rem' }}>
        <Loading size="large" />
        <p style={{ color: '#64748b', marginTop: '1rem' }}>Cargando catálogo de cursos...</p>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 1rem' }}>
      {/* Header del catálogo */}
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ margin: '0 0 0.5rem 0', color: '#1e293b' }}>🎓 Catálogo de Cursos</h1>
        <p style={{ color: '#64748b', margin: 0 }}>
          Descubre todos los cursos disponibles en PYTRAINING
        </p>
        <p style={{ fontSize: '0.875rem', color: '#94a3b8', marginTop: '0.25rem' }}>
          {filteredCourses.length} curso{filteredCourses.length !== 1 ? 's' : ''} disponible{filteredCourses.length !== 1 ? 's' : ''}
          {currentUser && userEnrollments.length > 0 && (
            <span style={{ marginLeft: '1rem' }}>
              • {userEnrollments.length} curso{userEnrollments.length !== 1 ? 's' : ''} inscrito{userEnrollments.length !== 1 ? 's' : ''}
            </span>
          )}
        </p>
      </div>

      {/* Mensaje para usuarios no autenticados */}
      {!currentUser && (
        <div style={{
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          color: 'white',
          padding: '1.5rem',
          borderRadius: '12px',
          marginBottom: '2rem',
          textAlign: 'center'
        }}>
          <h3 style={{ margin: '0 0 0.5rem 0' }}>¡Comienza tu aprendizaje hoy!</h3>
          <p style={{ margin: '0 0 1rem 0', opacity: 0.9 }}>
            Regístrate gratuitamente para acceder a todos los cursos
          </p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/register" style={{
              padding: '0.75rem 1.5rem',
              background: 'white',
              color: '#667eea',
              textDecoration: 'none',
              borderRadius: '8px',
              fontWeight: 'bold'
            }}>
              Crear cuenta gratuita
            </Link>
            <Link to="/login" style={{
              padding: '0.75rem 1.5rem',
              background: 'rgba(255,255,255,0.2)',
              color: 'white',
              textDecoration: 'none',
              borderRadius: '8px',
              border: '1px solid rgba(255,255,255,0.3)'
            }}>
              Ya tengo cuenta
            </Link>
          </div>
        </div>
      )}

      {/* Mensaje para usuarios autenticados */}
      {currentUser && (
        <div style={{
          background: '#f0f9ff',
          border: '1px solid #bae6fd',
          borderRadius: '12px',
          padding: '1.5rem',
          marginBottom: '2rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap'
        }}>
          <div>
            <h3 style={{ margin: '0 0 0.5rem 0', color: '#0369a1' }}>
              👋 ¡Hola, {userData?.name || currentUser?.email?.split('@')[0]}!
            </h3>
            <p style={{ color: '#64748b', margin: 0 }}>
              {userEnrollments.length > 0 
                ? `Estás inscrito en ${userEnrollments.length} curso${userEnrollments.length !== 1 ? 's' : ''}.`
                : 'Aún no estás inscrito en ningún curso.'
              }
            </p>
          </div>
          <div style={{ display: 'flex', gap: '1rem' }}>
            {userEnrollments.length > 0 && (
              <Link 
                to="/student/courses" 
                style={{
                  padding: '0.5rem 1rem',
                  background: '#3b82f6',
                  color: 'white',
                  textDecoration: 'none',
                  borderRadius: '6px',
                  fontWeight: '500'
                }}
              >
                📚 Mis Cursos
              </Link>
            )}
            {userData?.role === 'student' && (
              <Link 
                to="/student" 
                style={{
                  padding: '0.5rem 1rem',
                  background: '#f1f5f9',
                  color: '#475569',
                  textDecoration: 'none',
                  borderRadius: '6px',
                  fontWeight: '500',
                  border: '1px solid #e2e8f0'
                }}
              >
                🏠 Mi Dashboard
              </Link>
            )}
          </div>
        </div>
      )}

      {/* Filtros */}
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
          {/* Buscador */}
          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: '#374151' }}>
              🔍 Buscar cursos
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

          {/* Filtro por nivel */}
          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: '#374151' }}>
              📊 Nivel
            </label>
            <select
              value={levelFilter}
              onChange={(e) => setLevelFilter(e.target.value)}
              style={{
                width: '100%',
                padding: '0.75rem',
                border: '1px solid #d1d5db',
                borderRadius: '8px',
                fontSize: '0.875rem',
                background: 'white'
              }}
            >
              <option value="all">Todos los niveles</option>
              {levels.map(level => (
                <option key={level} value={level}>
                  {getLevelLabel(level)}
                </option>
              ))}
            </select>
          </div>

          {/* Filtro por precio */}
          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: '#374151' }}>
              💰 Precio
            </label>
            <select
              value={priceFilter}
              onChange={(e) => setPriceFilter(e.target.value)}
              style={{
                width: '100%',
                padding: '0.75rem',
                border: '1px solid #d1d5db',
                borderRadius: '8px',
                fontSize: '0.875rem',
                background: 'white'
              }}
            >
              <option value="all">Todos los precios</option>
              <option value="free">Gratis</option>
              <option value="paid">De pago</option>
            </select>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ color: '#64748b', fontSize: '0.875rem' }}>
            {filteredCourses.length} resultado{filteredCourses.length !== 1 ? 's' : ''}
          </div>
          <button
            onClick={() => {
              setSearchTerm('');
              setCategoryFilter('all');
              setLevelFilter('all');
              setPriceFilter('all');
            }}
            style={{
              padding: '0.5rem 1rem',
              background: '#f1f5f9',
              border: '1px solid #e2e8f0',
              borderRadius: '6px',
              color: '#475569',
              cursor: 'pointer',
              fontSize: '0.875rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.25rem'
            }}
          >
            🧹 Limpiar filtros
          </button>
        </div>
      </div>

      {/* Lista de cursos */}
      {filteredCourses.length > 0 ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '1.5rem' }}>
          {filteredCourses.map((course) => {
            const isEnrolled = isUserEnrolled(course.id);
            const userProgress = getUserProgress(course.id);
            const isEnrolling = enrollingCourseId === course.id;

            return (
              <div
                key={course.id}
                style={{
                  background: 'white',
                  borderRadius: '12px',
                  overflow: 'hidden',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
                  transition: 'transform 0.2s, box-shadow 0.2s',
                  position: 'relative'
                }}
                onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-4px)'}
                onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
              >
                {/* Indicador de inscripción */}
                {isEnrolled && (
                  <div style={{
                    position: 'absolute',
                    top: '1rem',
                    left: '1rem',
                    background: '#10b981',
                    color: 'white',
                    padding: '0.25rem 0.75rem',
                    borderRadius: '20px',
                    fontSize: '0.75rem',
                    fontWeight: 'bold',
                    zIndex: 2
                  }}>
                    ✅ INSCRITO
                  </div>
                )}

                {/* Imagen del curso */}
                <div style={{
                  height: '200px',
                  background: course.thumbnail ? `url(${course.thumbnail}) center/cover` : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  position: 'relative'
                }}>
                  {course.isFree && (
                    <div style={{
                      position: 'absolute',
                      top: '1rem',
                      right: '1rem',
                      background: '#10b981',
                      color: 'white',
                      padding: '0.25rem 0.75rem',
                      borderRadius: '20px',
                      fontSize: '0.75rem',
                      fontWeight: 'bold',
                      zIndex: 2
                    }}>
                      GRATIS
                    </div>
                  )}
                  {course.level && (
                    <div style={{
                      position: 'absolute',
                      bottom: '1rem',
                      left: '1rem',
                      background: getLevelColor(course.level),
                      color: 'white',
                      padding: '0.25rem 0.75rem',
                      borderRadius: '20px',
                      fontSize: '0.75rem',
                      fontWeight: '500',
                      zIndex: 2
                    }}>
                      {getLevelLabel(course.level).toUpperCase()}
                    </div>
                  )}

                  {/* Overlay para progreso si está inscrito */}
                  {isEnrolled && (
                    <div style={{
                      position: 'absolute',
                      bottom: 0,
                      left: 0,
                      right: 0,
                      height: '6px',
                      background: 'rgba(0,0,0,0.3)'
                    }}>
                      <div style={{
                        height: '100%',
                        width: `${userProgress}%`,
                        background: '#10b981',
                        transition: 'width 0.3s ease'
                      }} />
                    </div>
                  )}
                </div>

                {/* Contenido del curso */}
                <div style={{ padding: '1.5rem' }}>
                  <div style={{ marginBottom: '0.75rem' }}>
                    <span style={{
                      display: 'inline-block',
                      padding: '0.25rem 0.75rem',
                      background: '#e0f2fe',
                      color: '#0369a1',
                      borderRadius: '12px',
                      fontSize: '0.75rem',
                      fontWeight: '500',
                      marginBottom: '0.5rem'
                    }}>
                      {getCategoryLabel(course.category) || 'General'}
                    </span>
                    <h3 style={{ margin: '0.5rem 0', color: '#1e293b', fontSize: '1.25rem' }}>
                      {course.title}
                    </h3>
                    <p style={{ color: '#64748b', fontSize: '0.875rem', margin: '0.5rem 0' }}>
                      {course.description?.substring(0, 100)}...
                    </p>
                  </div>

                  {/* Detalles del curso */}
                  <div style={{ marginBottom: '1.5rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem', color: '#64748b', marginBottom: '0.5rem' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                        👨‍🏫 {course.instructor || 'PYTRAINING'}
                      </span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                        📚 {course.lessonsCount || 0} lecciones
                      </span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem', color: '#64748b' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                        ⏰ {course.duration || 'Flexible'}
                      </span>
                      <span style={{ fontWeight: 'bold', color: course.isFree ? '#10b981' : '#f59e0b' }}>
                        {formatPrice(course.price, course.isFree)}
                      </span>
                    </div>

                    {/* Progreso si está inscrito */}
                    {isEnrolled && (
                      <div style={{ marginTop: '1rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem', marginBottom: '0.25rem' }}>
                          <span style={{ color: '#64748b' }}>Tu progreso:</span>
                          <span style={{ fontWeight: 'bold', color: '#10b981' }}>{userProgress}%</span>
                        </div>
                        <div style={{ height: '6px', background: '#e5e7eb', borderRadius: '3px', overflow: 'hidden' }}>
                          <div style={{ 
                            height: '100%', 
                            width: `${userProgress}%`, 
                            background: '#10b981',
                            borderRadius: '3px',
                            transition: 'width 0.5s ease'
                          }} />
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Acciones */}
                  <div style={{ display: 'flex', gap: '0.75rem' }}>
                    <button
                      onClick={() => setSelectedCourse(course)}
                      style={{
                        flex: 1,
                        padding: '0.75rem',
                        background: '#f1f5f9',
                        color: '#475569',
                        border: '1px solid #e2e8f0',
                        borderRadius: '6px',
                        cursor: 'pointer',
                        fontSize: '0.875rem',
                        fontWeight: '500',
                        transition: 'all 0.2s'
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.background = '#e2e8f0'}
                      onMouseLeave={(e) => e.currentTarget.style.background = '#f1f5f9'}
                    >
                      👁️ Ver detalles
                    </button>
                    
                    {isEnrolled ? (
                      <Link
                        to={`/student/courses/${course.id}`}
                        style={{
                          flex: 1,
                          padding: '0.75rem',
                          background: '#3b82f6',
                          color: 'white',
                          borderRadius: '6px',
                          cursor: 'pointer',
                          fontSize: '0.875rem',
                          fontWeight: '500',
                          textDecoration: 'none',
                          textAlign: 'center',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '0.25rem'
                        }}
                      >
                        {userProgress > 0 ? '▶️ Continuar' : '🚀 Comenzar'}
                      </Link>
                    ) : (
                      <button
                        onClick={() => handleQuickEnroll(course.id)}
                        disabled={isEnrolling}
                        style={{
                          flex: 1,
                          padding: '0.75rem',
                          background: isEnrolling ? '#94a3b8' : (currentUser ? '#10b981' : '#3b82f6'),
                          color: 'white',
                          border: 'none',
                          borderRadius: '6px',
                          cursor: isEnrolling ? 'not-allowed' : 'pointer',
                          fontSize: '0.875rem',
                          fontWeight: '500',
                          opacity: isEnrolling ? 0.7 : 1
                        }}
                      >
                        {isEnrolling ? '⏳ Inscribiendo...' : (currentUser ? '📝 Inscribirse' : '🎓 Comenzar')}
                      </button>
                    )}
                  </div>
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
          <div style={{ fontSize: '4rem', marginBottom: '1rem', color: '#cbd5e1' }}>📚</div>
          <h3 style={{ margin: '0 0 0.5rem 0', color: '#64748b' }}>
            No se encontraron cursos
          </h3>
          <p style={{ color: '#94a3b8', marginBottom: '1.5rem' }}>
            Intenta con otros filtros de búsqueda o vuelve más tarde.
          </p>
          <button
            onClick={() => {
              setSearchTerm('');
              setCategoryFilter('all');
              setLevelFilter('all');
              setPriceFilter('all');
            }}
            style={{
              padding: '0.75rem 1.5rem',
              background: '#3b82f6',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              fontWeight: '500'
            }}
          >
            Ver todos los cursos
          </button>
        </div>
      )}

      {/* Modal de detalles del curso */}
      {selectedCourse && (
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
            background: 'white',
            borderRadius: '12px',
            maxWidth: '800px',
            width: '100%',
            maxHeight: '90vh',
            overflow: 'auto'
          }}>
            <div style={{
              position: 'sticky',
              top: 0,
              background: 'white',
              padding: '1.5rem',
              borderBottom: '1px solid #e5e7eb',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              zIndex: 10
            }}>
              <h2 style={{ margin: 0, color: '#1e293b' }}>{selectedCourse.title}</h2>
              <button
                onClick={() => setSelectedCourse(null)}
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

            <div style={{ padding: '1.5rem' }}>
              {/* Información del curso */}
              <div style={{ marginBottom: '2rem' }}>
                <p style={{ color: '#64748b', marginBottom: '1.5rem' }}>
                  {selectedCourse.description}
                </p>

                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                  gap: '1rem',
                  marginBottom: '1.5rem'
                }}>
                  <div>
                    <div style={{ fontSize: '0.875rem', color: '#64748b', marginBottom: '0.25rem' }}>Instructor</div>
                    <div style={{ fontWeight: '500', color: '#1e293b' }}>{selectedCourse.instructor || 'PYTRAINING'}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: '0.875rem', color: '#64748b', marginBottom: '0.25rem' }}>Categoría</div>
                    <div style={{ fontWeight: '500', color: '#1e293b' }}>{getCategoryLabel(selectedCourse.category) || 'General'}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: '0.875rem', color: '#64748b', marginBottom: '0.25rem' }}>Nivel</div>
                    <div style={{ fontWeight: '500', color: getLevelColor(selectedCourse.level) }}>
                      {getLevelLabel(selectedCourse.level)}
                    </div>
                  </div>
                  <div>
                    <div style={{ fontSize: '0.875rem', color: '#64748b', marginBottom: '0.25rem' }}>Duración</div>
                    <div style={{ fontWeight: '500', color: '#1e293b' }}>{selectedCourse.duration || 'Flexible'}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: '0.875rem', color: '#64748b', marginBottom: '0.25rem' }}>Lecciones</div>
                    <div style={{ fontWeight: '500', color: '#1e293b' }}>{selectedCourse.lessonsCount || 0}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: '0.875rem', color: '#64748b', marginBottom: '0.25rem' }}>Precio</div>
                    <div style={{ fontWeight: 'bold', color: selectedCourse.isFree ? '#10b981' : '#f59e0b', fontSize: '1.125rem' }}>
                      {formatPrice(selectedCourse.price, selectedCourse.isFree)}
                    </div>
                  </div>
                </div>

                {/* Contenido del curso */}
                {selectedCourse.contentSummary && (
                  <div style={{ marginBottom: '1.5rem' }}>
                    <h4 style={{ margin: '0 0 0.75rem 0', color: '#374151' }}>📋 Lo que aprenderás</h4>
                    <div style={{
                      background: '#f8fafc',
                      borderRadius: '8px',
                      padding: '1rem'
                    }}>
                      {selectedCourse.contentSummary}
                    </div>
                  </div>
                )}

                {/* Requisitos */}
                {selectedCourse.requirements && (
                  <div style={{ marginBottom: '1.5rem' }}>
                    <h4 style={{ margin: '0 0 0.75rem 0', color: '#374151' }}>📝 Requisitos</h4>
                    <div style={{
                      background: '#f8fafc',
                      borderRadius: '8px',
                      padding: '1rem'
                    }}>
                      {selectedCourse.requirements}
                    </div>
                  </div>
                )}
              </div>

              {/* Botones de acción */}
              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
                <button
                  onClick={() => setSelectedCourse(null)}
                  style={{
                    padding: '0.75rem 1.5rem',
                    background: '#f1f5f9',
                    color: '#475569',
                    border: '1px solid #e2e8f0',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    fontWeight: '500'
                  }}
                >
                  Cerrar
                </button>
                
                {isUserEnrolled(selectedCourse.id) ? (
                  <Link
                    to={`/student/courses/${selectedCourse.id}`}
                    style={{
                      padding: '0.75rem 1.5rem',
                      background: '#3b82f6',
                      color: 'white',
                      textDecoration: 'none',
                      borderRadius: '8px',
                      fontWeight: 'bold',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.5rem'
                    }}
                  >
                    ▶️ Ir al curso
                  </Link>
                ) : (
                  <button
                    onClick={() => {
                      setSelectedCourse(null);
                      handleEnrollClick(selectedCourse.id);
                    }}
                    style={{
                      padding: '0.75rem 1.5rem',
                      background: currentUser ? '#10b981' : '#3b82f6',
                      color: 'white',
                      border: 'none',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      fontWeight: 'bold'
                    }}
                  >
                    {currentUser ? 'Inscribirse ahora' : 'Registrarme para comenzar'}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Footer del catálogo */}
      <div style={{ marginTop: '3rem', paddingTop: '2rem', borderTop: '1px solid #e5e7eb' }}>
        <div style={{ textAlign: 'center', color: '#64748b' }}>
          <p style={{ marginBottom: '0.5rem' }}>
            ¿No encuentras lo que buscas? Contacta con nuestro equipo de asesoramiento.
          </p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
            <button
              onClick={() => alert('Funcionalidad en desarrollo: Contactar asesor')}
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
              📞 Contactar asesor
            </button>
            <button
              onClick={() => alert('Funcionalidad en desarrollo: Solicitar curso personalizado')}
              style={{
                padding: '0.5rem 1rem',
                background: '#fef3c7',
                border: '1px solid #fcd34d',
                borderRadius: '6px',
                color: '#92400e',
                cursor: 'pointer',
                fontSize: '0.875rem'
              }}
            >
              💡 Solicitar curso personalizado
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CourseCatalog;