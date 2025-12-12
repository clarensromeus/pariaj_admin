import React, { useState } from 'react';
import { useAuth } from '../utils/AuthProvider';
import { useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';

async function loginRequest({ email, password }: { email: string; password: string }) {
  const res = await fetch(`${import.meta.env.VITE_API_URL}/global-users/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  if (!res.ok) {
    const errorData = await res.json().catch(() => null);
    throw new Error(errorData?.message || 'Erreur serveur');
  }
  return res.json();
}

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  const mutation = useMutation({
    mutationFn: loginRequest,
    onSuccess: async (data) => {
      if (data.isBlocked) {
        setError("Votre compte est bloqué. Veuillez contacter l'administrateur.");
        return;
      }
      localStorage.setItem('pariaj_token', data.token);
      localStorage.setItem('pariaj_role', data.role);
      await login(email, password); // Optionally update context
      navigate('/');
    },
    onError: (err: any) => {
      setError(err.message || "Informations incorrectes ou erreur serveur.");
    },
  });

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    mutation.mutate({ email, password });
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50">
      <form onSubmit={handleSubmit} className="w-full max-w-md rounded-2xl bg-white p-8 shadow-lg ring-1 ring-gray-200/70">
        <h2 className="mb-6 text-2xl font-bold text-gray-800">Connexion</h2>
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700">Email</label>
          <input
            type="email"
            className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-indigo-400"
            value={email}
            onChange={e => setEmail(e.target.value)}
            required
          />
        </div>
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700">Mot de passe</label>
          <input
            type="password"
            className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-indigo-400"
            value={password}
            onChange={e => setPassword(e.target.value)}
            required
          />
        </div>
        {error && <div className="mb-4 text-sm text-red-600">{error}</div>}
        <button
          type="submit"
          className="w-full rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700"
          disabled={mutation.status === 'pending'}
        >
          {mutation.status === 'pending' ? 'Connexion...' : 'Se connecter'}
        </button>
      </form>
    </div>
  );
}
