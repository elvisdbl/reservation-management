import { Toaster } from 'sonner';
import Dashboard from './modules/dashboard/pages/Dashboard';
import Reservations from './modules/reservations/pages/Reservations';
import SpaceDetails from './modules/detail/pages/SpaceDetails';
import NotFound from './modules/notFound/pages/NotFound';
import AdminDashboard from './modules/admin/pages/AdminDashboard';
import { BrowserRouter, Route, Routes } from 'react-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import Layout from './shared/components/layouts/Layout';

const queryClient = new QueryClient();

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Toaster position="bottom-right" />
      <BrowserRouter>
        <Layout>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/reservations" element={<Reservations />} />
            <Route path="/spaces/:id" element={<SpaceDetails />} />
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;
