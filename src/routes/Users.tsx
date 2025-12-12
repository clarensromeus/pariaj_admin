
import Select from 'react-select'
import { useQuery, useMutation } from '@tanstack/react-query'
import * as userService from '../services/users'


type User = userService.User
import { useEffect, useState } from 'react';
import { useUserStore } from '../store/user';

function Users() {
  const token = localStorage.getItem('pariaj_token') || '';
  const [tab, setTab] = useState<'depot' | 'retrait'>('depot');
  const [depot, setDepot] = useState<{ user: User | null; amount: string }>({ user: null, amount: '' });
  const [retrait, setRetrait] = useState<{ user: User | null; amount: string }>({ user: null, amount: '' });
  const [sellerInfo, setSellerInfo] = useState<User | null>(null);
  const [sellerLoading, setSellerLoading] = useState(false);

  // Get userId from store
  const userId = useUserStore((state) => state.userId);

  // Fetch seller info using userId from store
  useEffect(() => {
    if (userId) {
      setSellerLoading(true);
      fetch(`${import.meta.env.VITE_API_URL}/global-users/${userId}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
        .then((res) => res.json())
        .then((data) => {
          setSellerInfo(data);
          setSellerLoading(false);
        })
        .catch(() => {
          setSellerInfo(null);
          setSellerLoading(false);
        });
    } else {
      setSellerInfo(null);
    }
  }, [userId, token]);

  const { data: users, isLoading: usersLoading } = useQuery({
    queryKey: ['users'],
    queryFn: () => userService.fetchUsers(token),
  })

  const Breadcrumbs = () => (
    <nav className="mb-6 flex text-sm text-gray-500" aria-label="Breadcrumb">
      <ol className="inline-flex items-center space-x-1 md:space-x-3">
        <li><a href="/dashboard" className="hover:text-blue-600">Dashboard</a></li>
        <li>/</li>
        <li className="font-semibold text-gray-700">Utilisateurs</li>
      </ol>
    </nav>
  );


  const depositMutation = useMutation({
    mutationFn: async ({ id, amount }: { id: string; amount: number }) => {
      await userService.depositToUser(id, amount, token);
      if (userId) {
        await userService.createHistory({ type: 'Depot', amount, userId, betterId: depot.user?.id || '', token });
      }
    },
  })
  const withdrawMutation = useMutation({
    mutationFn: async ({ id, amount }: { id: string; amount: number }) => {
      await userService.withdrawFromUser(id, amount, token);
      if (userId) {
        await userService.createHistory({ type: 'Retrait', amount, userId, betterId: retrait.user?.id || '', token });
      }
    },
  })

  const userOptions = (users || []).map((u: User) => ({ value: u, label: `${u.phone} (${u.email})` }))

  return (
    <div className="space-y-6">
      <div className='flex justify-between items-center'>
        <h1 className="text-2xl font-bold mb-2">Géstion des Utilisateurs</h1>
        <Breadcrumbs />
      </div>
      <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-gray-200/70">
        <div className="mb-6 flex gap-2">
          <button
            className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${tab === 'depot' ? 'bg-indigo-600 text-white shadow' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
            onClick={() => setTab('depot')}
          >
            Faire un dépôt
          </button>
          <button
            className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${tab === 'retrait' ? 'bg-indigo-600 text-white shadow' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
            onClick={() => setTab('retrait')}
          >
            Faire un retrait
          </button>
        </div>
        {tab === 'depot' && (
          <form className="space-y-4 max-w-md mx-auto" onSubmit={e => {
            e.preventDefault();
            if (!depot.user || sellerInfo?.isBlocked) return;
            depositMutation.mutate({ id: depot.user.id, amount: Number(depot.amount) });
          }}>
            <div>
              <label className="block text-sm font-medium text-gray-700">Numéro de téléphone</label>
              <Select
                isLoading={usersLoading}
                options={userOptions}
                value={depot.user ? { value: depot.user, label: `${depot.user.phone} (${depot.user.email})` } : null}
                onChange={option => setDepot(d => ({ ...d, user: option ? (option as any).value : null }))}
                placeholder="Rechercher par numéro de téléphone..."
                isClearable
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Montant</label>
              <input
                type="number"
                className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-indigo-400"
                placeholder="Montant à déposer"
                value={depot.amount}
                onChange={e => setDepot({ ...depot, amount: e.target.value })}
                required
                disabled={sellerInfo?.isBlocked}
              />
            </div>
            <div className="flex justify-end pt-2">
              <button type="submit" className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700" disabled={depositMutation.status === 'pending' || sellerInfo?.isBlocked || sellerLoading || !depot.user}>
                {sellerLoading ? 'Chargement...' : sellerInfo?.isBlocked ? 'Vendeur bloqué' : depositMutation.status === 'pending' ? 'Dépôt...' : 'Déposer'}
              </button>
            </div>
            {sellerInfo?.isBlocked && <div className="text-red-500 mt-2">Ce vendeur est bloqué. Impossible d'effectuer un dépôt.</div>}
            {depositMutation.isError && <div className="text-red-500 mt-2">Erreur lors du dépôt.</div>}
            {depositMutation.isSuccess && <div className="text-green-600 mt-2">Dépôt effectué avec succès.</div>}
          </form>
        )}
        {tab === 'retrait' && (
          <form className="space-y-4 max-w-md mx-auto" onSubmit={e => {
            e.preventDefault();
            if (!retrait.user || sellerInfo?.isBlocked) return;
            withdrawMutation.mutate({ id: retrait.user.id, amount: Number(retrait.amount) });
          }}>
            <div>
              <label className="block text-sm font-medium text-gray-700">Numéro de téléphone</label>
              <Select
                isLoading={usersLoading}
                options={userOptions}
                value={retrait.user ? { value: retrait.user, label: `${retrait.user.phone} (${retrait.user.email})` } : null}
                onChange={option => setRetrait(d => ({ ...d, user: option ? (option as any).value : null }))}
                placeholder="Rechercher par numéro de téléphone..."
                isClearable
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Montant</label>
              <input
                type="number"
                className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-indigo-400"
                placeholder="Montant à retirer"
                value={retrait.amount}
                onChange={e => setRetrait({ ...retrait, amount: e.target.value })}
                required
                disabled={sellerInfo?.isBlocked}
              />
            </div>
            <div className="flex justify-end pt-2">
              <button type="submit" className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700" disabled={withdrawMutation.status === 'pending' || sellerInfo?.isBlocked || sellerLoading || !retrait.user}>
                {sellerLoading ? 'Chargement...' : sellerInfo?.isBlocked ? 'Vendeur bloqué' : withdrawMutation.status === 'pending' ? 'Retrait...' : 'Retirer'}
              </button>
            </div>
            {sellerInfo?.isBlocked && <div className="text-red-500 mt-2">Ce vendeur est bloqué. Impossible d'effectuer un retrait.</div>}
            {withdrawMutation.isError && <div className="text-red-500 mt-2">Erreur lors du retrait.</div>}
            {withdrawMutation.isSuccess && <div className="text-green-600 mt-2">Retrait effectué avec succès.</div>}
          </form>
        )}
      </div>
    </div>
  );
}

export default Users

