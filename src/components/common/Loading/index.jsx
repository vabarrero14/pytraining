// src/components/common/Loading/index.jsx
import React from 'react';

const Loading = ({ size = 'medium', color = '#3b82f6' }) => {
  const sizes = {
    small: '1.5rem',
    medium: '2.5rem',
    large: '4rem'
  };

  return (
    <div style={{
      width: sizes[size] || sizes.medium,
      height: sizes[size] || sizes.medium,
      border: `4px solid ${color}20`,
      borderTop: `4px solid ${color}`,
      borderRadius: '50%',
      animation: 'spin 1s linear infinite'
    }}>
      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default Loading;