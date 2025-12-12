import type { Surcussale } from '../services/surcussale'
import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getSurcussales, createSurcussale } from '../services/surcussale';

// Remove duplicate Surcussale type definition
function heroiconUrl(name: string, variant: 'outline' | 'solid' = 'outline', color = 'white') {
  const encoded = encodeURIComponent(color);
  const iconName = variant === 'solid' ? `${name}-solid` : name;
  return `https://api.iconify.design/heroicons/${iconName}.svg?color=${encoded}`;
}

export default function Succursale() {
  const token = localStorage.getItem('pariaj_token') || '';
  const queryClient = useQueryClient();
  const [query, setQuery] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [selectedBranch, setSelectedBranch] = useState<Surcussale | null>(null);
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [error, setError] = useState<string | null>(null);

  // Fix: extract surcussales array from API response
  const { data, isLoading, isError } = useQuery<{ surcussales: Surcussale[] }>({
    queryKey: ['surcussales'],
    queryFn: () => getSurcussales(token),
  });
  const branches = data?.surcussales ?? [];

  const mutation = useMutation({
    mutationFn: (newSurcussale: Omit<Surcussale, 'id' | 'userId'>) => createSurcussale(newSurcussale, token),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['surcussales'] });
      setName('');
      setAddress('');
      setError(null);
      setShowAddModal(false);
    },
    onError: (err: any) => {
      setError(err.message || 'Erreur lors de la création de la succursale');
    },
  });

  const filtered = branches.filter((b) =>
    `${b.name} ${b.address}`.toLowerCase().includes(query.toLowerCase())
  );

  // Pagination logic
  const ITEMS_PER_PAGE = 20;
  const [page, setPage] = useState(1);
  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
  const paginatedBranches = filtered.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    mutation.mutate({ name, address });
  }

  const Breadcrumbs = () => (
    <nav className="mb-6 flex text-sm text-gray-500" aria-label="Breadcrumb">
      <ol className="inline-flex items-center space-x-1 md:space-x-3">
        <li><a href="/dashboard" className="hover:text-blue-600">Dashboard</a></li>
        <li>/</li>
        <li className="font-semibold text-gray-700">Surcussales</li>
      </ol>
    </nav>
  );

  return (
    <div className="space-y-6">
      <div className='flex justify-between items-center'>
      <h1 className="text-2xl font-bold mb-2">Gérer les Surcussales</h1>
      <Breadcrumbs />
      </div>
      <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-gray-200/70">
        <div className="mb-4 flex items-center justify-between gap-4">
          <div className="relative w-full max-w-sm">
            <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-gray-400">
              <img className="size-5" src={heroiconUrl('magnifying-glass', 'outline', '#9CA3AF')} alt="Search" />
            </span>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Recherche succursale..."
              className="w-full rounded-lg border border-gray-200 bg-white py-2 pl-10 pr-3 text-sm outline-none placeholder:text-gray-400 focus:border-indigo-400"
            />
          </div>
          <button
            className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50"
            onClick={() => setShowAddModal(true)}
          >
            <img className="size-5" src={heroiconUrl('plus', 'outline', '#4B5563')} alt="Add" />
            Ajouter
          </button>
        </div>

        <div className="overflow-hidden rounded-xl ring-1 ring-gray-200/70">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-gray-500">Nom de la succursale</th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-gray-500">Adresse</th>
                <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wide text-gray-500">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 bg-white">
              {isLoading ? (
                <tr><td colSpan={3} className="px-4 py-3 text-center">Chargement...</td></tr>
              ) : isError ? (
                <tr><td colSpan={3} className="px-4 py-3 text-center text-red-600">Erreur lors du chargement des succursales</td></tr>
              ) : paginatedBranches.length === 0 ? (
                <tr><td colSpan={3} className="px-4 py-3 text-center">Aucune succursale trouvée</td></tr>
              ) : (
                paginatedBranches.map((b) => (
                  <tr key={b.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm text-gray-900">{b.name}</td>
                    <td className="px-4 py-3 text-sm text-gray-700">{b.address}</td>
                    <td className="px-4 py-3 text-right">
                      <button
                        className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium text-gray-700 shadow-sm hover:bg-gray-50"
                        onClick={() => { setSelectedBranch(b); setShowViewModal(true); }}
                      >
                        <img className="size-4" src={heroiconUrl('eye', 'outline', '#4B5563')} alt="Voir" />
                        Voir
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
          {/* Pagination */}
          
        </div>
        <div className="flex justify-between items-center mt-4">
            <span className="text-sm text-blue-700">Page {page} sur {totalPages}</span>
            <div className="flex gap-2 items-center">
              <button
                disabled={page === 1}
                onClick={() => setPage(page - 1)}
                className="px-3 py-1 rounded-full bg-blue-100 hover:bg-blue-200 text-blue-700 disabled:opacity-50 flex items-center gap-1 shadow-sm border border-blue-200"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" /></svg>
                Précédent
              </button>
              <div className="flex gap-1">
                {Array.from({ length: totalPages }, (_, i) => (
                  <button
                    key={i + 1}
                    onClick={() => setPage(i + 1)}
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold border transition-all ${page === i + 1 ? 'bg-blue-600 text-white border-blue-600 shadow-lg' : 'bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-200'}`}
                  >
                    {i + 1}
                  </button>
                ))}
              </div>
              <button
                disabled={page === totalPages || totalPages === 0}
                onClick={() => setPage(page + 1)}
                className="px-3 py-1 rounded-full bg-blue-100 hover:bg-blue-200 text-blue-700 disabled:opacity-50 flex items-center gap-1 shadow-sm border border-blue-200"
              >
                Suivant
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" /></svg>
              </button>
            </div>
          </div>
        {/* Add Modal */}
        {showAddModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30">
            <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-xl ring-1 ring-gray-200">
              <div className="mb-6 flex items-center gap-3">
                <img className="size-6" src={heroiconUrl('plus', 'outline', '#6366F1')} alt="Add" />
                <h2 className="text-lg font-semibold">Ajouter une succursale</h2>
              </div>
              <form className="space-y-4" onSubmit={handleSubmit}>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Nom de la succursale</label>
                  <input type="text" className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-indigo-400" placeholder="Nom..." value={name} onChange={e => setName(e.target.value)} required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Adresse</label>
                  <input type="text" className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-indigo-400" placeholder="Adresse..." value={address} onChange={e => setAddress(e.target.value)} required />
                </div>
                {error && <div className="text-sm text-red-600">{error}</div>}
                <div className="flex justify-end gap-2 pt-2">
                  <button type="button" className="rounded-lg px-4 py-2 text-sm font-medium text-gray-500 hover:bg-gray-100" onClick={() => setShowAddModal(false)}>Annuler</button>
                  <button type="submit" className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700" disabled={mutation.status === 'pending'}>
                    {mutation.status === 'pending' ? 'Création...' : 'Ajouter'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* View Modal */}
        {showViewModal && selectedBranch && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30">
            <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-xl ring-1 ring-gray-200">
              <div className="mb-6 flex items-center gap-3">
                <img className="size-6" src={heroiconUrl('eye', 'outline', '#6366F1')} alt="Voir" />
                <h2 className="text-lg font-semibold">Détails de la succursale</h2>
              </div>
              <div className="space-y-4">
                <div>
                  <span className="block text-xs font-medium text-gray-500">Nom de la succursale</span>
                  <span className="block text-base font-semibold text-gray-900">{selectedBranch.name}</span>
                </div>
                <div>
                  <span className="block text-xs font-medium text-gray-500">Adresse</span>
                  <span className="block text-base font-semibold text-gray-900">{selectedBranch.address}</span>
                </div>
              </div>
              <div className="flex justify-end pt-6">
                <button type="button" className="rounded-lg px-4 py-2 text-sm font-medium text-gray-500 hover:bg-gray-100" onClick={() => setShowViewModal(false)}>Fermer</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}