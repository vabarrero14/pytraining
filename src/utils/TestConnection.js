// src/utils/testConnection.js
import { db } from '../api/firebase';
import { collection, getDocs } from 'firebase/firestore';

export const testFirebaseConnection = async () => {
  console.log('🔍 Probando conexión a Firebase...');
  
  try {
    // Intentar leer los cursos
    const coursesCollection = collection(db, 'courses');
    const snapshot = await getDocs(coursesCollection);
    
    console.log('✅ Conexión exitosa a Firebase');
    console.log(`📚 Cursos encontrados: ${snapshot.size}`);
    
    snapshot.forEach(doc => {
      console.log(`   - ${doc.data().title}`);
    });
    
    return { success: true, count: snapshot.size };
  } catch (error) {
    console.error('❌ Error de conexión:', error.message);
    return { success: false, error: error.message };
  }
};

// Para ejecutar desde la consola del navegador
if (typeof window !== 'undefined') {
  window.testFirebaseConnection = testFirebaseConnection;
}