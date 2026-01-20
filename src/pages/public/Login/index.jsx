// src/pages/public/Login/index.jsx - VERSIÓN COMPLETA CON REDIRECCIÓN
import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../../hooks/useAuth';

const Login = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  
  const { 
    currentUser, 
    userData, 
    login, 
    error: authError, 
    clearError, 
    resetPassword 
  } = useAuth();
  
  const navigate = useNavigate();

  const [showResetPassword, setShowResetPassword] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetStatus, setResetStatus] = useState('');

  // EFECTO PARA REDIRIGIR CUANDO EL USUARIO YA ESTÁ AUTENTICADO
  useEffect(() => {
    console.log('🔍 Login - Estado actual:');
    console.log('  currentUser:', currentUser ? `Sí (${currentUser.email})` : 'No');
    console.log('  userData:', userData);
    console.log('  loading:', loading);
    
    if (currentUser && userData) {
      console.log('🎯 Usuario ya autenticado, redirigiendo...');
      console.log('👤 Rol detectado:', userData.role);
      
      const timer = setTimeout(() => {
        if (userData.role === 'admin') {
          console.log('🚀 Redirigiendo a /admin');
          navigate('/admin', { replace: true });
        } else {
          console.log('🚀 Redirigiendo a /student');
          navigate('/student', { replace: true });
        }
      }, 100);
      
      return () => clearTimeout(timer);
    }
  }, [currentUser, userData, navigate]);

  // Validar formulario
  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.email) {
      newErrors.email = 'El correo electrónico es requerido';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Correo electrónico no válido';
    }
    
    if (!formData.password) {
      newErrors.password = 'La contraseña es requerida';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Manejar cambios en los inputs
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Limpiar error del campo al escribir
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
    
    // Limpiar error de autenticación
    if (authError) clearError();
  };

  // Manejar envío del formulario de login - VERSIÓN MEJORADA
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    setLoading(true);
    console.log('🔐 Iniciando proceso de login...');
    console.log('📧 Email:', formData.email);
    
    const result = await login(formData.email, formData.password);
    
    setLoading(false);
    
    if (result.success) {
      console.log('✅ ¡Login exitoso!');
      console.log('👤 Usuario autenticado:', result.user.email);
      console.log('🎭 Rol obtenido:', result.userData?.role || 'No disponible aún');
      console.log('📋 Datos completos:', result.userData);
      
      // La redirección se manejará automáticamente en el useEffect
      // cuando userData se actualice en el contexto
    } else {
      console.log('❌ Error en login:', result.error);
    }
  };

  // Manejar restablecimiento de contraseña
  const handleResetPassword = async () => {
    if (!resetEmail) {
      setResetStatus('Por favor ingresa tu correo electrónico');
      return;
    }
    
    if (!/\S+@\S+\.\S+/.test(resetEmail)) {
      setResetStatus('Correo electrónico no válido');
      return;
    }
    
    const result = await resetPassword(resetEmail);
    
    if (result.success) {
      setResetStatus('✅ Se ha enviado un correo para restablecer tu contraseña.');
    } else {
      setResetStatus(`❌ ${result.error}`);
    }
  };

  // Mostrar estado de carga si ya está autenticado pero cargando datos
  if (currentUser && !userData) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
      }}>
        <div style={{
          background: 'white',
          padding: '3rem',
          borderRadius: '1rem',
          textAlign: 'center',
          maxWidth: '400px',
          width: '90%'
        }}>
          <div style={{
            width: '3rem',
            height: '3rem',
            border: '4px solid #f3f4f6',
            borderTop: '4px solid #3b82f6',
            borderRadius: '50%',
            margin: '0 auto 1rem',
            animation: 'spin 1s linear infinite'
          }}></div>
          <h3 style={{ color: '#1f2937', marginBottom: '0.5rem' }}>
            Cargando datos del usuario...
          </h3>
          <p style={{ color: '#6b7280' }}>
            Estamos obteniendo tu información. Serás redirigido en breve.
          </p>
          <style>{`
            @keyframes spin {
              0% { transform: rotate(0deg); }
              100% { transform: rotate(360deg); }
            }
          `}</style>
        </div>
      </div>
    );
  }

  // Si ya está autenticado y tiene datos, mostrar mensaje de redirección
  if (currentUser && userData) {
    const targetPath = userData.role === 'admin' ? '/admin' : '/student';
    
    return (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
      }}>
        <div style={{
          background: 'white',
          padding: '3rem',
          borderRadius: '1rem',
          textAlign: 'center',
          maxWidth: '400px',
          width: '90%'
        }}>
          <div style={{
            width: '3rem',
            height: '3rem',
            background: '#10b981',
            borderRadius: '50%',
            margin: '0 auto 1rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '1.5rem',
            color: 'white'
          }}>
            ✓
          </div>
          <h3 style={{ color: '#1f2937', marginBottom: '0.5rem' }}>
            ¡Login exitoso!
          </h3>
          <p style={{ color: '#6b7280', marginBottom: '1rem' }}>
            Redirigiendo a tu panel...
          </p>
          <div style={{
            background: '#f3f4f6',
            padding: '1rem',
            borderRadius: '0.5rem',
            marginBottom: '1.5rem'
          }}>
            <p style={{ margin: '0 0 0.5rem 0', fontSize: '0.875rem', color: '#4b5563' }}>
              <strong>Rol:</strong> {userData.role === 'admin' ? 'Administrador' : 'Estudiante'}
            </p>
            <p style={{ margin: '0', fontSize: '0.875rem', color: '#4b5563' }}>
              <strong>Usuario:</strong> {currentUser.email}
            </p>
          </div>
          <p style={{ fontSize: '0.875rem', color: '#6b7280', marginTop: '1rem' }}>
            Si no eres redirigido automáticamente en 5 segundos,{' '}
            <Link 
              to={targetPath} 
              style={{
                color: '#3b82f6',
                fontWeight: '500',
                textDecoration: 'none'
              }}
            >
              haz clic aquí
            </Link>
          </p>
        </div>
      </div>
    );
  }

  // ESTILOS PARA EL FORMULARIO
  const styles = {
    container: {
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      padding: '1rem'
    },
    card: {
      background: 'white',
      borderRadius: '1rem',
      boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
      width: '100%',
      maxWidth: '28rem',
      padding: '2rem'
    },
    header: {
      textAlign: 'center',
      marginBottom: '2rem'
    },
    logo: {
      width: '3rem',
      height: '3rem',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      borderRadius: '0.75rem',
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: '1rem'
    },
    title: {
      fontSize: '1.875rem',
      fontWeight: 'bold',
      color: '#1f2937',
      marginBottom: '0.5rem'
    },
    subtitle: {
      color: '#6b7280'
    },
    errorAlert: {
      background: '#fef2f2',
      border: '1px solid #fecaca',
      color: '#dc2626',
      padding: '0.75rem 1rem',
      borderRadius: '0.5rem',
      marginBottom: '1.5rem',
      fontSize: '0.875rem'
    },
    successAlert: {
      background: '#d1fae5',
      border: '1px solid #a7f3d0',
      color: '#065f46',
      padding: '0.75rem 1rem',
      borderRadius: '0.5rem',
      marginBottom: '1.5rem',
      fontSize: '0.875rem'
    },
    inputGroup: {
      marginBottom: '1rem'
    },
    inputLabel: {
      display: 'block',
      marginBottom: '0.5rem',
      fontWeight: '500',
      color: '#374151'
    },
    input: {
      width: '100%',
      padding: '0.75rem 1rem',
      border: '1px solid #d1d5db',
      borderRadius: '0.5rem',
      fontSize: '1rem',
      transition: 'border-color 0.2s, box-shadow 0.2s',
      backgroundColor: 'white',
      color: '#111827',
      outline: 'none'
    },
    inputError: {
      borderColor: '#ef4444'
    },
    inputFocus: {
      borderColor: '#3b82f6',
      boxShadow: '0 0 0 3px rgba(59, 130, 246, 0.1)'
    },
    errorText: {
      color: '#ef4444',
      fontSize: '0.875rem',
      marginTop: '0.25rem'
    },
    forgotPassword: {
      background: 'none',
      border: 'none',
      color: '#3b82f6',
      fontSize: '0.875rem',
      cursor: 'pointer',
      padding: 0,
      textAlign: 'right',
      width: '100%',
      marginBottom: '1.5rem'
    },
    primaryButton: {
      background: '#3b82f6',
      color: 'white',
      border: 'none',
      padding: '0.875rem',
      borderRadius: '0.5rem',
      fontSize: '1rem',
      fontWeight: '500',
      cursor: 'pointer',
      width: '100%',
      transition: 'background-color 0.2s',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '0.5rem'
    },
    outlineButton: {
      background: 'transparent',
      color: '#374151',
      border: '1px solid #d1d5db',
      padding: '0.875rem',
      borderRadius: '0.5rem',
      fontSize: '1rem',
      fontWeight: '500',
      cursor: 'pointer',
      width: '100%',
      transition: 'background-color 0.2s'
    },
    buttonDisabled: {
      opacity: 0.6,
      cursor: 'not-allowed'
    },
    buttonContainer: {
      display: 'flex',
      gap: '0.75rem',
      marginTop: '1.5rem'
    },
    linkContainer: {
      marginTop: '1.5rem',
      textAlign: 'center',
      color: '#6b7280',
      fontSize: '0.875rem'
    },
    link: {
      color: '#3b82f6',
      textDecoration: 'none',
      fontWeight: '500'
    },
    backLink: {
      color: '#6b7280',
      textDecoration: 'none',
      fontSize: '0.875rem',
      marginTop: '0.5rem',
      display: 'block'
    },
    footer: {
      marginTop: '2rem',
      paddingTop: '1.5rem',
      borderTop: '1px solid #e5e7eb',
      fontSize: '0.75rem',
      color: '#9ca3af',
      textAlign: 'center'
    },
    loadingSpinner: {
      display: 'inline-block',
      width: '1rem',
      height: '1rem',
      border: '2px solid rgba(255,255,255,0.3)',
      borderRadius: '50%',
      borderTopColor: 'white',
      animation: 'spin 1s linear infinite'
    }
  };

  // FORMULARIO DE LOGIN (solo se muestra si NO está autenticado)
  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <div style={styles.header}>
          <div style={styles.logo}>
            <span style={{ color: 'white', fontSize: '1.5rem', fontWeight: 'bold' }}>PT</span>
          </div>
          <h1 style={styles.title}>
            Iniciar sesión
          </h1>
          <p style={styles.subtitle}>
            Accede a tu cuenta de PYTRAINING
          </p>
        </div>

        {/* Mostrar error de autenticación */}
        {authError && (
          <div style={styles.errorAlert}>
            {authError}
          </div>
        )}

        {!showResetPassword ? (
          <>
            {/* Formulario de Login */}
            <form onSubmit={handleSubmit}>
              {/* Campo Email */}
              <div style={styles.inputGroup}>
                <label style={styles.inputLabel}>
                  Correo electrónico *
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="ejemplo@correo.com"
                  required
                  disabled={loading}
                  style={{
                    ...styles.input,
                    ...(errors.email ? styles.inputError : {})
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = styles.inputFocus.borderColor;
                    e.target.style.boxShadow = styles.inputFocus.boxShadow;
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = errors.email ? '#ef4444' : '#d1d5db';
                    e.target.style.boxShadow = 'none';
                  }}
                />
                {errors.email && (
                  <p style={styles.errorText}>{errors.email}</p>
                )}
              </div>

              {/* Campo Contraseña */}
              <div style={styles.inputGroup}>
                <label style={styles.inputLabel}>
                  Contraseña *
                </label>
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                  required
                  disabled={loading}
                  style={{
                    ...styles.input,
                    ...(errors.password ? styles.inputError : {})
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = styles.inputFocus.borderColor;
                    e.target.style.boxShadow = styles.inputFocus.boxShadow;
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = errors.password ? '#ef4444' : '#d1d5db';
                    e.target.style.boxShadow = 'none';
                  }}
                />
                {errors.password && (
                  <p style={styles.errorText}>{errors.password}</p>
                )}
              </div>

              {/* Enlace para restablecer contraseña */}
              <button
                type="button"
                onClick={() => setShowResetPassword(true)}
                style={styles.forgotPassword}
                disabled={loading}
              >
                ¿Olvidaste tu contraseña?
              </button>

              {/* Botón de Login */}
              <button
                type="submit"
                disabled={loading}
                style={{
                  ...styles.primaryButton,
                  ...(loading ? styles.buttonDisabled : {})
                }}
                onMouseEnter={(e) => {
                  if (!loading) e.target.style.backgroundColor = '#2563eb';
                }}
                onMouseLeave={(e) => {
                  if (!loading) e.target.style.backgroundColor = '#3b82f6';
                }}
              >
                {loading ? (
                  <>
                    <span style={styles.loadingSpinner}></span>
                    Iniciando sesión...
                  </>
                ) : (
                  'Iniciar sesión'
                )}
              </button>
            </form>

            {/* Enlaces de registro y volver */}
            <div style={styles.linkContainer}>
              <p>
                ¿No tienes una cuenta?{' '}
                <Link to="/register" style={styles.link}>
                  Regístrate aquí
                </Link>
              </p>
              <Link to="/" style={styles.backLink}>
                ← Volver al inicio
              </Link>
            </div>
          </>
        ) : (
          <>
            {/* Formulario para restablecer contraseña */}
            <h3 style={{
              fontSize: '1.25rem',
              fontWeight: '600',
              marginBottom: '1rem',
              color: '#1f2937'
            }}>
              Restablecer contraseña
            </h3>
            
            <p style={{ color: '#6b7280', marginBottom: '1.5rem' }}>
              Ingresa tu correo electrónico y te enviaremos un enlace para restablecer tu contraseña.
            </p>
            
            {/* Campo Email para restablecimiento */}
            <div style={styles.inputGroup}>
              <label style={styles.inputLabel}>
                Correo electrónico *
              </label>
              <input
                type="email"
                value={resetEmail}
                onChange={(e) => setResetEmail(e.target.value)}
                placeholder="ejemplo@correo.com"
                required
                style={styles.input}
                onFocus={(e) => {
                  e.target.style.borderColor = styles.inputFocus.borderColor;
                  e.target.style.boxShadow = styles.inputFocus.boxShadow;
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = '#d1d5db';
                  e.target.style.boxShadow = 'none';
                }}
              />
            </div>
            
            {/* Mostrar estado del restablecimiento */}
            {resetStatus && (
              <div style={resetStatus.includes('✅') ? styles.successAlert : styles.errorAlert}>
                {resetStatus}
              </div>
            )}
            
            {/* Botones para restablecimiento */}
            <div style={styles.buttonContainer}>
              <button
                onClick={handleResetPassword}
                style={styles.primaryButton}
                onMouseEnter={(e) => e.target.style.backgroundColor = '#2563eb'}
                onMouseLeave={(e) => e.target.style.backgroundColor = '#3b82f6'}
              >
                Enviar enlace
              </button>
              
              <button
                onClick={() => {
                  setShowResetPassword(false);
                  setResetEmail('');
                  setResetStatus('');
                }}
                style={styles.outlineButton}
                onMouseEnter={(e) => e.target.style.backgroundColor = '#f3f4f6'}
                onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}
              >
                Cancelar
              </button>
            </div>
          </>
        )}

        {/* Footer */}
        <div style={styles.footer}>
          <p>PYTRAINING - Plataforma de formación para profesores de Educación Física</p>
        </div>
      </div>

      {/* Estilos CSS para la animación del spinner */}
      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default Login;