// src/components/certificate/Certificate.jsx
import React from 'react';

const Certificate = ({ studentName, courseName, instructor, completionDate, certificateId }) => {
  return (
    <div style={{
      width: '800px',
      height: '600px',
      background: 'linear-gradient(135deg, #fdf6e3 0%, #f5e6ca 100%)',
      border: '20px solid #d4af37',
      padding: '50px',
      textAlign: 'center',
      fontFamily: "'Georgia', serif",
      position: 'relative',
      boxShadow: '0 10px 30px rgba(0,0,0,0.2)'
    }}>
      {/* Encabezado */}
      <div style={{ marginBottom: '40px' }}>
        <div style={{ fontSize: '48px', color: '#8b4513', fontWeight: 'bold', marginBottom: '10px' }}>
          🏆 PYTRAINING
        </div>
        <div style={{ fontSize: '24px', color: '#654321', fontStyle: 'italic' }}>
          Certificado de Finalización
        </div>
      </div>

      {/* Contenido principal */}
      <div style={{ marginBottom: '40px' }}>
        <div style={{ fontSize: '20px', color: '#555', marginBottom: '30px' }}>
          Se otorga el presente certificado a:
        </div>
        <div style={{
          fontSize: '36px',
          color: '#8b4513',
          fontWeight: 'bold',
          marginBottom: '30px',
          borderBottom: '2px solid #d4af37',
          paddingBottom: '15px',
          display: 'inline-block'
        }}>
          {studentName}
        </div>
        <div style={{ fontSize: '20px', color: '#555', marginBottom: '20px' }}>
          Por haber completado satisfactoriamente el curso:
        </div>
        <div style={{
          fontSize: '28px',
          color: '#8b4513',
          fontWeight: 'bold',
          marginBottom: '20px',
          fontStyle: 'italic'
        }}>
          "{courseName}"
        </div>
        <div style={{ fontSize: '18px', color: '#666', marginBottom: '10px' }}>
          Instructor: {instructor}
        </div>
      </div>

      {/* Fecha y firma */}
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '50px' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ borderTop: '1px solid #8b4513', width: '200px', margin: '0 auto 10px' }}></div>
          <div style={{ fontSize: '16px', color: '#555' }}>Fecha de Completación</div>
          <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#8b4513' }}>
            {new Date(completionDate).toLocaleDateString('es-PY', {
              day: '2-digit',
              month: 'long',
              year: 'numeric'
            })}
          </div>
        </div>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '24px', color: '#8b4513', marginBottom: '5px' }}>✍️</div>
          <div style={{ borderTop: '1px solid #8b4513', width: '200px', margin: '0 auto 10px' }}></div>
          <div style={{ fontSize: '16px', color: '#555' }}>Director Académico</div>
          <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#8b4513' }}>PYTRAINING</div>
        </div>
      </div>

      {/* ID del certificado */}
      <div style={{
        position: 'absolute',
        bottom: '20px',
        left: '0',
        right: '0',
        fontSize: '12px',
        color: '#999',
        fontFamily: 'monospace'
      }}>
        ID: {certificateId}
      </div>

      {/* Sello */}
      <div style={{
        position: 'absolute',
        top: '50px',
        right: '50px',
        width: '120px',
        height: '120px',
        border: '2px solid #d4af37',
        borderRadius: '50%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'radial-gradient(circle, #fff8e1 0%, #ffecb3 100%)',
        transform: 'rotate(15deg)'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '14px', fontWeight: 'bold', color: '#8b4513' }}>CERTIFICADO</div>
          <div style={{ fontSize: '12px', color: '#654321' }}>VÁLIDO</div>
          <div style={{ fontSize: '10px', color: '#654321' }}>PYTRAINING</div>
        </div>
      </div>
    </div>
  );
};

export default Certificate;