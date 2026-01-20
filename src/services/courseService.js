// src/services/courseService.js
import { db } from '../api/firebase';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  serverTimestamp,
  writeBatch
} from 'firebase/firestore';

// ========== SERVICIO DE CURSOS ==========
export const courseService = {
  // Obtener todos los cursos
  async getAllCourses(filters = {}) {
    try {
      let coursesQuery = query(collection(db, 'courses'), orderBy('createdAt', 'desc'));
      
      // Aplicar filtros
      if (filters.activeOnly) {
        coursesQuery = query(coursesQuery, where('isActive', '==', true));
      }
      
      if (filters.category) {
        coursesQuery = query(coursesQuery, where('category', '==', filters.category));
      }
      
      const snapshot = await getDocs(coursesQuery);
      const courses = [];
      
      snapshot.forEach(doc => {
        courses.push({
          id: doc.id,
          ...doc.data(),
          // Asegurar fechas
          createdAt: doc.data().createdAt || null,
          updatedAt: doc.data().updatedAt || null
        });
      });
      
      return { success: true, data: courses };
    } catch (error) {
      console.error('Error getting courses:', error);
      return { success: false, error: error.message };
    }
  },

  // Obtener un curso por ID
  async getCourse(courseId) {
    try {
      const courseRef = doc(db, 'courses', courseId);
      const courseSnap = await getDoc(courseRef);
      
      if (courseSnap.exists()) {
        return {
          success: true,
          data: {
            id: courseSnap.id,
            ...courseSnap.data()
          }
        };
      }
      
      return { success: false, error: 'Curso no encontrado' };
    } catch (error) {
      console.error('Error getting course:', error);
      return { success: false, error: error.message };
    }
  },

  // Crear nuevo curso
  async createCourse(courseData) {
    try {
      // Validar datos requeridos
      if (!courseData.title || !courseData.price || !courseData.category) {
        return { success: false, error: 'Faltan campos requeridos' };
      }
      
      const courseWithMetadata = {
        ...courseData,
        isActive: true,
        lessonsCount: 0,
        enrolledStudents: 0,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      };
      
      const courseRef = await addDoc(collection(db, 'courses'), courseWithMetadata);
      
      return {
        success: true,
        id: courseRef.id,
        message: 'Curso creado exitosamente'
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
      
      // Soft delete: marcar como inactivo
      await updateDoc(courseRef, {
        isActive: false,
        updatedAt: serverTimestamp()
      });
      
      return { success: true, message: 'Curso desactivado exitosamente' };
    } catch (error) {
      console.error('Error deleting course:', error);
      return { success: false, error: error.message };
    }
  },

  // Activar/Desactivar curso
  async toggleCourseStatus(courseId, isActive) {
    try {
      const courseRef = doc(db, 'courses', courseId);
      
      await updateDoc(courseRef, {
        isActive: isActive,
        updatedAt: serverTimestamp()
      });
      
      return {
        success: true,
        message: `Curso ${isActive ? 'activado' : 'desactivado'} exitosamente`
      };
    } catch (error) {
      console.error('Error toggling course status:', error);
      return { success: false, error: error.message };
    }
  },

  // Obtener estudiantes inscritos en un curso
  async getCourseEnrollments(courseId) {
    try {
      const enrollmentsQuery = query(
        collection(db, 'enrollments'),
        where('courseId', '==', courseId),
        where('status', 'in', ['active', 'completed'])
      );
      
      const snapshot = await getDocs(enrollmentsQuery);
      const enrollments = [];
      
      for (const doc of snapshot.docs) {
        const enrollment = doc.data();
        
        // Obtener información del estudiante
        const studentRef = doc(db, 'users', enrollment.userId);
        const studentSnap = await getDoc(studentRef);
        
        if (studentSnap.exists()) {
          enrollments.push({
            id: doc.id,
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

  // Obtener estadísticas del curso
  async getCourseStats(courseId) {
    try {
      // Obtener inscripciones
      const enrollmentsResult = await this.getCourseEnrollments(courseId);
      
      if (!enrollmentsResult.success) {
        return enrollmentsResult;
      }
      
      const enrollments = enrollmentsResult.data;
      
      // Calcular estadísticas
      const stats = {
        totalEnrollments: enrollments.length,
        activeEnrollments: enrollments.filter(e => e.status === 'active').length,
        completedEnrollments: enrollments.filter(e => e.status === 'completed').length,
        completionRate: enrollments.length > 0 
          ? (enrollments.filter(e => e.status === 'completed').length / enrollments.length) * 100
          : 0
      };
      
      return { success: true, data: stats };
    } catch (error) {
      console.error('Error getting course stats:', error);
      return { success: false, error: error.message };
    }
  }
};

// ========== SERVICIO DE LECCIONES ==========
export const lessonService = {
  // Obtener lecciones de un curso
  async getCourseLessons(courseId) {
    try {
      const lessonsQuery = query(
        collection(db, 'lessons'),
        where('courseId', '==', courseId),
        orderBy('order', 'asc')
      );
      
      const snapshot = await getDocs(lessonsQuery);
      const lessons = [];
      
      snapshot.forEach(doc => {
        lessons.push({
          id: doc.id,
          ...doc.data()
        });
      });
      
      return { success: true, data: lessons };
    } catch (error) {
      console.error('Error getting lessons:', error);
      return { success: false, error: error.message };
    }
  },

  // Crear nueva lección
  async createLesson(courseId, lessonData) {
    try {
      // Obtener el próximo orden
      const lessonsResult = await this.getCourseLessons(courseId);
      const nextOrder = lessonsResult.success ? lessonsResult.data.length + 1 : 1;
      
      const lessonWithMetadata = {
        ...lessonData,
        courseId: courseId,
        order: nextOrder,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      };
      
      const lessonRef = await addDoc(collection(db, 'lessons'), lessonWithMetadata);
      
      // Actualizar contador de lecciones en el curso
      const courseRef = doc(db, 'courses', courseId);
      const courseSnap = await getDoc(courseRef);
      
      if (courseSnap.exists()) {
        const currentCount = courseSnap.data().lessonsCount || 0;
        await updateDoc(courseRef, {
          lessonsCount: currentCount + 1,
          updatedAt: serverTimestamp()
        });
      }
      
      return {
        success: true,
        id: lessonRef.id,
        message: 'Lección creada exitosamente'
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
  async deleteLesson(lessonId, courseId) {
    try {
      const lessonRef = doc(db, 'lessons', lessonId);
      
      // Eliminar lección
      await deleteDoc(lessonRef);
      
      // Actualizar contador de lecciones en el curso
      const courseRef = doc(db, 'courses', courseId);
      const courseSnap = await getDoc(courseRef);
      
      if (courseSnap.exists()) {
        const currentCount = courseSnap.data().lessonsCount || 0;
        await updateDoc(courseRef, {
          lessonsCount: Math.max(0, currentCount - 1),
          updatedAt: serverTimestamp()
        });
      }
      
      // Reordenar las lecciones restantes
      const lessonsResult = await this.getCourseLessons(courseId);
      if (lessonsResult.success) {
        const batch = writeBatch(db);
        
        lessonsResult.data.forEach((lesson, index) => {
          const lessonRef = doc(db, 'lessons', lesson.id);
          batch.update(lessonRef, { order: index + 1 });
        });
        
        await batch.commit();
      }
      
      return { success: true, message: 'Lección eliminada exitosamente' };
    } catch (error) {
      console.error('Error deleting lesson:', error);
      return { success: false, error: error.message };
    }
  },

  // Reordenar lecciones
  async reorderLessons(courseId, lessonOrder) {
    try {
      const batch = writeBatch(db);
      
      lessonOrder.forEach((lessonId, index) => {
        const lessonRef = doc(db, 'lessons', lessonId);
        batch.update(lessonRef, { order: index + 1 });
      });
      
      await batch.commit();
      
      return { success: true, message: 'Lecciones reordenadas exitosamente' };
    } catch (error) {
      console.error('Error reordering lessons:', error);
      return { success: false, error: error.message };
    }
  }
};

export default {
  courseService,
  lessonService
};