// src/components/admin/StudentDetail.jsx
import React, { useState } from 'react';
import Loading from '../common/Loading';

const StudentDetail = ({ 
  student, 
  onClose, 
  onToggleStatus 
}) => {
  const [activeTab, setActiveTab] = useState('info');
  const [loading, setLoading] = useState(false);

  const formatDate = (timestamp) => {
    if (!timestamp) return 'N/A';
    
    try {
      const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
      return new Intl.DateTimeFormat('es-PY', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      }).format(date);
    } catch (error) {
      return 'Fecha inválida';
    }
  };

  const formatPrice = (price) => {
    if (!price) return '0 Gs.';
    return new Intl.NumberFormat('es-PY').format(price) + ' Gs.';
  };

  const formatProgress = (progress) => {
    if (progress === undefined || progress === null) return '0%';
    return `${Math.round(progress)}%`;
  };

  const getStatusColor = (status) => {
    switch(status?.toLowerCase()) {
      case 'active': return '#10b981';
      case 'pending': return '#f59e0b';
      case 'completed': return '#3b82f6';
      case 'rejected': return '#ef4444';
      default: return '#6b7280';
    }
  };

  const getPaymentStatusIcon = (status) => {
    switch(status?.toLowerCase()) {
      case 'paid': return '✅';
      case 'pending': return '⏳';
      case 'rejected': return '❌';
      default: return '❓';
    }
  };

  if (!student) return null;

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
        maxWidth: '900px',
        maxHeight: '90vh',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column'
      }}>
        {/* Header */}
        <div style={{
          padding: '1.5rem 2rem',
          background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
          color: 'white',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <div>
            <h2 style={{ margin: 0, fontSize: '1.5rem' }}>
              👤 {student.displayName || 'Estudiante'}
            </h2>
            <p style={{ margin: '0.25rem 0 0 0', opacity: 0.9, fontSize: '0.875rem' }}>
              {student.email} • ID: {student.id.substring(0, 8)}...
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
          {/* Pestañas */}
          <div style={{
            display: 'flex',
            borderBottom: '1px solid #e5e7eb',
            marginBottom: '2rem',
            flexWrap: 'wrap'
          }}>
            {['info', 'courses', 'payments', 'stats'].map((tab) => (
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
                  fontSize: '0.875rem',
                  whiteSpace: 'nowrap'
                }}
              >
                {tab === 'info' && '📋 Información'}
                {tab === 'courses' && '🎓 Cursos'}
                {tab === 'payments' && '💳 Pagos'}
                {tab === 'stats' && '📊 Estadísticas'}
              </button>
            ))}
          </div>

          {/* Contenido de pestañas */}
          {activeTab === 'info' && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
              {/* Información personal */}
              <div>
                <h3 style={{ color: '#1e293b', marginBottom: '1.5rem' }}>Información Personal</h3>
                
                <div style={{ marginBottom: '1.5rem' }}>
                  <h4 style={{ color: '#475569', marginBottom: '0.75rem', fontSize: '0.875rem' }}>
                    Datos Básicos
                  </h4>
                  <div style={{
                    background: '#f8fafc',
                    borderRadius: '8px',
                    padding: '1rem'
                  }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                      <div>
                        <div style={{ color: '#64748b', fontSize: '0.75rem', marginBottom: '0.25rem' }}>Nombre</div>
                        <div style={{ color: '#1e293b', fontWeight: '500' }}>
                          {student.displayName || 'No especificado'}
                        </div>
                      </div>
                      <div>
                        <div style={{ color: '#64748b', fontSize: '0.75rem', marginBottom: '0.25rem' }}>Email</div>
                        <div style={{ color: '#1e293b', fontWeight: '500' }}>{student.email}</div>
                      </div>
                      {student.phoneNumber && (
                        <div>
                          <div style={{ color: '#64748b', fontSize: '0.75rem', marginBottom: '0.25rem' }}>Teléfono</div>
                          <div style={{ color: '#1e293b', fontWeight: '500' }}>{student.phoneNumber}</div>
                        </div>
                      )}
                      <div>
                        <div style={{ color: '#64748b', fontSize: '0.75rem', marginBottom: '0.25rem' }}>Rol</div>
                        <div style={{
                          padding: '0.25rem 0.5rem',
                          background: '#dbeafe',
                          color: '#1e40af',
                          borderRadius: '4px',
                          fontSize: '0.75rem',
                          fontWeight: '500',
                          display: 'inline-block'
                        }}>
                          {student.role || 'student'}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div style={{ marginBottom: '1.5rem' }}>
                  <h4 style={{ color: '#475569', marginBottom: '0.75rem', fontSize: '0.875rem' }}>
                    Estado de la Cuenta
                  </h4>
                  <div style={{
                    background: '#f8fafc',
                    borderRadius: '8px',
                    padding: '1rem'
                  }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                      <div>
                        <div style={{ color: '#64748b', fontSize: '0.75rem', marginBottom: '0.25rem' }}>Estado</div>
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
                      </div>
                      <div>
                        <div style={{ color: '#64748b', fontSize: '0.75rem', marginBottom: '0.25rem' }}>Registro</div>
                        <div style={{ color: '#1e293b', fontSize: '0.875rem' }}>
                          {formatDate(student.createdAt)}
                        </div>
                      </div>
                      <div>
                        <div style={{ color: '#64748b', fontSize: '0.75rem', marginBottom: '0.25rem' }}>Último acceso</div>
                        <div style={{ color: '#1e293b', fontSize: '0.875rem' }}>
                          {student.lastLoginAt ? formatDate(student.lastLoginAt) : 'Nunca'}
                        </div>
                      </div>
                      <div>
                        <div style={{ color: '#64748b', fontSize: '0.75rem', marginBottom: '0.25rem' }}>Verificado</div>
                        <div style={{
                          padding: '0.25rem 0.75rem',
                          background: student.emailVerified ? '#d1fae5' : '#fef3c7',
                          color: student.emailVerified ? '#065f46' : '#92400e',
                          borderRadius: '12px',
                          fontSize: '0.75rem',
                          fontWeight: '500',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.25rem'
                        }}>
                          {student.emailVerified ? '✅ Sí' : '⚠️ No'}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Acciones */}
                <div>
                  <h4 style={{ color: '#475569', marginBottom: '0.75rem', fontSize: '0.875rem' }}>
                    Acciones
                  </h4>
                  <div style={{
                    background: '#f0f9ff',
                    borderRadius: '8px',
                    padding: '1rem',
                    border: '1px solid #bae6fd'
                  }}>
                    <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                      <button
                        onClick={() => onToggleStatus(student.isActive === false)}
                        style={{
                          padding: '0.5rem 1rem',
                          background: student.isActive !== false ? '#fef3c7' : '#d1fae5',
                          color: student.isActive !== false ? '#92400e' : '#065f46',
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
                        {student.isActive !== false ? '🚫 Desactivar' : '✅ Activar'}
                      </button>
                      <button
                        onClick={() => alert('Funcionalidad en desarrollo: Enviar mensaje')}
                        style={{
                          padding: '0.5rem 1rem',
                          background: '#dbeafe',
                          color: '#1e40af',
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
                        📧 Enviar mensaje
                      </button>
                      <button
                        onClick={() => alert('Funcionalidad en desarrollo: Ver historial completo')}
                        style={{
                          padding: '0.5rem 1rem',
                          background: '#f1f5f9',
                          color: '#475569',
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
                        📄 Ver historial completo
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Estadísticas rápidas */}
              <div>
                <h3 style={{ color: '#1e293b', marginBottom: '1.5rem' }}>Resumen Estadístico</h3>
                
                {student.stats && (
                  <div style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: '1rem',
                    marginBottom: '2rem'
                  }}>
                    <div style={{
                      background: '#f0f9ff',
                      borderRadius: '8px',
                      padding: '1.25rem',
                      textAlign: 'center',
                      border: '1px solid #bae6fd'
                    }}>
                      <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>🎓</div>
                      <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#0369a1', marginBottom: '0.25rem' }}>
                        {student.stats.totalEnrollments || 0}
                      </div>
                      <div style={{ fontSize: '0.875rem', color: '#0c4a6e' }}>Cursos inscritos</div>
                    </div>
                    
                    <div style={{
                      background: '#f0f9ff',
                      borderRadius: '8px',
                      padding: '1.25rem',
                      textAlign: 'center',
                      border: '1px solid #bae6fd'
                    }}>
                      <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>💰</div>
                      <div style={{ fontSize: '1.25rem', fontWeight: 'bold', color: '#0369a1', marginBottom: '0.25rem' }}>
                        {formatPrice(student.stats.totalAmount || 0)}
                      </div>
                      <div style={{ fontSize: '0.875rem', color: '#0c4a6e' }}>Total pagado</div>
                    </div>
                    
                    <div style={{
                      background: '#f0f9ff',
                      borderRadius: '8px',
                      padding: '1.25rem',
                      textAlign: 'center',
                      border: '1px solid #bae6fd'
                    }}>
                      <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>📈</div>
                      <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#0369a1', marginBottom: '0.25rem' }}>
                        {formatProgress(student.stats.averageProgress || 0)}
                      </div>
                      <div style={{ fontSize: '0.875rem', color: '#0c4a6e' }}>Progreso promedio</div>
                    </div>
                    
                    <div style={{
                      background: '#f0f9ff',
                      borderRadius: '8px',
                      padding: '1.25rem',
                      textAlign: 'center',
                      border: '1px solid #bae6fd'
                    }}>
                      <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>⏳</div>
                      <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#0369a1', marginBottom: '0.25rem' }}>
                        {student.stats.pendingPayments || 0}
                      </div>
                      <div style={{ fontSize: '0.875rem', color: '#0c4a6e' }}>Pagos pendientes</div>
                    </div>
                  </div>
                )}

                {/* Información adicional */}
                <div style={{
                  background: '#fef3c7',
                  borderRadius: '8px',
                  padding: '1.25rem',
                  border: '1px solid #fde68a',
                  marginTop: '1.5rem'
                }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
                    <span style={{ fontSize: '1.25rem' }}>💡</span>
                    <div>
                      <div style={{ fontWeight: '500', color: '#92400e', marginBottom: '0.25rem' }}>
                        Información del Estudiante
                      </div>
                      <div style={{ fontSize: '0.875rem', color: '#92400e' }}>
                        Este perfil muestra toda la información relacionada con el estudiante, incluyendo sus cursos, pagos y progreso.
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'courses' && (
            <div>
              <h3 style={{ color: '#1e293b', marginBottom: '1.5rem' }}>Cursos Inscritos</h3>
              
              {student.enrollments && student.enrollments.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {student.enrollments.map((enrollment, index) => (
                    <div
                      key={enrollment.id}
                      style={{
                        padding: '1.25rem',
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
                            width: '48px',
                            height: '48px',
                            borderRadius: '8px',
                            background: '#dbeafe',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: '#1e40af',
                            fontSize: '1.25rem',
                            fontWeight: 'bold'
                          }}>
                            🎓
                          </div>
                          <div>
                            <div style={{ fontWeight: '500', color: '#1e293b', marginBottom: '0.25rem' }}>
                              {enrollment.course?.title || 'Curso no disponible'}
                            </div>
                            <div style={{ fontSize: '0.875rem', color: '#64748b' }}>
                              Inscrito: {formatDate(enrollment.enrolledAt)} • 
                              Estado: <span style={{
                                color: getStatusColor(enrollment.status),
                                fontWeight: '500'
                              }}>
                                {enrollment.status || 'N/A'}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                      
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ 
                          fontSize: '1.5rem', 
                          fontWeight: 'bold', 
                          color: '#3b82f6',
                          marginBottom: '0.25rem'
                        }}>
                          {formatProgress(enrollment.progress)}
                        </div>
                        <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                          Progreso
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{
                  background: '#f8fafc',
                  borderRadius: '8px',
                  padding: '3rem',
                  textAlign: 'center',
                  color: '#94a3b8'
                }}>
                  <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>🎓</div>
                  <h4 style={{ marginBottom: '0.5rem', color: '#64748b' }}>No hay cursos inscritos</h4>
                  <p>Este estudiante no está inscrito en ningún curso.</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'payments' && (
            <div>
              <h3 style={{ color: '#1e293b', marginBottom: '1.5rem' }}>Historial de Pagos</h3>
              
              {student.payments && student.payments.length > 0 ? (
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr style={{ background: '#f8fafc' }}>
                        <th style={{ padding: '1rem', textAlign: 'left', color: '#64748b', fontWeight: '500', fontSize: '0.875rem' }}>
                          📅 Fecha
                        </th>
                        <th style={{ padding: '1rem', textAlign: 'left', color: '#64748b', fontWeight: '500', fontSize: '0.875rem' }}>
                          📚 Curso
                        </th>
                        <th style={{ padding: '1rem', textAlign: 'left', color: '#64748b', fontWeight: '500', fontSize: '0.875rem' }}>
                          💰 Monto
                        </th>
                        <th style={{ padding: '1rem', textAlign: 'left', color: '#64748b', fontWeight: '500', fontSize: '0.875rem' }}>
                          🏦 Método
                        </th>
                        <th style={{ padding: '1rem', textAlign: 'left', color: '#64748b', fontWeight: '500', fontSize: '0.875rem' }}>
                          🔖 Referencia
                        </th>
                        <th style={{ padding: '1rem', textAlign: 'left', color: '#64748b', fontWeight: '500', fontSize: '0.875rem' }}>
                          📊 Estado
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {student.payments.map((payment, index) => (
                        <tr 
                          key={payment.id} 
                          style={{ 
                            borderBottom: '1px solid #e2e8f0',
                            background: index % 2 === 0 ? 'white' : '#fafafa'
                          }}
                        >
                          <td style={{ padding: '1rem', color: '#64748b', fontSize: '0.875rem' }}>
                            {formatDate(payment.createdAt)}
                          </td>
                          <td style={{ padding: '1rem', color: '#1e293b', fontSize: '0.875rem' }}>
                            {payment.courseName || 'N/A'}
                          </td>
                          <td style={{ padding: '1rem', fontWeight: 'bold', color: '#10b981' }}>
                            {formatPrice(payment.amount)}
                          </td>
                          <td style={{ padding: '1rem' }}>
                            <span style={{
                              padding: '0.25rem 0.5rem',
                              background: payment.method === 'transferencia' ? '#dbeafe' : 
                                       payment.method === 'efectivo' ? '#f0f9ff' : '#fdf2f8',
                              color: payment.method === 'transferencia' ? '#1e40af' : 
                                     payment.method === 'efectivo' ? '#0c4a6e' : '#9d174d',
                              borderRadius: '4px',
                              fontSize: '0.75rem',
                              fontWeight: '500'
                            }}>
                              {payment.method === 'transferencia' ? 'Transferencia' :
                               payment.method === 'efectivo' ? 'Efectivo' : 'Tarjeta'}
                            </span>
                          </td>
                          <td style={{ padding: '1rem', fontFamily: 'monospace', color: '#64748b', fontSize: '0.875rem' }}>
                            {payment.reference || 'N/A'}
                          </td>
                          <td style={{ padding: '1rem' }}>
                            <div style={{
                              padding: '0.25rem 0.75rem',
                              background: payment.status === 'paid' ? '#d1fae5' : 
                                       payment.status === 'pending' ? '#fef3c7' : '#fecaca',
                              color: payment.status === 'paid' ? '#065f46' : 
                                     payment.status === 'pending' ? '#92400e' : '#dc2626',
                              borderRadius: '12px',
                              fontSize: '0.75rem',
                              fontWeight: '500',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '0.25rem'
                            }}>
                              {getPaymentStatusIcon(payment.status)} {payment.status === 'paid' ? 'Pagado' : 
                              payment.status === 'pending' ? 'Pendiente' : 'Rechazado'}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div style={{
                  background: '#f8fafc',
                  borderRadius: '8px',
                  padding: '3rem',
                  textAlign: 'center',
                  color: '#94a3b8'
                }}>
                  <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>💳</div>
                  <h4 style={{ marginBottom: '0.5rem', color: '#64748b' }}>No hay pagos registrados</h4>
                  <p>Este estudiante no tiene historial de pagos.</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'stats' && (
            <div>
              <h3 style={{ color: '#1e293b', marginBottom: '1.5rem' }}>Estadísticas Detalladas</h3>
              
              {student.stats ? (
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                  gap: '1.5rem'
                }}>
                  {/* Gráfico de progreso */}
                  <div style={{
                    background: 'white',
                    borderRadius: '12px',
                    padding: '1.5rem',
                    border: '1px solid #e5e7eb'
                  }}>
                    <h4 style={{ color: '#1e293b', marginBottom: '1rem' }}>📈 Progreso General</h4>
                    <div style={{ marginBottom: '1rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                        <span style={{ color: '#64748b', fontSize: '0.875rem' }}>Progreso promedio</span>
                        <span style={{ fontWeight: 'bold', color: '#3b82f6' }}>
                          {formatProgress(student.stats.averageProgress)}
                        </span>
                      </div>
                      <div style={{
                        height: '10px',
                        background: '#e5e7eb',
                        borderRadius: '5px',
                        overflow: 'hidden'
                      }}>
                        <div style={{
                          height: '100%',
                          width: `${Math.min(student.stats.averageProgress || 0, 100)}%`,
                          background: '#3b82f6',
                          borderRadius: '5px'
                        }} />
                      </div>
                    </div>
                    
                    <div style={{ 
                      display: 'grid', 
                      gridTemplateColumns: '1fr 1fr', 
                      gap: '1rem',
                      marginTop: '1.5rem'
                    }}>
                      <div style={{ textAlign: 'center' }}>
                        <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#10b981' }}>
                          {student.stats.activeEnrollments || 0}
                        </div>
                        <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Cursos activos</div>
                      </div>
                      <div style={{ textAlign: 'center' }}>
                        <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#8b5cf6' }}>
                          {student.stats.completedEnrollments || 0}
                        </div>
                        <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Cursos completados</div>
                      </div>
                    </div>
                  </div>

                  {/* Información financiera */}
                  <div style={{
                    background: 'white',
                    borderRadius: '12px',
                    padding: '1.5rem',
                    border: '1px solid #e5e7eb'
                  }}>
                    <h4 style={{ color: '#1e293b', marginBottom: '1rem' }}>💰 Información Financiera</h4>
                    <div style={{ marginBottom: '1.5rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                        <span style={{ color: '#64748b' }}>Total pagado:</span>
                        <span style={{ fontWeight: 'bold', color: '#10b981' }}>
                          {formatPrice(student.stats.totalAmount || 0)}
                        </span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                        <span style={{ color: '#64748b' }}>Total pagos:</span>
                        <span style={{ fontWeight: 'bold' }}>{student.stats.totalPayments || 0}</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span style={{ color: '#64748b' }}>Pagos pendientes:</span>
                        <span style={{ fontWeight: 'bold', color: '#f59e0b' }}>
                          {student.stats.pendingPayments || 0}
                        </span>
                      </div>
                    </div>
                    
                    <div style={{
                      background: '#f0f9ff',
                      borderRadius: '8px',
                      padding: '1rem',
                      marginTop: '1rem',
                      border: '1px solid #bae6fd'
                    }}>
                      <div style={{ fontSize: '0.875rem', color: '#0369a1' }}>
                        💡 El estudiante ha realizado{' '}
                        <strong>{student.stats.totalPayments || 0}</strong> pagos por un total de{' '}
                        <strong>{formatPrice(student.stats.totalAmount || 0)}</strong>.
                      </div>
                    </div>
                  </div>

                  {/* Resumen de actividad */}
                  <div style={{
                    background: 'white',
                    borderRadius: '12px',
                    padding: '1.5rem',
                    border: '1px solid #e5e7eb',
                    gridColumn: '1 / -1'
                  }}>
                    <h4 style={{ color: '#1e293b', marginBottom: '1rem' }}>📊 Resumen de Actividad</h4>
                    <div style={{ 
                      display: 'grid', 
                      gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
                      gap: '1rem'
                    }}>
                      <div style={{ textAlign: 'center', padding: '1rem', background: '#f8fafc', borderRadius: '8px' }}>
                        <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>📅</div>
                        <div style={{ fontSize: '0.875rem', color: '#64748b', marginBottom: '0.25rem' }}>Fecha de registro</div>
                        <div style={{ fontWeight: 'bold', color: '#1e293b' }}>{formatDate(student.createdAt)}</div>
                      </div>
                      <div style={{ textAlign: 'center', padding: '1rem', background: '#f8fafc', borderRadius: '8px' }}>
                        <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>⏰</div>
                        <div style={{ fontSize: '0.875rem', color: '#64748b', marginBottom: '0.25rem' }}>Último acceso</div>
                        <div style={{ fontWeight: 'bold', color: '#1e293b' }}>
                          {student.lastLoginAt ? formatDate(student.lastLoginAt) : 'Nunca'}
                        </div>
                      </div>
                      <div style={{ textAlign: 'center', padding: '1rem', background: '#f8fafc', borderRadius: '8px' }}>
                        <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>🎯</div>
                        <div style={{ fontSize: '0.875rem', color: '#64748b', marginBottom: '0.25rem' }}>Tasa de finalización</div>
                        <div style={{ fontWeight: 'bold', color: '#3b82f6' }}>
                          {student.stats.totalEnrollments > 0 
                            ? `${Math.round((student.stats.completedEnrollments / student.stats.totalEnrollments) * 100)}%`
                            : '0%'
                          }
                        </div>
                      </div>
                      <div style={{ textAlign: 'center', padding: '1rem', background: '#f8fafc', borderRadius: '8px' }}>
                        <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>⭐</div>
                        <div style={{ fontSize: '0.875rem', color: '#64748b', marginBottom: '0.25rem' }}>Participación</div>
                        <div style={{ fontWeight: 'bold', color: student.stats.totalEnrollments > 0 ? '#10b981' : '#94a3b8' }}>
                          {student.stats.totalEnrollments > 0 ? 'Activo' : 'Sin actividad'}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div style={{ textAlign: 'center', padding: '3rem', color: '#94a3b8' }}>
                  <Loading size="medium" />
                  <p style={{ marginTop: '1rem' }}>Cargando estadísticas...</p>
                </div>
              )}
            </div>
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
              background: student.isActive !== false ? '#10b981' : '#ef4444',
              borderRadius: '50%'
            }} />
            <span style={{ color: '#64748b', fontSize: '0.875rem' }}>
              Estudiante {student.isActive !== false ? 'activo' : 'inactivo'}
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
                if (window.confirm(`¿${student.isActive !== false ? 'Desactivar' : 'Activar'} este estudiante?`)) {
                  onToggleStatus(student.isActive === false);
                  onClose();
                }
              }}
              style={{
                padding: '0.75rem 1.5rem',
                background: student.isActive !== false ? '#fef3c7' : '#d1fae5',
                color: student.isActive !== false ? '#92400e' : '#065f46',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                fontWeight: '500'
              }}
            >
              {student.isActive !== false ? '🚫 Desactivar Estudiante' : '✅ Activar Estudiante'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentDetail;