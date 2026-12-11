'use client';

import { type FormEvent, useRef, useState } from 'react';

import { ApiError } from '../../shared/api';
import { useAuth } from '../../shared/AuthContext';

type Mode = 'login' | 'register';

export function AuthPage() {
  const { authenticate } = useAuth();
  const [mode, setMode] = useState<Mode>('login');
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const errorRef = useRef<HTMLParagraphElement>(null);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setPending(true);
    setError(null);
    try {
      await authenticate(mode, {
        email: String(form.get('email')),
        password: String(form.get('password')),
        ...(mode === 'register' ? { username: String(form.get('username')) } : {}),
      });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Connexion au serveur impossible.');
      requestAnimationFrame(() => errorRef.current?.focus());
    } finally {
      setPending(false);
    }
  }

  const isLogin = mode === 'login';

  return (
    <main className="auth">
      <div className="auth-card">
        <p className="brand" aria-hidden="true">
          ProjetJV
        </p>
        <h1>{isLogin ? 'Reprends ta partie' : 'Crée ton compte'}</h1>
        <p className="muted">
          {isLogin ? 'Ta liste de jeux t’attend.' : 'Suis tes jeux, note-les, importe ta bibliothèque Steam.'}
        </p>

        <div className="switch" role="group" aria-label="Choix du formulaire">
          {(['login', 'register'] as const).map((m) => (
            <button
              key={m}
              type="button"
              aria-pressed={mode === m}
              onClick={() => {
                setMode(m);
                setError(null);
              }}
            >
              {m === 'login' ? 'Connexion' : 'Inscription'}
            </button>
          ))}
        </div>

        <form onSubmit={onSubmit}>
          {error && (
            <p className="error" role="alert" tabIndex={-1} ref={errorRef}>
              {error}
            </p>
          )}

          <label htmlFor="email">Email</label>
          <input id="email" name="email" type="email" autoComplete="email" required maxLength={254} />

          {!isLogin && (
            <>
              <label htmlFor="username">Pseudo</label>
              <input
                id="username"
                name="username"
                autoComplete="username"
                required
                pattern="[a-zA-Z0-9_\-]{3,30}"
                aria-describedby="username-hint"
              />
              <p id="username-hint" className="hint">
                3 à 30 caractères : lettres, chiffres, _ ou -
              </p>
            </>
          )}

          <label htmlFor="password">Mot de passe</label>
          <input
            id="password"
            name="password"
            type={showPassword ? 'text' : 'password'}
            autoComplete={isLogin ? 'current-password' : 'new-password'}
            required
            minLength={isLogin ? undefined : 8}
            maxLength={128}
            aria-describedby={isLogin ? undefined : 'password-hint'}
          />
          {!isLogin && (
            <p id="password-hint" className="hint">
              8 caractères minimum
            </p>
          )}
          <label className="checkbox">
            <input type="checkbox" checked={showPassword} onChange={(e) => setShowPassword(e.target.checked)} />
            Afficher le mot de passe
          </label>

          <button className="primary" type="submit" disabled={pending}>
            {pending ? 'Un instant…' : isLogin ? 'Se connecter' : 'Créer mon compte'}
          </button>
        </form>
      </div>
    </main>
  );
}
