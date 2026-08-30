import React from 'react';
import './App.css';
import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { RecordsProvider } from './context/RecordsContext';
import Sidebar from './components/Sidebar';
import Login from './pages/Login';
import Overview from './pages/Overview';
import ModuleView from './pages/ModuleView';
import Guide from './pages/Guide';
import { Toaster } from './components/ui/toaster';

function AppLayout() {
  return (
    <div className="flex min-h-screen bg-[#f3f5f9]">
      <Sidebar />
      <main className="flex-1 min-w-0 px-6 sm:px-10 py-8 max-w-[1400px]">
        <Outlet />
      </main>
    </div>
  );
}

function Protected({ children }) {
  const { user, loading } = useAuth();
  if (loading) {
    return <div className="min-h-screen flex items-center justify-center text-slate-400">Memuat...</div>;
  }
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

function PublicOnly({ children }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (user) return <Navigate to="/app/overview" replace />;
  return children;
}

function App() {
  return (
    <div className="App">
      <AuthProvider>
        <RecordsProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<Navigate to="/app/overview" replace />} />
              <Route path="/login" element={<PublicOnly><Login /></PublicOnly>} />
              <Route path="/app" element={<Protected><AppLayout /></Protected>}>
                <Route index element={<Navigate to="/app/overview" replace />} />
                <Route path="overview" element={<Overview />} />
                <Route path="module/:moduleId" element={<ModuleView />} />
                <Route path="guide" element={<Guide />} />
              </Route>
              <Route path="*" element={<Navigate to="/app/overview" replace />} />
            </Routes>
          </BrowserRouter>
          <Toaster />
        </RecordsProvider>
      </AuthProvider>
    </div>
  );
}

export default App;
