# SvelteKit + Firebase Auth (Email/Password)

Proyecto base en SvelteKit con autenticación de Firebase (email/contraseña), páginas de login, home y perfil. Incluye APIs opcionales en el servidor para administración de usuarios con Firebase Admin.

## Características

- Login y registro (`/`), usando `signInWithEmailAndPassword` y `createUserWithEmailAndPassword`.
- Home (`/home`) muestra el usuario autenticado y permite crear un nuevo usuario desde el cliente.
- Perfil (`/home/profile`) permite cambiar la contraseña del usuario con reautenticación y cerrar sesión.
- APIs de administración opcionales en el servidor para listar y eliminar usuarios (`/api/admin/users` y `/api/admin/users/[uid]`).

## Requisitos

- Node.js 18+.
- Proyecto de Firebase con Authentication habilitado (Email/Password).
- Configuración de Firebase del cliente (apiKey, authDomain, etc.).
- Opcional: credenciales de servicio para Firebase Admin y variable `ADMIN_EMAILS` si se usan las APIs de administración.

## Configuración de Firebase (cliente)

Edita `src/lib/firebase.js` y reemplaza `firebaseConfig` con los valores de tu proyecto de Firebase:

```js
// src/lib/firebase.js
const firebaseConfig = {
  apiKey: '...',
  authDomain: '...',
  projectId: '...',
  storageBucket: '...',
  messagingSenderId: '...',
  appId: '...'
};
```

Estos valores son públicos y se usan desde el cliente; no contienen secretos de servidor.

## Desarrollo

```sh
npm install
npm run dev
```

La app estará disponible en `http://localhost:5173/`.

## Rutas

- `/` Inicio de sesión y registro.
- `/home` Estado del usuario autenticado y creación de usuario.
- `/home/profile` Cambio de contraseña con reautenticación y cerrar sesión.

Nota: al crear un usuario desde Home, quedarás autenticado como ese nuevo usuario.

## Perfil: cambio de contraseña

- Requiere contraseña actual para reautenticar (`EmailAuthProvider.credential`).
- Actualiza la contraseña con `updatePassword` si la confirmación coincide.

## APIs de Administración (opcional)

Se exponen dos rutas del servidor protegidas por Firebase Admin. Úsalas solo si necesitas administrar usuarios:

- `GET /api/admin/users` — lista usuarios (paginación interna de Firebase Admin).
- `DELETE /api/admin/users/:uid` — elimina el usuario con el `uid` indicado.

Ambas rutas verifican:

- Un token Bearer válido (ID token de Firebase del usuario autenticado).
- Que el email del usuario esté incluido en `ADMIN_EMAILS`.

### ID Token de cliente

Para llamar las APIs, obtén el ID token desde el cliente y envíalo en la cabecera `Authorization`:

```js
const token = await auth.currentUser.getIdToken();
fetch('/api/admin/users', {
  headers: { Authorization: `Bearer ${token}` }
});
```

### Variables de entorno (servidor)

Configura una de estas opciones para inicializar Firebase Admin:

- Variables específicas:
  - `FIREBASE_ADMIN_PROJECT_ID`
  - `FIREBASE_ADMIN_CLIENT_EMAIL`
  - `FIREBASE_ADMIN_PRIVATE_KEY` (si la pegas desde JSON, reemplaza saltos de línea por `\n`; el código ya los corrige a `\n` → `
`)
- O usa `GOOGLE_APPLICATION_CREDENTIALS` apuntando a un archivo JSON de credenciales de servicio.
- Lista de admins: `ADMIN_EMAILS`, separados por comas (ej. `admin@miapp.com,otra@miapp.com`).

Ejemplo en PowerShell (Windows):

```powershell
$env:FIREBASE_ADMIN_PROJECT_ID = "tu-project-id"
$env:FIREBASE_ADMIN_CLIENT_EMAIL = "firebase-admin@tu-project-id.iam.gserviceaccount.com"
$env:FIREBASE_ADMIN_PRIVATE_KEY = "-----BEGIN PRIVATE KEY-----\nMIIEv...\n-----END PRIVATE KEY-----\n"
$env:ADMIN_EMAILS = "admin@miapp.com"
npm run dev
```

## Seguridad

- Las credenciales de Firebase Admin nunca se exponen al cliente; solo se usan en rutas del servidor.
- Las APIs de administración requieren un ID token válido y que el email esté en `ADMIN_EMAILS`.
- Los valores de `firebaseConfig` del cliente no son secretos, pero deben corresponder a tu proyecto.

## Notas

- La pestaña/página de "Usuarios" en la UI fue retirada; si necesitas administración de usuarios, usa las APIs opcionales.
- El favicon está definido en `src/lib/assets/favicon.svg` y referenciado desde `src/routes/+layout.svelte`.

## Construcción

```sh
npm run build
npm run preview
```

Para desplegar, instala un [adapter](https://svelte.dev/docs/kit/adapters) acorde a tu destino.
