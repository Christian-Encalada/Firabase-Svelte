// Inicialización de Firebase Admin para rutas del servidor
import admin from 'firebase-admin';

if (!admin.apps.length) {
  try {
    const pid = process.env.FIREBASE_ADMIN_PROJECT_ID;
    const clientEmail = process.env.FIREBASE_ADMIN_CLIENT_EMAIL;
    const privateKey = process.env.FIREBASE_ADMIN_PRIVATE_KEY?.replace(/\\n/g, '\n');

    if (pid && clientEmail && privateKey) {
      admin.initializeApp({
        credential: admin.credential.cert({
          projectId: pid,
          clientEmail,
          privateKey
        })
      });
    } else {
      // Usa credenciales por defecto si GOOGLE_APPLICATION_CREDENTIALS está configurado
      admin.initializeApp({
        credential: admin.credential.applicationDefault()
      });
    }
  } catch (e) {
    console.error('[Admin] Error al inicializar Firebase Admin', e);
  }
}

export { admin };