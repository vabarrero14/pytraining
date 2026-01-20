// src/utils/constants.js
export const ROLES = {
    ADMIN: 'admin',
    STUDENT: 'student'
  };
  
  export const ENROLLMENT_STATUS = {
    PENDING: 'pending',
    ACTIVE: 'active',
    COMPLETED: 'completed',
    FAILED: 'failed'
  };
  
  export const PAYMENT_STATUS = {
    PENDING: 'pending',
    PAID: 'paid',
    REJECTED: 'rejected'
  };
  
  export const COURSE_CATEGORIES = {
    FUNCIONAL: 'funcional',
    CROSS: 'cross',
    PREPARACION: 'preparacion',
    EMPRESARIAL: 'empresarial'
  };
  
  export const CATEGORY_LABELS = {
    funcional: 'Entrenamiento Funcional',
    cross: 'Cross Training',
    preparacion: 'Preparación Física',
    empresarial: 'Gimnasia Empresarial'
  };
  
  export const CURRENCY = {
    SYMBOL: 'Gs.',
    NAME: 'Guaraníes'
  };
  
  // Formatear precio
  export const formatPrice = (price) => {
    return new Intl.NumberFormat('es-PY').format(price) + ' ' + CURRENCY.SYMBOL;
  };
  
  // Formatear fecha
  export const formatDate = (timestamp) => {
    if (!timestamp) return 'No disponible';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return new Intl.DateTimeFormat('es-PY', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    }).format(date);
  };

  // En src/utils/constants.js - Agregar imágenes por defecto
export const DEFAULT_IMAGES = {
    FUNCTIONAL: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?auto=format&fit=crop&w=800&q=80',
    CROSS_TRAINING: 'https://images.unsplash.com/photo-1576678927484-cc907957088c?auto=format&fit=crop&w=800&q=80',
    PREPARATION: 'https://images.unsplash.com/photo-1534367507877-0edd93bd013b?auto=format&fit=crop&w=800&q=80',
    CORPORATE: 'https://images.unsplash.com/photo-1549060279-7e168fce7090?auto=format&fit=crop&w=800&q=80',
    USER_AVATAR: 'https://ui-avatars.com/api/?background=0ea5e9&color=fff&name='
  };
  
  // Función para obtener imagen por categoría
  export const getCourseImage = (category) => {
    const images = {
      'funcional': DEFAULT_IMAGES.FUNCTIONAL,
      'cross': DEFAULT_IMAGES.CROSS_TRAINING,
      'preparacion': DEFAULT_IMAGES.PREPARATION,
      'empresarial': DEFAULT_IMAGES.CORPORATE
    };
    return images[category] || DEFAULT_IMAGES.FUNCTIONAL;
  };
  
  // Función para avatar de usuario
  export const getUserAvatar = (name, email) => {
    if (email) {
      // Intentar con Gravatar (gratis)
      const hash = md5(email.trim().toLowerCase());
      return `https://www.gravatar.com/avatar/${hash}?d=identicon`;
    }
    // Fallback a iniciales
    const initials = name.split(' ').map(n => n[0]).join('').toUpperCase();
    return `https://ui-avatars.com/api/?background=0ea5e9&color=fff&name=${encodeURIComponent(initials)}`;
  };