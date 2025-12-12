import { Routes, Route, Navigate, NavLink, Outlet } from 'react-router-dom'
import Historique from './routes/Historique';
// import AppRoutes from './routes/AppRoutes';
import Succursale from './routes/Succursale';
import Users from './routes/Users';
import Sellers from './routes/Sellers';
import { AuthProvider, RequireAuth } from './utils/AuthProvider';
import LoginPage from './routes/LoginPage';
import { useEffect } from "react";
import { jwtDecode } from "jwt-decode";
import { useUserStore } from "./store/user";
import { useRef, useState } from 'react';
import { useAuth } from './utils/AuthProvider';
import Profile from './routes/Profile';
import Dashboard from './routes/Dashboard';


function classNames(...classes: Array<string | boolean | undefined>) {
  return classes.filter(Boolean).join(' ')
}

function heroiconUrl(name: string, variant: 'outline' | 'solid' = 'outline', color = 'white') {
  const encoded = encodeURIComponent(color)
  const iconName = variant === 'solid' ? `${name}-solid` : name
  return `https://api.iconify.design/heroicons/${iconName}.svg?color=${encoded}`
}

function Sidebar() {
  const [userRole, setUserRole] = useState(localStorage.getItem('pariaj_role'));

  useEffect(() => {
    function handleStorage() {
      setUserRole(localStorage.getItem('pariaj_role'));
    }
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      const currentRole = localStorage.getItem('pariaj_role');
      setUserRole(prev => (prev !== currentRole ? currentRole : prev));
    }, 500);
    return () => clearInterval(interval);
  }, []);

  const sidebarLinks = userRole === 'SELLER'
    ? [
      { to: '/users', label: 'Gestion utilisateurs', icon: heroiconUrl('users', 'outline', 'white'), color: 'bg-fuchsia-500' },
      { to: '/profile', label: 'Profil', icon: heroiconUrl('user', 'outline', 'white'), color: 'bg-gray-500' },
      ]
    : [
        { to: '/', label: 'Dashboard', icon: heroiconUrl('home', 'outline', 'white'), color: 'bg-indigo-500' },
        { to: '/sellers', label: 'Sellers', icon: heroiconUrl('shopping-bag', 'outline', 'white'), color: 'bg-emerald-500' },
        { to: '/succursale', label: 'Succursale', icon: heroiconUrl('building-office', 'outline', 'white'), color: 'bg-sky-500' },
        { to: '/users', label: 'Gestion utilisateurs', icon: heroiconUrl('users', 'outline', 'white'), color: 'bg-fuchsia-500' },
        { to: '/historique', label: 'Historique', icon: heroiconUrl('document-text', 'outline', 'white'), color: 'bg-orange-500' },
        { to: '/profile', label: 'Profil', icon: heroiconUrl('user', 'outline', 'white'), color: 'bg-gray-500' },
      ];

  const linkBase =
    'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors';
  const iconBase = 'size-5';
  const iconWrap = 'flex size-7 items-center justify-center rounded-md text-white';
  return (
    <nav className="h-full p-4">
      <div className="mb-6 px-2">
        <span className="text-lg font-semibold">Pariaj Admin</span>
      </div>
      <ul className="space-y-1">
        {sidebarLinks.map(link => (
          <li key={link.to}>
            <NavLink
              to={link.to}
              end={link.to === '/'}
              className={({ isActive }) =>
                classNames(
                  linkBase,
                  isActive
                    ? 'bg-indigo-50 text-indigo-600'
                    : 'text-gray-700 hover:bg-gray-100'
                )
              }
            >
              <span className={classNames(iconWrap, link.color)}>
                <img className={iconBase} src={link.icon} alt={link.label} />
              </span>
              <span>{link.label}</span>
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function Navbar() {
  const { logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close menu on outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    if (menuOpen) {
      document.addEventListener('mousedown', handleClick);
    }
    return () => document.removeEventListener('mousedown', handleClick);
  }, [menuOpen]);

  function handleLogout() {
    localStorage.clear();
    logout();
    window.location.reload();
  }

  return (
    <header className="sticky top-0 z-10 border-b border-gray-200 bg-white/80 backdrop-blur">
      <div className="flex h-16 items-center justify-between px-6">
        <div className="relative w-full max-w-md">
          <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-gray-400">
            <img className="size-5" src={heroiconUrl('magnifying-glass', 'outline', '#9CA3AF')} alt="Search" />
          </span>
          <input
            type="text"
            placeholder="Search..."
            className="w-full rounded-lg border border-gray-200 bg-white py-2 pl-10 pr-3 text-sm outline-none ring-0 placeholder:text-gray-400 focus:border-indigo-400 focus:bg-white focus:shadow-sm"
          />
        </div>
        <div className="flex items-center gap-4">
          <button className="relative rounded-lg p-2 text-gray-600 hover:bg-gray-100">
            <img className="size-6" src={heroiconUrl('bell', 'outline', '#4B5563')} alt="Notifications" />
            <span className="absolute -right-1 -top-1 inline-flex size-5 items-center justify-center rounded-full bg-red-500 text-xs font-semibold text-white">3</span>
          </button>
          <div className="relative" ref={menuRef}>
            <img
              src="https://images.squarespace-cdn.com/content/v1/576bdeb69de4bb52676104fe/1621270608876-AY0ROU9CFYQORJQ9TFHT/new-hampshire-headshots-project-manager-8.jpg"
              alt="User"
              className="size-9 rounded-full border border-gray-200 object-cover cursor-pointer"
              onClick={() => setMenuOpen((open) => !open)}
            />
            {menuOpen && (
              <div className="absolute right-0 mt-2 w-48 rounded-lg bg-white shadow-lg ring-1 ring-gray-200 z-50">
                <ul className="py-2">
                  <li>
                    <button className="flex w-full items-center gap-3 px-4 py-2 text-gray-700 hover:bg-gray-100" onClick={() => setMenuOpen(false)}>
                      <img src={heroiconUrl('user', 'outline', '#6366F1')} className="size-5" alt="Profil" />
                      <span>Profil</span>
                    </button>
                  </li>
                  <li>
                    <button className="flex w-full items-center gap-3 px-4 py-2 text-red-600 hover:bg-red-50" onClick={handleLogout}>
                      <img src={heroiconUrl('arrow-left-on-rectangle', 'outline', '#EF4444')} className="size-5" alt="Déconnecter" />
                      <span>Déconnecter</span>
                    </button>
                  </li>
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

function AppLayout() {

  const setUserId = useUserStore((state) => state.setUserId);

  useEffect(() => {
    const token = localStorage.getItem("pariaj_token");
    if (token) {
      try {
        const decoded: any = jwtDecode(token);
        const userId = decoded.sub;
        setUserId(userId);
      } catch (e) {
        setUserId(null);
      }
    } else {
      setUserId(null);
    }
  }, [setUserId]);

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      <aside className="fixed inset-y-0 left-0 w-64 border-r border-gray-200 bg-white/90 backdrop-blur">
        <Sidebar />
      </aside>
      <div className="ml-64 flex min-h-screen flex-col">
        <Navbar />
        <main className="flex-1 p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}


export default function App() {
  const [userRole, setUserRole] = useState(localStorage.getItem('pariaj_role'));

  useEffect(() => {
    function handleStorage() {
      setUserRole(localStorage.getItem('pariaj_role'));
    }
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      const currentRole = localStorage.getItem('pariaj_role');
      setUserRole(prev => (prev !== currentRole ? currentRole : prev));
    }, 500);
    return () => clearInterval(interval);
  }, []);

  return (
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route element={<RequireAuth />}> 
          <Route path="/" element={<AppLayout />}> 
            {userRole === 'SELLER' ? (
              <Route index element={<Users />} />
            ) : (
              <Route index element={<Dashboard />} />
            )}
            <Route path="sellers" element={<Sellers />} />
            <Route path="succursale" element={<Succursale />} />
            <Route path="users" element={<Users />} />
            <Route path="historique" element={<Historique />} />
            <Route path="profile" element={<Profile />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthProvider>
  );
}