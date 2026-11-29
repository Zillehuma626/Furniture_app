import * as SecureStore from 'expo-secure-store';
import { savedCardsSchema, type SavedCard } from './schemas';

/**
 * Saved cards live in the device keychain / keystore via SecureStore, not in
 * AsyncStorage. Even though no PAN or CVV is kept, the holder name and last
 * four digits are still personal data and do not belong in plaintext.
 */
const CARDS_KEY = 'mosfurex-cards-v1';

/**
 * SecureStore warns that values over 2048 bytes may fail to store on Android.
 * A record is roughly 120 bytes, so this cap keeps us well inside the limit.
 */
export const MAX_SAVED_CARDS = 10;

export async function loadCards(): Promise<SavedCard[]> {
  try {
    const raw = await SecureStore.getItemAsync(CARDS_KEY);
    if (!raw) {
      return [];
    }

    const parsed = savedCardsSchema.safeParse(JSON.parse(raw));
    if (!parsed.success) {
      // Written by an older build, or tampered with. Drop it rather than
      // letting a malformed record reach the UI.
      await SecureStore.deleteItemAsync(CARDS_KEY);
      return [];
    }

    return parsed.data;
  } catch (error) {
    console.error('Unable to read saved cards:', error);
    return [];
  }
}

export async function saveCards(cards: SavedCard[]): Promise<void> {
  await SecureStore.setItemAsync(CARDS_KEY, JSON.stringify(cards));
}

export async function clearCards(): Promise<void> {
  await SecureStore.deleteItemAsync(CARDS_KEY);
}
