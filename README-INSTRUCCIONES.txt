INSTRUCCIONES DE INSTALACIÓN - NURSECORUM LOGO
=============================================

1. Copia los archivos dentro de tu carpeta NurseCore/:
   - css/nursecorum-logo.css  ->  NurseCore/css/nursecorum-logo.css
   - js/components/nursecorum-logo.js  ->  NurseCore/js/components/nursecorum-logo.js

2. Copia tu imagen nursecore-logo.png en:
   - NurseCore/assets/nursecore-logo.png

3. Uso en tus vistas (login.js, sobre-nosotros.js, dashboard.js, estudiante/perfil.js, profesional/common.js, etc.):
   import { renderNurseCorumLogo, replayNurseCorumLogo, mountNurseCorumLogos } from './components/nursecorum-logo.js';

   - Logo animado completo:
     renderNurseCorumLogo({ animate: true })

   - Logo estático:
     renderNurseCorumLogo({ animate: false })

   - Solo el ícono (para sidebar o header pequeño):
     renderNurseCorumLogo({ animate: true, iconOnly: true, width: '48px' })

4. Recompila tu proyecto en la terminal dentro de NurseCore/:
   npm run build
