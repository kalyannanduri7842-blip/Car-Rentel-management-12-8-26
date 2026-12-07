import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Provider } from 'react-redux';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { ProtectedRoute } from './components/ProtectedRoute';
import { AdminPortalPage } from './pages/AdminPortalPage';
import { BranchManagerPortalPage } from './pages/BranchManagerPortalPage';
import { CustomerPortalPage } from './pages/CustomerPortalPage';
import { HomePage } from './pages/HomePage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { StaffPortalPage } from './pages/StaffPortalPage';
import { VehicleDetailBookingPage } from './pages/VehicleDetailBookingPage';
import { store } from './store';

const queryClient = new QueryClient({ defaultOptions: { queries: { staleTime: 25_000, retry: 1 } } });

export function App() {
  return (
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
            <Navbar />
            <main>
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/vehicles/:id" element={<VehicleDetailBookingPage />} />
                <Route path="/customer/bookings" element={<ProtectedRoute roles={['CUSTOMER']}><CustomerPortalPage /></ProtectedRoute>} />
                <Route path="/branch" element={<ProtectedRoute roles={['BRANCH_MANAGER', 'ADMIN']}><BranchManagerPortalPage /></ProtectedRoute>} />
                <Route path="/staff" element={<ProtectedRoute roles={['OPERATIONS_STAFF', 'BRANCH_MANAGER', 'ADMIN']}><StaffPortalPage /></ProtectedRoute>} />
                <Route path="/admin" element={<ProtectedRoute roles={['ADMIN']}><AdminPortalPage /></ProtectedRoute>} />
              </Routes>
            </main>
          </div>
        </BrowserRouter>
      </QueryClientProvider>
    </Provider>
  );
}

export default App;
