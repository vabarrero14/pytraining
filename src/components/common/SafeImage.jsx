// src/components/common/SafeImage.jsx
import React, { useState, useEffect } from 'react';
import { getSafeImageUrl } from '../../utils/imageUtils';
import './SafeImage.css';

const SafeImage = ({ 
  src, 
  alt, 
  fallbackType = 'course',
  userName = '',
  userEmail = '',
  className = '',
  ...props 
}) => {
  const [imageUrl, setImageUrl] = useState('');
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    if (src) {
      setImageUrl(src);
    } else {
      // Generar URL de fallback
      const fallbackUrl = getSafeImageUrl('', fallbackType, userName, userEmail);
      setImageUrl(fallbackUrl);
    }
    setHasError(false);
  }, [src, fallbackType, userName, userEmail]);

  const handleError = () => {
    if (!hasError) {
      setHasError(true);
      const fallbackUrl = getSafeImageUrl('', fallbackType, userName, userEmail);
      setImageUrl(fallbackUrl);
    }
  };

  return (
    <img
      src={imageUrl}
      alt={alt}
      className={`safe-image ${className}`}
      onError={handleError}
      loading="lazy"
      {...props}
    />
  );
};

export default SafeImage;