// src/components/common/Button/index.jsx
import React from 'react';

const Button = ({
  children,
  onClick,
  type = 'button',
  variant = 'primary',
  disabled = false,
  loading = false,
  fullWidth = false,
  ...props
}) => {
  const variants = {
    primary: {
      background: '#3b82f6',
      hover: '#2563eb',
      color: 'white'
    },
    secondary: {
      background: '#6b7280',
      hover: '#4b5563',
      color: 'white'
    },
    success: {
      background: '#10b981',
      hover: '#059669',
      color: 'white'
    },
    danger: {
      background: '#ef4444',
      hover: '#dc2626',
      color: 'white'
    },
    outline: {
      background: 'transparent',
      hover: '#f3f4f6',
      color: '#374151',
      border: '1px solid #d1d5db'
    }
  };

  const style = variants[variant] || variants.primary;

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      style={{
        background: style.background,
        color: style.color,
        border: style.border || 'none',
        padding: '0.75rem 1.5rem',
        borderRadius: '0.5rem',
        fontSize: '1rem',
        fontWeight: '500',
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.6 : 1,
        width: fullWidth ? '100%' : 'auto',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '0.5rem',
        transition: 'all 0.2s',
        ...props.style
      }}
      onMouseEnter={(e) => {
        if (!disabled && !loading) {
          e.currentTarget.style.background = style.hover;
        }
      }}
      onMouseLeave={(e) => {
        if (!disabled && !loading) {
          e.currentTarget.style.background = style.background;
        }
      }}
      {...props}
    >
      {loading && (
        <svg 
          style={{ 
            animation: 'spin 1s linear infinite',
            width: '1rem',
            height: '1rem'
          }} 
          viewBox="0 0 24 24"
        >
          <circle 
            cx="12" 
            cy="12" 
            r="10" 
            stroke="currentColor" 
            strokeWidth="4" 
            fill="none" 
            strokeDasharray="31.415, 31.415"
            strokeDashoffset="0"
          />
        </svg>
      )}
      {children}
      
      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </button>
  );
};

export default Button;