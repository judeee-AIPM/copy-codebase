'use client';

import { usePathname, useRouter } from 'next/navigation';
import {
  createContext,
  JSX,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useState
} from 'react';

import LoadingView from '@/app/loading';
import { toast } from '@/components/ui/toast';
import { paths } from '@/config/paths';
import { apiClient } from '@/lib/api-client';
import { getCookie, setCookie } from '@/lib/cookies';

interface User {
  name: string;
  email: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (data: { data: User; token: string; refreshToken: string }) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

const UN_AUTH_ROUTE_PATTERNS = [
  /^\/login$/,
  /^\/test$/,
  /^\/signup$/,
  /^\/signup-success$/,
  /^\/verify-email(\/[^/]+)?$/,
  /^\/forgot-password$/,
  /^\/checkout(\/[^/]+)?$/
];

const INACTIVITY_LIMIT = 5 * 60 * 1000;
let activityTimeout: NodeJS.Timeout | null = null;

export const AuthProvider = ({ children }: AuthProviderProps): JSX.Element => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  const accessToken = getCookie('access-token');

  const getProfile = useCallback(async () => {
    if (!accessToken) return;
    return;
  }, [accessToken]);

  const checkUserAuthentication = useCallback(async () => {
    try {
      const isUnauthRoute = UN_AUTH_ROUTE_PATTERNS.some((pattern) =>
        pattern.test(pathname)
      );

      if (isUnauthRoute) {
        setLoading(false);
        return;
      }

      if (!accessToken) {
        router.replace(paths.auth.login());
        return;
      }
    } catch {
      router.replace(paths.auth.login());
    } finally {
      if (accessToken) setLoading(false);
    }
  }, [accessToken, pathname, router]);

  useEffect(() => {
    checkUserAuthentication();
  }, [checkUserAuthentication]);

  useEffect(() => {
    getProfile();
  }, [getProfile]);

  const login = useCallback(
    ({
      token,
      refreshToken,
      data
    }: {
      token: string;
      refreshToken: string;
      data: User;
    }): void => {
      setCookie('access-token', token);
      setCookie('refresh-token', refreshToken);

      apiClient['accessToken'] = token;
      apiClient['refreshToken'] = refreshToken;

      setUser(data);
    },
    []
  );

  const logout = useCallback((): void => {
    apiClient.logout();
    setUser(null);
    toast.success('Logged out successfully');
    // Use replace to avoid keeping dashboard in history
    router.replace(paths.auth.login());
    // Hard redirect as a fallback to immediately tear down app state and in-flight requests
    if (typeof window !== 'undefined') {
      window.location.replace(paths.auth.login());
    }
  }, [router]);

  const resetInactivityTimer = useCallback(() => {
    if (!user) return;

    if (activityTimeout) clearTimeout(activityTimeout);

    activityTimeout = setTimeout(() => {
      logout();
    }, INACTIVITY_LIMIT);
  }, [user, logout]);

  useEffect(() => {
    if (!user) return;

    const events = ['click', 'mousemove', 'keydown', 'scroll', 'touchstart'];

    const handleActivity = () => {
      resetInactivityTimer();
    };

    events.forEach((event) => window.addEventListener(event, handleActivity));

    resetInactivityTimer();

    return () => {
      events.forEach((event) =>
        window.removeEventListener(event, handleActivity)
      );
      if (activityTimeout) clearTimeout(activityTimeout);
    };
  }, [user, resetInactivityTimer]);

  if (loading) {
    return <LoadingView />;
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
