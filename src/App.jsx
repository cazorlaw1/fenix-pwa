// src/App.jsx
import React, { useState, useEffect } from 'react';
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  useNavigate,
} from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import MobileNavigation from './components/MobileNavigation';
import PullToRefresh from './components/PullToRefresh'; // <-- Importado correctamente
import { supabase } from './lib/supabase';

// Páginas
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import PendingApproval from './pages/PendingApproval';
import Profile from './pages/Profile';
import Users from './pages/Users';
import Inventory from './pages/Inventory';
import AdminModule from './pages/AdminModule';
import Vendedores from './pages/Vendedores';
import SalesModule from './pages/SalesModule';
import FinancialReports from './pages/FinancialReports';
import EmbalajeModule from './pages/EmbalajeModule';

function Unauthorized() {
  return (
    <div
      style={{
        backgroundColor: '#000000',
        color: '#ffffff',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        padding: '20px',
        textAlign: 'center',
        fontFamily: 'system-ui, sans-serif',
      }}
    >
      <div style={{ fontSize: '56px', marginBottom: '20px' }}>🚫</div>
      <h1
        style={{
          fontSize: '24px',
          fontWeight: 'bold',
          marginBottom: '10px',
          color: '#f87171',
        }}
      >
        Acceso Restringido
      </h1>
      <p
        style={{
          color: '#9ca3af',
          maxWidth: '420px',
          marginBottom: '24px',
          fontSize: '15px',
          lineHeight: '1.5',
        }}
      >
        No cuentas con los permisos necesarios para visualizar este módulo
        dentro del sistema.
      </p>
      <a
        href="/dashboard"
        style={{
          backgroundColor: '#dc2626',
          color: '#ffffff',
          padding: '12px 24px',
          borderRadius: '8px',
          textDecoration: 'none',
          fontWeight: '600',
          fontSize: '14px',
          boxShadow: '0 4px 12px rgba(220, 38, 38, 0.4)',
        }}
      >
        Volver al Panel Principal
      </a>
    </div>
  );
}

function SuspendedAccountView() {
  return (
    <div
      style={{
        backgroundColor: '#000000',
        color: '#ffffff',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        padding: '20px',
        textAlign: 'center',
        fontFamily: 'system-ui, sans-serif',
      }}
    >
      <div style={{ fontSize: '56px', marginBottom: '20px' }}>⚠️</div>
      <h1
        style={{
          fontSize: '24px',
          fontWeight: 'bold',
          marginBottom: '10px',
          color: '#ef4444',
        }}
      >
        Cuenta Suspendida o Inactiva
      </h1>
      <p
        style={{
          color: '#9ca3af',
          maxWidth: '440px',
          fontSize: '15px',
          lineHeight: '1.6',
        }}
      >
        Tu cuenta se encuentra actualmente suspendida o inactiva en el sistema.
        No posees acceso a ninguna sección ni funcionalidad. Debes hablar
        directamente con un{' '}
        <strong style={{ color: '#ffffff' }}>administrador</strong> para
        solucionar tu estatus.
      </p>
    </div>
  );
}

function AuthCallback() {
  const navigate = useNavigate();
  const { fetchProfile } = useAuth();

  useEffect(() => {
    const handleCallback = async () => {
      try {
        const {
          data: { session },
          error,
        } = await supabase.auth.getSession();
        if (error || !session) {
          navigate('/login');
          return;
        }
        const userProfile = await fetchProfile(session.user.id);
        if (userProfile?.role === 'pendiente' || !userProfile?.role) {
          navigate('/pending');
        } else {
          navigate('/');
        }
      } catch (err) {
        navigate('/login');
      }
    };
    handleCallback();
  }, [navigate, fetchProfile]);

  return (
    <div
      style={{
        backgroundColor: '#000000',
        color: '#ffffff',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100vh',
        fontFamily: 'system-ui',
      }}
    >
      <p>Verificando credenciales del sistema...</p>
    </div>
  );
}

function RoleProtectedRoute({ allowedRoles }) {
  const { user, profile, loading: authLoading } = useAuth();
  const [checking, setChecking] = useState(true);
  const [profileMissing, setProfileMissing] = useState(false);

  useEffect(() => {
    async function verifyUserExists() {
      if (!user) {
        setChecking(false);
        return;
      }
      if (profile && profile.role) {
        setChecking(false);
        return;
      }
      try {
        const { data, error } = await supabase
          .from('profiles')
          .select('id')
          .eq('id', user.id)
          .maybeSingle();

        if (error || !data) {
          await supabase.auth.signOut();
          setProfileMissing(true);
        }
      } catch (err) {
        console.error('Error verificando perfil:', err);
      } finally {
        setChecking(false);
      }
    }
    if (!authLoading) {
      verifyUserExists();
    }
  }, [user, profile, authLoading]);

  if (authLoading || checking) {
    return (
      <div
        style={{
          backgroundColor: '#000000',
          color: '#ffffff',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          height: '100vh',
          fontFamily: 'system-ui',
        }}
      >
        <p>Cargando sistema...</p>
      </div>
    );
  }

  if (!user || profileMissing) {
    return <Navigate to="/login" replace />;
  }

  const currentRole = (profile?.role || user?.role || '').toLowerCase().trim();
  const isActive = profile?.is_active ?? user?.is_active ?? true;

  if (isActive === false || currentRole === 'suspendido') {
    return <SuspendedAccountView />;
  }
  if (currentRole === 'pendiente' || !currentRole) {
    return <Navigate to="/pending" replace />;
  }
  if (allowedRoles && !allowedRoles.includes(currentRole)) {
    return <Unauthorized />;
  }
  return null;
}

function Layout({ children, activeTab, setActiveTab }) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  return (
    <div
      style={{
        display: 'flex',
        width: '100vw',
        height: '100vh',
        maxHeight: '100vh',
        backgroundColor: '#f9fafb',
        position: 'relative',
        overflow: 'hidden',
        boxSizing: 'border-box',
      }}
    >
      <div className="desktop-sidebar-wrapper">
        <Sidebar />
      </div>
      <div
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          minWidth: '0',
          height: '100%',
          overflow: 'hidden',
          position: 'relative',
        }}
      >
        <Header
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
        />
        <main
          style={{
            flex: 1,
            overflowY: 'auto',
            overflowX: 'hidden',
            width: '100%',
            boxSizing: 'border-box',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          {/* PullToRefresh envuelve las vistas para permitir actualizar deslizando hacia abajo */}
          <PullToRefresh>
            <div style={{ width: '100%', flex: 1, paddingBottom: '24px' }}>
              {children}
            </div>
          </PullToRefresh>
        </main>
      </div>
      <MobileNavigation
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
      />
      <style>{`
        * { box-sizing: border-box; }
        html, body, #root { margin: 0; padding: 0; width: 100%; height: 100%; overflow: hidden; font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
        @media (max-width: 768px) { .desktop-sidebar-wrapper { display: none !important; } }
        @media (min-width: 769px) { .desktop-sidebar-wrapper { display: block !important; } }
      `}</style>
    </div>
  );
}

function DashboardWrapper() {
  const [activeTab, setActiveTab] = useState('administrador');
  return (
    <Layout activeTab={activeTab} setActiveTab={setActiveTab}>
      <Dashboard overrideRole={activeTab} />
    </Layout>
  );
}

function VendedoresWrapper() {
  const { user } = useAuth();
  const navigate = useNavigate();
  return (
    <Layout>
      <Vendedores
        currentUser={user || { id: '', role: 'vendedor' }}
        onSelectSellerHistory={(v) =>
          navigate(`/ventas/historial?sellerId=${v.id}`)
        }
      />
    </Layout>
  );
}

export default function App() {
  useEffect(() => {
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js').catch(() => {});
      });
    }
  }, []);

  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/pending" element={<PendingApproval />} />
          <Route path="/auth/callback" element={<AuthCallback />} />
          <Route path="/" element={<Navigate to="/dashboard" replace />} />

          <Route
            path="/dashboard"
            element={
              <>
                <RoleProtectedRoute
                  allowedRoles={[
                    'administrador',
                    'tecnico',
                    'gerente',
                    'supervisor',
                    'vendedor',
                    'stock',
                  ]}
                />
                <DashboardWrapper />
              </>
            }
          />
          <Route
            path="/finanzas"
            element={
              <>
                <RoleProtectedRoute
                  allowedRoles={['administrador', 'tecnico']}
                />
                <Layout>
                  <FinancialReports />
                </Layout>
              </>
            }
          />
          <Route
            path="/inventario"
            element={
              <>
                <RoleProtectedRoute
                  allowedRoles={[
                    'administrador',
                    'tecnico',
                    'gerente',
                    'supervisor',
                    'stock',
                    'vendedor',
                  ]}
                />
                <Layout>
                  <Inventory />
                </Layout>
              </>
            }
          />
          <Route
            path="/usuarios"
            element={
              <>
                <RoleProtectedRoute
                  allowedRoles={['administrador', 'tecnico']}
                />
                <Layout>
                  <Users />
                </Layout>
              </>
            }
          />
          <Route
            path="/administrativo"
            element={
              <>
                <RoleProtectedRoute
                  allowedRoles={['administrador', 'tecnico']}
                />
                <Layout>
                  <AdminModule />
                </Layout>
              </>
            }
          />
          <Route
            path="/vendedores"
            element={
              <>
                <RoleProtectedRoute
                  allowedRoles={[
                    'administrador',
                    'tecnico',
                    'gerente',
                    'supervisor',
                  ]}
                />
                <VendedoresWrapper />
              </>
            }
          />
          <Route
            path="/ventas"
            element={
              <>
                <RoleProtectedRoute
                  allowedRoles={[
                    'administrador',
                    'tecnico',
                    'gerente',
                    'supervisor',
                    'vendedor',
                  ]}
                />
                <Layout>
                  <SalesModule />
                </Layout>
              </>
            }
          />
          <Route
            path="/embalaje"
            element={
              <>
                <RoleProtectedRoute
                  allowedRoles={[
                    'administrador',
                    'tecnico',
                    'gerente',
                    'supervisor',
                    'vendedor',
                    'stock',
                  ]}
                />
                <Layout>
                  <EmbalajeModule />
                </Layout>
              </>
            }
          />
          <Route
            path="/profile"
            element={
              <>
                <RoleProtectedRoute
                  allowedRoles={[
                    'administrador',
                    'tecnico',
                    'gerente',
                    'supervisor',
                    'vendedor',
                    'stock',
                  ]}
                />
                <Layout>
                  <Profile />
                </Layout>
              </>
            }
          />

          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}
