<script>
  import { auth } from '$lib/firebase';
  import { signInWithEmailAndPassword } from 'firebase/auth';
  import { goto } from '$app/navigation';

  let email = '';
  let password = '';
  let loading = false;
  let error = '';

  async function login() {
    error = '';
    loading = true;
    console.log('[Auth] Intentando login...', { email });
    try {
      const creds = await signInWithEmailAndPassword(auth, email, password);
      console.log('[Auth] Login OK', { uid: creds.user.uid, email: creds.user.email });
      await goto('/home');
    } catch (e) {
      console.error('[Auth] Login ERROR', e);
      error = e?.message ?? 'Error al iniciar sesión';
    } finally {
      loading = false;
    }
  }

  function register() {
    // Crear usuario con email y contraseña
    console.log('[Auth] Intentando registro...', { email });
    loading = true;
    error = '';
    import('firebase/auth').then(async ({ createUserWithEmailAndPassword }) => {
      try {
        const creds = await createUserWithEmailAndPassword(auth, email, password);
        console.log('[Auth] Registro OK', { uid: creds.user.uid, email: creds.user.email });
        await goto('/home');
      } catch (e) {
        console.error('[Auth] Registro ERROR', e);
        error = e?.message ?? 'Error al registrarse';
      } finally {
        loading = false;
      }
    });
  }
</script>

<main class="container">
  <form class="card" on:submit|preventDefault={login}>
    <h1>Iniciar sesión</h1>

    <div class="field">
      <label for="email">Correo</label>
      <input id="email" type="email" bind:value={email} placeholder="tu@correo.com" />
    </div>

    <div class="field">
      <label for="password">Contraseña</label>
      <input id="password" type="password" bind:value={password} placeholder="••••••••" />
    </div>

    {#if error}
      <p class="error">Firebase: {error}</p>
    {/if}

    <div class="actions">
      <button type="submit" disabled={loading}>Login</button>
      <button type="button" on:click={register} disabled={loading}>Registrarse</button>
    </div>
  </form>
</main>

<style>
  .container {
    max-width: 520px;
    margin: 64px auto;
    padding: 0 16px;
  }
  .card {
    display: grid;
    gap: 12px;
    padding: 16px;
    border: 1px solid #ddd;
    border-radius: 8px;
    background: #fff;
  }
  h1 { margin: 0 0 8px; }
  .field { display: grid; gap: 6px; }
  label { font-weight: 600; }
  input {
    width: 100%;
    padding: 8px 10px;
    border: 1px solid #ccc;
    border-radius: 6px;
    box-sizing: border-box;
  }
  .actions { display: flex; gap: 8px; margin-top: 4px; }
  button { padding: 8px 12px; border-radius: 6px; border: 1px solid #ccc; background: #f5f5f5; }
  .error { color: #c0392b; }
</style>

