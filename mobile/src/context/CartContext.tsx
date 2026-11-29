import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
} from 'react';
import { cartSchema, type CartItem } from '../services/schemas';
import { useAuth } from './AuthContext';

const CART_KEY = 'mosfurex-cart-v1';

export type { CartItem };

type CartAction =
  | { type: 'hydrate'; items: CartItem[] }
  | { type: 'add'; product: Omit<CartItem, 'quantity'> }
  | { type: 'increase'; id: string }
  | { type: 'decrease'; id: string }
  | { type: 'remove'; id: string }
  | { type: 'clear' };

function cartReducer(items: CartItem[], action: CartAction): CartItem[] {
  switch (action.type) {
    case 'hydrate':
      return action.items;

    case 'add': {
      const existing = items.find((item) => item.id === action.product.id);
      if (existing) {
        return items.map((item) =>
          item.id === action.product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item,
        );
      }
      return [...items, { ...action.product, quantity: 1 }];
    }

    case 'increase':
      return items.map((item) =>
        item.id === action.id ? { ...item, quantity: item.quantity + 1 } : item,
      );

    case 'decrease':
      return items
        .map((item) =>
          item.id === action.id ? { ...item, quantity: item.quantity - 1 } : item,
        )
        .filter((item) => item.quantity > 0);

    case 'remove':
      return items.filter((item) => item.id !== action.id);

    case 'clear':
      return [];
  }
}

type CartContextValue = {
  items: CartItem[];
  totalPrice: number;
  itemCount: number;
  isReady: boolean;
  addItem: (product: Omit<CartItem, 'quantity'>) => void;
  increaseQuantity: (id: string) => void;
  decreaseQuantity: (id: string) => void;
  removeItem: (id: string) => void;
  clearCart: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, dispatch] = useReducer(cartReducer, []);
  const [isReady, setIsReady] = useState(false);
  const { token, isReady: authIsReady } = useAuth();

  // Load the saved cart once on launch.
  useEffect(() => {
    async function restoreCart() {
      try {
        const saved = await AsyncStorage.getItem(CART_KEY);
        if (saved) {
          const parsed = cartSchema.safeParse(JSON.parse(saved));
          if (parsed.success) {
            dispatch({ type: 'hydrate', items: parsed.data });
          } else {
            // Written by an older build, or corrupt. Start clean.
            await AsyncStorage.removeItem(CART_KEY);
          }
        }
      } catch (error) {
        console.error('Unable to restore the saved cart:', error);
      } finally {
        setIsReady(true);
      }
    }

    void restoreCart();
  }, []);

  // Persist after every change, but not before the initial load has run,
  // or the empty starting state would overwrite the saved cart.
  useEffect(() => {
    if (!isReady) {
      return;
    }
    AsyncStorage.setItem(CART_KEY, JSON.stringify(items)).catch((error: unknown) => {
      console.error('Unable to save the cart:', error);
    });
  }, [items, isReady]);

  // Empty the cart when a session ends, so the next person to sign in on this
  // device does not inherit the previous user's basket. Only fires on a real
  // sign-out or expiry, not on the null token the app starts with.
  const previousToken = useRef<string | null>(null);
  useEffect(() => {
    if (!authIsReady) {
      return;
    }
    if (previousToken.current !== null && token === null) {
      dispatch({ type: 'clear' });
    }
    previousToken.current = token;
  }, [token, authIsReady]);

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      totalPrice: items.reduce(
        (total, item) => total + item.price * item.quantity,
        0,
      ),
      itemCount: items.reduce((count, item) => count + item.quantity, 0),
      isReady,
      addItem: (product) => dispatch({ type: 'add', product }),
      increaseQuantity: (id) => dispatch({ type: 'increase', id }),
      decreaseQuantity: (id) => dispatch({ type: 'decrease', id }),
      removeItem: (id) => dispatch({ type: 'remove', id }),
      clearCart: () => dispatch({ type: 'clear' }),
    }),
    [items, isReady],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
