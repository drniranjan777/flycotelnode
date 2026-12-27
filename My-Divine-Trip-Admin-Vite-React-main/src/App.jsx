import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import AdminLayout from './components/layout/AdminLayout';
import RequireAuth from './components/layout/RequireAuth';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Packages from './pages/Packages';
import Hotels from './pages/Hotels';
import Cabs from './pages/Cabs';
import Cities from './pages/Cities';
import Airports from './pages/Airports';
import Categories from './pages/Categories';
import Inclusions from './pages/Inclusions';
import Users from './pages/Users';
import NotFound from './pages/NotFound';
import { BASE_PATH } from './api/client';

// Old URLs from the previous admin, kept so bookmarks still work.
const LEGACY_REDIRECTS = {
  '/cab': '/cabs',
  '/category': '/categories',
  '/city': '/cities',
  '/airport': '/airports',
  '/hotel': '/hotels',
  '/indculde': '/inclusions',
  '/package': '/packages',
  '/user': '/users',
};

export default function App() {
  return (
    <BrowserRouter basename={BASE_PATH || '/'}>
      <ToastContainer position="top-right" autoClose={3000} newestOnTop pauseOnFocusLoss={false} theme="colored" />
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route
          element={
            <RequireAuth>
              <AdminLayout />
            </RequireAuth>
          }
        >
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/packages" element={<Packages />} />
          <Route path="/hotels" element={<Hotels />} />
          <Route path="/cabs" element={<Cabs />} />
          <Route path="/cities" element={<Cities />} />
          <Route path="/airports" element={<Airports />} />
          <Route path="/categories" element={<Categories />} />
          <Route path="/inclusions" element={<Inclusions />} />
          <Route path="/users" element={<Users />} />
          {Object.entries(LEGACY_REDIRECTS).map(([from, to]) => (
            <Route key={from} path={from} element={<Navigate to={to} replace />} />
          ))}
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
