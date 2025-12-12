export type Seller = {
  id: string;
  email: string;
  firstname: string;
  lastname: string;
  phone: string;
  role: string;
  isBlocked: boolean;
  surcussale: {
    id: string;
    userId: string;
    name: string;
  };
};

export async function getSellers(token: string): Promise<{ users: Seller[] }> {
  const res = await fetch(`${import.meta.env.VITE_API_URL}/global-users/sellers`, {
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
  });
  if (!res.ok) throw new Error('Erreur lors du chargement des vendeurs');
  return res.json();
}

export async function createSeller(data: {
  email: string;
  phone: string;
  firstname: string;
  lastname: string;
  surcussaleId: string;
  password: string;
}, token: string) {
  const res = await fetch(`${import.meta.env.VITE_API_URL}/global-users`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error('Erreur lors de la création du vendeur');
  return res.json();
}

export async function updateSeller(id: string, data: Partial<Seller>, token: string) {
  const res = await fetch(`${import.meta.env.VITE_API_URL}/global-users/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error('Failed to update seller');
  return await res.json();
}

export async function blockSeller(id: string, token: string) {
  const res = await fetch(`${import.meta.env.VITE_API_URL}/global-users/${id}/block`, {
    method: 'PATCH',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  if (!res.ok) throw new Error('Failed to block seller');
  return await res.json();
}

export async function unblockSeller(id: string, token: string) {
  const res = await fetch(`${import.meta.env.VITE_API_URL}/global-users/${id}/unblock`, {
    method: 'PATCH',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  if (!res.ok) throw new Error('Failed to unblock seller');
  return await res.json();
}