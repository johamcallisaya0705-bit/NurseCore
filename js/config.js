/* ============================================
   config.js
   Configuración del proyecto. Lo único que
   necesitas editar para activar "Continuar con
   Google" es GOOGLE_CLIENT_ID de abajo.

   Cómo conseguirlo (gratis, ~2 min):
   1. Ve a https://console.cloud.google.com/apis/credentials
   2. Crea un proyecto (o usa uno existente).
   3. "Crear credenciales" → "ID de cliente de OAuth".
   4. Tipo de aplicación: "Aplicación web".
   5. En "Orígenes de JavaScript autorizados" agrega:
        http://localhost:5173
      (y luego, cuando lo publiques, la URL real,
      ej. https://tudominio.com)
   6. Copia el Client ID que termina en
      ".apps.googleusercontent.com" y pégalo abajo.
   ============================================ */

window.NURSECORE_CONFIG = {
  GOOGLE_CLIENT_ID: "768536400207-mf6e51ivek60buo1ue1j27q86g1ce6bg.apps.googleusercontent.com",
};