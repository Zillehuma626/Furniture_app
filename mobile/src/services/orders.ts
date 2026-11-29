import { http } from './http';
import { orderSchema, type Order, type OrderItem } from './schemas';

export type PlaceOrderInput = {
  userId: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  paymentMethod: string;
  totalPrice: number;
  items: OrderItem[];
};

/**
 * POST /api/orders.
 *
 * The token is attached automatically. Note that the current backend reads
 * `userId` from this body rather than from the token - see the note in
 * README/batch 5 notes; once the route is switched to the `protect`
 * middleware, `userId` can be dropped from this payload.
 */
export function placeOrder(input: PlaceOrderInput): Promise<Order> {
  return http.post('/orders', input, orderSchema);
}
