export type Surcussale = {
  id: string;
  userId: string;
  name: string;
  address: string;
};

export async function getSurcussales(token: string) {
  const res = await fetch(`${import.meta.env.VITE_API_URL}/surcussales`, {
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
  });
  if (!res.ok) throw new Error('Erreur lors du chargement des succursales');
  return res.json();
}

export async function createSurcussale(data: { name: string; address: string }, token: string) {
  const res = await fetch(`${import.meta.env.VITE_API_URL}/surcussales`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error('Erreur lors de la création de la succursale');
  return res.json();
}