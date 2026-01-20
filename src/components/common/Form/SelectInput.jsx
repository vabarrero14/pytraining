// src/components/common/Form/SelectInput.jsx
import React, { useState, useEffect, useRef } from 'react';

const SelectInput = ({
  label,
  value,
  onChange,
  options,
  error,
  placeholder = 'Seleccionar...',
  required = false,
  disabled = false,
  name,
  ...props
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const selectRef = useRef(null);

  // Encontrar la opción seleccionada
  const selectedOption = options.find(opt => opt.value === value);
  
  // Filtrar opciones basado en búsqueda
  const filteredOptions = searchTerm 
    ? options.filter(opt =>
        opt.label.toLowerCase().includes(searchTerm.toLowerCase())
      )
    : options;

  // Cerrar dropdown al hacer click fuera
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (selectRef.current && !selectRef.current.contains(event.target)) {
        setIsOpen(false);
        setSearchTerm('');
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (option) => {
    if (onChange && !disabled) {
      const event = {
        target: {
          name: name,
          value: option.value
        }
      };
      onChange(event);
    }
    setIsOpen(false);
    setSearchTerm('');
  };

  const handleInputClick = () => {
    if (!disabled) {
      setIsOpen(!isOpen);
      if (!isOpen) {
        setSearchTerm('');
      }
    }
  };

  return (
    <div style={{ marginBottom: '1rem', position: 'relative' }} ref={selectRef}>
      {label && (
        <label style={{
          display: 'block',
          marginBottom: '0.5rem',
          fontWeight: '500',
          color: disabled ? '#9ca3af' : '#374151'
        }}>
          {label}
          {required && <span style={{ color: '#ef4444' }}> *</span>}
        </label>
      )}

      {/* Input que muestra la opción seleccionada */}
      <div
        onClick={handleInputClick}
        style={{
          width: '100%',
          padding: '0.75rem 1rem',
          border: `1px solid ${error ? '#ef4444' : disabled ? '#d1d5db' : '#d1d5db'}`,
          borderRadius: '0.5rem',
          fontSize: '1rem',
          backgroundColor: disabled ? '#f3f4f6' : 'white',
          color: disabled ? '#9ca3af' : selectedOption ? '#111827' : '#6b7280',
          cursor: disabled ? 'not-allowed' : 'pointer',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          minHeight: '3rem',
          transition: 'border-color 0.2s',
          ...(isOpen && !disabled ? {
            borderColor: '#3b82f6',
            boxShadow: '0 0 0 3px rgba(59, 130, 246, 0.1)'
          } : {})
        }}
      >
        <span>
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <span style={{ 
          color: '#9ca3af',
          transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
          transition: 'transform 0.2s'
        }}>
          ▼
        </span>
      </div>

      {/* Dropdown con opciones */}
      {isOpen && !disabled && (
        <div style={{
          position: 'absolute',
          top: '100%',
          left: 0,
          right: 0,
          backgroundColor: 'white',
          border: '1px solid #d1d5db',
          borderRadius: '0.5rem',
          boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
          zIndex: 1000,
          maxHeight: '300px',
          overflowY: 'auto',
          marginTop: '0.25rem'
        }}>
          {/* Campo de búsqueda (solo si hay muchas opciones) */}
          {options.length > 5 && (
            <div style={{ padding: '0.5rem', borderBottom: '1px solid #e5e7eb' }}>
              <input
                type="text"
                placeholder="Buscar..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onClick={(e) => e.stopPropagation()}
                style={{
                  width: '100%',
                  padding: '0.5rem 0.75rem',
                  border: '1px solid #d1d5db',
                  borderRadius: '0.375rem',
                  fontSize: '0.875rem',
                  outline: 'none'
                }}
                autoFocus
              />
            </div>
          )}

          {/* Lista de opciones */}
          <div>
            {filteredOptions.length > 0 ? (
              filteredOptions.map((option) => (
                <div
                  key={option.value}
                  onClick={() => handleSelect(option)}
                  style={{
                    padding: '0.75rem 1rem',
                    cursor: 'pointer',
                    backgroundColor: value === option.value ? '#eff6ff' : 'transparent',
                    color: value === option.value ? '#1d4ed8' : '#374151',
                    borderLeft: value === option.value ? '3px solid #3b82f6' : '3px solid transparent',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    transition: 'background-color 0.15s'
                  }}
                  onMouseEnter={(e) => {
                    if (value !== option.value) {
                      e.currentTarget.style.backgroundColor = '#f9fafb';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (value !== option.value) {
                      e.currentTarget.style.backgroundColor = 'transparent';
                    }
                  }}
                >
                  <span>{option.label}</span>
                  {value === option.value && (
                    <span style={{ color: '#3b82f6', fontWeight: 'bold' }}>✓</span>
                  )}
                </div>
              ))
            ) : (
              <div style={{
                padding: '0.75rem 1rem',
                color: '#6b7280',
                textAlign: 'center',
                fontSize: '0.875rem',
                fontStyle: 'italic'
              }}>
                No se encontraron opciones
              </div>
            )}
          </div>
        </div>
      )}

      {/* Mensaje de error */}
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

export default SelectInput;