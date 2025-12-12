import { Routes, Route, Navigate } from 'react-router-dom';
import Dashboard from './Dashboard';
import Sellers from './Sellers';
import Succursale from './Succursale';
import Users from './Users';
import Historique from './Historique';
import Profile from './Profile';

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Dashboard />} />
      <Route path="sellers" element={<Sellers />} />
      <Route path="succursale" element={<Succursale />} />
      <Route path="users" element={<Users />} />
      <Route path="historique" element={<Historique />} />
      <Route path="profile" element={<Profile />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
