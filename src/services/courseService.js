// src/services/courseService.js
import { db } from '../api/firebase';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  where,
  orderBy,
  addDoc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
  writeBatch,  // ✅ AÑADIDO: Importación faltante
  writeBatch as firestoreWriteBatch  // Importación alternativa por si acaso
} from 'firebase/firestore';

// Importar studentService correctamente
import { studentService } from './studentService.js';  // ✅ IMPORTACIÓN CORRECTA

// ========== SERVICIO DE CURSOS ==========
export const courseService = {
  
  // ==================== OBTENER CURSOS ====================
  
  // Obtener todos los cursos
  async getAllCourses(filters = {}) {
    try {
      let coursesQuery = query(
        collection(db, 'courses'),
        orderBy('createdAt', 'desc')
      );

      // Aplicar filtros si están definidos
      if (filters.status === 'active') {
        coursesQuery = query(coursesQuery, where('isActive', '==', true));
      } else if (filters.status === 'inactive') {
        coursesQuery = query(coursesQuery, where('isActive', '==', false));
      }

      if (filters.category) {
        coursesQuery = query(coursesQuery, where('category', '==', filters.category));
      }

      const snapshot = await getDocs(coursesQuery);
      const courses = [];

      for (const docSnap of snapshot.docs) {
        const courseData = docSnap.data();
        
        // Obtener estadísticas del curso
        const stats = await this.getCourseStats(docSnap.id);
        
        courses.push({
          id: docSnap.id,
          ...courseData,
          stats: stats.data || {},
          // Asegurar fechas
          createdAt: courseData.createdAt || null,
          updatedAt: courseData.updatedAt || null
        });
      }

      return { success: true, data: courses };
    } catch (error) {
      console.error('Error getting courses:', error);
      return { success: false, error: error.message };
    }
  },

  // Obtener un curso por ID (PARA EL DETALLE DEL CURSO)
  async getCourseById(courseId) {
    try {
      const courseRef = doc(db, 'courses', courseId);
      const courseSnap = await getDoc(courseRef);

      if (courseSnap.exists()) {
        const courseData = courseSnap.data();
        
        // Obtener datos adicionales
        const [lessons, enrollments, stats] = await Promise.all([
          this.getCourseLessons(courseId),
          this.getCourseEnrollments(courseId),
          this.getCourseStats(courseId)
        ]);

        return {
          success: true,
          data: {
            id: courseSnap.id,
            ...courseData,
            lessons: lessons.data || [],
            enrollments: enrollments.data || [],
            stats: stats.data || {}
          }
        };
      }

      return { success: false, error: 'Curso no encontrado' };
    } catch (error) {
      console.error('Error getting course:', error);
      return { success: false, error: error.message };
    }
  },

  // Obtener lecciones de un curso específico (IMPORTANTE PARA EL ESTUDIANTE)
  async getCourseLessons(courseId) {
    try {
      const lessonsQuery = query(
        collection(db, 'lessons'),
        where('courseId', '==', courseId),
        orderBy('order', 'asc')
      );

      const snapshot = await getDocs(lessonsQuery);
      const lessons = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));

      return { success: true, data: lessons };
    } catch (error) {
      console.error('Error getting course lessons:', error);
      return { success: false, error: error.message };
    }
  },

  // Obtener una lección específica por ID
  async getLessonById(lessonId) {
    try {
      const lessonRef = doc(db, 'lessons', lessonId);
      const lessonSnap = await getDoc(lessonRef);

      if (lessonSnap.exists()) {
        return {
          success: true,
          data: {
            id: lessonSnap.id,
            ...lessonSnap.data()
          }
        };
      }

      return { success: false, error: 'Lección no encontrada' };
    } catch (error) {
      console.error('Error getting lesson:', error);
      return { success: false, error: error.message };
    }
  },

  // ==================== ESTADÍSTICAS ====================
  
  // Obtener estadísticas de un curso
  async getCourseStats(courseId) {
    try {
      const [enrollmentsResult, lessonsResult] = await Promise.all([
        this.getCourseEnrollments(courseId),
        this.getCourseLessons(courseId)
      ]);

      const enrollments = enrollmentsResult.success ? enrollmentsResult.data : [];
      const lessons = lessonsResult.success ? lessonsResult.data : [];

      // Calcular estadísticas
      const stats = {
        totalEnrollments: enrollments.length,
        activeEnrollments: enrollments.filter(e => e.status === 'active').length,
        completedEnrollments: enrollments.filter(e => e.status === 'completed').length,
        totalLessons: lessons.length,
        averageProgress: enrollments.length > 0 
          ? enrollments.reduce((sum, e) => sum + (e.progress || 0), 0) / enrollments.length
          : 0,
        totalRevenue: enrollments.reduce((sum, e) => sum + (e.amountPaid || 0), 0)
      };

      return { success: true, data: stats };
    } catch (error) {
      console.error('Error getting course stats:', error);
      return { success: false, error: error.message };
    }
  },

  // Obtener inscripciones de un curso
  async getCourseEnrollments(courseId) {
    try {
      const enrollmentsQuery = query(
        collection(db, 'enrollments'),
        where('courseId', '==', courseId)
      );

      const snapshot = await getDocs(enrollmentsQuery);
      const enrollments = [];

      for (const docSnap of snapshot.docs) {
        const enrollment = docSnap.data();
        
        // Obtener información del estudiante
        const studentRef = doc(db, 'users', enrollment.userId);
        const studentSnap = await getDoc(studentRef);
        
        if (studentSnap.exists()) {
          enrollments.push({
            id: docSnap.id,
            ...enrollment,
            student: {
              id: studentSnap.id,
              ...studentSnap.data()
            }
          });
        }
      }

      return { success: true, data: enrollments };
    } catch (error) {
      console.error('Error getting course enrollments:', error);
      return { success: false, error: error.message };
    }
  },

  // ==================== PROGRESO DEL ESTUDIANTE ====================
  
  // Obtener progreso del estudiante en un curso específico
  async getStudentCourseProgress(studentId, courseId) {
    try {
      const progressQuery = query(
        collection(db, 'lessonProgress'),
        where('userId', '==', studentId),
        where('courseId', '==', courseId)
      );

      const snapshot = await getDocs(progressQuery);
      const progress = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));

      return { success: true, data: progress };
    } catch (error) {
      console.error('Error getting student course progress:', error);
      return { success: false, error: error.message };
    }
  },

  // Obtener progreso del estudiante en una lección específica
  async getStudentLessonProgress(studentId, lessonId) {
    try {
      const progressQuery = query(
        collection(db, 'lessonProgress'),
        where('userId', '==', studentId),
        where('lessonId', '==', lessonId)
      );

      const snapshot = await getDocs(progressQuery);
      
      if (snapshot.empty) {
        return { success: true, data: null }; // No hay progreso aún
      }

      const progress = snapshot.docs[0].data();
      return {
        success: true,
        data: {
          id: snapshot.docs[0].id,
          ...progress
        }
      };
    } catch (error) {
      console.error('Error getting student lesson progress:', error);
      return { success: false, error: error.message };
    }
  },

  // Marcar lección como completada por el estudiante
  async markLessonAsCompleted(studentId, courseId, lessonId) {
    try {
      // 1. Verificar si ya existe progreso
      const existingProgress = await this.getStudentLessonProgress(studentId, lessonId);
      
      if (existingProgress.success && existingProgress.data) {
        // Actualizar progreso existente
        const progressRef = doc(db, 'lessonProgress', existingProgress.data.id);
        await updateDoc(progressRef, {
          completed: true,
          completedAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        });
      } else {
        // Crear nuevo registro de progreso
        await addDoc(collection(db, 'lessonProgress'), {
          userId: studentId,
          courseId: courseId,
          lessonId: lessonId,
          completed: true,
          completedAt: serverTimestamp(),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        });
      }

      // 2. Actualizar progreso general en la inscripción
      await this.updateEnrollmentProgress(studentId, courseId);

      return { 
        success: true, 
        message: 'Lección marcada como completada exitosamente' 
      };
    } catch (error) {
      console.error('Error marking lesson as completed:', error);
      return { success: false, error: error.message };
    }
  },

  // Actualizar progreso general en la inscripción
  async updateEnrollmentProgress(studentId, courseId) {
    try {
      // 1. Obtener todas las lecciones del curso
      const lessonsResult = await this.getCourseLessons(courseId);
      if (!lessonsResult.success) {
        throw new Error('Error obteniendo lecciones del curso');
      }

      const lessons = lessonsResult.data;
      if (lessons.length === 0) {
        return { success: true, message: 'El curso no tiene lecciones' };
      }

      // 2. Obtener progreso del estudiante
      const progressResult = await this.getStudentCourseProgress(studentId, courseId);
      const progress = progressResult.success ? progressResult.data : [];

      // 3. Calcular progreso porcentual
      const completedLessons = progress.filter(p => p.completed).length;
      const progressPercentage = Math.round((completedLessons / lessons.length) * 100);

      // 4. Encontrar la inscripción
      const enrollmentsQuery = query(
        collection(db, 'enrollments'),
        where('userId', '==', studentId),
        where('courseId', '==', courseId)
      );

      const snapshot = await getDocs(enrollmentsQuery);
      
      if (snapshot.empty) {
        throw new Error('El estudiante no está inscrito en este curso');
      }

      // 5. Actualizar la inscripción
      const enrollmentRef = doc(db, 'enrollments', snapshot.docs[0].id);
      await updateDoc(enrollmentRef, {
        progress: progressPercentage,
        updatedAt: serverTimestamp(),
        // Si completó todas las lecciones, marcar como completado
        ...(progressPercentage === 100 ? { status: 'completed', completedAt: serverTimestamp() } : {})
      });

      return { 
        success: true, 
        data: { progress: progressPercentage },
        message: 'Progreso actualizado exitosamente'
      };
    } catch (error) {
      console.error('Error updating enrollment progress:', error);
      return { success: false, error: error.message };
    }
  },

  // ==================== INSCRIPCIONES ====================
  
  // Inscribir estudiante en un curso
  async enrollStudentInCourse(studentId, courseId, enrollmentData = {}) {
    try {
      // Verificar si ya está inscrito
      const existingEnrollment = await this.getStudentEnrollment(studentId, courseId);
      
      if (existingEnrollment.success && existingEnrollment.data) {
        return { 
          success: false, 
          error: 'El estudiante ya está inscrito en este curso' 
        };
      }

      // Crear nueva inscripción
      await addDoc(collection(db, 'enrollments'), {
        userId: studentId,
        courseId: courseId,
        status: 'active',
        progress: 0,
        enrolledAt: serverTimestamp(),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        ...enrollmentData
      });

      return { 
        success: true, 
        message: 'Estudiante inscrito exitosamente en el curso' 
      };
    } catch (error) {
      console.error('Error enrolling student in course:', error);
      return { success: false, error: error.message };
    }
  },

  // Obtener inscripción específica de un estudiante en un curso
  async getStudentEnrollment(studentId, courseId) {
    try {
      const enrollmentQuery = query(
        collection(db, 'enrollments'),
        where('userId', '==', studentId),
        where('courseId', '==', courseId)
      );

      const snapshot = await getDocs(enrollmentQuery);
      
      if (snapshot.empty) {
        return { success: true, data: null };
      }

      const enrollment = snapshot.docs[0].data();
      return {
        success: true,
        data: {
          id: snapshot.docs[0].id,
          ...enrollment
        }
      };
    } catch (error) {
      console.error('Error getting student enrollment:', error);
      return { success: false, error: error.message };
    }
  },

  // ==================== OPERACIONES CRUD (para admin) ====================
  
  // Crear nuevo curso
  async createCourse(courseData) {
    try {
      const newCourseRef = await addDoc(collection(db, 'courses'), {
        ...courseData,
        isActive: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });

      return { 
        success: true, 
        message: 'Curso creado exitosamente',
        id: newCourseRef.id
      };
    } catch (error) {
      console.error('Error creating course:', error);
      return { success: false, error: error.message };
    }
  },

  // Actualizar curso
  async updateCourse(courseId, updates) {
    try {
      const courseRef = doc(db, 'courses', courseId);
      await updateDoc(courseRef, {
        ...updates,
        updatedAt: serverTimestamp()
      });

      return { success: true, message: 'Curso actualizado exitosamente' };
    } catch (error) {
      console.error('Error updating course:', error);
      return { success: false, error: error.message };
    }
  },

  // Eliminar curso (soft delete)
  async deleteCourse(courseId) {
    try {
      const courseRef = doc(db, 'courses', courseId);
      await updateDoc(courseRef, {
        isActive: false,
        updatedAt: serverTimestamp(),
        deletedAt: serverTimestamp()
      });

      return { success: true, message: 'Curso eliminado exitosamente' };
    } catch (error) {
      console.error('Error deleting course:', error);
      return { success: false, error: error.message };
    }
  },

  // Crear nueva lección
  async createLesson(courseId, lessonData) {
    try {
      // Obtener el número máximo de orden actual
      const lessonsResult = await this.getCourseLessons(courseId);
      const lessons = lessonsResult.success ? lessonsResult.data : [];
      const maxOrder = lessons.length > 0 ? Math.max(...lessons.map(l => l.order || 0)) : 0;

      const newLessonRef = await addDoc(collection(db, 'lessons'), {
        courseId: courseId,
        ...lessonData,
        order: lessonData.order || maxOrder + 1,  // ✅ Usar el order proporcionado o calcular
        isActive: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });

      return { 
        success: true, 
        message: 'Lección creada exitosamente',
        id: newLessonRef.id
      };
    } catch (error) {
      console.error('Error creating lesson:', error);
      return { success: false, error: error.message };
    }
  },

  // Actualizar lección
  async updateLesson(lessonId, updates) {
    try {
      const lessonRef = doc(db, 'lessons', lessonId);
      await updateDoc(lessonRef, {
        ...updates,
        updatedAt: serverTimestamp()
      });

      return { success: true, message: 'Lección actualizada exitosamente' };
    } catch (error) {
      console.error('Error updating lesson:', error);
      return { success: false, error: error.message };
    }
  },

  // Eliminar lección
  async deleteLesson(lessonId) {
    try {
      await deleteDoc(doc(db, 'lessons', lessonId));
      return { success: true, message: 'Lección eliminada exitosamente' };
    } catch (error) {
      console.error('Error deleting lesson:', error);
      return { success: false, error: error.message };
    }
  },

  // Reordenar lecciones - VERSIÓN CORREGIDA
  async reorderLessons(courseId, lessonIds) {
    try {
      const batch = writeBatch(db);  // ✅ Usar writeBatch importado

      for (let i = 0; i < lessonIds.length; i++) {
        const lessonId = lessonIds[i];
        const lessonRef = doc(db, 'lessons', lessonId);
        batch.update(lessonRef, {
          order: i + 1,
          updatedAt: serverTimestamp()
        });
      }

      await batch.commit();
      return { success: true, message: 'Lecciones reordenadas exitosamente' };
    } catch (error) {
      console.error('Error reordering lessons:', error);
      return { success: false, error: error.message };
    }
  },

  // ==================== BÚSQUEDA Y FILTRADO ====================
  
  // Buscar cursos
  async searchCourses(searchTerm, filters = {}) {
    try {
      let coursesQuery = query(collection(db, 'courses'));

      const snapshot = await getDocs(coursesQuery);
      let courses = [];

      snapshot.forEach(docSnap => {
        const data = docSnap.data();
        courses.push({
          id: docSnap.id,
          ...data
        });
      });

      // Aplicar búsqueda en memoria
      if (searchTerm) {
        const term = searchTerm.toLowerCase();
        courses = courses.filter(course =>
          course.title?.toLowerCase().includes(term) ||
          course.description?.toLowerCase().includes(term) ||
          course.instructor?.toLowerCase().includes(term)
        );
      }

      // Aplicar filtros
      if (filters.category) {
        courses = courses.filter(c => c.category === filters.category);
      }

      if (filters.level) {
        courses = courses.filter(c => c.level === filters.level);
      }

      if (filters.isActive !== undefined) {
        courses = courses.filter(c => c.isActive === filters.isActive);
      }

      return { success: true, data: courses };
    } catch (error) {
      console.error('Error searching courses:', error);
      return { success: false, error: error.message };
    }
  },

  // Obtener categorías únicas
  async getCourseCategories() {
    try {
      const coursesQuery = query(collection(db, 'courses'));
      const snapshot = await getDocs(coursesQuery);
      
      const categories = new Set();
      snapshot.forEach(docSnap => {
        const data = docSnap.data();
        if (data.category) {
          categories.add(data.category);
        }
      });

      return { success: true, data: Array.from(categories) };
    } catch (error) {
      console.error('Error getting categories:', error);
      return { success: false, error: error.message };
    }
  },

  // ==================== FUNCIONES ESPECIALES ====================
  
  // Obtener cursos recomendados para un estudiante
  async getRecommendedCourses(studentId, limit = 4) {
    try {
      // 1. Obtener cursos en los que ya está inscrito
      const enrollmentsResult = await studentService.getStudentEnrollments(studentId);
      const enrollments = enrollmentsResult.success ? enrollmentsResult.data : [];
      
      const enrolledCourseIds = enrollments.map(e => e.courseId);
      
      // 2. Obtener todos los cursos activos
      const coursesResult = await this.getAllCourses({ status: 'active' });
      let courses = coursesResult.success ? coursesResult.data : [];

      // 3. Filtrar cursos en los que NO está inscrito
      courses = courses.filter(course => !enrolledCourseIds.includes(course.id));

      // 4. Limitar resultados
      courses = courses.slice(0, limit);

      return { success: true, data: courses };
    } catch (error) {
      console.error('Error getting recommended courses:', error);
      return { success: false, error: error.message };
    }
  },

  // Verificar si un estudiante tiene acceso a un curso
  async checkStudentCourseAccess(studentId, courseId) {
    try {
      const enrollment = await this.getStudentEnrollment(studentId, courseId);
      
      if (enrollment.success && enrollment.data) {
        return {
          success: true,
          hasAccess: true,
          enrollment: enrollment.data
        };
      }

      // También verificar si el curso es gratuito
      const courseResult = await this.getCourseById(courseId);
      if (courseResult.success && courseResult.data.isFree) {
        return {
          success: true,
          hasAccess: true,
          isFree: true
        };
      }

      return {
        success: true,
        hasAccess: false
      };
    } catch (error) {
      console.error('Error checking course access:', error);
      return { success: false, error: error.message };
    }
  }
};

export default courseService;