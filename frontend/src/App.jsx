import { Navigate, Route, Routes } from 'react-router-dom';
import RequireAuth from './auth/RequireAuth';
import LoginPage from './pages/LoginPage';
import MenuPage from './pages/MenuPage';
import GalaxyPage from './pages/GalaxyPage';

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route element={<RequireAuth />}>
        <Route path="/" element={<MenuPage />} />
        <Route path="/galaxy/:galaxyId" element={<GalaxyPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
