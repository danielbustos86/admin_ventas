import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, RequireAuth } from './auth';
import { Layout } from './components/Layout';
import { LoginPage } from './pages/LoginPage';
import { CategoriasPage } from './pages/CategoriasPage';
import { ProductosPage } from './pages/ProductosPage';
import { InsumosPage } from './pages/InsumosPage';
import { VentasPage } from './pages/VentasPage';
import { KioskoPage } from './pages/KioskoPage';
import { SaboresPage } from './pages/SaboresPage';
import { VisitasPage } from './pages/VisitasPage';
import { HorarioPage } from './pages/HorarioPage';
import { GiftcardsPage } from './pages/GiftcardsPage';
import { FidelizacionPage } from './pages/FidelizacionPage';
import { ClientesPage } from './pages/ClientesPage';

export function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route
          element={
            <RequireAuth>
              <Layout />
            </RequireAuth>
          }
        >
          <Route path="/" element={<Navigate to="/ventas" replace />} />
          <Route path="/ventas" element={<VentasPage />} />
          <Route path="/categorias" element={<CategoriasPage />} />
          <Route path="/productos" element={<ProductosPage />} />
          <Route path="/insumos" element={<InsumosPage />} />
          <Route path="/kiosko" element={<KioskoPage />} />
          <Route path="/sabores" element={<SaboresPage />} />
          <Route path="/visitas" element={<VisitasPage />} />
          <Route path="/horario" element={<HorarioPage />} />
          <Route path="/giftcards" element={<GiftcardsPage />} />
          <Route path="/fidelizacion" element={<FidelizacionPage />} />
          <Route path="/clientes" element={<ClientesPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthProvider>
  );
}
