// src/components/admin/CourseForm.jsx
import React, { useState, useEffect } from 'react';
import SelectInput from '../common/Form/SelectInput';
import Button from '../common/Button';

const CourseForm = ({ mode = 'create', course = null, onSubmit, onClose, loading = false }) => {
  // Estado inicial basado en modo y curso existente
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price: '',
    category: '',
    thumbnail: '',
    duration: '',
    instructor: '',
    isActive: true,
    objectives: ['', '', ''] // 3 objetivos por defecto
  });

  const [errors, setErrors] = useState({});
  const [imagePreview, setImagePreview] = useState('');

  // Opciones para el select de categoría
  const categoryOptions = [
    { value: 'funcional', label: '🏋️ Entrenamiento Funcional' },
    { value: 'cross', label: '🏃 Cross Training' },
    { value: 'preparacion', label: '🎯 Preparación Física' },
    { value: 'empresarial', label: '💼 Gimnasia Empresarial' }
  ];

  // Imágenes por defecto para cada categoría
  const defaultImages = {
    funcional: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?auto=format&fit=crop&w=800&q=80',
    cross: 'https://images.unsplash.com/photo-1576678927484-cc907957088c?auto=format&fit=crop&w=800&q=80',
    preparacion: 'https://images.unsplash.com/photo-1534367507877-0edd93bd013b?auto=format&fit=crop&w=800&q=80',
    empresarial: 'https://images.unsplash.com/photo-1549060279-7e168fce7090?auto=format&fit=crop&w=800&q=80'
  };

  // Cargar datos del curso si estamos en modo edición
  useEffect(() => {
    if (mode === 'edit' && course) {
      setFormData({
        title: course.title || '',
        description: course.description || '',
        price: course.price?.toString() || '',
        category: course.category || '',
        thumbnail: course.thumbnail || '',
        duration: course.duration?.toString() || '',
        instructor: course.instructor || '',
        isActive: course.isActive !== undefined ? course.isActive : true,
        objectives: course.objectives || ['', '', '']
      });
      
      if (course.thumbnail) {
        setImagePreview(course.thumbnail);
      }
    }
  }, [mode, course]);

  // Actualizar preview de imagen cuando cambia la URL
  useEffect(() => {
    if (formData.thumbnail) {
      setImagePreview(formData.thumbnail);
    } else if (formData.category && defaultImages[formData.category]) {
      setImagePreview(defaultImages[formData.category]);
    }
  }, [formData.thumbnail, formData.category]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Limpiar error del campo
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const handleObjectiveChange = (index, value) => {
    const newObjectives = [...formData.objectives];
    newObjectives[index] = value;
    setFormData(prev => ({
      ...prev,
      objectives: newObjectives
    }));
  };

  const addObjective = () => {
    setFormData(prev => ({
      ...prev,
      objectives: [...prev.objectives, '']
    }));
  };

  const removeObjective = (index) => {
    if (formData.objectives.length > 1) {
      const newObjectives = formData.objectives.filter((_, i) => i !== index);
      setFormData(prev => ({
        ...prev,
        objectives: newObjectives
      }));
    }
  };

  const handleCategoryChange = (e) => {
    const category = e.target.value;
    setFormData(prev => ({
      ...prev,
      category: category,
      thumbnail: prev.thumbnail || defaultImages[category] || ''
    }));
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.title.trim()) {
      newErrors.title = 'El título es requerido';
    }
    
    if (!formData.description.trim()) {
      newErrors.description = 'La descripción es requerida';
    }
    
    if (!formData.price || isNaN(formData.price) || Number(formData.price) <= 0) {
      newErrors.price = 'Ingresa un precio válido';
    }
    
    if (!formData.category) {
      newErrors.category = 'Selecciona una categoría';
    }
    
    if (!formData.duration || isNaN(formData.duration) || Number(formData.duration) <= 0) {
      newErrors.duration = 'Ingresa una duración válida en horas';
    }
    
    if (!formData.instructor.trim()) {
      newErrors.instructor = 'El nombre del instructor es requerido';
    }
    
    // Validar que al menos un objetivo no esté vacío
    const validObjectives = formData.objectives.filter(obj => obj.trim() !== '');
    if (validObjectives.length === 0) {
      newErrors.objectives = 'Agrega al menos un objetivo de aprendizaje';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    // Preparar datos para enviar
    const courseData = {
      title: formData.title.trim(),
      description: formData.description.trim(),
      price: Number(formData.price),
      category: formData.category,
      thumbnail: formData.thumbnail.trim() || defaultImages[formData.category],
      duration: Number(formData.duration),
      instructor: formData.instructor.trim(),
      isActive: formData.isActive,
      objectives: formData.objectives.filter(obj => obj.trim() !== '')
    };
    
    onSubmit(courseData);
  };

  const formatPrice = (price) => {
    if (!price) return '0 Gs.';
    return new Intl.NumberFormat('es-PY').format(price) + ' Gs.';
  };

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
      padding: '1rem'
    }}>
      <div style={{
        background: 'white',
        borderRadius: '16px',
        width: '100%',
        maxWidth: '800px',
        maxHeight: '90vh',
        overflowY: 'auto',
        boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
        animation: 'slideDown 0.3s ease'
      }}>
        {/* Header */}
        <div style={{
          padding: '1.5rem',
          borderBottom: '1px solid #e5e7eb',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          color: 'white',
          borderTopLeftRadius: '16px',
          borderTopRightRadius: '16px'
        }}>
          <div>
            <h2 style={{ margin: 0, fontSize: '1.5rem' }}>
              {mode === 'create' ? '📝 Crear Nuevo Curso' : '✏️ Editar Curso'}
            </h2>
            <p style={{ margin: '0.25rem 0 0 0', opacity: 0.9, fontSize: '0.875rem' }}>
              {mode === 'create' ? 'Completa todos los campos requeridos (*)' : 'Modifica los campos que necesites'}
            </p>
          </div>
          <button
            onClick={onClose}
            style={{
              background: 'rgba(255, 255, 255, 0.1)',
              border: '1px solid rgba(255, 255, 255, 0.2)',
              color: 'white',
              width: '36px',
              height: '36px',
              borderRadius: '50%',
              cursor: 'pointer',
              fontSize: '1.25rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ padding: '1.5rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
            {/* Columna izquierda */}
            <div>
              {/* Título */}
              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: '#374151' }}>
                  Título del curso *
                </label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  placeholder="Ej: Entrenamiento Funcional Nivel 1"
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    border: `1px solid ${errors.title ? '#ef4444' : '#d1d5db'}`,
                    borderRadius: '8px',
                    fontSize: '1rem',
                    transition: 'border-color 0.2s'
                  }}
                  onFocus={(e) => e.target.style.borderColor = '#3b82f6'}
                  onBlur={(e) => e.target.style.borderColor = errors.title ? '#ef4444' : '#d1d5db'}
                />
                {errors.title && (
                  <p style={{ color: '#ef4444', fontSize: '0.875rem', marginTop: '0.25rem' }}>
                    ⚠️ {errors.title}
                  </p>
                )}
              </div>

              {/* Categoría */}
              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: '#374151' }}>
                  Categoría *
                </label>
                <SelectInput
                  name="category"
                  value={formData.category}
                  onChange={handleCategoryChange}
                  options={categoryOptions}
                  placeholder="Selecciona una categoría..."
                  error={errors.category}
                />
              </div>

              {/* Precio */}
              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: '#374151' }}>
                  Precio (Guaraníes) *
                </label>
                <input
                  type="number"
                  name="price"
                  value={formData.price}
                  onChange={handleChange}
                  placeholder="Ej: 100000"
                  min="0"
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    border: `1px solid ${errors.price ? '#ef4444' : '#d1d5db'}`,
                    borderRadius: '8px',
                    fontSize: '1rem',
                    transition: 'border-color 0.2s'
                  }}
                  onFocus={(e) => e.target.style.borderColor = '#3b82f6'}
                  onBlur={(e) => e.target.style.borderColor = errors.price ? '#ef4444' : '#d1d5db'}
                />
                {errors.price && (
                  <p style={{ color: '#ef4444', fontSize: '0.875rem', marginTop: '0.25rem' }}>
                    ⚠️ {errors.price}
                  </p>
                )}
                {formData.price && (
                  <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.875rem', color: '#059669', fontWeight: '500' }}>
                    💰 {formatPrice(formData.price)}
                  </p>
                )}
              </div>

              {/* Duración */}
              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: '#374151' }}>
                  Duración (horas) *
                </label>
                <input
                  type="number"
                  name="duration"
                  value={formData.duration}
                  onChange={handleChange}
                  placeholder="Ej: 20"
                  min="1"
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    border: `1px solid ${errors.duration ? '#ef4444' : '#d1d5db'}`,
                    borderRadius: '8px',
                    fontSize: '1rem',
                    transition: 'border-color 0.2s'
                  }}
                  onFocus={(e) => e.target.style.borderColor = '#3b82f6'}
                  onBlur={(e) => e.target.style.borderColor = errors.duration ? '#ef4444' : '#d1d5db'}
                />
                {errors.duration && (
                  <p style={{ color: '#ef4444', fontSize: '0.875rem', marginTop: '0.25rem' }}>
                    ⚠️ {errors.duration}
                  </p>
                )}
              </div>

              {/* Instructor */}
              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: '#374151' }}>
                  Instructor *
                </label>
                <input
                  type="text"
                  name="instructor"
                  value={formData.instructor}
                  onChange={handleChange}
                  placeholder="Ej: Prof. Juan Pérez"
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    border: `1px solid ${errors.instructor ? '#ef4444' : '#d1d5db'}`,
                    borderRadius: '8px',
                    fontSize: '1rem',
                    transition: 'border-color 0.2s'
                  }}
                  onFocus={(e) => e.target.style.borderColor = '#3b82f6'}
                  onBlur={(e) => e.target.style.borderColor = errors.instructor ? '#ef4444' : '#d1d5db'}
                />
                {errors.instructor && (
                  <p style={{ color: '#ef4444', fontSize: '0.875rem', marginTop: '0.25rem' }}>
                    ⚠️ {errors.instructor}
                  </p>
                )}
              </div>
            </div>

            {/* Columna derecha */}
            <div>
              {/* Imagen del curso */}
              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: '#374151' }}>
                  Imagen del curso
                </label>
                
                {/* Preview de la imagen */}
                <div style={{
                  width: '100%',
                  height: '180px',
                  borderRadius: '8px',
                  overflow: 'hidden',
                  marginBottom: '1rem',
                  border: '1px solid #e5e7eb',
                  background: '#f8fafc',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  {imagePreview ? (
                    <img
                      src={imagePreview}
                      alt="Preview"
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover'
                      }}
                      onError={(e) => {
                        e.target.src = defaultImages[formData.category] || defaultImages.funcional;
                      }}
                    />
                  ) : (
                    <div style={{ textAlign: 'center', color: '#9ca3af' }}>
                      <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>📷</div>
                      <p style={{ margin: 0 }}>Previsualización de la imagen</p>
                    </div>
                  )}
                </div>
                
                {/* URL de la imagen */}
                <input
                  type="url"
                  name="thumbnail"
                  value={formData.thumbnail}
                  onChange={handleChange}
                  placeholder="https://images.unsplash.com/photo-..."
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    border: '1px solid #d1d5db',
                    borderRadius: '8px',
                    fontSize: '0.875rem',
                    transition: 'border-color 0.2s'
                  }}
                  onFocus={(e) => e.target.style.borderColor = '#3b82f6'}
                  onBlur={(e) => e.target.style.borderColor = '#d1d5db'}
                />
                <p style={{ margin: '0.5rem 0 0 0', fontSize: '0.75rem', color: '#6b7280' }}>
                  💡 Usa imágenes de <a href="https://unsplash.com" target="_blank" rel="noopener noreferrer" style={{ color: '#3b82f6' }}>Unsplash</a> o deja vacío para usar una imagen por defecto según la categoría.
                </p>
              </div>

              {/* Objetivos de aprendizaje */}
              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: '#374151' }}>
                  🎯 Objetivos de aprendizaje *
                </label>
                
                {errors.objectives && (
                  <p style={{ color: '#ef4444', fontSize: '0.875rem', marginBottom: '0.5rem' }}>
                    ⚠️ {errors.objectives}
                  </p>
                )}
                
                <div style={{ maxHeight: '200px', overflowY: 'auto', paddingRight: '0.5rem' }}>
                  {formData.objectives.map((objective, index) => (
                    <div key={index} style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem' }}>
                      <input
                        type="text"
                        value={objective}
                        onChange={(e) => handleObjectiveChange(index, e.target.value)}
                        placeholder={`Objetivo ${index + 1}`}
                        style={{
                          flex: 1,
                          padding: '0.5rem 0.75rem',
                          border: '1px solid #d1d5db',
                          borderRadius: '6px',
                          fontSize: '0.875rem'
                        }}
                      />
                      {formData.objectives.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeObjective(index)}
                          style={{
                            padding: '0.5rem',
                            background: '#fef2f2',
                            border: '1px solid #fecaca',
                            color: '#dc2626',
                            borderRadius: '6px',
                            cursor: 'pointer',
                            fontSize: '0.875rem',
                            width: '36px',
                            height: '36px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                          }}
                        >
                          ×
                        </button>
                      )}
                    </div>
                  ))}
                </div>
                
                <button
                  type="button"
                  onClick={addObjective}
                  style={{
                    marginTop: '0.5rem',
                    padding: '0.5rem 1rem',
                    background: '#f0f9ff',
                    border: '1px solid #bae6fd',
                    color: '#0369a1',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontSize: '0.875rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem'
                  }}
                >
                  + Agregar otro objetivo
                </button>
              </div>
            </div>
          </div>

          {/* Descripción (ocupa ambas columnas) */}
          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: '#374151' }}>
              Descripción del curso *
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Describe el contenido, metodología, beneficios, público objetivo..."
              rows="4"
              style={{
                width: '100%',
                padding: '0.75rem',
                border: `1px solid ${errors.description ? '#ef4444' : '#d1d5db'}`,
                borderRadius: '8px',
                fontSize: '1rem',
                transition: 'border-color 0.2s',
                resize: 'vertical',
                fontFamily: 'inherit'
              }}
              onFocus={(e) => e.target.style.borderColor = '#3b82f6'}
              onBlur={(e) => e.target.style.borderColor = errors.description ? '#ef4444' : '#d1d5db'}
            />
            {errors.description && (
              <p style={{ color: '#ef4444', fontSize: '0.875rem', marginTop: '0.25rem' }}>
                ⚠️ {errors.description}
              </p>
            )}
            <p style={{ margin: '0.5rem 0 0 0', fontSize: '0.75rem', color: '#6b7280' }}>
              💡 Incluye información sobre lo que los estudiantes aprenderán, metodología utilizada y beneficios.
            </p>
          </div>

          {/* Estado (solo en edición) */}
          {mode === 'edit' && (
            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', fontWeight: '500', color: '#374151' }}>
                <input
                  type="checkbox"
                  name="isActive"
                  checked={formData.isActive}
                  onChange={(e) => setFormData(prev => ({ ...prev, isActive: e.target.checked }))}
                  style={{ width: '18px', height: '18px' }}
                />
                Curso activo (disponible para inscripción)
              </label>
              <p style={{ margin: '0.5rem 0 0 0', fontSize: '0.75rem', color: '#6b7280', paddingLeft: '1.75rem' }}>
                {formData.isActive 
                  ? '✅ Los estudiantes podrán inscribirse en este curso.' 
                  : '❌ El curso no estará disponible para nuevas inscripciones.'}
              </p>
            </div>
          )}

          {/* Botones de acción */}
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
            <Button
              type="button"
              onClick={onClose}
              variant="outline"
              disabled={loading}
              style={{ padding: '0.75rem 1.5rem' }}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              variant="primary"
              loading={loading}
              style={{ padding: '0.75rem 2rem' }}
            >
              {loading ? 'Guardando...' : mode === 'create' ? '💾 Crear Curso' : '💾 Guardar Cambios'}
            </Button>
          </div>
        </form>
      </div>

      <style>{`
        @keyframes slideDown {
          from { opacity: 0; transform: translateY(-20px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
};

export default CourseForm;