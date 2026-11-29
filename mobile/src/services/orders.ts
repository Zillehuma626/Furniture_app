import { http } from './http';
import { orderSchema, type Order, type OrderItem } from './schemas';

export type PlaceOrderInput = {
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
 * The token is attached automatically and the backend's `protect`
 * middleware derives the order's owner from it, so the client neither
 * sends nor can spoof a userId.
 */
export function placeOrder(input: PlaceOrderInput): Promise<Order> {
  return http.post('/orders', input, orderSchema);
}
