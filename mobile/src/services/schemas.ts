import { z } from 'zod';

/**
 * Runtime shapes for everything the backend returns.
 *
 * Every response is parsed through one of these before it reaches the UI, so
 * a malformed or changed payload fails loudly at the boundary instead of
 * surfacing as `undefined` somewhere deep in a screen.
 */

/** furniture-backend returns Mongo ids as `id` on auth routes and `_id` elsewhere. */
export const userSchema = z.object({
  id: z.string().optional(),
  name: z.string().catch(''),
  email: z.string().catch(''),
  phone: z.string().optional(),
  address: z.string().optional(),
});

export type User = z.infer<typeof userSchema>;

export const authResponseSchema = z.object({
  token: z.string().min(1),
  userId: z.string().optional(),
  user: userSchema,
});

export type AuthResponse = z.infer<typeof authResponseSchema>;

export const orderItemSchema = z.object({
  productId: z.string(),
  name: z.string(),
  price: z.number(),
  quantity: z.number().int().positive(),
});

export type OrderItem = z.infer<typeof orderItemSchema>;

/** POST /api/orders responds with the saved mongoose document. */
export const orderSchema = z.object({
  _id: z.string(),
  userId: z.string().optional(),
  name: z.string().optional(),
  email: z.string().optional(),
  phone: z.string().optional(),
  address: z.string().optional(),
  paymentMethod: z.string().optional(),
  totalPrice: z.number().optional(),
  items: z.array(orderItemSchema).default([]),
  status: z.string().default('Pending'),
  createdAt: z.string().optional(),
});

export type Order = z.infer<typeof orderSchema>;

export const orderListSchema = z.array(orderSchema);

/** Locally persisted cart. Validated on read so corrupt storage cannot crash boot. */
export const cartItemSchema = z.object({
  id: z.string(),
  name: z.string(),
  price: z.number(),
  quantity: z.number().int().positive(),
});

export type CartItem = z.infer<typeof cartItemSchema>;

export const cartSchema = z.array(cartItemSchema);

/** Responses we send but do not read a body from. */
export const emptySchema = z.unknown();

/**
 * A saved card, as this app stores it.
 *
 * Deliberately NOT stored: the full card number (PAN) and the CVV.
 *
 * PCI DSS forbids retaining the CVV at all once a payment is authorised, and
 * a plaintext PAN sitting on the device is precisely the data an attacker
 * wants. The Flutter app wrote both into SharedPreferences, unencrypted. This
 * port keeps only what the UI needs to show and identify a card; the digits
 * are used for validation while typing and then discarded.
 *
 * Taking a real payment needs a gateway (Stripe and the like) that exchanges
 * the card for a token - which is what furniture-backend's Card model already
 * expects with its `cardToken` field.
 */
export const savedCardSchema = z.object({
  id: z.string(),
  brand: z.enum(['visa', 'mastercard', 'amex', 'unknown']),
  last4: z.string().regex(/^\d{4}$/),
  holder: z.string().min(1),
  /** MM/YY. Obsolete on modern cards, kept because the Flutter form had it. */
  validFrom: z.string().optional(),
  /** MM/YY. */
  expiry: z.string().regex(/^\d{2}\/\d{2}$/),
});

export type SavedCard = z.infer<typeof savedCardSchema>;

export const savedCardsSchema = z.array(savedCardSchema);
