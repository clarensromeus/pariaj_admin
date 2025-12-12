import { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { fetchHistories } from '../services/users';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';

type User = {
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

const ITEMS_PER_PAGE = 20;

export default function Historique() {
  const token = localStorage.getItem('pariaj_token') || '';
  const { data: histories, isLoading, isError } = useQuery({
    queryKey: ['histories'],
    queryFn: () => fetchHistories(token),
  });

  // Filters
  const [typeFilter, setTypeFilter] = useState('');
  const [emailFilter, setEmailFilter] = useState('');
  const [search, setSearch] = useState('');
  const [dateFilter, setDateFilter] = useState<Date | null>(null);
  const [page, setPage] = useState(1);

  // Filtering logic
  const filteredHistories = useMemo(() => {
    let filtered = histories || [];
    if (typeFilter) filtered = filtered.filter(h => h.type === typeFilter);
    if (emailFilter) filtered = filtered.filter(h => h.user.email.toLowerCase().includes(emailFilter.toLowerCase()));
    if (dateFilter) {
      const dateStr = dateFilter.toISOString().slice(0, 10);
      filtered = filtered.filter(h => h.createdAt.slice(0, 10) === dateStr);
    }
    if (search) {
      filtered = filtered.filter(h =>
        h.user.firstname?.toLowerCase().includes(search.toLowerCase()) ||
        h.user.lastname?.toLowerCase().includes(search.toLowerCase()) ||
        h.user.email?.toLowerCase().includes(search.toLowerCase()) ||
        h.better?.phone?.includes(search)
      );
    }
    return filtered;
  }, [histories, typeFilter, emailFilter, dateFilter, search]);

  // Pagination logic
  const totalPages = Math.ceil(filteredHistories.length / ITEMS_PER_PAGE);
  const paginatedHistories = filteredHistories.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE);

  // Breadcrumbs
  const Breadcrumbs = () => (
    <nav className="mb-6 flex text-sm text-gray-500" aria-label="Breadcrumb">
      <ol className="inline-flex items-center space-x-1 md:space-x-3">
        <li><a href="/dashboard" className="hover:text-blue-600">Dashboard</a></li>
        <li>/</li>
        <li className="font-semibold text-gray-700">Historique</li>
      </ol>
    </nav>
  );

  // Search Icon SVG
  const SearchIcon = () => (
    <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
  );

  return (
    <div className="space-y-6">
      <div className='flex justify-between items-center'>
      <h1 className="text-2xl font-bold mb-2">Historique des Dépôts et Retraits</h1>
      <Breadcrumbs />
      </div>
      {/* Filters */}
      <div className="flex flex-wrap gap-4 mb-4 items-end p-4 rounded-xl shadow-sm z-20 relative">
        <div>
          <label className="block text-xs font-medium mb-1">Type</label>
          <select value={typeFilter} onChange={e => setTypeFilter(e.target.value)} className={`border border-gray-200 rounded px-2 py-1 focus:outline-none focus:ring-2 focus:ring-blue-200`}>
            <option value="">Tous</option>
            <option value="Depot">Depot</option>
            <option value="Retrait">Retrait</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium mb-1">Email</label>
          <input type="text" value={emailFilter} onChange={e => setEmailFilter(e.target.value)} placeholder="Rechercher par email" className={`border border-gray-200 rounded px-2 py-1 focus:outline-none focus:ring-2 focus:ring-blue-200`} />
        </div>
        <div>
          <label className="block text-xs font-medium mb-1">Date</label>
          <DatePicker
            selected={dateFilter}
            onChange={date => setDateFilter(date)}
            dateFormat="yyyy-MM-dd"
            placeholderText="Choisir une date"
            className={`border border-gray-200 rounded px-2 py-1 focus:outline-none focus:ring-2 focus:ring-blue-200 z-30 relative`}
            popperClassName="z-50"
            popperPlacement="bottom"
          />
        </div>
        <div className="flex-1 relative">
          <label className="block text-xs font-medium mb-1">Recherche</label>
          <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Nom, email, téléphone..." className={`border border-gray-200 rounded px-2 py-1 w-full pl-9 focus:outline-none focus:ring-2 focus:ring-blue-200`} />
          <span className="absolute left-2 top-7"><SearchIcon /></span>
        </div>
      </div>
      {/* Table */}
      <div className="overflow-x-auto rounded-2xl bg-white p-6 shadow-lg ring-1 ring-blue-200/70 z-10 relative">
        <table className="min-w-full divide-y divide-blue-200">
          <thead className="bg-blue-100 sticky top-0 z-10">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-bold text-blue-700 uppercase tracking-wider">Type</th>
              <th className="px-6 py-3 text-left text-xs font-bold text-blue-700 uppercase tracking-wider">Montant</th>
              <th className="px-6 py-3 text-left text-xs font-bold text-blue-700 uppercase tracking-wider">Date</th>
              <th className="px-6 py-3 text-left text-xs font-bold text-blue-700 uppercase tracking-wider">Heure</th>
              <th className="px-6 py-3 text-left text-xs font-bold text-blue-700 uppercase tracking-wider">Nom</th>
              <th className="px-6 py-3 text-left text-xs font-bold text-blue-700 uppercase tracking-wider">Email</th>
              <th className="px-6 py-3 text-left text-xs font-bold text-blue-700 uppercase tracking-wider">Téléphone</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-blue-100">
            {isLoading ? (
              <tr><td colSpan={7} className="px-6 py-4 text-center">Chargement...</td></tr>
            ) : isError ? (
              <tr><td colSpan={7} className="px-6 py-4 text-center text-red-600">Erreur lors du chargement de l'historique</td></tr>
            ) : paginatedHistories.length > 0 ? (
              paginatedHistories.map((item: History, idx) => {
                const dateObj = new Date(item.createdAt);
                const date = dateObj.toLocaleDateString();
                const time = dateObj.toLocaleTimeString();
                return (
                  <tr key={item.id} className={idx % 2 === 0 ? 'bg-blue-50 hover:bg-blue-100 transition' : 'hover:bg-blue-50 transition'}>
                    <td className="px-6 py-4 whitespace-nowrap font-semibold text-sm text-blue-700">
                      <span className={item.type === 'Depot' ? 'text-green-600' : 'text-red-600'}>{item.type}</span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-blue-500">{item.montant} HTG</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-blue-500">{date}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-blue-500">{time}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-blue-500">{item.user.firstname || ''} {item.user.lastname || ''}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-blue-500">{item.user.email}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-blue-500">{item.better?.phone || '-'}</td>
                  </tr>
                );
              })
            ) : (
              <tr><td colSpan={7} className="px-6 py-4 text-center">Aucun historique trouvé</td></tr>
            )}
          </tbody>
        </table>
        {/* Pagination */}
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
    </div>
  );
}
