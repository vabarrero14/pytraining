// src/pages/admin/Payments/index.jsx - VERSIÓN CON SELECTINPUT
import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../../hooks/useAuth';
import { db } from '../../../api/firebase';
import SelectInput from '../../../components/common/Form/SelectInput'; // <-- NUEVO
import { 
  collection, 
  getDocs, 
  addDoc, 
  query, 
  where,
  orderBy,
  doc,
  updateDoc,
  serverTimestamp,
  getDoc,
  setDoc
} from 'firebase/firestore';

const Payments = () => {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const [payments, setPayments] = useState([]);
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  
  // Form state
  const [formData, setFormData] = useState({
    userId: '',
    courseId: '',
    amount: '',
    method: 'transferencia',
    reference: '',
    status: 'paid'
  });
  const [formErrors, setFormErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [selectedCourse, setSelectedCourse] = useState(null);

  // Opciones para SelectInput
  const paymentMethodOptions = [
    { value: 'transferencia', label: '🏦 Transferencia Bancaria' },
    { value: 'efectivo', label: '💵 Efectivo' },
    { value: 'tarjeta', label: '💳 Tarjeta de Crédito/Débito' }
  ];

  const paymentStatusOptions = [
    { value: 'paid', label: '✅ Pagado (habilitará el curso automáticamente)' },
    { value: 'pending', label: '⏳ Pendiente (curso no habilitado)' },
    { value: 'rejected', label: '❌ Rechazado' }
  ];

  // Cargar datos iniciales
  useEffect(() => {
    const loadData = async () => {
      try {
        console.log('📥 Cargando datos para sistema de pagos...');
        
        // Cargar estudiantes
        const usersQuery = query(collection(db, 'users'), where('role', '==', 'student'));
        const usersSnapshot = await getDocs(usersQuery);
        const studentsData = [];
        usersSnapshot.forEach(doc => {
          studentsData.push({ 
            id: doc.id, 
            ...doc.data(),
            displayText: `${doc.data().displayName || 'Sin nombre'} (${doc.data().email})`
          });
        });
        console.log('👥 Estudiantes cargados:', studentsData.length);
        setStudents(studentsData);

        // Cargar cursos
        const coursesQuery = query(collection(db, 'courses'), where('isActive', '==', true));
        const coursesSnapshot = await getDocs(coursesQuery);
        const coursesData = [];
        coursesSnapshot.forEach(doc => {
          coursesData.push({ 
            id: doc.id, 
            ...doc.data(),
            displayText: `${doc.data().title} - ${formatPrice(doc.data().price)}`
          });
        });
        console.log('📚 Cursos cargados:', coursesData.length);
        setCourses(coursesData);

        // Cargar pagos
        const paymentsQuery = query(collection(db, 'payments'), orderBy('createdAt', 'desc'));
        const paymentsSnapshot = await getDocs(paymentsQuery);
        const paymentsData = [];
        paymentsSnapshot.forEach(doc => {
          const data = doc.data();
          paymentsData.push({ 
            id: doc.id, 
            ...data,
            // Asegurar que las fechas sean manejables
            createdAt: data.createdAt || serverTimestamp(),
            confirmedAt: data.confirmedAt || null
          });
        });
        console.log('💳 Pagos cargados:', paymentsData.length);
        setPayments(paymentsData);

        setLoading(false);
        console.log('✅ Datos cargados exitosamente');
        
      } catch (error) {
        console.error('❌ Error cargando datos:', error);
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const formatPrice = (price) => {
    if (!price) return '0 Gs.';
    return new Intl.NumberFormat('es-PY').format(price) + ' Gs.';
  };

  const formatDate = (timestamp) => {
    if (!timestamp) return 'N/A';
    try {
      const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
      return new Intl.DateTimeFormat('es-PY', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      }).format(date);
    } catch (error) {
      console.warn('Error formateando fecha:', timestamp);
      return 'Fecha inválida';
    }
  };

  const getStatusBadge = (status) => {
    const styles = {
      paid: { background: '#d1fae5', color: '#065f46', label: 'Pagado' },
      pending: { background: '#fef3c7', color: '#92400e', label: 'Pendiente' },
      rejected: { background: '#fecaca', color: '#dc2626', label: 'Rechazado' }
    };
    const style = styles[status] || styles.pending;
    
    return (
      <span style={{
        padding: '0.25rem 0.75rem',
        borderRadius: '12px',
        fontSize: '0.75rem',
        fontWeight: '500',
        background: style.background,
        color: style.color,
        display: 'inline-block'
      }}>
        {style.label}
      </span>
    );
  };

  const getMethodBadge = (method) => {
    const styles = {
      transferencia: { background: '#dbeafe', color: '#1e40af', label: 'Transferencia' },
      efectivo: { background: '#f0f9ff', color: '#0c4a6e', label: 'Efectivo' },
      tarjeta: { background: '#fdf2f8', color: '#9d174d', label: 'Tarjeta' }
    };
    const style = styles[method] || styles.transferencia;
    
    return (
      <span style={{
        padding: '0.25rem 0.5rem',
        borderRadius: '6px',
        fontSize: '0.75rem',
        fontWeight: '500',
        background: style.background,
        color: style.color,
        display: 'inline-block'
      }}>
        {style.label}
      </span>
    );
  };

  const handleStudentChange = (e) => {
    const userId = e.target.value;
    const student = students.find(s => s.id === userId);
    
    setFormData(prev => ({
      ...prev,
      userId
    }));
    
    setSelectedStudent(student);
    
    if (formErrors.userId) {
      setFormErrors(prev => ({ ...prev, userId: '' }));
    }
  };

  const handleCourseChange = (e) => {
    const courseId = e.target.value;
    const course = courses.find(c => c.id === courseId);
    
    setFormData(prev => ({
      ...prev,
      courseId,
      amount: course ? course.price : ''
    }));
    
    setSelectedCourse(course);
    
    if (formErrors.courseId) {
      setFormErrors(prev => ({ ...prev, courseId: '' }));
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Limpiar error
    if (formErrors[name]) {
      setFormErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const errors = {};
    
    if (!formData.userId) errors.userId = 'Selecciona un estudiante';
    if (!formData.courseId) errors.courseId = 'Selecciona un curso';
    if (!formData.amount || formData.amount <= 0) errors.amount = 'Ingresa un monto válido';
    if (!formData.reference || formData.reference.trim() === '') errors.reference = 'Ingresa una referencia';
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      console.log('❌ Validación fallida:', formErrors);
      return;
    }
    
    setSubmitting(true);
    console.log('📤 Enviando formulario de pago...');
    
    try {
      // Obtener datos del estudiante
      const studentDoc = await getDoc(doc(db, 'users', formData.userId));
      const studentData = studentDoc.data();
      
      // Obtener datos del curso
      const courseDoc = await getDoc(doc(db, 'courses', formData.courseId));
      const courseData = courseDoc.data();
      
      // Crear documento de pago
      const paymentData = {
        userId: formData.userId,
        courseId: formData.courseId,
        studentName: studentData.displayName || studentData.email,
        studentEmail: studentData.email,
        courseName: courseData.title,
        amount: Number(formData.amount),
        method: formData.method,
        reference: formData.reference.trim(),
        status: formData.status,
        confirmedBy: currentUser.uid,
        confirmedByEmail: currentUser.email,
        confirmedAt: serverTimestamp(),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      };
      
      console.log('💾 Guardando pago:', paymentData);
      
      // Guardar en Firestore
      const paymentRef = await addDoc(collection(db, 'payments'), paymentData);
      const paymentId = paymentRef.id;
      
      console.log('✅ Pago guardado con ID:', paymentId);
      
      // Si el pago está como "pagado", actualizar la inscripción
      if (formData.status === 'paid') {
        console.log('🔓 Actualizando inscripción por pago confirmado...');
        const enrollmentId = `${formData.userId}_${formData.courseId}`;
        const enrollmentRef = doc(db, 'enrollments', enrollmentId);
        
        try {
          // Verificar si ya existe una inscripción
          const enrollmentSnap = await getDoc(enrollmentRef);
          
          if (enrollmentSnap.exists()) {
            // Actualizar inscripción existente
            await updateDoc(enrollmentRef, {
              status: 'active',
              updatedAt: serverTimestamp()
            });
            console.log('✅ Inscripción actualizada a activa');
          } else {
            // Crear nueva inscripción activa
            await setDoc(enrollmentRef, {
              id: enrollmentId,
              userId: formData.userId,
              courseId: formData.courseId,
              status: 'active',
              enrolledAt: serverTimestamp(),
              progress: 0,
              completedAt: null,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp()
            });
            console.log('✅ Nueva inscripción creada');
          }
        } catch (error) {
          console.warn('⚠️ Error actualizando inscripción:', error);
          // Continuar aunque falle la actualización de inscripción
        }
      }
      
      // Actualizar lista de pagos localmente
      const newPayment = {
        id: paymentId,
        ...paymentData
      };
      
      setPayments(prev => [newPayment, ...prev]);
      
      // Resetear formulario
      setFormData({
        userId: '',
        courseId: '',
        amount: '',
        method: 'transferencia',
        reference: '',
        status: 'paid'
      });
      
      setSelectedStudent(null);
      setSelectedCourse(null);
      setFormErrors({});
      
      // Cerrar formulario
      setShowForm(false);
      
      // Mostrar mensaje de éxito
      alert(`✅ Pago registrado exitosamente!\nID: ${paymentId}\nEstudiante: ${studentData.displayName || studentData.email}\nCurso: ${courseData.title}\nMonto: ${formatPrice(formData.amount)}`);
      
      console.log('🎉 Proceso de pago completado exitosamente');
      
    } catch (error) {
      console.error('❌ Error registrando pago:', error);
      alert(`❌ Error al registrar el pago:\n${error.message}`);
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateStatus = async (paymentId, newStatus) => {
    if (!window.confirm(`¿Cambiar estado del pago a "${newStatus}"?`)) return;
    
    try {
      // Buscar el documento de pago por ID
      const paymentRef = doc(db, 'payments', paymentId);
      const paymentDoc = await getDoc(paymentRef);
      
      if (paymentDoc.exists()) {
        await updateDoc(paymentRef, {
          status: newStatus,
          updatedAt: serverTimestamp()
        });
        
        console.log(`✅ Estado del pago ${paymentId} actualizado a ${newStatus}`);
        
        // Actualizar estado en la lista local
        setPayments(prev => prev.map(p => 
          p.id === paymentId ? { ...p, status: newStatus } : p
        ));
        
        // Si se marca como pagado, actualizar inscripción
        if (newStatus === 'paid') {
          const payment = payments.find(p => p.id === paymentId);
          if (payment) {
            const enrollmentId = `${payment.userId}_${payment.courseId}`;
            const enrollmentRef = doc(db, 'enrollments', enrollmentId);
            
            try {
              const enrollmentSnap = await getDoc(enrollmentRef);
              if (enrollmentSnap.exists()) {
                await updateDoc(enrollmentRef, {
                  status: 'active',
                  updatedAt: serverTimestamp()
                });
                console.log('✅ Inscripción activada por cambio de estado');
              }
            } catch (error) {
              console.warn('⚠️ Error actualizando inscripción:', error);
            }
          }
        }
        
        alert('✅ Estado actualizado exitosamente');
      } else {
        alert('❌ No se encontró el pago');
      }
    } catch (error) {
      console.error('❌ Error actualizando estado:', error);
      alert('❌ Error al actualizar estado: ' + error.message);
    }
  };

  const handleDeletePayment = async (paymentId) => {
    if (!window.confirm('¿Estás seguro de eliminar este pago? Esta acción no se puede deshacer.')) {
      return;
    }
    
    try {
      // Nota: En producción, deberíamos usar soft delete (cambiar estado a "deleted")
      // Pero para desarrollo, lo mantenemos simple
      alert('⚠️ En producción, implementarías soft delete aquí.');
      console.log('Pago marcado para eliminación:', paymentId);
    } catch (error) {
      console.error('Error eliminando pago:', error);
      alert('Error al eliminar pago');
    }
  };

  if (loading) {
    return (
      <div style={{ 
        padding: '3rem',
        textAlign: 'center',
        background: '#f8fafc',
        minHeight: '100vh'
      }}>
        <div style={{
          width: '50px',
          height: '50px',
          border: '4px solid #e2e8f0',
          borderTop: '4px solid #3b82f6',
          borderRadius: '50%',
          margin: '0 auto 1rem',
          animation: 'spin 1s linear infinite'
        }}></div>
        <p style={{ color: '#64748b' }}>Cargando sistema de pagos...</p>
        <style>{`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  return (
    <div style={{ 
      minHeight: '100vh', 
      background: '#f8fafc',
      fontFamily: "'Inter', 'Segoe UI', sans-serif"
    }}>
      {/* Header */}
      <header style={{
        background: 'white',
        boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
        padding: '1rem 2rem'
      }}>
        <div style={{
          maxWidth: '1400px',
          margin: '0 auto',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <div>
            <h1 style={{ margin: 0, fontSize: '1.5rem', color: '#1e293b' }}>
              💳 Sistema de Pagos Manuales
            </h1>
            <p style={{ margin: '0.25rem 0 0 0', color: '#64748b', fontSize: '0.875rem' }}>
              Registro y gestión de pagos - PYTRAINING
            </p>
          </div>
          <div style={{ display: 'flex', gap: '1rem' }}>
            <Link 
              to="/admin"
              style={{
                padding: '0.5rem 1rem',
                background: 'none',
                border: '1px solid #e2e8f0',
                borderRadius: '6px',
                textDecoration: 'none',
                color: '#64748b',
                fontSize: '0.875rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem'
              }}
            >
              ← Volver al Dashboard
            </Link>
            {!showForm && (
              <button
                onClick={() => setShowForm(true)}
                style={{
                  padding: '0.5rem 1.5rem',
                  background: '#10b981',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontWeight: '500',
                  fontSize: '0.875rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem'
                }}
              >
                <span>+</span> Registrar Nuevo Pago
              </button>
            )}
          </div>
        </div>
      </header>

      <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '2rem' }}>
        {/* Formulario de Registro de Pago */}
        {showForm && (
          <div style={{
            background: 'white',
            borderRadius: '12px',
            padding: '2rem',
            boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
            marginBottom: '2rem',
            animation: 'slideDown 0.3s ease'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <div>
                <h2 style={{ margin: 0, color: '#1e293b' }}>📝 Registrar Nuevo Pago</h2>
                <p style={{ margin: '0.25rem 0 0 0', color: '#64748b', fontSize: '0.875rem' }}>
                  Completa todos los campos obligatorios (*)
                </p>
              </div>
              <button
                onClick={() => {
                  setShowForm(false);
                  setFormErrors({});
                }}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#64748b',
                  cursor: 'pointer',
                  fontSize: '1.5rem',
                  padding: '0.5rem',
                  borderRadius: '50%',
                  width: '40px',
                  height: '40px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
                onMouseEnter={(e) => e.currentTarget.style.background = '#f1f5f9'}
                onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
              >
                ×
              </button>
            </div>
            
            <form onSubmit={handleSubmit}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
                {/* Estudiante */}
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: '#374151' }}>
                    Estudiante *
                  </label>
                  <select
                    name="userId"
                    value={formData.userId}
                    onChange={handleStudentChange}
                    style={{
                      width: '100%',
                      padding: '0.75rem',
                      border: `1px solid ${formErrors.userId ? '#ef4444' : '#d1d5db'}`,
                      borderRadius: '8px',
                      fontSize: '1rem',
                      background: 'white',
                      cursor: 'pointer',
                      transition: 'border-color 0.2s'
                    }}
                    onFocus={(e) => e.target.style.borderColor = '#3b82f6'}
                    onBlur={(e) => e.target.style.borderColor = formErrors.userId ? '#ef4444' : '#d1d5db'}
                  >
                    <option value="">Seleccionar estudiante...</option>
                    {students.map(student => (
                      <option key={student.id} value={student.id}>
                        {student.displayText}
                      </option>
                    ))}
                  </select>
                  {selectedStudent && (
                    <div style={{
                      marginTop: '0.5rem',
                      padding: '0.75rem',
                      background: '#f0f9ff',
                      borderRadius: '6px',
                      border: '1px solid #bae6fd'
                    }}>
                      <p style={{ margin: 0, fontSize: '0.875rem', color: '#0369a1' }}>
                        <strong>Seleccionado:</strong> {selectedStudent.displayText}
                      </p>
                    </div>
                  )}
                  {formErrors.userId && (
                    <p style={{ color: '#ef4444', fontSize: '0.875rem', marginTop: '0.25rem' }}>
                      ⚠️ {formErrors.userId}
                    </p>
                  )}
                </div>

                {/* Curso */}
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: '#374151' }}>
                    Curso *
                  </label>
                  <select
                    name="courseId"
                    value={formData.courseId}
                    onChange={handleCourseChange}
                    style={{
                      width: '100%',
                      padding: '0.75rem',
                      border: `1px solid ${formErrors.courseId ? '#ef4444' : '#d1d5db'}`,
                      borderRadius: '8px',
                      fontSize: '1rem',
                      background: 'white',
                      cursor: 'pointer',
                      transition: 'border-color 0.2s'
                    }}
                    onFocus={(e) => e.target.style.borderColor = '#3b82f6'}
                    onBlur={(e) => e.target.style.borderColor = formErrors.courseId ? '#ef4444' : '#d1d5db'}
                  >
                    <option value="">Seleccionar curso...</option>
                    {courses.map(course => (
                      <option key={course.id} value={course.id}>
                        {course.displayText}
                      </option>
                    ))}
                  </select>
                  {selectedCourse && (
                    <div style={{
                      marginTop: '0.5rem',
                      padding: '0.75rem',
                      background: '#f0f9ff',
                      borderRadius: '6px',
                      border: '1px solid #bae6fd'
                    }}>
                      <p style={{ margin: 0, fontSize: '0.875rem', color: '#0369a1' }}>
                        <strong>Seleccionado:</strong> {selectedCourse.title}<br/>
                        <strong>Precio:</strong> {formatPrice(selectedCourse.price)}
                      </p>
                    </div>
                  )}
                  {formErrors.courseId && (
                    <p style={{ color: '#ef4444', fontSize: '0.875rem', marginTop: '0.25rem' }}>
                      ⚠️ {formErrors.courseId}
                    </p>
                  )}
                </div>

                {/* Monto */}
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: '#374151' }}>
                    Monto (Guaraníes) *
                  </label>
                  <input
                    type="number"
                    name="amount"
                    value={formData.amount}
                    onChange={handleInputChange}
                    placeholder="Ej: 100000"
                    style={{
                      width: '100%',
                      padding: '0.75rem',
                      border: `1px solid ${formErrors.amount ? '#ef4444' : '#d1d5db'}`,
                      borderRadius: '8px',
                      fontSize: '1rem',
                      transition: 'border-color 0.2s'
                    }}
                    onFocus={(e) => e.target.style.borderColor = '#3b82f6'}
                    onBlur={(e) => e.target.style.borderColor = formErrors.amount ? '#ef4444' : '#d1d5db'}
                  />
                  {formErrors.amount && (
                    <p style={{ color: '#ef4444', fontSize: '0.875rem', marginTop: '0.25rem' }}>
                      ⚠️ {formErrors.amount}
                    </p>
                  )}
                  {formData.amount && (
                    <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.875rem', color: '#059669', fontWeight: '500' }}>
                      💰 {formatPrice(formData.amount)}
                    </p>
                  )}
                </div>

                {/* Método de Pago - USANDO SELECTINPUT */}
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: '#374151' }}>
                    Método de Pago
                  </label>
                  <SelectInput
                    name="method"
                    value={formData.method}
                    onChange={handleInputChange}
                    options={paymentMethodOptions}
                    placeholder="Seleccionar método de pago..."
                    required
                  />
                </div>

                {/* Referencia */}
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: '#374151' }}>
                    Referencia / Comprobante *
                  </label>
                  <input
                    type="text"
                    name="reference"
                    value={formData.reference}
                    onChange={handleInputChange}
                    placeholder="Nº de transferencia, recibo, comprobante, etc."
                    style={{
                      width: '100%',
                      padding: '0.75rem',
                      border: `1px solid ${formErrors.reference ? '#ef4444' : '#d1d5db'}`,
                      borderRadius: '8px',
                      fontSize: '1rem',
                      transition: 'border-color 0.2s'
                    }}
                    onFocus={(e) => e.target.style.borderColor = '#3b82f6'}
                    onBlur={(e) => e.target.style.borderColor = formErrors.reference ? '#ef4444' : '#d1d5db'}
                  />
                  {formErrors.reference && (
                    <p style={{ color: '#ef4444', fontSize: '0.875rem', marginTop: '0.25rem' }}>
                      ⚠️ {formErrors.reference}
                    </p>
                  )}
                </div>

                {/* Estado del Pago - USANDO SELECTINPUT */}
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: '#374151' }}>
                    Estado del Pago
                  </label>
                  <SelectInput
                    name="status"
                    value={formData.status}
                    onChange={handleInputChange}
                    options={paymentStatusOptions}
                    placeholder="Seleccionar estado del pago..."
                    required
                  />
                </div>
              </div>

              {/* Información adicional */}
              <div style={{
                background: '#f0f9ff',
                padding: '1rem',
                borderRadius: '8px',
                marginBottom: '1.5rem',
                border: '1px solid #bae6fd'
              }}>
                <p style={{ margin: 0, fontSize: '0.875rem', color: '#0369a1' }}>
                  💡 <strong>Nota:</strong> Si el estado se marca como "Pagado", el estudiante recibirá acceso inmediato al curso seleccionado.
                </p>
              </div>

              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    setFormErrors({});
                  }}
                  style={{
                    padding: '0.75rem 1.5rem',
                    background: 'none',
                    border: '1px solid #d1d5db',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    color: '#374151',
                    fontSize: '1rem',
                    fontWeight: '500',
                    transition: 'all 0.2s'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = '#f8fafc';
                    e.currentTarget.style.borderColor = '#94a3b8';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'none';
                    e.currentTarget.style.borderColor = '#d1d5db';
                  }}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  style={{
                    padding: '0.75rem 2rem',
                    background: submitting ? '#94a3b8' : '#10b981',
                    color: 'white',
                    border: 'none',
                    borderRadius: '8px',
                    cursor: submitting ? 'not-allowed' : 'pointer',
                    fontSize: '1rem',
                    fontWeight: '500',
                    transition: 'all 0.2s',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem'
                  }}
                  onMouseEnter={(e) => {
                    if (!submitting) {
                      e.currentTarget.style.background = '#059669';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!submitting) {
                      e.currentTarget.style.background = '#10b981';
                    }
                  }}
                >
                  {submitting ? (
                    <>
                      <div style={{
                        width: '16px',
                        height: '16px',
                        border: '2px solid rgba(255,255,255,0.3)',
                        borderTop: '2px solid white',
                        borderRadius: '50%',
                        animation: 'spin 1s linear infinite'
                      }}></div>
                      Registrando...
                    </>
                  ) : (
                    '💾 Registrar Pago'
                  )}
                </button>
              </div>
            </form>
            <style>{`
              @keyframes spin {
                0% { transform: rotate(0deg); }
                100% { transform: rotate(360deg); }
              }
              @keyframes slideDown {
                from { opacity: 0; transform: translateY(-10px); }
                to { opacity: 1; transform: translateY(0); }
              }
            `}</style>
          </div>
        )}

        {/* Lista de Pagos */}
        <div style={{
          background: 'white',
          borderRadius: '12px',
          overflow: 'hidden',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
        }}>
          <div style={{
            padding: '1.5rem',
            borderBottom: '1px solid #e2e8f0',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            color: 'white'
          }}>
            <div>
              <h2 style={{ margin: 0, fontSize: '1.5rem' }}>
                Historial de Pagos
              </h2>
              <p style={{ margin: '0.25rem 0 0 0', opacity: 0.9, fontSize: '0.875rem' }}>
                Total: {payments.length} pagos registrados
              </p>
            </div>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button
                onClick={() => window.print()}
                style={{
                  padding: '0.5rem 1rem',
                  background: 'rgba(255,255,255,0.1)',
                  border: '1px solid rgba(255,255,255,0.2)',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '0.875rem',
                  color: 'white',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem'
                }}
              >
                📄 Imprimir
              </button>
              <button
                onClick={() => setShowForm(true)}
                style={{
                  padding: '0.5rem 1rem',
                  background: 'white',
                  color: '#764ba2',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '0.875rem',
                  fontWeight: '500',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem'
                }}
              >
                + Nuevo Pago
              </button>
            </div>
          </div>

          {payments.length > 0 ? (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ background: '#f8fafc' }}>
                    <th style={{ padding: '1rem', textAlign: 'left', color: '#64748b', fontWeight: '500', fontSize: '0.875rem' }}>
                      📅 Fecha
                    </th>
                    <th style={{ padding: '1rem', textAlign: 'left', color: '#64748b', fontWeight: '500', fontSize: '0.875rem' }}>
                      👤 Estudiante
                    </th>
                    <th style={{ padding: '1rem', textAlign: 'left', color: '#64748b', fontWeight: '500', fontSize: '0.875rem' }}>
                      📚 Curso
                    </th>
                    <th style={{ padding: '1rem', textAlign: 'left', color: '#64748b', fontWeight: '500', fontSize: '0.875rem' }}>
                      💰 Monto
                    </th>
                    <th style={{ padding: '1rem', textAlign: 'left', color: '#64748b', fontWeight: '500', fontSize: '0.875rem' }}>
                      🏦 Método
                    </th>
                    <th style={{ padding: '1rem', textAlign: 'left', color: '#64748b', fontWeight: '500', fontSize: '0.875rem' }}>
                      🔖 Referencia
                    </th>
                    <th style={{ padding: '1rem', textAlign: 'left', color: '#64748b', fontWeight: '500', fontSize: '0.875rem' }}>
                      📊 Estado
                    </th>
                    <th style={{ padding: '1rem', textAlign: 'left', color: '#64748b', fontWeight: '500', fontSize: '0.875rem' }}>
                      ⚡ Acciones
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {payments.map((payment, index) => (
                    <tr 
                      key={payment.id} 
                      style={{ 
                        borderBottom: '1px solid #e2e8f0',
                        background: index % 2 === 0 ? 'white' : '#fafafa'
                      }}
                    >
                      <td style={{ padding: '1rem', color: '#64748b', fontSize: '0.875rem' }}>
                        {formatDate(payment.createdAt)}
                      </td>
                      <td style={{ padding: '1rem' }}>
                        <div style={{ fontWeight: '500', color: '#1e293b' }}>
                          {payment.studentName}
                        </div>
                        <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                          {payment.studentEmail}
                        </div>
                      </td>
                      <td style={{ padding: '1rem', color: '#1e293b' }}>
                        {payment.courseName}
                      </td>
                      <td style={{ padding: '1rem', fontWeight: 'bold', color: '#10b981' }}>
                        {formatPrice(payment.amount)}
                      </td>
                      <td style={{ padding: '1rem' }}>
                        {getMethodBadge(payment.method)}
                      </td>
                      <td style={{ padding: '1rem', fontFamily: 'monospace', color: '#64748b', fontSize: '0.875rem' }}>
                        {payment.reference}
                      </td>
                      <td style={{ padding: '1rem' }}>
                        {getStatusBadge(payment.status)}
                      </td>
                      <td style={{ padding: '1rem' }}>
                        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                          {payment.status !== 'paid' && (
                            <button
                              onClick={() => handleUpdateStatus(payment.id, 'paid')}
                              style={{
                                padding: '0.25rem 0.75rem',
                                background: '#d1fae5',
                                color: '#065f46',
                                border: 'none',
                                borderRadius: '4px',
                                cursor: 'pointer',
                                fontSize: '0.75rem',
                                fontWeight: '500',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.25rem'
                              }}
                            >
                              ✅ Pagado
                            </button>
                          )}
                          {payment.status !== 'pending' && (
                            <button
                              onClick={() => handleUpdateStatus(payment.id, 'pending')}
                              style={{
                                padding: '0.25rem 0.75rem',
                                background: '#fef3c7',
                                color: '#92400e',
                                border: 'none',
                                borderRadius: '4px',
                                cursor: 'pointer',
                                fontSize: '0.75rem',
                                fontWeight: '500',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.25rem'
                              }}
                            >
                              ⏳ Pendiente
                            </button>
                          )}
                          {payment.status !== 'rejected' && (
                            <button
                              onClick={() => handleUpdateStatus(payment.id, 'rejected')}
                              style={{
                                padding: '0.25rem 0.75rem',
                                background: '#fecaca',
                                color: '#dc2626',
                                border: 'none',
                                borderRadius: '4px',
                                cursor: 'pointer',
                                fontSize: '0.75rem',
                                fontWeight: '500',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.25rem'
                              }}
                            >
                              ❌ Rechazado
                            </button>
                          )}
                          <button
                            onClick={() => handleDeletePayment(payment.id)}
                            style={{
                              padding: '0.25rem 0.75rem',
                              background: '#f1f5f9',
                              color: '#64748b',
                              border: 'none',
                              borderRadius: '4px',
                              cursor: 'pointer',
                              fontSize: '0.75rem',
                              fontWeight: '500',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '0.25rem'
                            }}
                          >
                            🗑️ Eliminar
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div style={{ 
              padding: '4rem 2rem', 
              textAlign: 'center',
              color: '#94a3b8'
            }}>
              <div style={{ fontSize: '4rem', marginBottom: '1rem', opacity: 0.5 }}>💳</div>
              <h3 style={{ margin: '0 0 0.5rem 0', color: '#64748b' }}>
                No hay pagos registrados aún
              </h3>
              <p style={{ margin: 0, maxWidth: '500px', margin: '0 auto 1.5rem' }}>
                Comienza registrando el primer pago manual para habilitar cursos a los estudiantes.
              </p>
              <button
                onClick={() => setShowForm(true)}
                style={{
                  padding: '0.75rem 2rem',
                  background: '#10b981',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontWeight: '500',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.5rem'
                }}
              >
                + Registrar Primer Pago
              </button>
            </div>
          )}
        </div>

        {/* Resumen */}
        {payments.length > 0 && (
          <div style={{
            marginTop: '2rem',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
            gap: '1rem'
          }}>
            <div style={{
              background: 'white',
              padding: '1.5rem',
              borderRadius: '12px',
              boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
              borderTop: '4px solid #10b981'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem' }}>
                <div style={{
                  width: '40px',
                  height: '40px',
                  background: '#d1fae5',
                  borderRadius: '10px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#065f46',
                  fontSize: '1.25rem'
                }}>
                  💰
                </div>
                <div>
                  <h4 style={{ margin: '0 0 0.25rem 0', color: '#64748b', fontSize: '0.875rem' }}>
                    Total Recaudado
                  </h4>
                  <p style={{ margin: 0, fontSize: '1.5rem', fontWeight: 'bold', color: '#10b981' }}>
                    {formatPrice(payments.reduce((sum, p) => p.status === 'paid' ? sum + (p.amount || 0) : sum, 0))}
                  </p>
                </div>
              </div>
              <p style={{ margin: '0.5rem 0 0 0', fontSize: '0.75rem', color: '#94a3b8' }}>
                Solo pagos confirmados como "Pagado"
              </p>
            </div>
            
            <div style={{
              background: 'white',
              padding: '1.5rem',
              borderRadius: '12px',
              boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
              borderTop: '4px solid #f59e0b'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem' }}>
                <div style={{
                  width: '40px',
                  height: '40px',
                  background: '#fef3c7',
                  borderRadius: '10px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#92400e',
                  fontSize: '1.25rem'
                }}>
                  ⏳
                </div>
                <div>
                  <h4 style={{ margin: '0 0 0.25rem 0', color: '#64748b', fontSize: '0.875rem' }}>
                    Pagos Pendientes
                  </h4>
                  <p style={{ margin: 0, fontSize: '1.5rem', fontWeight: 'bold', color: '#f59e0b' }}>
                    {payments.filter(p => p.status === 'pending').length}
                  </p>
                </div>
              </div>
              <p style={{ margin: '0.5rem 0 0 0', fontSize: '0.75rem', color: '#94a3b8' }}>
                Requieren confirmación
              </p>
            </div>
            
            <div style={{
              background: 'white',
              padding: '1.5rem',
              borderRadius: '12px',
              boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
              borderTop: '4px solid #8b5cf6'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem' }}>
                <div style={{
                  width: '40px',
                  height: '40px',
                  background: '#f3e8ff',
                  borderRadius: '10px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#7c3aed',
                  fontSize: '1.25rem'
                }}>
                  📊
                </div>
                <div>
                  <h4 style={{ margin: '0 0 0.25rem 0', color: '#64748b', fontSize: '0.875rem' }}>
                    Promedio por Pago
                  </h4>
                  <p style={{ margin: 0, fontSize: '1.5rem', fontWeight: 'bold', color: '#8b5cf6' }}>
                    {formatPrice(
                      payments.length > 0 
                        ? payments.reduce((sum, p) => sum + (p.amount || 0), 0) / payments.length 
                        : 0
                    )}
                  </p>
                </div>
              </div>
              <p style={{ margin: '0.5rem 0 0 0', fontSize: '0.75rem', color: '#94a3b8' }}>
                Promedio histórico
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Payments;