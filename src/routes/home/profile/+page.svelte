<script>
  import { auth } from '$lib/firebase';
  import { goto } from '$app/navigation';
  import { onMount } from 'svelte';
  import { onAuthStateChanged, updatePassword, reauthenticateWithCredential, EmailAuthProvider, signOut } from 'firebase/auth';

  let user = auth.currentUser;
  onMount(() => {
    const unsub = onAuthStateChanged(auth, (u) => (user = u));
    return () => unsub();
  });

  // Password
  let currentPassword = '';
  let newPassword = '';
  let confirmPassword = '';
  let passMsg = '';
  let passLoading = false;

  async function logout() {
    await signOut(auth);
    await goto('/');
  }

  async function reauth() {
    const email = auth.currentUser?.email || '';
    const cred = EmailAuthProvider.credential(email, currentPassword);
    await reauthenticateWithCredential(auth.currentUser, cred);
  }

  async function submitPassword() {
    passMsg = '';
    passLoading = true;
    try {
      if (!currentPassword) {
        passMsg = 'Debes ingresar tu contraseña actual';
        return;
      }
      if (!newPassword || !confirmPassword) {
        passMsg = 'Completa nueva contraseña y confirmación';
        return;
      }
      if (newPassword !== confirmPassword) {
        passMsg = 'Las contraseñas nuevas no coinciden';
        return;
      }
      await reauth();
      await updatePassword(auth.currentUser, newPassword);
      passMsg = 'Contraseña actualizada';
    } catch (e) {
      console.error('[Perfil] Password ERROR', e);
      passMsg = e?.message ?? 'Error al actualizar contraseña';
    } finally {
      passLoading = false;
    }
  }
</script>

<main class="container">
  <h1>Perfil</h1>
  {#if user}
    <p>Sesión iniciada como: <strong>{user.email}</strong></p>
  {:else}
    <p>No hay usuario autenticado.</p>
  {/if}

  <nav class="actions">
    <a class="button" href="/home">← Volver</a>
    <button on:click={logout}>Cerrar sesión</button>
  </nav>
  <section class="card">
    <h2>Actualizar contraseña</h2>
    <p class="hint">Ingresa tu contraseña actual y la nueva 2 veces para confirmar.</p>
    <div class="field">
      <label for="cur-pass">Contraseña actual</label>
      <input id="cur-pass" type="password" bind:value={currentPassword} placeholder="••••••••" />
    </div>
    <div class="field">
      <label for="new-pass">Nueva contraseña</label>
      <input id="new-pass" type="password" bind:value={newPassword} placeholder="••••••••" />
    </div>
    <div class="field">
      <label for="confirm-pass">Confirmar nueva contraseña</label>
      <input id="confirm-pass" type="password" bind:value={confirmPassword} placeholder="••••••••" />
    </div>
    {#if passMsg}<p class="info">{passMsg}</p>{/if}
    <div class="actions">
      <button on:click={submitPassword} disabled={passLoading}>Actualizar contraseña</button>
    </div>
  </section>
</main>

<style>
  .container { max-width: 720px; margin: 32px auto; padding: 0 16px; }
  .card { display: grid; gap: 12px; padding: 16px; border: 1px solid #ddd; border-radius: 8px; background: #fff; margin-top: 16px; }
  .field { display: grid; gap: 6px; }
  .actions { display: flex; gap: 8px; margin-top: 12px; }
  input { padding: 8px 10px; border: 1px solid #ccc; border-radius: 6px; }
  button, .button { padding: 8px 12px; border-radius: 6px; border: 1px solid #ccc; background: #f5f5f5; text-decoration: none; color: inherit; }
  .info { color: #2c3e50; }
  .hint { color: #666; font-size: 0.9rem; }
</style>