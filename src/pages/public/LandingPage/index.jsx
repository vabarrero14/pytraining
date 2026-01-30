// src/pages/public/LandingPage/index.jsx - VERSIÓN COMPLETA CON CATÁLOGO
import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../../hooks/useAuth';
import { db } from '../../../api/firebase';
import { collection, getDocs } from 'firebase/firestore';
import { useState, useEffect } from 'react';

const LandingPage = () => {
  const { currentUser, isAdmin, isStudent, logout } = useAuth();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  // Obtener cursos para mostrar
  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const coursesCollection = collection(db, 'courses');
        const snapshot = await getDocs(coursesCollection);
        
        const coursesData = [];
        snapshot.forEach(doc => {
          coursesData.push({ id: doc.id, ...doc.data() });
        });
        
        setCourses(coursesData.slice(0, 3)); // Mostrar solo 3 cursos
        setLoading(false);
      } catch (error) {
        console.error('Error fetching courses:', error);
        setLoading(false);
      }
    };

    fetchCourses();
  }, []);

  const formatPrice = (price) => {
    return new Intl.NumberFormat('es-PY').format(price) + ' Gs.';
  };

  const handleLogout = async () => {
    await logout();
    window.location.href = '/';
  };

  return (
    <div style={{ fontFamily: "'Inter', 'Segoe UI', sans-serif", color: '#333' }}>
      {/* ===== HEADER / NAVBAR ===== */}
      <header style={{
        background: 'white',
        boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
        position: 'sticky',
        top: 0,
        zIndex: 100
      }}>
        <div style={{
          maxWidth: '1200px',
          margin: '0 auto',
          padding: '1rem 2rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          {/* Logo */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{
              width: '40px',
              height: '40px',
              background: 'linear-gradient(135deg, #FF6B6B 0%, #4ECDC4 100%)',
              borderRadius: '10px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 'bold',
              fontSize: '1.25rem',
              color: 'white'
            }}>
              PT
            </div>
            <div>
              <h1 style={{ margin: 0, fontSize: '1.5rem', fontWeight: 'bold', color: '#2D3436' }}>
                pytraining
              </h1>
              <p style={{ margin: 0, fontSize: '0.875rem', color: '#636E72' }}>
                Paraguay Training
              </p>
            </div>
          </div>

          {/* Stats */}
          <div style={{ display: 'flex', gap: '2rem', alignItems: 'center' }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontWeight: 'bold', color: '#2D3436' }}>4,284</div>
              <div style={{ fontSize: '0.875rem', color: '#636E72' }}>Publicaciones</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontWeight: 'bold', color: '#2D3436' }}>17.8K</div>
              <div style={{ fontSize: '0.875rem', color: '#636E72' }}>Seguidores</div>
            </div>
          </div>

          {/* Navigation */}
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            {/* ✅ NUEVO: Catálogo para todos */}
            <Link 
              to="/courses" 
              style={{
                padding: '0.5rem 1rem',
                background: 'none',
                color: '#0984E3',
                borderRadius: '6px',
                textDecoration: 'none',
                fontWeight: '500',
                display: 'flex',
                alignItems: 'center',
                gap: '0.25rem'
              }}
            >
              📚 Catálogo
            </Link>

            {currentUser ? (
              <>
                {isAdmin() && (
                  <Link 
                    to="/admin" 
                    style={{
                      padding: '0.5rem 1rem',
                      background: '#00B894',
                      color: 'white',
                      borderRadius: '6px',
                      textDecoration: 'none',
                      fontWeight: '500'
                    }}
                  >
                    Panel Admin
                  </Link>
                )}
                {isStudent() && (
                  <Link 
                    to="/student" 
                    style={{
                      padding: '0.5rem 1rem',
                      background: '#0984E3',
                      color: 'white',
                      borderRadius: '6px',
                      textDecoration: 'none',
                      fontWeight: '500'
                    }}
                  >
                    Mis Cursos
                  </Link>
                )}
                <button
                  onClick={handleLogout}
                  style={{
                    padding: '0.5rem 1rem',
                    background: 'none',
                    border: '1px solid #DFE6E9',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    color: '#636E72'
                  }}
                >
                  Cerrar sesión
                </button>
              </>
            ) : (
              <>
                <Link 
                  to="/login" 
                  style={{
                    padding: '0.5rem 1.5rem',
                    border: '1px solid #0984E3',
                    borderRadius: '6px',
                    textDecoration: 'none',
                    color: '#0984E3',
                    fontWeight: '500'
                  }}
                >
                  Iniciar Sesión
                </Link>
                <Link 
                  to="/register" 
                  style={{
                    padding: '0.5rem 1.5rem',
                    background: 'linear-gradient(135deg, #FF6B6B 0%, #4ECDC4 100%)',
                    color: 'white',
                    borderRadius: '6px',
                    textDecoration: 'none',
                    fontWeight: '500'
                  }}
                >
                  Registrarse
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* ===== HERO SECTION ===== */}
      <section style={{
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        color: 'white',
        padding: '4rem 2rem',
        textAlign: 'center'
      }}>
        <div style={{ maxWidth: '800px', margin: '0 auto' }}>
          <h1 style={{ 
            fontSize: '3rem', 
            fontWeight: 'bold',
            marginBottom: '1rem',
            lineHeight: '1.2'
          }}>
            Líderes en Entrenamiento Funcional
          </h1>
          <p style={{ 
            fontSize: '1.25rem', 
            marginBottom: '2rem',
            opacity: 0.9
          }}>
            Capacitaciones especializadas para profesores de Educación Física
          </p>
          <div style={{ 
            background: 'rgba(255,255,255,0.1)', 
            padding: '1.5rem',
            borderRadius: '12px',
            backdropFilter: 'blur(10px)',
            display: 'inline-block',
            marginBottom: '2rem'
          }}>
            <p style={{ margin: 0, fontSize: '1.1rem', fontWeight: '500' }}>
              "Ingresa al link y escribinos 😉📲👇🏻"
            </p>
          </div>

          {/* ✅ NUEVO: Botón para explorar cursos en Hero */}
          <div style={{ marginTop: '2rem', display: 'flex', gap: '1rem', justifyContent: 'center' }}>
            <Link 
              to="/courses" 
              style={{
                padding: '0.75rem 2rem',
                background: 'white',
                color: '#667eea',
                borderRadius: '8px',
                textDecoration: 'none',
                fontWeight: 'bold',
                fontSize: '1rem',
                boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
                transition: 'transform 0.2s ease'
              }}
              onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
              onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
            >
              📚 Explorar Cursos
            </Link>
          </div>
        </div>
      </section>

      {/* ===== SPECIALTIES SECTION ===== */}
      <section style={{ padding: '4rem 2rem', background: '#F8F9FA' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <h2 style={{ 
            textAlign: 'center', 
            fontSize: '2.5rem',
            marginBottom: '3rem',
            color: '#2D3436'
          }}>
            Nuestras Especialidades
          </h2>
          
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
            gap: '2rem'
          }}>
            {[
              { title: 'Líderes en Entrenamiento Funcional', color: '#FF6B6B' },
              { title: 'Cross Training', color: '#4ECDC4' },
              { title: 'Preparación Física', color: '#45B7D1' },
              { title: 'Gimnasia empresarial', color: '#96CEB4' },
              { title: 'Capacitaciones', color: '#FFEAA7' }
            ].map((specialty, index) => (
              <div key={index} style={{
                background: 'white',
                padding: '2rem',
                borderRadius: '12px',
                boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
                borderTop: `4px solid ${specialty.color}`,
                transition: 'transform 0.3s ease'
              }}
              onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-5px)'}
              onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
              >
                <div style={{
                  width: '50px',
                  height: '50px',
                  background: specialty.color,
                  borderRadius: '10px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: '1rem',
                  color: 'white',
                  fontWeight: 'bold',
                  fontSize: '1.25rem'
                }}>
                  {index + 1}
                </div>
                <h3 style={{ margin: '0 0 0.5rem 0', color: '#2D3436' }}>
                  {specialty.title}
                </h3>
                <p style={{ color: '#636E72', margin: 0 }}>
                  Cursos especializados con certificación internacional
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== FEATURED COURSES ===== */}
      <section style={{ padding: '4rem 2rem' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <h2 style={{ 
            textAlign: 'center', 
            fontSize: '2.5rem',
            marginBottom: '3rem',
            color: '#2D3436'
          }}>
            Cursos Destacados
          </h2>
          
          {loading ? (
            <div style={{ textAlign: 'center', padding: '3rem' }}>
              <div style={{
                width: '50px',
                height: '50px',
                border: '4px solid #f3f4f6',
                borderTop: '4px solid #0984E3',
                borderRadius: '50%',
                margin: '0 auto',
                animation: 'spin 1s linear infinite'
              }}></div>
            </div>
          ) : (
            <div style={{ 
              display: 'grid', 
              gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
              gap: '2rem'
            }}>
              {courses.map(course => (
                <div key={course.id} style={{
                  background: 'white',
                  borderRadius: '12px',
                  overflow: 'hidden',
                  boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
                  transition: 'transform 0.3s ease'
                }}
                onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-5px)'}
                onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
                >
                  <div style={{ height: '200px', overflow: 'hidden' }}>
                    <img 
                      src={course.thumbnail} 
                      alt={course.title}
                      style={{ 
                        width: '100%', 
                        height: '100%', 
                        objectFit: 'cover',
                        transition: 'transform 0.3s ease'
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
                      onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
                    />
                  </div>
                  
                  <div style={{ padding: '1.5rem' }}>
                    <h3 style={{ 
                      margin: '0 0 0.5rem 0', 
                      fontSize: '1.25rem',
                      color: '#2D3436'
                    }}>
                      {course.title}
                    </h3>
                    
                    <p style={{ 
                      color: '#636E72', 
                      marginBottom: '1rem',
                      lineHeight: '1.5'
                    }}>
                      {course.description}
                    </p>
                    
                    <div style={{ 
                      display: 'flex', 
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginTop: '1rem'
                    }}>
                      <div>
                        <span style={{
                          background: '#E3F2FD',
                          color: '#0984E3',
                          padding: '0.25rem 0.75rem',
                          borderRadius: '20px',
                          fontSize: '0.875rem',
                          fontWeight: '500'
                        }}>
                          {course.category}
                        </span>
                      </div>
                      
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ 
                          fontSize: '1.25rem', 
                          fontWeight: 'bold',
                          color: '#00B894'
                        }}>
                          {formatPrice(course.price)}
                        </div>
                        <div style={{ 
                          fontSize: '0.875rem', 
                          color: '#636E72'
                        }}>
                          {course.duration} horas
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
          
          {/* ✅ MEJORADO: Sección de acciones */}
          <div style={{ textAlign: 'center', marginTop: '3rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            
            {/* Botón principal (mantener el existente) */}
            {!currentUser && (
              <Link 
                to="/register" 
                style={{
                  padding: '1rem 3rem',
                  background: 'linear-gradient(135deg, #FF6B6B 0%, #4ECDC4 100%)',
                  color: 'white',
                  borderRadius: '8px',
                  textDecoration: 'none',
                  fontWeight: 'bold',
                  fontSize: '1.125rem',
                  display: 'inline-block',
                  transition: 'transform 0.2s ease'
                }}
                onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
                onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
              >
                ¡Comienza tu formación ahora!
              </Link>
            )}
            
            {/* ✅ NUEVO: Botón para ver catálogo completo */}
            <Link 
              to="/courses" 
              style={{
                padding: '0.75rem 2rem',
                background: 'white',
                color: '#0984E3',
                borderRadius: '8px',
                textDecoration: 'none',
                fontWeight: '500',
                fontSize: '1rem',
                display: 'inline-block',
                border: '2px solid #0984E3',
                transition: 'all 0.3s ease'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = '#0984E3';
                e.currentTarget.style.color = 'white';
                e.currentTarget.style.transform = 'translateY(-2px)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'white';
                e.currentTarget.style.color = '#0984E3';
                e.currentTarget.style.transform = 'translateY(0)';
              }}
            >
              📚 Ver catálogo completo de cursos →
            </Link>
            
          </div>
        </div>
      </section>

      {/* ===== INFO SECTION ===== */}
      <section style={{ 
        padding: '3rem 2rem', 
        background: '#2D3436',
        color: 'white'
      }}>
        <div style={{ 
          maxWidth: '1200px', 
          margin: '0 auto',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          gap: '3rem'
        }}>
          <div>
            <h3 style={{ color: '#4ECDC4', marginBottom: '1rem' }}>
              📍 Información de contacto
            </h3>
            <p style={{ margin: '0.5rem 0' }}>
              <strong>Dirección:</strong> Av. La Victoria 2344, Asunción 001426
            </p>
            <p style={{ margin: '0.5rem 0' }}>
              <strong>Horario:</strong> Cerrado · Abre a las 6 a. m. del martes
            </p>
            <p style={{ margin: '0.5rem 0' }}>
              <strong>Servicio:</strong> Clases en línea disponibles
            </p>
          </div>
          
          <div>
            <h3 style={{ color: '#4ECDC4', marginBottom: '1rem' }}>
              🏋️‍♂️ Sobre PYTRAINING
            </h3>
            <p>
              Somos el referente en Paraguay para la formación de profesionales 
              en Educación Física. Más de 5 años capacitando a los mejores 
              entrenadores del país.
            </p>
            {/* ✅ NUEVO: Enlace desde info */}
            <div style={{ marginTop: '1rem' }}>
              <Link 
                to="/courses" 
                style={{
                  color: '#4ECDC4',
                  textDecoration: 'none',
                  fontWeight: '500',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.25rem'
                }}
              >
                Ver todos nuestros cursos →
              </Link>
            </div>
          </div>
          
          <div>
            <h3 style={{ color: '#4ECDC4', marginBottom: '1rem' }}>
              📱 Síguenos
            </h3>
            <div style={{ display: 'flex', gap: '1rem' }}>
              {['Instagram', 'Facebook', 'WhatsApp'].map((social) => (
                <div key={social} style={{
                  padding: '0.5rem 1rem',
                  background: 'rgba(255,255,255,0.1)',
                  borderRadius: '6px',
                  textAlign: 'center'
                }}>
                  {social}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ===== FOOTER ===== */}
      <footer style={{ 
        background: '#1A1E21', 
        color: '#B2BEC3',
        padding: '2rem',
        textAlign: 'center'
      }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <p style={{ margin: '0 0 1rem 0' }}>
            © 2024 PYTRAINING - Paraguay Training. Todos los derechos reservados.
          </p>
          <p style={{ margin: 0, fontSize: '0.875rem' }}>
            Gimnasio / centro de fitness · Especialistas en capacitación profesional
          </p>
        </div>
      </footer>

      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default LandingPage;