// Access token en mémoire seulement (pas de localStorage, lisible par un script XSS).
// Le refresh token est dans un cookie httpOnly posé par l'api.
let accessToken: string | null = null;

export interface User {
  id: string;
  email: string;
  username: string;
  role: 'USER' | 'ADMIN';
  createdAt: string;
}

export interface Session {
  accessToken: string;
  user: User;
}

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(`/api${path}`, {
    ...init,
    headers: {
      'content-type': 'application/json',
      ...(accessToken ? { authorization: `Bearer ${accessToken}` } : {}),
      ...init.headers,
    },
  });
  if (!res.ok) {
    const body = await res.json().catch(() => null);
    throw new ApiError(res.status, body?.message ?? 'Le serveur ne répond pas, réessaie dans un instant.');
  }
  return res.status === 204 ? (undefined as T) : res.json();
}

// Une seule requête de refresh à la fois : le token est à usage unique (rotation côté api),
// deux appels en parallèle (StrictMode, onglets) déconnecteraient l'utilisateur.
let refreshing: Promise<Session | null> | null = null;

export function refreshSession(): Promise<Session | null> {
  refreshing ??= request<Session>('/auth/refresh', { method: 'POST' })
    .then((session) => {
      accessToken = session.accessToken;
      return session;
    })
    .catch(() => {
      accessToken = null;
      return null;
    })
    .finally(() => {
      refreshing = null;
    });
  return refreshing;
}

/** Appel authentifié : sur 401 (access token expiré), refresh puis un seul nouvel essai. */
export async function api<T>(path: string, init?: RequestInit): Promise<T> {
  try {
    return await request<T>(path, init);
  } catch (err) {
    if (!(err instanceof ApiError) || err.status !== 401 || !(await refreshSession())) throw err;
    return request<T>(path, init);
  }
}

export async function authenticate(
  mode: 'login' | 'register',
  body: { email: string; password: string; username?: string },
): Promise<Session> {
  const session = await request<Session>(`/auth/${mode}`, { method: 'POST', body: JSON.stringify(body) });
  accessToken = session.accessToken;
  return session;
}

export async function logout(): Promise<void> {
  await request('/auth/logout', { method: 'POST' }).catch(() => {});
  accessToken = null;
}
