// src/services/studentService.js
import { db } from '../api/firebase';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  where,
  orderBy,
  updateDoc,
  serverTimestamp,
  writeBatch
} from 'firebase/firestore';

// ========== SERVICIO DE ESTUDIANTES ==========
export const studentService = {
  // Obtener todos los estudiantes
  async getAllStudents(filters = {}) {
    try {
      let studentsQuery = query(
        collection(db, 'users'),
        where('role', '==', 'student'),
        orderBy('createdAt', 'desc')
      );

      // Aplicar filtro por estado si está definido
      if (filters.status === 'active') {
        studentsQuery = query(studentsQuery, where('isActive', '==', true));
      } else if (filters.status === 'inactive') {
        studentsQuery = query(studentsQuery, where('isActive', '==', false));
      }

      const snapshot = await getDocs(studentsQuery);
      const students = [];

      for (const docSnap of snapshot.docs) {
        const studentData = docSnap.data();
        
        // Obtener estadísticas del estudiante
        const stats = await this.getStudentStats(docSnap.id);
        
        students.push({
          id: docSnap.id,
          ...studentData,
          stats: stats.data || {},
          // Asegurar fechas
          createdAt: studentData.createdAt || null,
          lastLoginAt: studentData.lastLoginAt || null,
          updatedAt: studentData.updatedAt || null
        });
      }

      return { success: true, data: students };
    } catch (error) {
      console.error('Error getting students:', error);
      return { success: false, error: error.message };
    }
  },

  // Obtener un estudiante por ID
  async getStudent(studentId) {
    try {
      const studentRef = doc(db, 'users', studentId);
      const studentSnap = await getDoc(studentRef);

      if (studentSnap.exists()) {
        const studentData = studentSnap.data();
        
        // Obtener datos adicionales
        const [enrollments, payments, stats] = await Promise.all([
          this.getStudentEnrollments(studentId),
          this.getStudentPayments(studentId),
          this.getStudentStats(studentId)
        ]);

        return {
          success: true,
          data: {
            id: studentSnap.id,
            ...studentData,
            enrollments: enrollments.data || [],
            payments: payments.data || [],
            stats: stats.data || {}
          }
        };
      }

      return { success: false, error: 'Estudiante no encontrado' };
    } catch (error) {
      console.error('Error getting student:', error);
      return { success: false, error: error.message };
    }
  },

  // Obtener inscripciones del estudiante
  async getStudentEnrollments(studentId) {
    try {
      const enrollmentsQuery = query(
        collection(db, 'enrollments'),
        where('userId', '==', studentId)
      );

      const snapshot = await getDocs(enrollmentsQuery);
      const enrollments = [];

      for (const docSnap of snapshot.docs) {
        const enrollment = docSnap.data();
        
        // Obtener información del curso
        const courseRef = doc(db, 'courses', enrollment.courseId);
        const courseSnap = await getDoc(courseRef);
        
        if (courseSnap.exists()) {
          enrollments.push({
            id: docSnap.id,
            ...enrollment,
            course: {
              id: courseSnap.id,
              ...courseSnap.data()
            }
          });
        }
      }

      return { success: true, data: enrollments };
    } catch (error) {
      console.error('Error getting student enrollments:', error);
      return { success: false, error: error.message };
    }
  },

  // Obtener pagos del estudiante
  async getStudentPayments(studentId) {
    try {
      const paymentsQuery = query(
        collection(db, 'payments'),
        where('userId', '==', studentId),
        orderBy('createdAt', 'desc')
      );

      const snapshot = await getDocs(paymentsQuery);
      const payments = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));

      return { success: true, data: payments };
    } catch (error) {
      console.error('Error getting student payments:', error);
      return { success: false, error: error.message };
    }
  },

  // Obtener estadísticas del estudiante
  async getStudentStats(studentId) {
    try {
      const [enrollmentsResult, paymentsResult] = await Promise.all([
        this.getStudentEnrollments(studentId),
        this.getStudentPayments(studentId)
      ]);

      const enrollments = enrollmentsResult.success ? enrollmentsResult.data : [];
      const payments = paymentsResult.success ? paymentsResult.data : [];

      // Calcular estadísticas
      const stats = {
        totalEnrollments: enrollments.length,
        activeEnrollments: enrollments.filter(e => e.status === 'active').length,
        completedEnrollments: enrollments.filter(e => e.status === 'completed').length,
        totalPayments: payments.length,
        totalAmount: payments.reduce((sum, p) => sum + (p.amount || 0), 0),
        pendingPayments: payments.filter(p => p.status === 'pending').length,
        averageProgress: enrollments.length > 0 
          ? enrollments.reduce((sum, e) => sum + (e.progress || 0), 0) / enrollments.length
          : 0
      };

      return { success: true, data: stats };
    } catch (error) {
      console.error('Error getting student stats:', error);
      return { success: false, error: error.message };
    }
  },

  // Actualizar estudiante
  async updateStudent(studentId, updates) {
    try {
      const studentRef = doc(db, 'users', studentId);
      
      await updateDoc(studentRef, {
        ...updates,
        updatedAt: serverTimestamp()
      });

      return { success: true, message: 'Estudiante actualizado exitosamente' };
    } catch (error) {
      console.error('Error updating student:', error);
      return { success: false, error: error.message };
    }
  },

  // Activar/Desactivar estudiante
  async toggleStudentStatus(studentId, isActive) {
    try {
      const studentRef = doc(db, 'users', studentId);
      
      await updateDoc(studentRef, {
        isActive: isActive,
        updatedAt: serverTimestamp()
      });

      return {
        success: true,
        message: `Estudiante ${isActive ? 'activado' : 'desactivado'} exitosamente`
      };
    } catch (error) {
      console.error('Error toggling student status:', error);
      return { success: false, error: error.message };
    }
  },

  // Enviar notificación al estudiante
  async sendNotification(studentId, notification) {
    try {
      const notificationsRef = collection(db, 'notifications');
      
      await addDoc(notificationsRef, {
        userId: studentId,
        type: notification.type || 'general',
        title: notification.title,
        message: notification.message,
        read: false,
        createdAt: serverTimestamp()
      });

      return { success: true, message: 'Notificación enviada exitosamente' };
    } catch (error) {
      console.error('Error sending notification:', error);
      return { success: false, error: error.message };
    }
  },

  // Obtener estudiantes con filtros avanzados
  async searchStudents(searchTerm, filters = {}) {
    try {
      let studentsQuery = query(
        collection(db, 'users'),
        where('role', '==', 'student')
      );

      const snapshot = await getDocs(studentsQuery);
      let students = [];

      snapshot.forEach(docSnap => {
        const data = docSnap.data();
        students.push({
          id: docSnap.id,
          ...data
        });
      });

      // Aplicar filtros en memoria (Firestore no permite búsquedas de texto complejas)
      if (searchTerm) {
        const term = searchTerm.toLowerCase();
        students = students.filter(student =>
          student.displayName?.toLowerCase().includes(term) ||
          student.email?.toLowerCase().includes(term) ||
          student.phoneNumber?.toLowerCase().includes(term)
        );
      }

      if (filters.status === 'active') {
        students = students.filter(s => s.isActive === true);
      } else if (filters.status === 'inactive') {
        students = students.filter(s => s.isActive === false);
      }

      return { success: true, data: students };
    } catch (error) {
      console.error('Error searching students:', error);
      return { success: false, error: error.message };
    }
  }
};

export default studentService;