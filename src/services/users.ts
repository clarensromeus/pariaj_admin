// Service to fetch users for react-select and handle deposit/withdraw

export type User = {
  id: string;
  email: string;
  phone?: string;
  firstname?: string;
  lastname?: string;
  role?: string;
  isBlocked?: boolean;
};

export type Better = {
  id: string;
  phone: string;
};

export type History = {
  id: string;
  type: 'Depot' | 'Retrait';
  montant: number;
  userId: string;
  betterId?: string;
  createdAt: string;
  user: User;
  better?: Better | null;
};

export async function fetchUsers(token?: string): Promise<User[]> {
  const res = await fetch(`${import.meta.env.VITE_API_URL}/auth/users`, {
    headers: token ? { 'Authorization': `Bearer ${token}` } : {},
  });
  if (!res.ok) throw new Error('Erreur lors du chargement des utilisateurs');
  const data = await res.json();
  return data.users;
}

export async function fetchHistories(token?: string): Promise<History[]> {
  const res = await fetch(`${import.meta.env.VITE_API_URL}/histories`, {
    headers: token ? { 'Authorization': `Bearer ${token}` } : {},
  });
  if (!res.ok) throw new Error('Erreur lors du chargement des historiques');
  const data = await res.json();
  return data.histories;
}

export async function depositToUser(id: string, amount: number, token?: string) {
  const res = await fetch(`${import.meta.env.VITE_API_URL}/global-users/${id}/deposit/account`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({ amount }),
  });
  if (!res.ok) throw new Error('Erreur lors du dépôt');
  return res.json();
}

export async function withdrawFromUser(id: string, amount: number, token?: string) {
  const res = await fetch(`${import.meta.env.VITE_API_URL}/global-users/${id}/withdraw/account`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({ amount }),
  });
  if (!res.ok) throw new Error('Erreur lors du retrait');
  return res.json();
}

export async function createHistory({ type, amount, userId, betterId, token }: { type: 'Depot' | 'Retrait'; amount: number; userId: string; betterId: string; token?: string }) {
  const res = await fetch(`${import.meta.env.VITE_API_URL}/histories`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({ type, amount, userId, betterId }),
  });
  if (!res.ok) throw new Error('Erreur lors de l\'enregistrement de l\'historique');
  return res.json();
}