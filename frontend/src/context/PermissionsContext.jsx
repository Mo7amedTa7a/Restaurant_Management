import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useLocation } from 'react-router-dom';
import api from '../services/api';
import { logout } from '../store/slices/authSlice';
import { useAlert } from './AlertContext';
import { DEFAULT_CASHIER_PERMISSIONS } from '../constants/permissions';

const PermissionsContext = createContext(null);

function isJwtExpired(token) {
  try {
    const parts = String(token).split('.');
    if (parts.length !== 3) return false;
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const payload = JSON.parse(atob(base64));
    if (!payload.exp) return false;
    return payload.exp * 1000 < Date.now();
  } catch {
    return false;
  }
}

export const PermissionsProvider = ({ children }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { showAlert } = useAlert();
  const { user, token } = useSelector((state) => state.auth);
  const [cashierPermissions, setCashierPermissions] = useState(DEFAULT_CASHIER_PERMISSIONS);
  const [loaded, setLoaded] = useState(false);

  const isAdmin = String(user?.role || '').toLowerCase() === 'admin';

  // Auto-handle expired JWT tokens smoothly instead of failing silently with 401 errors
  useEffect(() => {
    const handleSessionExpired = () => {
      const wasAdminArea = location.pathname.startsWith('/admin');
      dispatch(logout());
      showAlert('انتهت جلسة الدخول السابقة — يرجى تسجيل الدخول مرة أخرى', 'error');
      navigate(wasAdminArea ? '/admin/login' : '/login', { replace: true });
    };

    window.addEventListener('fomo:session-expired', handleSessionExpired);
    return () => window.removeEventListener('fomo:session-expired', handleSessionExpired);
  }, [dispatch, navigate, location.pathname, showAlert]);

  const refreshPermissions = useCallback(async () => {
    try {
      const res = await api.get('/permissions');
      if (res.data?.permissions) {
        setCashierPermissions({ ...DEFAULT_CASHIER_PERMISSIONS, ...res.data.permissions });
      }
    } catch {
      // Fall back to safe defaults if backend has not restarted yet
    } finally {
      setLoaded(true);
    }
  }, []);

  useEffect(() => {
    if (!token) return;
    if (isJwtExpired(token)) {
      window.dispatchEvent(new CustomEvent('fomo:session-expired'));
      return;
    }

    let active = true;
    (async () => {
      try {
        const res = await api.get('/permissions');
        if (active && res.data?.permissions) {
          setCashierPermissions({ ...DEFAULT_CASHIER_PERMISSIONS, ...res.data.permissions });
        }
      } catch {
        // Keep safe defaults
      } finally {
        if (active) setLoaded(true);
      }
    })();
    return () => {
      active = false;
    };
  }, [token, user?.id]);

  const updatePermissions = useCallback(async (patch) => {
    const res = await api.put('/permissions', { permissions: patch });
    if (res.data?.permissions) {
      setCashierPermissions({ ...DEFAULT_CASHIER_PERMISSIONS, ...res.data.permissions });
    }
    return res.data?.permissions;
  }, []);

  /**
   * Admin always has full visibility & control; cashier follows configured flags.
   */
  const can = useCallback(
    (key) => {
      if (isAdmin) return true;
      return Boolean(cashierPermissions[key]);
    },
    [isAdmin, cashierPermissions]
  );

  const value = useMemo(
    () => ({
      isAdmin,
      loaded,
      cashierPermissions,
      can,
      updatePermissions,
      refreshPermissions,
    }),
    [isAdmin, loaded, cashierPermissions, can, updatePermissions, refreshPermissions]
  );

  return <PermissionsContext.Provider value={value}>{children}</PermissionsContext.Provider>;
};

// eslint-disable-next-line react-refresh/only-export-components
export const usePermissions = () => {
  const ctx = useContext(PermissionsContext);
  if (!ctx) {
    throw new Error('usePermissions must be used inside PermissionsProvider');
  }
  return ctx;
};
