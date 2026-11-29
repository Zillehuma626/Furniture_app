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
