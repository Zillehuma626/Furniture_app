import * as SecureStore from 'expo-secure-store';
import {
  createContext,
  useContext,
  useEffect,
  useState,
} from 'react';
import { postApi } from '../services/api';

export type UserProfile = {
  id?: string;
  name: string;
  email: string;
  phone?: string;
  address?: string;
};

type AuthContextValue = {
  token: string | null;
  user: UserProfile | null;
  isReady: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (user: UserProfile & { password: string }) => Promise<void>;
  signOut: () => Promise<void>;
  updateUser: (user: UserProfile) => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);
async function authenticate(
  path: 'login' | 'register',
  values: Record<string, string>,
): Promise<{ token: string; user: UserProfile }> {
  const payload = await postApi(`/users/${path}`, values);
  if (typeof payload !== 'object' || payload === null || !('token' in payload)) {
    throw new Error('The server returned an invalid authentication response.');
  }
  const token = payload.token;
  const responseUser =
    'user' in payload && typeof payload.user === 'object' && payload.user !== null
      ? payload.user
      : null;
  if (typeof token !== 'string' || !responseUser) {
    throw new Error('The server returned an invalid authentication response.');
  }

  return {
    token,
    user: {
      id: 'id' in responseUser && typeof responseUser.id === 'string' ? responseUser.id : undefined,
      name: 'name' in responseUser && typeof responseUser.name === 'string' ? responseUser.name : '',
      email:
        'email' in responseUser && typeof responseUser.email === 'string'
          ? responseUser.email
          : values.email,
      phone:
        'phone' in responseUser && typeof responseUser.phone === 'string'
          ? responseUser.phone
          : undefined,
      address:
        'address' in responseUser && typeof responseUser.address === 'string'
          ? responseUser.address
          : undefined,
    },
  };
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    async function restoreSession() {
      try {
        const [savedToken, savedUser] = await Promise.all([
          SecureStore.getItemAsync('mosfurex-token'),
          SecureStore.getItemAsync('mosfurex-user'),
        ]);
        if (savedToken && savedUser) {
          const parsedUser: unknown = JSON.parse(savedUser);
          if (
            typeof parsedUser === 'object' &&
            parsedUser !== null &&
            'name' in parsedUser &&
            typeof parsedUser.name === 'string' &&
            'email' in parsedUser &&
            typeof parsedUser.email === 'string'
          ) {
            setToken(savedToken);
            setUser({
              id: 'id' in parsedUser && typeof parsedUser.id === 'string' ? parsedUser.id : undefined,
              name: parsedUser.name,
              email: parsedUser.email,
              phone: 'phone' in parsedUser && typeof parsedUser.phone === 'string' ? parsedUser.phone : undefined,
              address: 'address' in parsedUser && typeof parsedUser.address === 'string' ? parsedUser.address : undefined,
            });
          }
        }
      } catch (error) {
        console.error('Unable to restore the saved session:', error);
      } finally {
        setIsReady(true);
      }
    }

    void restoreSession();
  }, []);

  async function saveSession(credentials: { token: string; user: UserProfile }) {
    await Promise.all([
      SecureStore.setItemAsync('mosfurex-token', credentials.token),
      SecureStore.setItemAsync('mosfurex-user', JSON.stringify(credentials.user)),
    ]);
    setToken(credentials.token);
    setUser(credentials.user);
  }

  const value: AuthContextValue = {
    token,
    user,
    isReady,
    signIn: async (email, password) => {
      await saveSession(await authenticate('login', { email, password }));
    },
    signUp: async ({ name, email, password, phone }) => {
      await authenticate('register', { name, email, password, phone: phone ?? '' });
    },
    signOut: async () => {
      await Promise.all([
        SecureStore.deleteItemAsync('mosfurex-token'),
        SecureStore.deleteItemAsync('mosfurex-user'),
      ]);
      setToken(null);
      setUser(null);
    },
    updateUser: async (updatedUser) => {
      await SecureStore.setItemAsync('mosfurex-user', JSON.stringify(updatedUser));
      setUser(updatedUser);
    },
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
