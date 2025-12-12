import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import Select from 'react-select'
import { getSellers, createSeller } from '../services/sellers'
import { updateSeller, blockSeller, unblockSeller } from '../services/sellers'
import type { Surcussale } from '../services/surcussale'
import { getSurcussales } from '../services/surcussale'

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

function Sellers() {
  const [query, setQuery] = useState('')
  const [showAddModal, setShowAddModal] = useState(false)
  const [form, setForm] = useState({
    email: '',
    phone: '',
    firstname: '',
    lastname: '',
    surcussaleId: '',
    password: '',
  })
  const [token] = useState(localStorage.getItem('pariaj_token') || '')

  // Add missing state for edit modal and seller
  const [editModalOpen, setEditModalOpen] = useState(false)
  const [editSeller, setEditSeller] = useState<Seller | null>(null)

  const queryClient = useQueryClient()
  const { data, isLoading, isError } = useQuery({
    queryKey: ['sellers', token],
    queryFn: () => getSellers(token),
    enabled: !!token,
  })
  const sellers = data?.users || []

  const surcussaleQuery = useQuery({
    queryKey: ['surcussales', token],
    queryFn: () => getSurcussales(token),
    enabled: !!token,
  })
  const surcussales = surcussaleQuery.data?.surcussales || []

  const mutation = useMutation({
    mutationFn: (newSeller: typeof form) => createSeller(newSeller, token),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sellers', token] })
      setShowAddModal(false)
      setForm({ email: '', phone: '', firstname: '', lastname: '', surcussaleId: '', password: '' })
    },
  })

  const Breadcrumbs = () => (
    <nav className="mb-6 flex text-sm text-gray-500" aria-label="Breadcrumb">
      <ol className="inline-flex items-center space-x-1 md:space-x-3">
        <li><a href="/dashboard" className="hover:text-blue-600">Dashboard</a></li>
        <li>/</li>
        <li className="font-semibold text-gray-700">Vendeur</li>
      </ol>
    </nav>
  );

  // Add missing mutations for block/unblock/update seller
  const updateSellerMutation = useMutation({
    mutationFn: ({ id, update }: { id: string; update: Partial<Seller> }) => updateSeller(id, update, token),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sellers', token] })
      setEditModalOpen(false)
      setEditSeller(null)
    },
  })

  const blockSellerMutation = useMutation({
    mutationFn: (id: string) => blockSeller(id, token),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['sellers', token] }),
  })

  const unblockSellerMutation = useMutation({
    mutationFn: (id: string) => unblockSeller(id, token),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['sellers', token] }),
  })

  const filtered = sellers.filter((s) =>
    `${s.firstname} ${s.lastname} ${s.email} ${s.surcussale?.name ?? ''}`.toLowerCase().includes(query.toLowerCase())
  )

  // Pagination logic
  const ITEMS_PER_PAGE = 20;
  const [page, setPage] = useState(1);
  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
  const paginatedSellers = filtered.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE);

  function heroiconUrl(name: string, variant: 'outline' | 'solid' = 'outline', color = 'white') {
    const encoded = encodeURIComponent(color)
    const iconName = variant === 'solid' ? `${name}-solid` : name
    return `https://api.iconify.design/heroicons/${iconName}.svg?color=${encoded}`
  }

  function handleAddSeller(e: React.FormEvent) {
    e.preventDefault()
    if (!form.surcussaleId) {
      alert('Veuillez sélectionner une succursale')
      return
    }
    console.log("form",form)
    mutation.mutate(form)
  }

  return (
    <div className="space-y-6">
      <div className='flex justify-between items-center'>
      <h1 className="text-2xl font-bold mb-2">Gérer les vendeurs</h1>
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
              placeholder="Recherche vendeur..."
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

        <div className="overflow-x-auto rounded-xl ring-1 ring-gray-200/70">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-gray-500">Nom</th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-gray-500">Email</th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-gray-500">Succursale</th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-gray-500">Téléphone</th>
                <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wide text-gray-500">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 bg-white">
              {isLoading ? (
                <tr><td colSpan={5} className="px-4 py-3 text-center">Chargement...</td></tr>
              ) : isError ? (
                <tr><td colSpan={5} className="px-4 py-3 text-center text-red-600">Erreur lors du chargement des vendeurs</td></tr>
              ) : paginatedSellers.length === 0 ? (
                <tr><td colSpan={5} className="px-4 py-3 text-center">Aucun vendeur trouvé</td></tr>
              ) : (
                paginatedSellers.map((s) => (
                  <tr key={s.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm text-gray-900">{s.firstname} {s.lastname}</td>
                    <td className="px-4 py-3 text-sm text-gray-700">{s.email}</td>
                    <td className="px-4 py-3 text-sm text-gray-700">{s.surcussale?.name ?? '-'}</td>
                    <td className="px-4 py-3 text-sm text-gray-700">{s.phone}</td>
                    <td className="px-4 py-3 text-right flex gap-2 justify-end">
                      <button
                        className="bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded flex items-center gap-2"
                        onClick={() => { setEditSeller(s); setEditModalOpen(true); }}
                      >
                        <img className="size-4" src={heroiconUrl('pencil-square', 'outline', 'white')} alt="Modifier" />
                        Modifier
                      </button>
                      {s.isBlocked ? (
                        <button
                          className="bg-green-500 hover:bg-green-600 text-white px-3 py-1 rounded flex items-center gap-2"
                          onClick={() => unblockSellerMutation.mutate(s.id)}
                          disabled={unblockSellerMutation.status === 'pending'}
                        >
                          <img className="size-4" src={heroiconUrl('lock-open', 'outline', 'white')} alt="Débloquer" />
                          {unblockSellerMutation.status === 'pending' ? (
                            <span className="loader">loading...</span>
                          ) : "Débloquer"}
                        </button>
                      ) : (
                        <button
                          className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded flex items-center gap-2"
                          onClick={() => blockSellerMutation.mutate(s.id)}
                          disabled={blockSellerMutation.status === 'pending'}
                        >
                          <img className="size-4" src={heroiconUrl('lock-closed', 'outline', 'white')} alt="Bloquer" />
                          {blockSellerMutation.status === 'pending' ? (
                            <span className="loader">loading...</span>
                          ) : "Bloquer"}
                        </button>
                      )}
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
      </div>

      {/* Add Seller Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30">
          <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-xl ring-1 ring-gray-200">
            <div className="mb-6 flex items-center gap-3">
              <img className="size-6" src={heroiconUrl('plus', 'outline', '#6366F1')} alt="Add" />
              <h2 className="text-lg font-semibold">Ajouter un vendeur</h2>
            </div>
            <form className="space-y-4" onSubmit={handleAddSeller}>
              <div>
                <label className="block text-sm font-medium text-gray-700">Nom</label>
                <input type="text" className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-indigo-400" placeholder="Prénom..." value={form.firstname} onChange={e => setForm(f => ({ ...f, firstname: e.target.value }))} required />
                <input type="text" className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-indigo-400" placeholder="Nom..." value={form.lastname} onChange={e => setForm(f => ({ ...f, lastname: e.target.value }))} required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Email</label>
                <input type="email" className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-indigo-400" placeholder="Email..." value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Téléphone</label>
                <input type="text" className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-indigo-400" placeholder="Téléphone..." value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Mot de passe</label>
                <input type="password" className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-indigo-400" placeholder="Mot de passe..." value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Succursale</label>
                <Select
                  options={surcussales.map((b: Surcussale) => ({ value: b.id, label: b.name }))}
                  value={surcussales.find((b: Surcussale) => b.id === form.surcussaleId) ? { value: form.surcussaleId, label: surcussales.find((b: Surcussale) => b.id === form.surcussaleId)?.name } : null}
                  onChange={option => setForm(f => ({ ...f, surcussaleId: option?.value || '' }))}
                  placeholder="Sélectionner une succursale..."
                  isLoading={surcussaleQuery.isLoading}
                  isClearable
                  required
                />
              </div>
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
      {/* Edit Seller Modal */}
      {editModalOpen && editSeller && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40">
          <div className="bg-white rounded-lg shadow-lg p-8 w-full max-w-md">
            <h2 className="text-xl font-bold mb-4">Modifier le vendeur</h2>
            <form
              onSubmit={e => {
                e.preventDefault();
                updateSellerMutation.mutate({
                  id: editSeller.id,
                  update: {
                    firstname: editSeller.firstname,
                    lastname: editSeller.lastname,
                    email: editSeller.email,
                    phone: editSeller.phone,
                  },
                });
              }}
              className="space-y-4"
            >
              <input
                type="text"
                className="w-full border rounded px-3 py-2"
                placeholder="Prénom"
                value={editSeller.firstname}
                onChange={e => setEditSeller({ ...editSeller, firstname: e.target.value })}
                required
              />
              <input
                type="text"
                className="w-full border rounded px-3 py-2"
                placeholder="Nom"
                value={editSeller.lastname}
                onChange={e => setEditSeller({ ...editSeller, lastname: e.target.value })}
                required
              />
              <input
                type="email"
                className="w-full border rounded px-3 py-2"
                placeholder="Email"
                value={editSeller.email}
                onChange={e => setEditSeller({ ...editSeller, email: e.target.value })}
                required
              />
              <input
                type="text"
                className="w-full border rounded px-3 py-2"
                placeholder="Téléphone"
                value={editSeller.phone}
                onChange={e => setEditSeller({ ...editSeller, phone: e.target.value })}
              />
             
              <div className="flex justify-end gap-2 mt-4">
                <button
                  type="button"
                  className="px-4 py-2 rounded bg-gray-300 hover:bg-gray-400"
                  onClick={() => { setEditModalOpen(false); setEditSeller(null); }}
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded bg-blue-500 text-white hover:bg-blue-600"
                  disabled={updateSellerMutation.status === 'pending'}
                >
                  Enregistrer
                </button>
              </div>
              {updateSellerMutation.isError && (
                <div className="text-red-500 mt-2">Erreur lors de la mise à jour.</div>
              )}
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default Sellers