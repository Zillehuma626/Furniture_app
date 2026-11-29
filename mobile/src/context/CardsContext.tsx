import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import * as cardStore from '../services/cards';
import type { SavedCard } from '../services/schemas';
import { useAuth } from './AuthContext';

type CardsContextValue = {
  cards: SavedCard[];
  isReady: boolean;
  isFull: boolean;
  addCard: (card: Omit<SavedCard, 'id'>) => Promise<SavedCard>;
  updateCard: (id: string, card: Omit<SavedCard, 'id'>) => Promise<void>;
  removeCard: (id: string) => Promise<void>;
  getCard: (id: string) => SavedCard | undefined;
};

const CardsContext = createContext<CardsContextValue | null>(null);

function createId(): string {
  return `card-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export function CardsProvider({ children }: { children: React.ReactNode }) {
  const [cards, setCards] = useState<SavedCard[]>([]);
  const [isReady, setIsReady] = useState(false);
  const { token, isReady: authIsReady } = useAuth();

  useEffect(() => {
    async function restore() {
      setCards(await cardStore.loadCards());
      setIsReady(true);
    }
    void restore();
  }, []);

  /** Writes through to storage so state and keychain cannot drift apart. */
  const commit = useCallback(async (next: SavedCard[]) => {
    setCards(next);
    await cardStore.saveCards(next);
  }, []);

  // Forget saved cards when a session ends, so the next person to sign in on
  // a shared device does not see the previous user's cards.
  const previousToken = useRef<string | null>(null);
  useEffect(() => {
    if (!authIsReady) {
      return;
    }
    if (previousToken.current !== null && token === null) {
      setCards([]);
      void cardStore.clearCards();
    }
    previousToken.current = token;
  }, [token, authIsReady]);

  const value = useMemo<CardsContextValue>(
    () => ({
      cards,
      isReady,
      isFull: cards.length >= cardStore.MAX_SAVED_CARDS,

      addCard: async (card) => {
        if (cards.length >= cardStore.MAX_SAVED_CARDS) {
          throw new Error(
            `You can save up to ${cardStore.MAX_SAVED_CARDS} cards. Remove one first.`,
          );
        }
        const created: SavedCard = { ...card, id: createId() };
        await commit([...cards, created]);
        return created;
      },

      updateCard: async (id, card) => {
        await commit(
          cards.map((existing) =>
            existing.id === id ? { ...card, id } : existing,
          ),
        );
      },

      removeCard: async (id) => {
        await commit(cards.filter((existing) => existing.id !== id));
      },

      getCard: (id) => cards.find((existing) => existing.id === id),
    }),
    [cards, isReady, commit],
  );

  return <CardsContext.Provider value={value}>{children}</CardsContext.Provider>;
}

export function useCards() {
  const context = useContext(CardsContext);
  if (!context) {
    throw new Error('useCards must be used within a CardsProvider');
  }
  return context;
}
