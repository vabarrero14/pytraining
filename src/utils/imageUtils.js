// src/utils/imageUtils.js
import { DEFAULT_IMAGES, getUserAvatar } from './constants';

// Verificar si una URL de imagen es válida
export const isValidImageUrl = (url) => {
  if (!url) return false;
  
  // URLs de Unsplash son válidas
  if (url.includes('unsplash.com')) return true;
  
  // URLs de ui-avatars son válidas
  if (url.includes('ui-avatars.com')) return true;
  
  // URLs de Gravatar son válidas
  if (url.includes('gravatar.com')) return true;
  
  // Otras URLs que comiencen con http/https
  return url.startsWith('http://') || url.startsWith('https://');
};

// Obtener URL de imagen segura
export const getSafeImageUrl = (url, fallbackType = 'course', name = '', email = '') => {
  if (isValidImageUrl(url)) {
    return url;
  }
  
  // Fallback según tipo
  switch (fallbackType) {
    case 'user':
      return getUserAvatar(name, email);
    case 'functional':
      return DEFAULT_IMAGES.FUNCTIONAL;
    case 'cross':
      return DEFAULT_IMAGES.CROSS_TRAINING;
    case 'preparation':
      return DEFAULT_IMAGES.PREPARATION;
    case 'corporate':
      return DEFAULT_IMAGES.CORPORATE;
    default:
      return DEFAULT_IMAGES.FUNCTIONAL;
  }
};

// Cargar imagen con placeholder
export const loadImageWithFallback = (imgElement, url, fallbackUrl) => {
  imgElement.onerror = () => {
    imgElement.src = fallbackUrl;
    imgElement.onerror = null; // Evitar loops
  };
  imgElement.src = url;
};