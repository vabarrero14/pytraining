// setup.mjs - Script para crear la estructura automáticamente
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

// Obtener __dirname en ES Modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const structure = {
  'src/api': [
    'firebase.js',
    'auth.js',
    'firestore.js',
    'storage.js',
    'index.js'
  ],
  'src/assets/images': [],
  'src/assets/icons': [],
  'src/assets/styles': ['global.css'],
  'src/components/common/Button': ['index.jsx', 'Button.module.css'],
  'src/components/common/Card': ['index.jsx', 'Card.module.css'],
  'src/components/common/Modal': ['index.jsx', 'Modal.module.css'],
  'src/components/common/Loading': ['index.jsx', 'Loading.module.css'],
  'src/components/common/Alert': ['index.jsx', 'Alert.module.css'],
  'src/components/common/Form': [
    'TextInput.jsx',
    'SelectInput.jsx',
    'CheckboxInput.jsx'
  ],
  'src/components/layout': ['Layout.jsx'],
  'src/components/layout/Header': ['index.jsx', 'Header.module.css'],
  'src/components/layout/Footer': ['index.jsx', 'Footer.module.css'],
  'src/components/layout/Sidebar': ['index.jsx', 'Sidebar.module.css'],
  'src/components/ui/CourseCard': ['index.jsx', 'CourseCard.module.css'],
  'src/components/ui/LessonCard': ['index.jsx', 'LessonCard.module.css'],
  'src/components/ui/PaymentCard': ['index.jsx', 'PaymentCard.module.css'],
  'src/contexts': ['AuthContext.jsx', 'CourseContext.jsx', 'PaymentContext.jsx'],
  'src/hooks': ['useAuth.js', 'useCourses.js', 'usePayments.js', 'useEvaluations.js'],
  'src/pages/public/LandingPage': ['index.jsx', 'LandingPage.module.css'],
  'src/pages/public/Login': ['index.jsx', 'Login.module.css'],
  'src/pages/public/Register': ['index.jsx', 'Register.module.css'],
  'src/pages/admin/Dashboard': ['index.jsx', 'Dashboard.module.css'],
  'src/pages/admin/Courses': ['index.jsx', 'Courses.module.css'],
  'src/pages/admin/Students': ['index.jsx', 'Students.module.css'],
  'src/pages/admin/Payments': ['index.jsx', 'Payments.module.css'],
  'src/pages/admin/Certificates': ['index.jsx', 'Certificates.module.css'],
  'src/pages/student/Dashboard': ['index.jsx', 'Dashboard.module.css'],
  'src/pages/student/MyCourses': ['index.jsx', 'MyCourses.module.css'],
  'src/pages/student/CourseDetail': ['index.jsx', 'CourseDetail.module.css'],
  'src/pages/student/LessonView': ['index.jsx', 'LessonView.module.css'],
  'src/pages/student/MyCertificates': ['index.jsx', 'MyCertificates.module.css'],
  'src/services': [
    'authService.js',
    'courseService.js',
    'paymentService.js',
    'evaluationService.js',
    'certificateService.js'
  ],
  'src/utils': ['constants.js', 'helpers.js', 'validators.js', 'formatters.js'],
  'src/routes': [
    'AppRoutes.jsx',
    'AdminRoutes.jsx',
    'StudentRoutes.jsx',
    'PublicRoutes.jsx'
  ],
  'src/store': ['authStore.js', 'courseStore.js', 'paymentStore.js']
};

// Función para crear directorio si no existe
const ensureDirExists = (dirPath) => {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
    console.log(`✓ Directorio creado: ${dirPath}`);
    return true;
  }
  return false;
};

// Función para crear archivo con contenido básico
const createFileWithContent = (filePath, fileName) => {
  if (!fs.existsSync(filePath)) {
    let content = '';
    
    // Determinar contenido según tipo de archivo
    if (fileName.endsWith('.jsx')) {
      const componentName = fileName.replace('.jsx', '');
      content = `import React from 'react';\nimport './${fileName.replace('.jsx', '.module.css')}';\n\nexport default function ${componentName}() {\n  return (\n    <div className="${componentName.toLowerCase()}">\n      {/* Contenido */}\n    </div>\n  );\n}\n`;
    } else if (fileName.endsWith('.js')) {
      content = `// ${fileName}\nexport {};\n`;
    } else if (fileName.endsWith('.css')) {
      content = `/* ${fileName} */\n\n.${fileName.replace('.module.css', '').toLowerCase()} {\n  /* Estilos */\n}\n`;
    }
    
    fs.writeFileSync(filePath, content);
    console.log(`  ✓ Archivo creado: ${fileName}`);
  }
};

// Crear estructura
console.log('🏗️ Creando estructura del proyecto PYTRAINING...\n');

Object.entries(structure).forEach(([dir, files]) => {
  const dirPath = path.join(process.cwd(), dir);
  ensureDirExists(dirPath);
  
  files.forEach(file => {
    const filePath = path.join(dirPath, file);
    createFileWithContent(filePath, file);
  });
});

// Crear archivos especiales con contenido específico
console.log('\n📝 Creando archivos especiales...');

// Crear App.jsx
const appJsxPath = path.join(process.cwd(), 'src', 'App.jsx');
if (!fs.existsSync(appJsxPath)) {
  const appContent = `import { BrowserRouter as Router } from 'react-router-dom';\nimport { AuthProvider } from './contexts/AuthContext';\nimport AppRoutes from './routes/AppRoutes';\nimport './assets/styles/global.css';\n\nfunction App() {\n  return (\n    <Router>\n      <AuthProvider>\n        <AppRoutes />\n      </AuthProvider>\n    </Router>\n  );\n}\n\nexport default App;\n`;
  fs.writeFileSync(appJsxPath, appContent);
  console.log('✓ src/App.jsx creado');
}

// Crear main.jsx
const mainJsxPath = path.join(process.cwd(), 'src', 'main.jsx');
if (!fs.existsSync(mainJsxPath)) {
  const mainContent = `import React from 'react';\nimport ReactDOM from 'react-dom/client';\nimport App from './App';\n\nReactDOM.createRoot(document.getElementById('root')).render(\n  <React.StrictMode>\n    <App />\n  </React.StrictMode>\n);\n`;
  fs.writeFileSync(mainJsxPath, mainContent);
  console.log('✓ src/main.jsx creado');
}

// Crear index.html si no existe
const indexPath = path.join(process.cwd(), 'index.html');
if (!fs.existsSync(indexPath)) {
  const indexContent = `<!doctype html>\n<html lang="es">\n  <head>\n    <meta charset="UTF-8" />\n    <link rel="icon" type="image/svg+xml" href="/vite.svg" />\n    <meta name="viewport" content="width=device-width, initial-scale=1.0" />\n    <title>PYTRAINING - Paraguay Training</title>\n    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">\n  </head>\n  <body>\n    <div id="root"></div>\n    <script type="module" src="/src/main.jsx"></script>\n  </body>\n</html>\n`;
  fs.writeFileSync(indexPath, indexContent);
  console.log('✓ index.html creado');
}

console.log('\n✨ Estructura completada!');
console.log('\n🚀 Para continuar:');
console.log('1. npm install firebase react-router-dom');
console.log('2. Copia el contenido de firebase.js en src/api/');
console.log('3. npm run dev');