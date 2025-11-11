import { json } from '@sveltejs/kit';
import { admin } from '$lib/server/firebase-admin';

function getBearerToken(request) {
  const auth = request.headers.get('authorization') || '';
  const m = auth.match(/^Bearer\s+(.+)$/i);
  return m ? m[1] : null;
}

/** Verifica el ID token y comprueba si el usuario es admin */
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

export async function GET(event) {
  const authz = await requireAdmin(event);
  if (!authz.ok) return new Response(authz.message, { status: authz.status });

  const users = [];
  let nextPageToken = undefined;
  do {
    const res = await admin.auth().listUsers(1000, nextPageToken);
    for (const u of res.users) {
      users.push({ uid: u.uid, email: u.email, disabled: u.disabled, metadata: u.metadata });
    }
    nextPageToken = res.pageToken;
  } while (nextPageToken);

  return json({ users });
}