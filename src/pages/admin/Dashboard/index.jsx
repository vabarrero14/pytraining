// src/pages/admin/Dashboard/index.jsx
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../../hooks/useAuth';
import { db } from '../../../api/firebase';
import { 
  collection, 
  getDocs, 
  query, 
  where,
  orderBy,
  limit,
  getCountFromServer
} from 'firebase/firestore';

const AdminDashboard = () => {
  const { currentUser, userData } = useAuth();
  const [stats, setStats] = useState({
    totalStudents: 0,
    totalCourses: 0,
    totalPayments: 0,
    totalRevenue: 0,
    pendingPayments: 0,
    activeEnrollments: 0,
    completedCourses: 0
  });
  const [recentActivity, setRecentActivity] = useState([]);
  const [recentPayments, setRecentPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  // Cargar estadísticas
  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        console.log('📊 Cargando datos del dashboard...');
        setLoading(true);

        // 1. Contar estudiantes
        const studentsQuery = query(collection(db, 'users'), where('role', '==', 'student'));
        const studentsSnapshot = await getCountFromServer(studentsQuery);
        const totalStudents = studentsSnapshot.data().count;

        // 2. Contar cursos activos
        const coursesQuery = query(collection(db, 'courses'), where('isActive', '==', true));
        const coursesSnapshot = await getCountFromServer(coursesQuery);
        const totalCourses = coursesSnapshot.data().count;

        // 3. Obtener pagos y calcular estadísticas
        const paymentsQuery = query(collection(db, 'payments'), orderBy('createdAt', 'desc'));
        const paymentsSnapshot = await getDocs(paymentsQuery);
        
        let totalRevenue = 0;
        let pendingPayments = 0;
        const recentPaymentsData = [];
        
        paymentsSnapshot.forEach((doc, index) => {
          const payment = doc.data();
          if (payment.status === 'paid') {
            totalRevenue += payment.amount || 0;
          }
          if (payment.status === 'pending') {
            pendingPayments++;
          }
          if (index < 5) {
            recentPaymentsData.push({
              id: doc.id,
              ...payment,
              type: 'payment'
            });
          }
        });

        // 4. Obtener inscripciones
        const enrollmentsQuery = query(collection(db, 'enrollments'));
        const enrollmentsSnapshot = await getDocs(enrollmentsQuery);
        
        let activeEnrollments = 0;
        let completedCourses = 0;
        
        enrollmentsSnapshot.forEach(doc => {
          const enrollment = doc.data();
          if (enrollment.status === 'active') {
            activeEnrollments++;
          }
          if (enrollment.status === 'completed') {
            completedCourses++;
          }
        });

        // 5. Actividad reciente (combinar pagos y otras acciones)
        const activity = [
          ...recentPaymentsData,
          // Podrías agregar más tipos de actividad aquí
        ].sort((a, b) => {
          const dateA = a.createdAt?.toDate?.() || new Date(a.createdAt || 0);
          const dateB = b.createdAt?.toDate?.() || new Date(b.createdAt || 0);
          return dateB - dateA;
        }).slice(0, 10);

        // Actualizar estado
        setStats({
          totalStudents,
          totalCourses,
          totalPayments: paymentsSnapshot.size,
          totalRevenue,
          pendingPayments,
          activeEnrollments,
          completedCourses
        });

        setRecentPayments(recentPaymentsData);
        setRecentActivity(activity);
        
        console.log('✅ Dashboard cargado exitosamente');
        setLoading(false);

      } catch (error) {
        console.error('❌ Error cargando dashboard:', error);
        setLoading(false);
      }
    };

    loadDashboardData();
  }, []);

  const formatPrice = (price) => {
    if (!price) return '0 Gs.';
    return new Intl.NumberFormat('es-PY').format(price) + ' Gs.';
  };

  const formatDate = (timestamp) => {
    if (!timestamp) return 'N/A';
    try {
      const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
      return new Intl.DateTimeFormat('es-PY', {
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit'
      }).format(date);
    } catch (error) {
      return 'Fecha inválida';
    }
  };

  const getPaymentIcon = (method) => {
    switch(method) {
      case 'transferencia': return '🏦';
      case 'efectivo': return '💵';
      case 'tarjeta': return '💳';
      default: return '💰';
    }
  };

  if (loading) {
    return (
      <div style={{
        minHeight: '100vh',
        background: '#f8fafc',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center'
      }}>
        <div style={{
          width: '50px',
          height: '50px',
          border: '4px solid #e2e8f0',
          borderTop: '4px solid #3b82f6',
          borderRadius: '50%',
          animation: 'spin 1s linear infinite'
        }}></div>
        <style>{`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}</style>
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
              📊 Panel de Administración
            </h1>
            <p style={{ margin: '0.25rem 0 0 0', color: '#64748b', fontSize: '0.875rem' }}>
              Bienvenido, {userData?.displayName || currentUser?.email}
            </p>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <div style={{
              padding: '0.5rem 1rem',
              background: '#f0f9ff',
              borderRadius: '6px',
              border: '1px solid #bae6fd'
            }}>
              <span style={{ fontSize: '0.875rem', color: '#0369a1', fontWeight: '500' }}>
                👑 Administrador
              </span>
            </div>
          </div>
        </div>
      </header>

      <main style={{ maxWidth: '1400px', margin: '0 auto', padding: '2rem' }}>
        {/* Resumen General */}
        <section style={{ marginBottom: '2rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <h2 style={{ margin: 0, color: '#1e293b' }}>📊 Resumen General</h2>
            <span style={{ fontSize: '0.875rem', color: '#64748b' }}>
              Actualizado en tiempo real
            </span>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
            gap: '1.5rem',
            marginBottom: '2rem'
          }}>
            {/* Tarjeta Estudiantes */}
            <div style={{
              background: 'white',
              borderRadius: '12px',
              padding: '1.5rem',
              boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
              borderTop: '4px solid #3b82f6',
              transition: 'transform 0.2s, box-shadow 0.2s'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-4px)';
              e.currentTarget.style.boxShadow = '0 10px 25px -5px rgba(0,0,0,0.1)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.1)';
            }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
                <div style={{
                  width: '48px',
                  height: '48px',
                  background: '#dbeafe',
                  borderRadius: '12px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '1.5rem'
                }}>
                  👥
                </div>
                <div>
                  <h3 style={{ margin: 0, color: '#64748b', fontSize: '0.875rem', fontWeight: '500' }}>
                    Estudiantes
                  </h3>
                  <p style={{ margin: '0.25rem 0 0 0', fontSize: '1.5rem', fontWeight: 'bold', color: '#1e293b' }}>
                    {stats.totalStudents}
                  </p>
                </div>
              </div>
              <Link 
                to="/admin/students"
                style={{
                  display: 'inline-block',
                  padding: '0.5rem 1rem',
                  background: '#f1f5f9',
                  color: '#475569',
                  borderRadius: '6px',
                  textDecoration: 'none',
                  fontSize: '0.875rem',
                  fontWeight: '500',
                  marginTop: '0.5rem'
                }}
              >
                Ver todos →
              </Link>
            </div>

            {/* Tarjeta Cursos */}
            <div style={{
              background: 'white',
              borderRadius: '12px',
              padding: '1.5rem',
              boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
              borderTop: '4px solid #10b981',
              transition: 'transform 0.2s, box-shadow 0.2s'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-4px)';
              e.currentTarget.style.boxShadow = '0 10px 25px -5px rgba(0,0,0,0.1)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.1)';
            }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
                <div style={{
                  width: '48px',
                  height: '48px',
                  background: '#d1fae5',
                  borderRadius: '12px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '1.5rem'
                }}>
                  📚
                </div>
                <div>
                  <h3 style={{ margin: 0, color: '#64748b', fontSize: '0.875rem', fontWeight: '500' }}>
                    Cursos Activos
                  </h3>
                  <p style={{ margin: '0.25rem 0 0 0', fontSize: '1.5rem', fontWeight: 'bold', color: '#1e293b' }}>
                    {stats.totalCourses}
                  </p>
                </div>
              </div>
              <Link 
                to="/admin/courses"
                style={{
                  display: 'inline-block',
                  padding: '0.5rem 1rem',
                  background: '#f1f5f9',
                  color: '#475569',
                  borderRadius: '6px',
                  textDecoration: 'none',
                  fontSize: '0.875rem',
                  fontWeight: '500',
                  marginTop: '0.5rem'
                }}
              >
                Gestionar →
              </Link>
            </div>

            {/* Tarjeta Ingresos */}
            <div style={{
              background: 'white',
              borderRadius: '12px',
              padding: '1.5rem',
              boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
              borderTop: '4px solid #f59e0b',
              transition: 'transform 0.2s, box-shadow 0.2s'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-4px)';
              e.currentTarget.style.boxShadow = '0 10px 25px -5px rgba(0,0,0,0.1)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.1)';
            }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
                <div style={{
                  width: '48px',
                  height: '48px',
                  background: '#fef3c7',
                  borderRadius: '12px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '1.5rem'
                }}>
                  💰
                </div>
                <div>
                  <h3 style={{ margin: 0, color: '#64748b', fontSize: '0.875rem', fontWeight: '500' }}>
                    Ingresos Totales
                  </h3>
                  <p style={{ margin: '0.25rem 0 0 0', fontSize: '1.5rem', fontWeight: 'bold', color: '#1e293b' }}>
                    {formatPrice(stats.totalRevenue)}
                  </p>
                </div>
              </div>
              <Link 
                to="/admin/payments"
                style={{
                  display: 'inline-block',
                  padding: '0.5rem 1rem',
                  background: '#f1f5f9',
                  color: '#475569',
                  borderRadius: '6px',
                  textDecoration: 'none',
                  fontSize: '0.875rem',
                  fontWeight: '500',
                  marginTop: '0.5rem'
                }}
              >
                Ver pagos →
              </Link>
            </div>

            {/* Tarjeta Inscripciones Activas */}
            <div style={{
              background: 'white',
              borderRadius: '12px',
              padding: '1.5rem',
              boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
              borderTop: '4px solid #8b5cf6',
              transition: 'transform 0.2s, box-shadow 0.2s'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-4px)';
              e.currentTarget.style.boxShadow = '0 10px 25px -5px rgba(0,0,0,0.1)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.1)';
            }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
                <div style={{
                  width: '48px',
                  height: '48px',
                  background: '#f3e8ff',
                  borderRadius: '12px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '1.5rem'
                }}>
                  🎯
                </div>
                <div>
                  <h3 style={{ margin: 0, color: '#64748b', fontSize: '0.875rem', fontWeight: '500' }}>
                    Inscripciones Activas
                  </h3>
                  <p style={{ margin: '0.25rem 0 0 0', fontSize: '1.5rem', fontWeight: 'bold', color: '#1e293b' }}>
                    {stats.activeEnrollments}
                  </p>
                </div>
              </div>
              <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '0.5rem' }}>
                {stats.completedCourses} cursos completados
              </div>
            </div>
          </div>
        </section>

        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>
          {/* Sección izquierda: Actividad Reciente y Pagos */}
          <div>
            {/* Actividad Reciente */}
            <section style={{
              background: 'white',
              borderRadius: '12px',
              padding: '1.5rem',
              boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
              marginBottom: '1.5rem'
            }}>
              <h3 style={{ margin: '0 0 1.5rem 0', color: '#1e293b', fontSize: '1.25rem' }}>
                📈 Actividad Reciente
              </h3>
              
              {recentPayments.length > 0 ? (
                <div>
                  {recentPayments.map((payment, index) => (
                    <div 
                      key={payment.id}
                      style={{
                        padding: '1rem',
                        borderBottom: index < recentPayments.length - 1 ? '1px solid #e5e7eb' : 'none',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '1rem'
                      }}
                    >
                      <div style={{
                        width: '40px',
                        height: '40px',
                        background: payment.status === 'paid' ? '#d1fae5' : 
                                  payment.status === 'pending' ? '#fef3c7' : '#fecaca',
                        borderRadius: '10px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '1.25rem'
                      }}>
                        {getPaymentIcon(payment.method)}
                      </div>
                      <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span style={{ fontWeight: '500', color: '#1e293b' }}>
                            {payment.studentName}
                          </span>
                          <span style={{ 
                            fontSize: '0.875rem', 
                            fontWeight: 'bold',
                            color: payment.status === 'paid' ? '#10b981' : 
                                   payment.status === 'pending' ? '#f59e0b' : '#ef4444'
                          }}>
                            {formatPrice(payment.amount)}
                          </span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.25rem' }}>
                          <span style={{ fontSize: '0.75rem', color: '#64748b' }}>
                            {payment.courseName}
                          </span>
                          <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                            {formatDate(payment.createdAt)}
                          </span>
                        </div>
                        <div style={{ 
                          display: 'inline-block',
                          marginTop: '0.5rem',
                          padding: '0.25rem 0.5rem',
                          background: payment.status === 'paid' ? '#d1fae5' : 
                                    payment.status === 'pending' ? '#fef3c7' : '#fecaca',
                          color: payment.status === 'paid' ? '#065f46' : 
                                 payment.status === 'pending' ? '#92400e' : '#dc2626',
                          borderRadius: '4px',
                          fontSize: '0.75rem',
                          fontWeight: '500'
                        }}>
                          {payment.status === 'paid' ? 'Pagado' : 
                           payment.status === 'pending' ? 'Pendiente' : 'Rechazado'}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ 
                  padding: '2rem', 
                  textAlign: 'center',
                  color: '#94a3b8'
                }}>
                  <div style={{ fontSize: '2rem', marginBottom: '1rem' }}>📭</div>
                  <p style={{ margin: 0 }}>No hay actividad reciente</p>
                </div>
              )}
              
              <div style={{ marginTop: '1.5rem' }}>
                <Link 
                  to="/admin/payments"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    padding: '0.75rem 1rem',
                    background: '#f1f5f9',
                    color: '#475569',
                    borderRadius: '8px',
                    textDecoration: 'none',
                    fontSize: '0.875rem',
                    fontWeight: '500'
                  }}
                >
                  Ver todos los pagos →
                </Link>
              </div>
            </section>

            {/* Estadísticas Detalladas */}
            <section style={{
              background: 'white',
              borderRadius: '12px',
              padding: '1.5rem',
              boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
            }}>
              <h3 style={{ margin: '0 0 1.5rem 0', color: '#1e293b', fontSize: '1.25rem' }}>
                📊 Estadísticas Detalladas
              </h3>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div style={{ padding: '1rem', background: '#f8fafc', borderRadius: '8px' }}>
                  <div style={{ fontSize: '0.875rem', color: '#64748b', marginBottom: '0.5rem' }}>
                    Total de Pagos
                  </div>
                  <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#1e293b' }}>
                    {stats.totalPayments}
                  </div>
                </div>
                
                <div style={{ padding: '1rem', background: '#f8fafc', borderRadius: '8px' }}>
                  <div style={{ fontSize: '0.875rem', color: '#64748b', marginBottom: '0.5rem' }}>
                    Pagos Pendientes
                  </div>
                  <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#f59e0b' }}>
                    {stats.pendingPayments}
                  </div>
                </div>
                
                <div style={{ padding: '1rem', background: '#f8fafc', borderRadius: '8px' }}>
                  <div style={{ fontSize: '0.875rem', color: '#64748b', marginBottom: '0.5rem' }}>
                    Cursos Completados
                  </div>
                  <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#10b981' }}>
                    {stats.completedCourses}
                  </div>
                </div>
                
                <div style={{ padding: '1rem', background: '#f8fafc', borderRadius: '8px' }}>
                  <div style={{ fontSize: '0.875rem', color: '#64748b', marginBottom: '0.5rem' }}>
                    Tasa de Finalización
                  </div>
                  <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#8b5cf6' }}>
                    {stats.activeEnrollments > 0 
                      ? `${Math.round((stats.completedCourses / stats.activeEnrollments) * 100)}%`
                      : '0%'}
                  </div>
                </div>
              </div>
            </section>
          </div>

          {/* Sección derecha: Acciones Rápidas */}
          <div>
            <section style={{
              background: 'white',
              borderRadius: '12px',
              padding: '1.5rem',
              boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
              marginBottom: '1.5rem'
            }}>
              <h3 style={{ margin: '0 0 1.5rem 0', color: '#1e293b', fontSize: '1.25rem' }}>
                ⚡ Acciones Rápidas
              </h3>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <Link 
                  to="/admin/payments?new=true"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '1rem',
                    padding: '1rem',
                    background: '#f0f9ff',
                    border: '1px solid #bae6fd',
                    borderRadius: '8px',
                    textDecoration: 'none',
                    color: '#0369a1',
                    transition: 'all 0.2s'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = '#e0f2fe';
                    e.currentTarget.style.transform = 'translateX(4px)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = '#f0f9ff';
                    e.currentTarget.style.transform = 'translateX(0)';
                  }}
                >
                  <div style={{
                    width: '36px',
                    height: '36px',
                    background: '#0ea5e9',
                    borderRadius: '8px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'white',
                    fontSize: '1.25rem'
                  }}>
                    💰
                  </div>
                  <div>
                    <div style={{ fontWeight: '500' }}>Registrar Nuevo Pago</div>
                    <div style={{ fontSize: '0.75rem', color: '#0284c7' }}>Habilita acceso a cursos</div>
                  </div>
                </Link>
                
                <Link 
                  to="/admin/courses?new=true"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '1rem',
                    padding: '1rem',
                    background: '#f0f9ff',
                    border: '1px solid #bae6fd',
                    borderRadius: '8px',
                    textDecoration: 'none',
                    color: '#0369a1',
                    transition: 'all 0.2s'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = '#e0f2fe';
                    e.currentTarget.style.transform = 'translateX(4px)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = '#f0f9ff';
                    e.currentTarget.style.transform = 'translateX(0)';
                  }}
                >
                  <div style={{
                    width: '36px',
                    height: '36px',
                    background: '#10b981',
                    borderRadius: '8px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'white',
                    fontSize: '1.25rem'
                  }}>
                    📚
                  </div>
                  <div>
                    <div style={{ fontWeight: '500' }}>Crear Nuevo Curso</div>
                    <div style={{ fontSize: '0.75rem', color: '#0284c7' }}>Añadir contenido formativo</div>
                  </div>
                </Link>
                
                <Link 
                  to="/admin/students"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '1rem',
                    padding: '1rem',
                    background: '#f0f9ff',
                    border: '1px solid #bae6fd',
                    borderRadius: '8px',
                    textDecoration: 'none',
                    color: '#0369a1',
                    transition: 'all 0.2s'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = '#e0f2fe';
                    e.currentTarget.style.transform = 'translateX(4px)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = '#f0f9ff';
                    e.currentTarget.style.transform = 'translateX(0)';
                  }}
                >
                  <div style={{
                    width: '36px',
                    height: '36px',
                    background: '#8b5cf6',
                    borderRadius: '8px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'white',
                    fontSize: '1.25rem'
                  }}>
                    👥
                  </div>
                  <div>
                    <div style={{ fontWeight: '500' }}>Gestionar Estudiantes</div>
                    <div style={{ fontSize: '0.75rem', color: '#0284c7' }}>Ver y administrar usuarios</div>
                  </div>
                </Link>
                
                <Link 
                  to="/admin/certificates"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '1rem',
                    padding: '1rem',
                    background: '#f0f9ff',
                    border: '1px solid #bae6fd',
                    borderRadius: '8px',
                    textDecoration: 'none',
                    color: '#0369a1',
                    transition: 'all 0.2s'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = '#e0f2fe';
                    e.currentTarget.style.transform = 'translateX(4px)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = '#f0f9ff';
                    e.currentTarget.style.transform = 'translateX(0)';
                  }}
                >
                  <div style={{
                    width: '36px',
                    height: '36px',
                    background: '#f59e0b',
                    borderRadius: '8px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'white',
                    fontSize: '1.25rem'
                  }}>
                    🏆
                  </div>
                  <div>
                    <div style={{ fontWeight: '500' }}>Generar Certificados</div>
                    <div style={{ fontSize: '0.75rem', color: '#0284c7' }}>Emitir certificaciones</div>
                  </div>
                </Link>
              </div>
            </section>

            {/* Información del Sistema */}
            <section style={{
              background: 'white',
              borderRadius: '12px',
              padding: '1.5rem',
              boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
            }}>
              <h3 style={{ margin: '0 0 1rem 0', color: '#1e293b', fontSize: '1.25rem' }}>
                ℹ️ Información del Sistema
              </h3>
              
              <div style={{ fontSize: '0.875rem', color: '#64748b' }}>
                <div style={{ marginBottom: '0.75rem' }}>
                  <div style={{ fontWeight: '500', color: '#475569', marginBottom: '0.25rem' }}>
                    Estado del Sistema
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <div style={{
                      width: '8px',
                      height: '8px',
                      background: '#10b981',
                      borderRadius: '50%'
                    }}></div>
                    <span>Operativo</span>
                  </div>
                </div>
                
                <div style={{ marginBottom: '0.75rem' }}>
                  <div style={{ fontWeight: '500', color: '#475569', marginBottom: '0.25rem' }}>
                    Última Actualización
                  </div>
                  <div>{new Date().toLocaleDateString('es-PY', { 
                    day: '2-digit', 
                    month: 'long', 
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}</div>
                </div>
                
                <div style={{ marginBottom: '0.75rem' }}>
                  <div style={{ fontWeight: '500', color: '#475569', marginBottom: '0.25rem' }}>
                    Versión de la Plataforma
                  </div>
                  <div>PYTRAINING v1.0.0</div>
                </div>
                
                <div>
                  <div style={{ fontWeight: '500', color: '#475569', marginBottom: '0.25rem' }}>
                    Soporte Técnico
                  </div>
                  <div>admin@pytraining.com</div>
                </div>
              </div>
              
              <div style={{ 
                marginTop: '1.5rem', 
                padding: '1rem',
                background: '#fef3c7',
                borderRadius: '8px',
                border: '1px solid #fde68a'
              }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
                  <span style={{ fontSize: '1.25rem' }}>💡</span>
                  <div>
                    <div style={{ fontWeight: '500', color: '#92400e', marginBottom: '0.25rem' }}>
                      Consejo del día
                    </div>
                    <div style={{ fontSize: '0.875rem', color: '#92400e' }}>
                      Revisa regularmente los pagos pendientes para mantener el sistema actualizado.
                    </div>
                  </div>
                </div>
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
};

export default AdminDashboard;