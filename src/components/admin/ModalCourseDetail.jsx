// src/components/admin/ModalCourseDetail.jsx
import React from 'react';
import Button from '../common/Button';

const ModalCourseDetail = ({ course, onClose, onEdit }) => {
  if (!course) {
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
        zIndex: 1000
      }}>
        <div style={{
          background: 'white',
          borderRadius: '12px',
          padding: '2rem',
          maxWidth: '600px',
          width: '90%'
        }}>
          <h3 style={{ color: '#dc2626' }}>❌ Error</h3>
          <p>No se pudo cargar la información del curso.</p>
          <Button onClick={onClose}>Cerrar</Button>
        </div>
      </div>
    );
  }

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
      zIndex: 1000
    }}>
      <div style={{
        background: 'white',
        borderRadius: '12px',
        padding: '2rem',
        maxWidth: '800px',
        width: '90%',
        maxHeight: '90vh',
        overflowY: 'auto'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <div>
            <h2 style={{ margin: '0 0 0.5rem 0' }}>{course.title}</h2>
            <p style={{ margin: 0, color: '#64748b' }}>
              {course.description?.substring(0, 100)}...
            </p>
          </div>
          <button
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              fontSize: '1.5rem',
              cursor: 'pointer',
              color: '#64748b',
              padding: '0.5rem'
            }}
          >
            ×
          </button>
        </div>
        
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', 
          gap: '1.5rem',
          marginBottom: '1.5rem' 
        }}>
          <div>
            <h4 style={{ margin: '0 0 1rem 0', color: '#374151' }}>Información básica</h4>
            
            <div style={{ marginBottom: '0.75rem' }}>
              <div style={{ fontSize: '0.875rem', color: '#64748b', marginBottom: '0.25rem' }}>ID del curso</div>
              <div style={{ fontFamily: 'monospace', background: '#f1f5f9', padding: '0.5rem', borderRadius: '6px' }}>
                {course.id}
              </div>
            </div>

            <div style={{ marginBottom: '0.75rem' }}>
              <div style={{ fontSize: '0.875rem', color: '#64748b', marginBottom: '0.25rem' }}>Instructor</div>
              <div style={{ fontWeight: '500' }}>{course.instructor || 'No especificado'}</div>
            </div>

            <div style={{ marginBottom: '0.75rem' }}>
              <div style={{ fontSize: '0.875rem', color: '#64748b', marginBottom: '0.25rem' }}>Categoría</div>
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
            </div>

            <div style={{ marginBottom: '0.75rem' }}>
              <div style={{ fontSize: '0.875rem', color: '#64748b', marginBottom: '0.25rem' }}>Duración</div>
              <div>{course.duration || 'Flexible'}</div>
            </div>
          </div>

          <div>
            <h4 style={{ margin: '0 0 1rem 0', color: '#374151' }}>Estadísticas y precio</h4>
            
            <div style={{
              background: '#f8fafc',
              borderRadius: '8px',
              padding: '1rem',
              marginBottom: '1rem'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                <span style={{ fontSize: '0.875rem', color: '#64748b' }}>Estudiantes inscritos:</span>
                <span style={{ fontWeight: 'bold' }}>{course.enrolledStudents || 0}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                <span style={{ fontSize: '0.875rem', color: '#64748b' }}>Lecciones:</span>
                <span style={{ fontWeight: 'bold' }}>{course.lessonsCount || 0}</span>
              </div>
            </div>

            <div style={{
              background: course.isFree ? '#d1fae5' : '#fef3c7',
              borderRadius: '8px',
              padding: '1rem',
              marginBottom: '1rem'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontSize: '0.875rem', color: course.isFree ? '#065f46' : '#92400e' }}>
                    Precio
                  </div>
                  <div style={{ 
                    fontSize: '1.25rem', 
                    fontWeight: 'bold', 
                    color: course.isFree ? '#10b981' : '#f59e0b' 
                  }}>
                    {course.isFree ? 'Gratis' : formatPrice(course.price)}
                  </div>
                </div>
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
              </div>
            </div>
          </div>
        </div>

        <div style={{ 
          borderTop: '1px solid #e5e7eb', 
          paddingTop: '1.5rem',
          display: 'flex', 
          gap: '1rem', 
          justifyContent: 'flex-end' 
        }}>
          <Button 
            onClick={onClose} 
            variant="outline"
            style={{ padding: '0.75rem 1.5rem' }}
          >
            Cerrar
          </Button>
          {onEdit && (
            <Button 
              onClick={onEdit} 
              variant="primary"
              style={{ 
                padding: '0.75rem 1.5rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem'
              }}
            >
              ✏️ Editar curso
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ModalCourseDetail;