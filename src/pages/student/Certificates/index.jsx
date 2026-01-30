// src/pages/student/Certificates/index.jsx
import React, { useState, useEffect } from 'react';
import { useAuth } from '../../../hooks/useAuth';
import { studentService } from '../../../services/studentService';
import { courseService } from '../../../services/courseService';
import Loading from '../../../components/common/Loading';
import Certificate from '../../../components/certificates/Certificate';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

const Certificates = () => {
  const { currentUser } = useAuth();
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedCertificate, setSelectedCertificate] = useState(null);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    loadCertificates();
  }, []);

  const loadCertificates = async () => {
    setLoading(true);
    try {
      // 1. Obtener inscripciones completadas del estudiante
      const enrollmentsResult = await studentService.getStudentEnrollments(currentUser.uid);
      
      if (enrollmentsResult.success) {
        const completedEnrollments = enrollmentsResult.data.filter(
          enrollment => enrollment.status === 'completed' || enrollment.progress === 100
        );

        // 2. Obtener información de cada curso completado
        const certificatesData = await Promise.all(
          completedEnrollments.map(async (enrollment) => {
            const courseResult = await courseService.getCourseById(enrollment.courseId || enrollment.course?.id);
            
            if (courseResult.success) {
              return {
                id: `CERT-${enrollment.id}-${Date.now()}`,
                enrollmentId: enrollment.id,
                courseId: enrollment.courseId || enrollment.course?.id,
                courseName: courseResult.data.title,
                instructor: courseResult.data.instructor || 'PYTRAINING',
                completionDate: enrollment.completedAt || enrollment.updatedAt || new Date().toISOString(),
                studentName: currentUser.displayName || currentUser.email.split('@')[0],
                progress: enrollment.progress || 100,
                certificateUrl: enrollment.certificateUrl || null
              };
            }
            return null;
          })
        );

        // Filtrar nulls y ordenar por fecha
        const validCertificates = certificatesData.filter(cert => cert !== null);
        validCertificates.sort((a, b) => new Date(b.completionDate) - new Date(a.completionDate));
        
        setCertificates(validCertificates);
      }
    } catch (err) {
      console.error('Error cargando certificados:', err);
      setError('Error al cargar certificados: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadPDF = async (certificate) => {
    setDownloading(true);
    try {
      const certificateElement = document.getElementById(`certificate-${certificate.id}`);
      
      if (!certificateElement) {
        throw new Error('Elemento del certificado no encontrado');
      }

      // Usar html2canvas para capturar el certificado
      const canvas = await html2canvas(certificateElement, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#fdf6e3'
      });

      // Crear PDF
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'landscape',
        unit: 'mm',
        format: 'a4'
      });

      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      const imgWidth = canvas.width;
      const imgHeight = canvas.height;
      
      const ratio = Math.min(pdfWidth / imgWidth, pdfHeight / imgHeight);
      const imgX = (pdfWidth - imgWidth * ratio) / 2;
      const imgY = 0;

      pdf.addImage(imgData, 'PNG', imgX, imgY, imgWidth * ratio, imgHeight * ratio);
      pdf.save(`Certificado-${certificate.courseName.replace(/\s+/g, '-')}.pdf`);
      
      alert('✅ Certificado descargado exitosamente');
    } catch (err) {
      console.error('Error descargando certificado:', err);
      alert('❌ Error al descargar el certificado: ' + err.message);
    } finally {
      setDownloading(false);
    }
  };

  const handleShareCertificate = (certificate) => {
    const shareText = `¡He completado el curso "${certificate.courseName}" en PYTRAINING! 🎓`;
    const shareUrl = window.location.origin + `/certificado/${certificate.id}`;
    
    if (navigator.share) {
      navigator.share({
        title: 'Mi Certificado - PYTRAINING',
        text: shareText,
        url: shareUrl,
      });
    } else {
      // Copiar al portapapeles
      navigator.clipboard.writeText(`${shareText}\n${shareUrl}`);
      alert('✅ Enlace del certificado copiado al portapapeles');
    }
  };

  const verifyCertificate = (certificateId) => {
    alert(`🔍 ID del certificado para verificación: ${certificateId}\n\nPuedes verificar este certificado en nuestro sistema.`);
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '3rem' }}>
        <Loading size="large" />
        <p style={{ color: '#64748b', marginTop: '1rem' }}>Cargando certificados...</p>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 1rem' }}>
      {/* Encabezado */}
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ margin: '0 0 0.5rem 0', color: '#1e293b' }}>🏆 Mis Certificados</h1>
        <p style={{ color: '#64748b', margin: 0 }}>
          Descarga y comparte tus logros académicos
        </p>
        <p style={{ fontSize: '0.875rem', color: '#94a3b8', marginTop: '0.25rem' }}>
          {certificates.length} certificado{certificates.length !== 1 ? 's' : ''} obtenido{certificates.length !== 1 ? 's' : ''}
        </p>
      </div>

      {/* Mensaje de error */}
      {error && (
        <div style={{
          background: '#fef2f2',
          border: '1px solid #fecaca',
          color: '#dc2626',
          padding: '1rem',
          borderRadius: '8px',
          marginBottom: '1.5rem'
        }}>
          ⚠️ {error}
        </div>
      )}

      {/* Lista de certificados */}
      {certificates.length > 0 ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {certificates.map((certificate) => (
            <div key={certificate.id} style={{
              background: 'white',
              borderRadius: '12px',
              padding: '1.5rem',
              boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
              borderLeft: '4px solid #d4af37'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                <div style={{ flex: 1 }}>
                  <h3 style={{ margin: '0 0 0.5rem 0', color: '#1e293b' }}>
                    {certificate.courseName}
                  </h3>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', fontSize: '0.875rem', color: '#64748b' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                      <span>🧑‍🏫</span>
                      <span>{certificate.instructor}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                      <span>📅</span>
                      <span>Completado: {new Date(certificate.completionDate).toLocaleDateString('es-PY')}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                      <span>✅</span>
                      <span>Progreso: {certificate.progress}%</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Acciones */}
              <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                <button
                  onClick={() => setSelectedCertificate(selectedCertificate?.id === certificate.id ? null : certificate)}
                  style={{
                    padding: '0.5rem 1rem',
                    background: '#fef3c7',
                    color: '#92400e',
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
                  👁️ {selectedCertificate?.id === certificate.id ? 'Ocultar' : 'Ver'} Certificado
                </button>

                <button
                  onClick={() => handleDownloadPDF(certificate)}
                  disabled={downloading}
                  style={{
                    padding: '0.5rem 1rem',
                    background: '#3b82f6',
                    color: 'white',
                    border: 'none',
                    borderRadius: '6px',
                    cursor: downloading ? 'not-allowed' : 'pointer',
                    fontSize: '0.875rem',
                    fontWeight: '500',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    opacity: downloading ? 0.5 : 1
                  }}
                >
                  {downloading ? '⏳ Descargando...' : '📥 Descargar PDF'}
                </button>

                <button
                  onClick={() => handleShareCertificate(certificate)}
                  style={{
                    padding: '0.5rem 1rem',
                    background: '#10b981',
                    color: 'white',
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
                  🔗 Compartir
                </button>

                <button
                  onClick={() => verifyCertificate(certificate.id)}
                  style={{
                    padding: '0.5rem 1rem',
                    background: '#f1f5f9',
                    color: '#475569',
                    border: '1px solid #e2e8f0',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontSize: '0.875rem',
                    fontWeight: '500',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem'
                  }}
                >
                  🔍 Verificar
                </button>
              </div>

              {/* Vista previa del certificado */}
              {selectedCertificate?.id === certificate.id && (
                <div style={{ marginTop: '2rem', textAlign: 'center' }}>
                  <div style={{ marginBottom: '1rem', color: '#64748b' }}>
                    Vista previa del certificado (descarga para versión oficial)
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'center', overflow: 'auto' }}>
                    <div id={`certificate-${certificate.id}`}>
                      <Certificate
                        studentName={certificate.studentName}
                        courseName={certificate.courseName}
                        instructor={certificate.instructor}
                        completionDate={certificate.completionDate}
                        certificateId={certificate.id}
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div style={{
          background: 'white',
          borderRadius: '12px',
          padding: '3rem',
          textAlign: 'center',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
        }}>
          <div style={{ fontSize: '4rem', marginBottom: '1rem', color: '#cbd5e1' }}>🏆</div>
          <h3 style={{ margin: '0 0 0.5rem 0', color: '#64748b' }}>Aún no tienes certificados</h3>
          <p style={{ color: '#94a3b8', marginBottom: '1.5rem' }}>
            Completa un curso al 100% para obtener tu primer certificado.
          </p>
          <Link to="/student/courses" style={{
            padding: '0.75rem 1.5rem',
            background: '#3b82f6',
            color: 'white',
            textDecoration: 'none',
            borderRadius: '8px',
            fontWeight: '500'
          }}>
            📚 Ver mis cursos
          </Link>
        </div>
      )}

      {/* Información */}
      <div style={{
        background: '#f8fafc',
        borderRadius: '12px',
        padding: '1.5rem',
        marginTop: '2rem',
        fontSize: '0.875rem',
        color: '#64748b'
      }}>
        <h4 style={{ margin: '0 0 0.5rem 0', color: '#374151' }}>ℹ️ Información sobre certificados</h4>
        <ul style={{ margin: '0', paddingLeft: '1.5rem' }}>
          <li>Los certificados se generan automáticamente al completar un curso al 100%</li>
          <li>Puedes descargar tu certificado en formato PDF para imprimir</li>
          <li>Comparte tus logros en redes sociales o con empleadores</li>
          <li>Cada certificado tiene un ID único para verificación</li>
        </ul>
      </div>
    </div>
  );
};

export default Certificates;