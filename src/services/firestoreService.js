// src/services/firestoreService.js
import { db } from '../api/firebase';
import {
  collection,
  doc,
  setDoc,
  getDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  serverTimestamp,
  addDoc
} from 'firebase/firestore';

// ========== USERS ==========
export const usersCollection = collection(db, 'users');

export const userService = {
  // Crear usuario al registrarse
  async createUser(userId, userData) {
    try {
      const userRef = doc(db, 'users', userId);
      await setDoc(userRef, {
        ...userData,
        role: 'student', // Por defecto es estudiante
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
      return { success: true, id: userId };
    } catch (error) {
      console.error('Error creating user:', error);
      return { success: false, error: error.message };
    }
  },

  // Obtener usuario por ID
  async getUser(userId) {
    try {
      const userRef = doc(db, 'users', userId);
      const userSnap = await getDoc(userRef);
      
      if (userSnap.exists()) {
        return { 
          success: true, 
          data: { id: userSnap.id, ...userSnap.data() } 
        };
      }
      return { success: false, error: 'User not found' };
    } catch (error) {
      console.error('Error getting user:', error);
      return { success: false, error: error.message };
    }
  },

  // Actualizar usuario
  async updateUser(userId, updates) {
    try {
      const userRef = doc(db, 'users', userId);
      await updateDoc(userRef, {
        ...updates,
        updatedAt: serverTimestamp()
      });
      return { success: true };
    } catch (error) {
      console.error('Error updating user:', error);
      return { success: false, error: error.message };
    }
  },

  // Obtener todos los usuarios (solo admin)
  async getAllUsers() {
    try {
      const usersQuery = query(usersCollection, orderBy('createdAt', 'desc'));
      const querySnapshot = await getDocs(usersQuery);
      
      const users = [];
      querySnapshot.forEach((doc) => {
        users.push({ id: doc.id, ...doc.data() });
      });
      
      return { success: true, data: users };
    } catch (error) {
      console.error('Error getting users:', error);
      return { success: false, error: error.message };
    }
  }
};

// ========== COURSES ==========
export const coursesCollection = collection(db, 'courses');

export const courseService = {
  // Crear curso (solo admin)
  async createCourse(courseData) {
    try {
      const courseRef = await addDoc(coursesCollection, {
        ...courseData,
        isActive: true,
        lessonsCount: 0,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
      
      return { success: true, id: courseRef.id };
    } catch (error) {
      console.error('Error creating course:', error);
      return { success: false, error: error.message };
    }
  },

  // Obtener todos los cursos (público)
  async getAllCourses(activeOnly = true) {
    try {
      let coursesQuery;
      if (activeOnly) {
        coursesQuery = query(
          coursesCollection, 
          where('isActive', '==', true),
          orderBy('createdAt', 'desc')
        );
      } else {
        coursesQuery = query(coursesCollection, orderBy('createdAt', 'desc'));
      }
      
      const querySnapshot = await getDocs(coursesQuery);
      
      const courses = [];
      querySnapshot.forEach((doc) => {
        courses.push({ id: doc.id, ...doc.data() });
      });
      
      return { success: true, data: courses };
    } catch (error) {
      console.error('Error getting courses:', error);
      return { success: false, error: error.message };
    }
  },

  // Obtener curso por ID
  async getCourse(courseId) {
    try {
      const courseRef = doc(db, 'courses', courseId);
      const courseSnap = await getDoc(courseRef);
      
      if (courseSnap.exists()) {
        return { 
          success: true, 
          data: { id: courseSnap.id, ...courseSnap.data() } 
        };
      }
      return { success: false, error: 'Course not found' };
    } catch (error) {
      console.error('Error getting course:', error);
      return { success: false, error: error.message };
    }
  },

  // Actualizar curso (solo admin)
  async updateCourse(courseId, updates) {
    try {
      const courseRef = doc(db, 'courses', courseId);
      await updateDoc(courseRef, {
        ...updates,
        updatedAt: serverTimestamp()
      });
      return { success: true };
    } catch (error) {
      console.error('Error updating course:', error);
      return { success: false, error: error.message };
    }
  },

  // Eliminar curso (solo admin)
  async deleteCourse(courseId) {
    try {
      const courseRef = doc(db, 'courses', courseId);
      await deleteDoc(courseRef);
      return { success: true };
    } catch (error) {
      console.error('Error deleting course:', error);
      return { success: false, error: error.message };
    }
  }
};

// ========== ENROLLMENTS ==========
export const enrollmentsCollection = collection(db, 'enrollments');

export const enrollmentService = {
  // Solicitar inscripción (estudiante)
  async requestEnrollment(userId, courseId) {
    try {
      const enrollmentId = `${userId}_${courseId}`;
      const enrollmentRef = doc(db, 'enrollments', enrollmentId);
      
      await setDoc(enrollmentRef, {
        userId,
        courseId,
        status: 'pending',
        enrolledAt: serverTimestamp(),
        progress: 0,
        completedAt: null
      });
      
      return { success: true, id: enrollmentId };
    } catch (error) {
      console.error('Error requesting enrollment:', error);
      return { success: false, error: error.message };
    }
  },

  // Obtener inscripciones de un usuario
  async getUserEnrollments(userId) {
    try {
      const enrollmentsQuery = query(
        enrollmentsCollection,
        where('userId', '==', userId),
        orderBy('enrolledAt', 'desc')
      );
      
      const querySnapshot = await getDocs(enrollmentsQuery);
      
      const enrollments = [];
      querySnapshot.forEach((doc) => {
        enrollments.push({ id: doc.id, ...doc.data() });
      });
      
      return { success: true, data: enrollments };
    } catch (error) {
      console.error('Error getting enrollments:', error);
      return { success: false, error: error.message };
    }
  },

  // Obtener todos los enrolamientos (admin)
  async getAllEnrollments() {
    try {
      const enrollmentsQuery = query(
        enrollmentsCollection,
        orderBy('enrolledAt', 'desc')
      );
      
      const querySnapshot = await getDocs(enrollmentsQuery);
      
      const enrollments = [];
      querySnapshot.forEach((doc) => {
        enrollments.push({ id: doc.id, ...doc.data() });
      });
      
      return { success: true, data: enrollments };
    } catch (error) {
      console.error('Error getting all enrollments:', error);
      return { success: false, error: error.message };
    }
  },

  // Actualizar estado de inscripción (admin)
  async updateEnrollmentStatus(enrollmentId, status) {
    try {
      const enrollmentRef = doc(db, 'enrollments', enrollmentId);
      
      const updates = { status };
      if (status === 'completed') {
        updates.completedAt = serverTimestamp();
        updates.progress = 100;
      }
      
      await updateDoc(enrollmentRef, updates);
      return { success: true };
    } catch (error) {
      console.error('Error updating enrollment:', error);
      return { success: false, error: error.message };
    }
  }
};

// ========== PAYMENTS ==========
export const paymentsCollection = collection(db, 'payments');

export const paymentService = {
  // Registrar pago manual (admin)
  async registerPayment(paymentData) {
    try {
      const paymentId = `${paymentData.userId}_${paymentData.courseId}`;
      const paymentRef = doc(db, 'payments', paymentId);
      
      await setDoc(paymentRef, {
        ...paymentData,
        status: 'paid',
        confirmedAt: serverTimestamp(),
        createdAt: serverTimestamp()
      });
      
      // Actualizar estado de la inscripción a "active"
      const enrollmentId = `${paymentData.userId}_${paymentData.courseId}`;
      const enrollmentRef = doc(db, 'enrollments', enrollmentId);
      await updateDoc(enrollmentRef, {
        status: 'active',
        updatedAt: serverTimestamp()
      });
      
      return { success: true, id: paymentId };
    } catch (error) {
      console.error('Error registering payment:', error);
      return { success: false, error: error.message };
    }
  },

  // Obtener pagos de un usuario
  async getUserPayments(userId) {
    try {
      const paymentsQuery = query(
        paymentsCollection,
        where('userId', '==', userId),
        orderBy('createdAt', 'desc')
      );
      
      const querySnapshot = await getDocs(paymentsQuery);
      
      const payments = [];
      querySnapshot.forEach((doc) => {
        payments.push({ id: doc.id, ...doc.data() });
      });
      
      return { success: true, data: payments };
    } catch (error) {
      console.error('Error getting payments:', error);
      return { success: false, error: error.message };
    }
  },

  // Obtener todos los pagos (admin)
  async getAllPayments() {
    try {
      const paymentsQuery = query(
        paymentsCollection,
        orderBy('createdAt', 'desc')
      );
      
      const querySnapshot = await getDocs(paymentsQuery);
      
      const payments = [];
      querySnapshot.forEach((doc) => {
        payments.push({ id: doc.id, ...doc.data() });
      });
      
      return { success: true, data: payments };
    } catch (error) {
      console.error('Error getting all payments:', error);
      return { success: false, error: error.message };
    }
  }
};

// ========== LESSONS ==========
export const lessonsCollection = collection(db, 'lessons');

export const lessonService = {
  // Crear lección (admin)
  async createLesson(courseId, lessonData) {
    try {
      const lessonRef = await addDoc(lessonsCollection, {
        ...lessonData,
        courseId,
        order: lessonData.order || 0,
        hasEvaluation: lessonData.hasEvaluation || false,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
      
      // Incrementar contador de lecciones en el curso
      const courseRef = doc(db, 'courses', courseId);
      const courseSnap = await getDoc(courseRef);
      if (courseSnap.exists()) {
        const currentCount = courseSnap.data().lessonsCount || 0;
        await updateDoc(courseRef, {
          lessonsCount: currentCount + 1,
          updatedAt: serverTimestamp()
        });
      }
      
      return { success: true, id: lessonRef.id };
    } catch (error) {
      console.error('Error creating lesson:', error);
      return { success: false, error: error.message };
    }
  },

  // Obtener lecciones de un curso
  async getCourseLessons(courseId) {
    try {
      const lessonsQuery = query(
        lessonsCollection,
        where('courseId', '==', courseId),
        orderBy('order', 'asc')
      );
      
      const querySnapshot = await getDocs(lessonsQuery);
      
      const lessons = [];
      querySnapshot.forEach((doc) => {
        lessons.push({ id: doc.id, ...doc.data() });
      });
      
      return { success: true, data: lessons };
    } catch (error) {
      console.error('Error getting lessons:', error);
      return { success: false, error: error.message };
    }
  },

  // Obtener lección por ID
  async getLesson(lessonId) {
    try {
      const lessonRef = doc(db, 'lessons', lessonId);
      const lessonSnap = await getDoc(lessonRef);
      
      if (lessonSnap.exists()) {
        return { 
          success: true, 
          data: { id: lessonSnap.id, ...lessonSnap.data() } 
        };
      }
      return { success: false, error: 'Lesson not found' };
    } catch (error) {
      console.error('Error getting lesson:', error);
      return { success: false, error: error.message };
    }
  }
};

export default {
  userService,
  courseService,
  enrollmentService,
  paymentService,
  lessonService
};