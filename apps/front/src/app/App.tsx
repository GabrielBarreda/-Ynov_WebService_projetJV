'use client';

import { AuthPage } from '../features/auth/AuthPage';
import { useAuth } from '../shared/AuthContext';

export function App() {
  const { user, logout } = useAuth();

  if (user === undefined) {
    return (
      <p className="loading" role="status">
        Chargement…
      </p>
    );
  }
  if (!user) return <AuthPage />;

  return (
    <>
      <header className="topbar">
        <span className="brand">ProjetJV</span>
        <div className="topbar-user">
          <span className="muted">{user.username}</span>
          <button type="button" onClick={logout}>
            Déconnexion
          </button>
        </div>
      </header>
      <main className="home">
        <h1>Salut {user.username}</h1>
        <p className="muted">Ta liste de jeux arrive bientôt ici.</p>
      </main>
    </>
  );
}
