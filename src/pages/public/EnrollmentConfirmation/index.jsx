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
  
  // Exportación NAMED (necesitas importarla como { enrollmentService })
  export const enrollmentService = {
    // Inscribir a un curso
    async enrollStudent(studentId, courseId) {
      try {
        console.log('🔄 Inscribiendo estudiante:', { studentId, courseId });
        
        // Verificar si ya está inscrito
        const existingQuery = query(
          collection(db, 'enrollments'),
          where('studentId', '==', studentId),
          where('courseId', '==', courseId)
        );
        
        const existingSnapshot = await getDocs(existingQuery);
        
        if (!existingSnapshot.empty) {
          console.log('⚠️ Estudiante ya inscrito en este curso');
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
  
        console.log('✅ Inscripción exitosa, ID:', enrollmentRef.id);
        return { 
          success: true, 
          enrollmentId: enrollmentRef.id,
          message: 'Inscripción exitosa' 
        };
      } catch (error) {
        console.error('❌ Error en enrollStudent:', error);
        return { success: false, error: error.message };
      }
    },
  
    // Obtener inscripciones del estudiante
    async getStudentEnrollments(studentId) {
      try {
        console.log('🔄 Obteniendo inscripciones para estudiante:', studentId);
        
        const enrollmentsQuery = query(
          collection(db, 'enrollments'),
          where('studentId', '==', studentId)
        );
        
        const snapshot = await getDocs(enrollmentsQuery);
        console.log('📊 Enrollments encontrados:', snapshot.size);
        
        const enrollments = [];
        
        for (const docSnap of snapshot.docs) {
          const enrollment = { 
            id: docSnap.id, 
            ...docSnap.data(),
            // Convertir timestamps si existen
            enrolledAt: docSnap.data().enrolledAt?.toDate?.() || docSnap.data().enrolledAt,
            lastAccessedAt: docSnap.data().lastAccessedAt?.toDate?.() || docSnap.data().lastAccessedAt
          };
          
          // Obtener información del curso
          if (enrollment.courseId) {
            try {
              const courseRef = doc(db, 'courses', enrollment.courseId);
              const courseSnap = await getDoc(courseRef);
              
              if (courseSnap.exists()) {
                enrollment.course = { 
                  id: courseSnap.id, 
                  ...courseSnap.data() 
                };
              }
            } catch (courseError) {
              console.error('Error obteniendo curso:', courseError);
              enrollment.course = null;
            }
          }
          
          enrollments.push(enrollment);
        }
        
        console.log('✅ Enrollments procesados:', enrollments.length);
        return { success: true, data: enrollments };
      } catch (error) {
        console.error('❌ Error en getStudentEnrollments:', error);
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
        console.error('❌ Error en updateProgress:', error);
        return { success: false, error: error.message };
      }
    },
  
    // Obtener inscripción específica
    async getEnrollment(studentId, courseId) {
      try {
        const enrollmentQuery = query(
          collection(db, 'enrollments'),
          where('studentId', '==', studentId),
          where('courseId', '==', courseId)
        );
        
        const snapshot = await getDocs(enrollmentQuery);
        
        if (snapshot.empty) {
          return { success: false, error: 'No inscrito' };
        }
        
        const docSnap = snapshot.docs[0];
        const enrollment = { 
          id: docSnap.id, 
          ...docSnap.data() 
        };
        
        return { success: true, data: enrollment };
      } catch (error) {
        console.error('❌ Error en getEnrollment:', error);
        return { success: false, error: error.message };
      }
    }
  };
  
  // También puedes exportar como default (opcional)
  export default enrollmentService;