// src/components/admin/LessonManager.jsx - VERSIÓN COMPLETA
import React, { useState, useEffect } from 'react';
import { courseService } from '../../services/courseService';
import Loading from '../common/Loading';
import Button from '../common/Button';

const LessonManager = ({ courseId, courseTitle = '' }) => {
  const [lessons, setLessons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  
  // Estados para formularios
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingLesson, setEditingLesson] = useState(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(null);
  
  // Formulario de creación/edición
  const [lessonForm, setLessonForm] = useState({
    title: '',
    description: '',
    content: '',
    videoUrl: '',
    duration: '',
    order: 1,
    isFree: false,
    attachments: []
  });

  // Cargar lecciones
  useEffect(() => {
    if (courseId) {
      loadLessons();
    }
  }, [courseId]);

  const loadLessons = async () => {
    setLoading(true);
    setError('');
    try {
      const result = await courseService.getCourseLessons(courseId);
      if (result.success) {
        setLessons(result.data);
      } else {
        setError(result.error || 'Error al cargar lecciones');
      }
    } catch (err) {
      setError('Error: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  // Manejar cambios en el formulario
  const handleFormChange = (e) => {
    const { name, value, type, checked } = e.target;
    setLessonForm(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  // Crear nueva lección
  const handleCreateLesson = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');

    try {
      const result = await courseService.createLesson(courseId, lessonForm);
      if (result.success) {
        setSuccessMessage('✅ Lección creada exitosamente');
        setShowCreateForm(false);
        resetForm();
        await loadLessons();
      } else {
        setError(result.error || 'Error al crear lección');
      }
    } catch (err) {
      setError('Error: ' + err.message);
    }
  };

  // Editar lección
  const handleEditLesson = (lesson) => {
    setEditingLesson(lesson);
    setLessonForm({
      title: lesson.title || '',
      description: lesson.description || '',
      content: lesson.content || '',
      videoUrl: lesson.videoUrl || '',
      duration: lesson.duration || '',
      order: lesson.order || lessons.length + 1,
      isFree: lesson.isFree || false,
      attachments: lesson.attachments || []
    });
    setShowCreateForm(true);
  };

  const handleUpdateLesson = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');

    try {
      const result = await courseService.updateLesson(editingLesson.id, lessonForm);
      if (result.success) {
        setSuccessMessage('✅ Lección actualizada exitosamente');
        setShowCreateForm(false);
        setEditingLesson(null);
        resetForm();
        await loadLessons();
      } else {
        setError(result.error || 'Error al actualizar lección');
      }
    } catch (err) {
      setError('Error: ' + err.message);
    }
  };

  // Eliminar lección
  const handleDeleteLesson = async (lessonId) => {
    setError('');
    setSuccessMessage('');

    try {
      const result = await courseService.deleteLesson(lessonId);
      if (result.success) {
        setSuccessMessage('✅ Lección eliminada exitosamente');
        setShowDeleteConfirm(null);
        await loadLessons();
      } else {
        setError(result.error || 'Error al eliminar lección');
      }
    } catch (err) {
      setError('Error: ' + err.message);
    }
  };

  // Reordenar lecciones
  const handleReorder = async (direction, index) => {
    if (
      (direction === 'up' && index === 0) ||
      (direction === 'down' && index === lessons.length - 1)
    ) {
      return;
    }

    const newLessons = [...lessons];
    const newOrder = direction === 'up' 
      ? [index - 1, index] 
      : [index + 1, index];

    try {
      const result = await courseService.reorderLessons(courseId, newOrder.map(i => lessons[i].id));
      if (result.success) {
        await loadLessons();
        setSuccessMessage('✅ Orden actualizado exitosamente');
      }
    } catch (err) {
      setError('Error al reordenar: ' + err.message);
    }
  };

  // Resetear formulario
  const resetForm = () => {
    setLessonForm({
      title: '',
      description: '',
      content: '',
      videoUrl: '',
      duration: '',
      order: lessons.length + 1,
      isFree: false,
      attachments: []
    });
    setEditingLesson(null);
  };

  // Cancelar formulario
  const handleCancel = () => {
    setShowCreateForm(false);
    setEditingLesson(null);
    resetForm();
  };

  // Agregar archivo adjunto
  const handleAddAttachment = () => {
    setLessonForm(prev => ({
      ...prev,
      attachments: [...prev.attachments, { name: '', url: '', type: 'other' }]
    }));
  };

  // Eliminar archivo adjunto
  const handleRemoveAttachment = (index) => {
    setLessonForm(prev => ({
      ...prev,
      attachments: prev.attachments.filter((_, i) => i !== index)
    }));
  };

  // Actualizar archivo adjunto
  const handleAttachmentChange = (index, field, value) => {
    const newAttachments = [...lessonForm.attachments];
    newAttachments[index] = { ...newAttachments[index], [field]: value };
    setLessonForm(prev => ({ ...prev, attachments: newAttachments }));
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '2rem' }}>
        <Loading size="large" />
        <p style={{ color: '#64748b', marginTop: '1rem' }}>Cargando lecciones...</p>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
      {/* Header */}
      <div style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <div>
            <h2 style={{ margin: '0 0 0.5rem 0', color: '#1e293b' }}>📖 Gestión de Lecciones</h2>
            <p style={{ color: '#64748b', margin: 0 }}>
              {courseTitle ? `Curso: ${courseTitle}` : `ID del curso: ${courseId}`}
            </p>
          </div>
          <Button
            onClick={() => setShowCreateForm(true)}
            variant="primary"
            disabled={showCreateForm}
          >
            ➕ Crear nueva lección
          </Button>
        </div>

        {/* Mensajes */}
        {error && (
          <div style={{
            background: '#fef2f2',
            border: '1px solid #fecaca',
            color: '#dc2626',
            padding: '1rem',
            borderRadius: '8px',
            marginBottom: '1rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem'
          }}>
            ⚠️ {error}
          </div>
        )}

        {successMessage && (
          <div style={{
            background: '#d1fae5',
            border: '1px solid #a7f3d0',
            color: '#065f46',
            padding: '1rem',
            borderRadius: '8px',
            marginBottom: '1rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem'
          }}>
            ✅ {successMessage}
          </div>
        )}
      </div>

      {/* Formulario de creación/edición */}
      {showCreateForm && (
        <div style={{
          background: 'white',
          borderRadius: '12px',
          padding: '2rem',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
          marginBottom: '2rem'
        }}>
          <h3 style={{ margin: '0 0 1.5rem 0', color: '#1e293b' }}>
            {editingLesson ? '✏️ Editar Lección' : '➕ Crear Nueva Lección'}
          </h3>
          
          <form onSubmit={editingLesson ? handleUpdateLesson : handleCreateLesson}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
              {/* Columna izquierda */}
              <div>
                <div style={{ marginBottom: '1rem' }}>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: '#374151' }}>
                    Título de la lección *
                  </label>
                  <input
                    type="text"
                    name="title"
                    value={lessonForm.title}
                    onChange={handleFormChange}
                    required
                    style={{
                      width: '100%',
                      padding: '0.75rem',
                      border: '1px solid #d1d5db',
                      borderRadius: '8px',
                      fontSize: '0.875rem'
                    }}
                    placeholder="Ej: Introducción al entrenamiento funcional"
                  />
                </div>

                <div style={{ marginBottom: '1rem' }}>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: '#374151' }}>
                    Descripción breve
                  </label>
                  <textarea
                    name="description"
                    value={lessonForm.description}
                    onChange={handleFormChange}
                    rows="3"
                    style={{
                      width: '100%',
                      padding: '0.75rem',
                      border: '1px solid #d1d5db',
                      borderRadius: '8px',
                      fontSize: '0.875rem',
                      resize: 'vertical'
                    }}
                    placeholder="Breve descripción de lo que cubre esta lección"
                  />
                </div>

                <div style={{ marginBottom: '1rem' }}>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: '#374151' }}>
                    URL del video (opcional)
                  </label>
                  <input
                    type="url"
                    name="videoUrl"
                    value={lessonForm.videoUrl}
                    onChange={handleFormChange}
                    style={{
                      width: '100%',
                      padding: '0.75rem',
                      border: '1px solid #d1d5db',
                      borderRadius: '8px',
                      fontSize: '0.875rem'
                    }}
                    placeholder="https://youtube.com/watch?v=..."
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                  <div>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: '#374151' }}>
                      Duración
                    </label>
                    <input
                      type="text"
                      name="duration"
                      value={lessonForm.duration}
                      onChange={handleFormChange}
                      style={{
                        width: '100%',
                        padding: '0.75rem',
                        border: '1px solid #d1d5db',
                        borderRadius: '8px',
                        fontSize: '0.875rem'
                      }}
                      placeholder="Ej: 30 minutos"
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: '#374151' }}>
                      Orden
                    </label>
                    <input
                      type="number"
                      name="order"
                      value={lessonForm.order}
                      onChange={handleFormChange}
                      min="1"
                      max={lessons.length + 1}
                      style={{
                        width: '100%',
                        padding: '0.75rem',
                        border: '1px solid #d1d5db',
                        borderRadius: '8px',
                        fontSize: '0.875rem'
                      }}
                    />
                  </div>
                </div>

                <div style={{ marginBottom: '1rem' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      name="isFree"
                      checked={lessonForm.isFree}
                      onChange={handleFormChange}
                      style={{ width: '1rem', height: '1rem' }}
                    />
                    <span style={{ color: '#374151' }}>¿Lección gratuita?</span>
                  </label>
                  <p style={{ fontSize: '0.75rem', color: '#6b7280', marginTop: '0.25rem' }}>
                    Los estudiantes podrán acceder sin necesidad de pago.
                  </p>
                </div>
              </div>

              {/* Columna derecha - Contenido */}
              <div>
                <div style={{ marginBottom: '1rem' }}>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: '#374151' }}>
                    Contenido completo *
                  </label>
                  <textarea
                    name="content"
                    value={lessonForm.content}
                    onChange={handleFormChange}
                    required
                    rows="12"
                    style={{
                      width: '100%',
                      padding: '0.75rem',
                      border: '1px solid #d1d5db',
                      borderRadius: '8px',
                      fontSize: '0.875rem',
                      resize: 'vertical',
                      fontFamily: 'monospace'
                    }}
                    placeholder="Escribe aquí el contenido completo de la lección. Puedes usar Markdown para formato."
                  />
                  <p style={{ fontSize: '0.75rem', color: '#6b7280', marginTop: '0.25rem' }}>
                    Usa Markdown para formato: # Título, ## Subtítulo, **negrita**, *cursiva*
                  </p>
                </div>
              </div>
            </div>

            {/* Archivos adjuntos */}
            <div style={{ marginBottom: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h4 style={{ margin: 0, color: '#374151' }}>📎 Archivos adjuntos</h4>
                <Button
                  type="button"
                  onClick={handleAddAttachment}
                  variant="outline"
                  size="small"
                >
                  ➕ Agregar archivo
                </Button>
              </div>

              {lessonForm.attachments.map((attachment, index) => (
                <div key={index} style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr auto',
                  gap: '1rem',
                  alignItems: 'center',
                  marginBottom: '0.75rem',
                  padding: '1rem',
                  background: '#f9fafb',
                  borderRadius: '8px'
                }}>
                  <div>
                    <label style={{ display: 'block', marginBottom: '0.25rem', fontSize: '0.75rem', color: '#6b7280' }}>
                      Nombre del archivo
                    </label>
                    <input
                      type="text"
                      value={attachment.name}
                      onChange={(e) => handleAttachmentChange(index, 'name', e.target.value)}
                      placeholder="Ej: Guía práctica.pdf"
                      style={{
                        width: '100%',
                        padding: '0.5rem',
                        border: '1px solid #d1d5db',
                        borderRadius: '6px',
                        fontSize: '0.875rem'
                      }}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', marginBottom: '0.25rem', fontSize: '0.75rem', color: '#6b7280' }}>
                      URL del archivo
                    </label>
                    <input
                      type="url"
                      value={attachment.url}
                      onChange={(e) => handleAttachmentChange(index, 'url', e.target.value)}
                      placeholder="https://drive.google.com/..."
                      style={{
                        width: '100%',
                        padding: '0.5rem',
                        border: '1px solid #d1d5db',
                        borderRadius: '6px',
                        fontSize: '0.875rem'
                      }}
                    />
                  </div>

                  <Button
                    type="button"
                    onClick={() => handleRemoveAttachment(index)}
                    variant="danger"
                    size="small"
                  >
                    🗑️ Eliminar
                  </Button>
                </div>
              ))}

              {lessonForm.attachments.length === 0 && (
                <p style={{ color: '#9ca3af', fontSize: '0.875rem', textAlign: 'center', padding: '1rem' }}>
                  No hay archivos adjuntos. Agrega materiales complementarios si es necesario.
                </p>
              )}
            </div>

            {/* Botones del formulario */}
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
              <Button
                type="button"
                onClick={handleCancel}
                variant="outline"
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                variant="primary"
              >
                {editingLesson ? '💾 Guardar cambios' : '➕ Crear lección'}
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* Lista de lecciones */}
      <div style={{
        background: 'white',
        borderRadius: '12px',
        padding: '1.5rem',
        boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
      }}>
        <h3 style={{ margin: '0 0 1.5rem 0', color: '#1e293b' }}>
          📋 Lista de Lecciones ({lessons.length})
        </h3>

        {lessons.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: '#9ca3af' }}>
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📚</div>
            <p style={{ marginBottom: '0.5rem' }}>Este curso no tiene lecciones aún.</p>
            <p style={{ fontSize: '0.875rem' }}>Crea la primera lección usando el botón arriba.</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {lessons.map((lesson, index) => (
              <div
                key={lesson.id}
                style={{
                  padding: '1rem',
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px',
                  background: '#f9fafb',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}
              >
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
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
                      {lesson.order}
                    </div>
                    <div>
                      <div style={{ fontWeight: '500', color: '#1e293b', marginBottom: '0.125rem' }}>
                        {lesson.title}
                        {lesson.isFree && (
                          <span style={{
                            marginLeft: '0.5rem',
                            padding: '0.125rem 0.375rem',
                            background: '#d1fae5',
                            color: '#065f46',
                            borderRadius: '4px',
                            fontSize: '0.75rem',
                            fontWeight: 'normal'
                          }}>
                            Gratis
                          </span>
                        )}
                      </div>
                      <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>
                        {lesson.description || 'Sin descripción'} • {lesson.duration || 'Sin duración'}
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '1rem', fontSize: '0.75rem', color: '#9ca3af' }}>
                    {lesson.videoUrl && (
                      <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                        🎥 Video disponible
                      </span>
                    )}
                    {lesson.attachments?.length > 0 && (
                      <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                        📎 {lesson.attachments.length} archivo(s)
                      </span>
                    )}
                    <span>Última actualización: {new Date(lesson.updatedAt?.seconds * 1000 || Date.now()).toLocaleDateString('es-PY')}</span>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  {/* Botones de reordenar */}
                  <button
                    onClick={() => handleReorder('up', index)}
                    disabled={index === 0}
                    style={{
                      padding: '0.5rem',
                      background: '#f3f4f6',
                      border: '1px solid #e5e7eb',
                      borderRadius: '6px',
                      cursor: index === 0 ? 'not-allowed' : 'pointer',
                      opacity: index === 0 ? 0.5 : 1,
                      color: '#374151'
                    }}
                    title="Mover arriba"
                  >
                    ↑
                  </button>
                  <button
                    onClick={() => handleReorder('down', index)}
                    disabled={index === lessons.length - 1}
                    style={{
                      padding: '0.5rem',
                      background: '#f3f4f6',
                      border: '1px solid #e5e7eb',
                      borderRadius: '6px',
                      cursor: index === lessons.length - 1 ? 'not-allowed' : 'pointer',
                      opacity: index === lessons.length - 1 ? 0.5 : 1,
                      color: '#374151'
                    }}
                    title="Mover abajo"
                  >
                    ↓
                  </button>

                  {/* Botones de acción */}
                  <Button
                    onClick={() => handleEditLesson(lesson)}
                    variant="outline"
                    size="small"
                  >
                    ✏️ Editar
                  </Button>

                  <Button
                    onClick={() => setShowDeleteConfirm(lesson.id)}
                    variant="danger"
                    size="small"
                  >
                    🗑️ Eliminar
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal de confirmación para eliminar */}
      {showDeleteConfirm && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0, 0, 0, 0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div style={{
            background: 'white',
            borderRadius: '12px',
            padding: '2rem',
            maxWidth: '400px',
            width: '90%'
          }}>
            <h3 style={{ margin: '0 0 1rem 0', color: '#dc2626' }}>⚠️ Confirmar eliminación</h3>
            <p style={{ color: '#4b5563', marginBottom: '1.5rem' }}>
              ¿Estás seguro de que quieres eliminar esta lección? Esta acción no se puede deshacer.
            </p>
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
              <Button
                onClick={() => setShowDeleteConfirm(null)}
                variant="outline"
              >
                Cancelar
              </Button>
              <Button
                onClick={() => handleDeleteLesson(showDeleteConfirm)}
                variant="danger"
              >
                🗑️ Sí, eliminar
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LessonManager;