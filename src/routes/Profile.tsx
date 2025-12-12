import { useEffect, useState } from 'react';
import { useUserStore } from '../store/user';

function InfoItem({ icon, label, value }: { icon: string; label: string; value: string | React.ReactNode }) {
  return (
    <div className="flex items-center gap-3 p-3 rounded-lg bg-gray-50 hover:bg-gray-100 transition">
      <span className="flex items-center justify-center w-8 h-8 rounded-full bg-indigo-100">
        <img src={icon} alt={label} className="w-5 h-5" />
      </span>
      <div>
        <div className="text-xs text-gray-500">{label}</div>
        <div className="text-sm font-medium text-gray-800">{value}</div>
      </div>
    </div>
  );
}

export default function Profile() {
  const token = localStorage.getItem('pariaj_token') || '';
  const userId = useUserStore((state) => state.userId);
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (userId) {
      setLoading(true);
      fetch(`${import.meta.env.VITE_API_URL}/global-users/${userId}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
        .then((res) => res.json())
        .then((data) => {
          setUser(data);
          setLoading(false);
        })
        .catch(() => {
          setUser(null);
          setLoading(false);
        });
    } else {
      setUser(null);
      setLoading(false);
    }
  }, [userId, token]);

  if (loading) {
    return <div className="p-8 text-center text-gray-500 animate-pulse">Chargement du profil...</div>;
  }

  if (!user) {
    return <div className="p-8 text-center text-red-500">Impossible de charger le profil utilisateur.</div>;
  }

  const avatar = user.user.avatar || 'https://api.iconify.design/heroicons/user.svg?color=%239CA3AF';
  const statusBadge = (
    <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold shadow-sm ${user.isBlocked ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-600'}`}>
      <img src={`https://api.iconify.design/heroicons/${user.isBlocked ? 'no-symbol' : 'check-circle'}.svg?color=${user.isBlocked ? '%23EF4444' : '%2310B981'}`} className="w-4 h-4" alt="status" />
      {user.isBlocked ? 'Bloqué' : 'Actif'}
    </span>
  );

  return (
    <div className="max-w-2xl mx-auto mt-10">
      <div className="relative rounded-3xl bg-gradient-to-br from-indigo-50 to-white shadow-xl ring-1 ring-gray-200/70 p-0 overflow-hidden">
        {/* Header */}
        <div className="flex flex-col items-center justify-center pt-10 pb-6 bg-gradient-to-r from-indigo-500 to-fuchsia-500 text-white">
          <img src={avatar} alt="Avatar" className="w-28 h-28 rounded-full border-4 border-white shadow-lg mb-3" />
          <h1 className="text-3xl font-bold mb-1">{user.user.firstname} {user.user.lastname}</h1>
          <div className="flex items-center gap-2 mb-2">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-white/20 text-sm font-medium">
              <img src="https://api.iconify.design/heroicons/user.svg?color=white" className="w-4 h-4" alt="role" />
              {user.user.role}
            </span>
            {statusBadge}
          </div>
          <button className="mt-2 px-4 py-1.5 rounded-lg bg-white/90 text-indigo-600 font-semibold shadow hover:bg-indigo-100 transition">Modifier le profil</button>
        </div>
        {/* Info Card */}
        <div className="p-8 grid grid-cols-1 sm:grid-cols-2 gap-6">
          <InfoItem icon="https://api.iconify.design/heroicons/envelope.svg?color=%234F46E5" label="Email" value={user.user.email} />
          <InfoItem icon="https://api.iconify.design/heroicons/phone.svg?color=%234F46E5" label="Téléphone" value={user.user.phone || 'N/A'} />
          <InfoItem icon="https://api.iconify.design/heroicons/identification.svg?color=%234F46E5" label="ID utilisateur" value={user.user.id} />
          <InfoItem icon="https://api.iconify.design/heroicons/office-building.svg?color=%234F46E5" label="Succursale" value={user.surcussale?.name || 'N/A'} />
          <InfoItem icon="https://api.iconify.design/heroicons/shield-check.svg?color=%234F46E5" label="Rôle" value={user.user.role} />
        </div>
      </div>
    </div>
  );
}
