import { router } from 'expo-router';
import * as SecureStore from 'expo-secure-store';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Alert } from 'react-native';
import { configureAuthBridge } from '../services/http';
import * as authApi from '../services/auth';
import { userSchema, type User } from '../services/schemas';

const TOKEN_KEY = 'mosfurex-token';
const USER_KEY = 'mosfurex-user';

export type UserProfile = User;

type AuthContextValue = {
  token: string | null;
  user: UserProfile | null;
  isReady: boolean;
  isAuthenticated: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (input: authApi.Registration) => Promise<void>;
  signOut: () => Promise<void>;
  /** Saves to the backend, then persists what the server echoes back. */
  updateProfile: (update: authApi.ProfileUpdate) => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isReady, setIsReady] = useState(false);

  // The HTTP layer reads the token through a ref so it always sees the
  // current value rather than one captured when the bridge was registered.
  const tokenRef = useRef<string | null>(null);
  useEffect(() => {
    tokenRef.current = token;
  }, [token]);

  const clearSession = useCallback(async () => {
    await Promise.all([
      SecureStore.deleteItemAsync(TOKEN_KEY),
      SecureStore.deleteItemAsync(USER_KEY),
    ]);
    setToken(null);
    setUser(null);
  }, []);

  const saveSession = useCallback(
    async (credentials: { token: string; user: UserProfile }) => {
      await Promise.all([
        SecureStore.setItemAsync(TOKEN_KEY, credentials.token),
        SecureStore.setItemAsync(USER_KEY, JSON.stringify(credentials.user)),
      ]);
      setToken(credentials.token);
      setUser(credentials.user);
    },
    [],
  );

  // Restore a saved session on launch.
  useEffect(() => {
    async function restoreSession() {
      try {
        const [savedToken, savedUser] = await Promise.all([
          SecureStore.getItemAsync(TOKEN_KEY),
          SecureStore.getItemAsync(USER_KEY),
        ]);

        if (savedToken && savedUser) {
          const parsed = userSchema.safeParse(JSON.parse(savedUser));
          if (parsed.success) {
            setToken(savedToken);
            setUser(parsed.data);
          } else {
            // Stored profile no longer matches the shape we expect.
            await clearSession();
          }
        }
      } catch (error) {
        console.error('Unable to restore the saved session:', error);
      } finally {
        setIsReady(true);
      }
    }

    void restoreSession();
  }, [clearSession]);

  // Give the HTTP layer the token, and a way to tell us the server rejected it.
  useEffect(() => {
    let expiring = false;

    configureAuthBridge({
      getToken: () => tokenRef.current,
      onUnauthorized: () => {
        // The backend signs tokens with a 1 hour expiry and offers no refresh
        // route, so a 401 on a stored token means the session is simply over.
        if (expiring || tokenRef.current === null) {
          return;
        }
        expiring = true;
        void clearSession().finally(() => {
          expiring = false;
          Alert.alert('Session expired', 'Please sign in again.');
          router.replace('/login');
        });
      },
    });

    return () => configureAuthBridge(null);
  }, [clearSession]);

  const value = useMemo<AuthContextValue>(
    () => ({
      token,
      user,
      isReady,
      isAuthenticated: token !== null,

      signIn: async (email, password) => {
        const response = await authApi.login({ email, password });
        await saveSession({
          token: response.token,
          user: { ...response.user, email: response.user.email || email },
        });
      },

      // Registering does not start a session - the user is sent to login.
      signUp: async (input) => {
        await authApi.register(input);
      },

      signOut: clearSession,

      updateProfile: async (update) => {
        // Trust the server's copy rather than the form's, so the stored
        // profile always matches what was actually saved.
        const saved = await authApi.updateProfile(update);
        await SecureStore.setItemAsync(USER_KEY, JSON.stringify(saved));
        setUser(saved);
      },
    }),
    [token, user, isReady, saveSession, clearSession],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
