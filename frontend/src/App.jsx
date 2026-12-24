import { Routes, Route, Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { usePermissions } from './context/PermissionsContext';
import Login from './pages/Login';
import AdminLogin from './pages/AdminLogin';
import POS from './pages/POS';
import Dashboard from './pages/Dashboard';
import Analytics from './pages/Analytics';
import AdminControl from './pages/AdminControl';

const ProtectedRoute = ({ children, requiredPermission }) => {
  const { token } = useSelector((state) => state.auth);
  const { can, loaded } = usePermissions();

  if (!token) return <Navigate to="/login" replace />;
  if (requiredPermission && loaded && !can(requiredPermission)) {
    return <Navigate to="/" replace />;
  }
  return children;
};

const AdminRoute = ({ children }) => {
  const { token, user } = useSelector((state) => state.auth);
  if (!token || user?.role !== 'admin') {
    return <Navigate to="/admin/login" replace />;
  }
  return children;
};

function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/admin/login" element={<AdminLogin />} />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <POS />
          </ProtectedRoute>
        }
      />
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute requiredPermission="showDashboard">
            <Dashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/analytics"
        element={
          <ProtectedRoute requiredPermission="showAnalytics">
            <Analytics />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin"
        element={
          <AdminRoute>
            <AdminControl />
          </AdminRoute>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
