<script>
  import { auth } from '$lib/firebase';
import { signOut, onAuthStateChanged, createUserWithEmailAndPassword } from 'firebase/auth';
  import { goto } from '$app/navigation';
  import { onMount } from 'svelte';

  let user = auth.currentUser;

// Crear usuario (email/contraseña)
let createEmail = '';
let createPassword = '';
let createMsg = '';
let createLoading = false;

  onMount(() => {
    const unsub = onAuthStateChanged(auth, (u) => (user = u));
    return () => unsub();
  });

  async function logout() {
    await signOut(auth);
    await goto('/');
  }

async function createAccount() {
  createMsg = '';
  createLoading = true;
  try {
    console.log('[Account] Creando usuario...', { email: createEmail });
    const creds = await createUserWithEmailAndPassword(auth, createEmail, createPassword);
    createMsg = `Usuario creado: ${creds.user.email}`;
    // Nota: al crear desde el cliente, quedarás autenticado como ese nuevo usuario.
  } catch (e) {
    console.error('[Account] Create ERROR', e);
    createMsg = e?.message ?? 'Error al crear usuario';
  } finally {
    createLoading = false;
  }
}

  
</script>

<main class="container">
  <h1>Home</h1>

{#if user}
  <p>Sesión iniciada como: <strong>{user.email}</strong></p>
{:else}
  <p>No hay usuario autenticado.</p>
{/if}

  <nav class="actions">
    <a class="button" href="/home/profile">Perfil</a>
    <button on:click={logout}>Cerrar sesión</button>
  </nav>

  <section class="card">
    <h2>Crear usuario (Firebase Auth)</h2>
    <div class="field">
      <label for="create-email">Email</label>
      <input id="create-email" type="email" bind:value={createEmail} placeholder="nuevo@correo.com" />
    </div>
    <div class="field">
      <label for="create-pass">Contraseña</label>
      <input id="create-pass" type="password" bind:value={createPassword} placeholder="••••••••" />
    </div>
    {#if createMsg}
      <p class="info">{createMsg}</p>
    {/if}
    <div class="actions">
      <button on:click={createAccount} disabled={createLoading}>Crear usuario</button>
    </div>
    <p class="hint">Al crear, quedarás autenticado como ese nuevo usuario. Con esa cuenta podrás iniciar sesión con credenciales distintas.</p>
  </section>


</main>

<style>
  .container { max-width: 680px; margin: 32px auto; padding: 0 16px; }
  .card { display: grid; gap: 12px; padding: 16px; border: 1px solid #ddd; border-radius: 8px; background: #fff; margin-top: 16px; }
  .field { display: grid; gap: 6px; }
  .actions { display: flex; gap: 8px; }
  input { padding: 8px 10px; border: 1px solid #ccc; border-radius: 6px; }
  button { padding: 8px 12px; border-radius: 6px; border: 1px solid #ccc; background: #f5f5f5; }
  .info { color: #2c3e50; }
  .hint { color: #666; font-size: 0.9rem; }
</style>