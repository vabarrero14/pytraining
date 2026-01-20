// src/contexts/AuthContext.jsx - VERSIÓN COMPLETA Y CORREGIDA
import React, { createContext, useState, useEffect, useContext } from 'react';
import { 
  auth,
  db 
} from '../api/firebase';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  sendPasswordResetEmail,
  updateProfile
} from 'firebase/auth';
import { 
  doc, 
  getDoc, 
  setDoc,
  serverTimestamp 
} from 'firebase/firestore';

// Crear contexto
export const AuthContext = createContext({});

// Hook personalizado para usar el contexto
export const useAuth = () => {
  const context = useContext(AuthContext);
  
  if (!context) {
    throw new Error('useAuth debe usarse dentro de un AuthProvider');
  }
  
  return context;
};

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Función para manejar errores de Firebase
  const getErrorMessage = (errorCode) => {
    const messages = {
      'auth/email-already-in-use': 'Este correo ya está registrado.',
      'auth/invalid-email': 'El correo electrónico no es válido.',
      'auth/operation-not-allowed': 'La operación no está permitida.',
      'auth/weak-password': 'La contraseña es muy débil.',
      'auth/user-disabled': 'Esta cuenta ha sido deshabilitada.',
      'auth/user-not-found': 'No existe una cuenta con este correo.',
      'auth/wrong-password': 'Contraseña incorrecta.',
      'auth/too-many-requests': 'Demasiados intentos. Intenta más tarde.'
    };
    return messages[errorCode] || 'Ocurrió un error. Intenta nuevamente.';
  };

  // Registrar nuevo usuario
  const register = async (email, password, userData) => {
    try {
      setError('');
      // Crear usuario en Firebase Auth
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // Crear documento en Firestore
      const userRef = doc(db, 'users', user.uid);
      await setDoc(userRef, {
        uid: user.uid,
        email: user.email,
        displayName: userData.displayName || '',
        role: 'student', // Por defecto es estudiante
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        ...userData
      });

      // Actualizar perfil en Auth
      if (userData.displayName) {
        await updateProfile(user, {
          displayName: userData.displayName
        });
      }

      return { success: true, user };
    } catch (error) {
      console.error('Error en registro:', error);
      setError(getErrorMessage(error.code));
      return { success: false, error: getErrorMessage(error.code) };
    }
  };

  // Iniciar sesión - VERSIÓN MEJORADA
  const login = async (email, password) => {
    try {
      setError('');
      console.log('🔐 Intentando login con:', email);
      
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      
      console.log('✅ Login exitoso en Firebase Auth. UID:', user.uid);
      
      // Obtener datos del usuario desde Firestore inmediatamente
      const userDataFromFirestore = await fetchUserData(user.uid);
      console.log('📋 Datos obtenidos de Firestore:', userDataFromFirestore);
      
      return { 
        success: true, 
        user,
        userData: userDataFromFirestore
      };
    } catch (error) {
      console.error('❌ Error en login:', error);
      setError(getErrorMessage(error.code));
      return { success: false, error: getErrorMessage(error.code) };
    }
  };

  // Cerrar sesión
  const logout = async () => {
    try {
      await signOut(auth);
      setCurrentUser(null);
      setUserData(null);
      return { success: true };
    } catch (error) {
      console.error('Error en logout:', error);
      return { success: false, error: error.message };
    }
  };

  // Restablecer contraseña
  const resetPassword = async (email) => {
    try {
      await sendPasswordResetEmail(auth, email);
      return { success: true };
    } catch (error) {
      console.error('Error en reset password:', error);
      return { success: false, error: getErrorMessage(error.code) };
    }
  };

  // Actualizar perfil
  const updateUserProfile = async (updates) => {
    try {
      if (!currentUser) throw new Error('No hay usuario autenticado');

      // Actualizar en Firestore
      const userRef = doc(db, 'users', currentUser.uid);
      await setDoc(userRef, {
        ...updates,
        updatedAt: serverTimestamp()
      }, { merge: true });

      // Actualizar en Auth si hay displayName
      if (updates.displayName) {
        await updateProfile(currentUser, {
          displayName: updates.displayName
        });
      }

      // Actualizar estado local
      setUserData(prev => ({ ...prev, ...updates }));
      return { success: true };
    } catch (error) {
      console.error('Error actualizando perfil:', error);
      return { success: false, error: error.message };
    }
  };

  // Obtener datos del usuario desde Firestore - VERSIÓN MEJORADA
  const fetchUserData = async (userId) => {
    try {
      if (!userId) {
        console.warn('⚠️ No se proporcionó userId para fetchUserData');
        return null;
      }
      
      console.log('🔍 Buscando datos del usuario en Firestore, UID:', userId);
      const userRef = doc(db, 'users', userId);
      const userSnap = await getDoc(userRef);
      
      if (userSnap.exists()) {
        const data = userSnap.data();
        console.log('✅ Datos encontrados en Firestore:', data);
        setUserData(data);
        return data;
      } else {
        console.warn('⚠️ No se encontraron datos en Firestore para UID:', userId);
        // Crear datos básicos si no existen
        const basicData = {
          uid: userId,
          role: 'student',
          displayName: '',
          email: currentUser?.email || ''
        };
        setUserData(basicData);
        return basicData;
      }
    } catch (error) {
      console.error('❌ Error obteniendo datos del usuario:', error);
      return null;
    }
  };

  // Verificar si el usuario es administrador
  const isAdmin = () => {
    return userData?.role === 'admin';
  };

  // Verificar si el usuario es estudiante
  const isStudent = () => {
    return userData?.role === 'student';
  };

  // Escuchar cambios en la autenticación - VERSIÓN MEJORADA
  useEffect(() => {
    console.log('🔧 Configurando listener de autenticación...');
    
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      console.log('🔄 Estado de autenticación cambiado:', user ? `Usuario: ${user.email}` : 'No autenticado');
      
      if (user) {
        setCurrentUser(user);
        console.log('👤 Usuario autenticado establecido, UID:', user.uid);
        
        // Obtener datos adicionales de Firestore
        const data = await fetchUserData(user.uid);
        console.log('📊 Datos del usuario cargados:', data);
      } else {
        console.log('👋 Usuario no autenticado, limpiando estado');
        setCurrentUser(null);
        setUserData(null);
      }
      
      setLoading(false);
      console.log('✅ AuthContext listo, loading:', false);
    });

    return () => {
      console.log('🧹 Limpiando listener de autenticación');
      unsubscribe();
    };
  }, []);

  // Valores del contexto - INCLUIR fetchUserData para poder llamarla manualmente
  const value = {
    currentUser,
    userData,
    loading,
    error,
    register,
    login,
    logout,
    resetPassword,
    updateUserProfile,
    fetchUserData, // Exportar para uso manual si es necesario
    isAdmin,
    isStudent,
    clearError: () => setError('')
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};