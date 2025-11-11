import { admin } from '$lib/server/firebase-admin';

function getBearerToken(request) {
  const auth = request.headers.get('authorization') || '';
  const m = auth.match(/^Bearer\s+(.+)$/i);
  return m ? m[1] : null;
}

async function requireAdmin(event) {
  const token = getBearerToken(event.request);
  if (!token) {
    return { ok: false, status: 401, message: 'Falta Authorization Bearer token' };
  }
  try {
    const decoded = await admin.auth().verifyIdToken(token);
    const email = decoded.email || '';
    const admins = (process.env.ADMIN_EMAILS || '').split(',').map((s) => s.trim()).filter(Boolean);
    if (!admins.length || !admins.includes(email)) {
      return { ok: false, status: 403, message: 'No autorizado (se requiere email admin en ADMIN_EMAILS)' };
    }
    return { ok: true, decoded };
  } catch (e) {
    console.error('[AdminAPI] Verify token error', e);
    return { ok: false, status: 401, message: 'Token inválido' };
  }
}

export async function DELETE(event) {
  const authz = await requireAdmin(event);
  if (!authz.ok) return new Response(authz.message, { status: authz.status });

  const uid = event.params.uid;
  if (!uid) return new Response('Falta uid', { status: 400 });

  // No permitir eliminarse a sí mismo
  if (uid === authz.decoded.uid) {
    return new Response('No puedes eliminar tu propia cuenta', { status: 400 });
  }

  try {
    await admin.auth().deleteUser(uid);
    return new Response(null, { status: 204 });
  } catch (e) {
    console.error('[AdminAPI] Delete user error', e);
    return new Response('Error al eliminar usuario', { status: 500 });
  }
}