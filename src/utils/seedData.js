// src/utils/seedData.js - VERSIÓN CORREGIDA
import { initializeApp } from "firebase/app";
import { getFirestore, doc, setDoc, serverTimestamp } from "firebase/firestore";

// Configuración directa (no importar desde otro archivo)
const firebaseConfig = {
  apiKey: "AIzaSyCa50fU7cVhq1qSI9wUTRExLui0gWsh86M",
  authDomain: "pytrainig.firebaseapp.com",
  projectId: "pytrainig",
  storageBucket: "pytrainig.firebasestorage.app",
  messagingSenderId: "942276827016",
  appId: "1:942276827016:web:1c91be9c091f0859a74c3d",
  measurementId: "G-NT5LFQZKLH"
};

// Inicializar Firebase directamente
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const DEFAULT_IMAGES = {
  FUNCTIONAL: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?auto=format&fit=crop&w=800&q=80',
  CROSS_TRAINING: 'https://images.unsplash.com/photo-1576678927484-cc907957088c?auto=format&fit=crop&w=800&q=80',
  PREPARATION: 'https://images.unsplash.com/photo-1534367507877-0edd93bd013b?auto=format&fit=crop&w=800&q=80',
  CORPORATE: 'https://images.unsplash.com/photo-1549060279-7e168fce7090?auto=format&fit=crop&w=800&q=80'
};

export const initializeSampleData = async () => {
  console.log('🌱 Iniciando seed de datos PYTRAINING...\n');
  
  try {
    // ========== CURSOS DE EJEMPLO ==========
    const courses = [
      {
        id: 'curso_funcional_1',
        title: 'Entrenamiento Funcional Nivel 1',
        description: 'Aprende los fundamentos del entrenamiento funcional aplicado a diferentes poblaciones.',
        price: 100000,
        category: 'funcional',
        duration: 20,
        instructor: 'Coach Juan Pérez',
        thumbnail: DEFAULT_IMAGES.FUNCTIONAL,
        isActive: true,
        lessonsCount: 5
      },
      {
        id: 'curso_cross_1',
        title: 'Cross Training Básico',
        description: 'Introducción a las técnicas y metodologías del Cross Training.',
        price: 120000,
        category: 'cross',
        duration: 25,
        instructor: 'Coach María González',
        thumbnail: DEFAULT_IMAGES.CROSS_TRAINING,
        isActive: true,
        lessonsCount: 6
      },
      {
        id: 'curso_preparacion_1',
        title: 'Preparación Física Integral',
        description: 'Desarrollo de planes de preparación física para atletas.',
        price: 150000,
        category: 'preparacion',
        duration: 30,
        instructor: 'Prof. Carlos Rojas',
        thumbnail: DEFAULT_IMAGES.PREPARATION,
        isActive: true,
        lessonsCount: 8
      },
      {
        id: 'curso_empresarial_1',
        title: 'Gimnasia Empresarial',
        description: 'Implementación de programas de actividad física en el ambiente laboral.',
        price: 80000,
        category: 'empresarial',
        duration: 15,
        instructor: 'Lic. Ana Martínez',
        thumbnail: DEFAULT_IMAGES.CORPORATE,
        isActive: true,
        lessonsCount: 4
      }
    ];
    
    console.log('📚 Creando cursos...');
    for (const course of courses) {
      const courseRef = doc(db, 'courses', course.id);
      await setDoc(courseRef, {
        ...course,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
      console.log(`   ✓ ${course.title}`);
    }
    
    // ========== LECCIONES DE EJEMPLO ==========
    const lessons = [
      {
        id: 'funcional_1_leccion_1',
        courseId: 'curso_funcional_1',
        title: 'Introducción al Entrenamiento Funcional',
        content: '# ¿Qué es el entrenamiento funcional?\n\nEl entrenamiento funcional se basa en movimientos que imitan actividades de la vida diaria...',
        duration: 45,
        order: 1,
        hasEvaluation: false
      },
      {
        id: 'funcional_1_leccion_2',
        courseId: 'curso_funcional_1',
        title: 'Fundamentos Biomecánicos',
        content: '# Biomecánica aplicada\n\nEntender los principios biomecánicos es esencial para un entrenamiento seguro y efectivo...',
        duration: 60,
        order: 2,
        hasEvaluation: true
      }
    ];
    
    console.log('\n📖 Creando lecciones...');
    for (const lesson of lessons) {
      const lessonRef = doc(db, 'lessons', lesson.id);
      await setDoc(lessonRef, {
        ...lesson,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
      console.log(`   ✓ ${lesson.title}`);
    }
    
    console.log('\n✅ Seed completado exitosamente!');
    console.log('\n📊 Resumen:');
    console.log('- 4 cursos creados');
    console.log('- 2 lecciones de ejemplo');
    console.log('\n🚀 Ahora puedes:');
    console.log('1. Ejecutar: npm run dev');
    console.log('2. Visitar: http://localhost:3000');
    console.log('3. Registrar un usuario');
    console.log('4. En Firestore Console, cambiar su rol a "admin"');
    
    return { success: true };
  } catch (error) {
    console.error('\n❌ Error en seed:', error.message);
    console.log('\n🔧 Solución:');
    console.log('1. Verifica que Firestore esté habilitado en Firebase Console');
    console.log('2. Verifica las reglas de Firestore (usa reglas temporales)');
    console.log('3. Verifica la conexión a internet');
    return { success: false, error: error.message };
  }
};

// Para ejecutar desde la consola del navegador
if (typeof window !== 'undefined') {
  window.initializeSampleData = initializeSampleData;
}