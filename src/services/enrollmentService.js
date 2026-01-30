// src/services/enrollmentService.js
import { 
    collection, 
    addDoc, 
    doc, 
    getDoc, 
    updateDoc, 
    query, 
    where, 
    getDocs,
    serverTimestamp 
  } from 'firebase/firestore';
  import { db } from '../api/firebase';
  
  const enrollmentService = {
    // Inscribir a un curso
    async enrollStudent(studentId, courseId) {
      try {
        // Verificar si ya está inscrito
        const existingQuery = query(
          collection(db, 'enrollments'),
          where('studentId', '==', studentId),
          where('courseId', '==', courseId)
        );
        
        const existingSnapshot = await getDocs(existingQuery);
        
        if (!existingSnapshot.empty) {
          return { 
            success: false, 
            error: 'Ya estás inscrito en este curso' 
          };
        }
  
        // Crear nueva inscripción
        const enrollmentData = {
          studentId,
          courseId,
          status: 'active',
          progress: 0,
          enrolledAt: serverTimestamp(),
          lastAccessedAt: serverTimestamp(),
          lessonsCompleted: []
        };
  
        const enrollmentRef = await addDoc(
          collection(db, 'enrollments'), 
          enrollmentData
        );
  
        return { 
          success: true, 
          enrollmentId: enrollmentRef.id,
          message: 'Inscripción exitosa' 
        };
      } catch (error) {
        console.error('Error en enrollStudent:', error);
        return { success: false, error: error.message };
      }
    },
  
    // Obtener inscripciones del estudiante
    async getStudentEnrollments(studentId) {
      try {
        const enrollmentsQuery = query(
          collection(db, 'enrollments'),
          where('studentId', '==', studentId)
        );
        
        const snapshot = await getDocs(enrollmentsQuery);
        const enrollments = [];
        
        for (const doc of snapshot.docs) {
          const enrollment = { id: doc.id, ...doc.data() };
          
          // Obtener información del curso
          const courseRef = doc(db, 'courses', enrollment.courseId);
          const courseSnap = await getDoc(courseRef);
          
          if (courseSnap.exists()) {
            enrollment.course = { id: courseSnap.id, ...courseSnap.data() };
          }
          
          enrollments.push(enrollment);
        }
        
        return { success: true, data: enrollments };
      } catch (error) {
        console.error('Error en getStudentEnrollments:', error);
        return { success: false, error: error.message };
      }
    },
  
    // Actualizar progreso
    async updateProgress(enrollmentId, progress, lessonsCompleted) {
      try {
        const enrollmentRef = doc(db, 'enrollments', enrollmentId);
        
        await updateDoc(enrollmentRef, {
          progress,
          lessonsCompleted,
          lastAccessedAt: serverTimestamp()
        });
        
        return { success: true };
      } catch (error) {
        console.error('Error en updateProgress:', error);
        return { success: false, error: error.message };
      }
    }
  };
  
  export default enrollmentService;