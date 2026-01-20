// src/components/common/Form/TextInput.jsx - VERSIÓN CORREGIDA
import React from 'react';

const TextInput = ({
  label,
  type = 'text',
  value,
  onChange,
  error,
  placeholder,
  required = false,
  disabled = false,
  name // Añadimos name para identificar el campo
}) => {
  const handleChange = (e) => {
    if (onChange) {
      onChange(e); // Pasamos el evento completo
    }
  };

  return (
    <div style={{ marginBottom: '1rem' }}>
      {label && (
        <label style={{
          display: 'block',
          marginBottom: '0.5rem',
          fontWeight: '500',
          color: '#374151'
        }}>
          {label}
          {required && <span style={{ color: '#ef4444' }}> *</span>}
        </label>
      )}
      <input
        type={type}
        value={value || ''} // Asegurar que nunca sea undefined
        onChange={handleChange}
        placeholder={placeholder}
        required={required}
        disabled={disabled}
        name={name} // Importante para identificar
        style={{
          width: '100%',
          padding: '0.75rem 1rem',
          border: `1px solid ${error ? '#ef4444' : '#d1d5db'}`,
          borderRadius: '0.5rem',
          fontSize: '1rem',
          transition: 'border-color 0.2s',
          backgroundColor: disabled ? '#f3f4f6' : 'white',
          color: disabled ? '#9ca3af' : '#111827',
          outline: 'none'
        }}
        onFocus={(e) => {
          e.target.style.borderColor = '#3b82f6';
          e.target.style.boxShadow = '0 0 0 3px rgba(59, 130, 246, 0.1)';
        }}
        onBlur={(e) => {
          e.target.style.borderColor = error ? '#ef4444' : '#d1d5db';
          e.target.style.boxShadow = 'none';
        }}
      />
      {error && (
        <p style={{
          color: '#ef4444',
          fontSize: '0.875rem',
          marginTop: '0.25rem'
        }}>
          {error}
        </p>
      )}
    </div>
  );
};

export default TextInput;