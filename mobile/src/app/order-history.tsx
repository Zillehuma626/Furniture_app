import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppIcon } from '../components/AppIcon';
import { ScreenHeader } from '../components/ScreenHeader';
import { colors, fonts, radii, typography } from '../constants/theme';
import { getMyOrders } from '../services/orders';
import type { Order } from '../services/schemas';

type State =
  | { status: 'loading' }
  | { status: 'ready'; orders: Order[] }
  | { status: 'error'; message: string };

function describe(error: unknown): string {
  return error instanceof Error ? error.message : 'Unable to load orders.';
}

export default function OrderHistoryScreen() {
  const [state, setState] = useState<State>({ status: 'loading' });
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    // Abort on unmount so a slow response cannot set state after teardown.
    const controller = new AbortController();

    getMyOrders(controller.signal)
      .then((orders) => {
        if (!controller.signal.aborted) {
          setState({ status: 'ready', orders });
        }
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) {
          setState({ status: 'error', message: describe(error) });
        }
      });

    return () => controller.abort();
  }, []);

  const load = useCallback(async () => {
    try {
      setState({ status: 'ready', orders: await getMyOrders() });
    } catch (error) {
      setState({ status: 'error', message: describe(error) });
    }
  }, []);

  async function refresh() {
    setIsRefreshing(true);
    await load();
    setIsRefreshing(false);
  }

  if (state.status === 'loading') {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        <ScreenHeader title="Order History" />
        <View style={styles.centre}>
          <ActivityIndicator color={colors.beige} />
        </View>
      </SafeAreaView>
    );
  }

  if (state.status === 'error') {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        <ScreenHeader title="Order History" />
        <View style={styles.centre}>
          <Text style={styles.errorText}>{state.message}</Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              setState({ status: 'loading' });
              void load();
            }}
            style={({ pressed }) => [styles.retryButton, pressed && styles.pressed]}
          >
            <Text style={styles.retryText}>Try Again</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <ScreenHeader title="Order History" />
      <ScrollView
        contentContainerStyle={
          state.orders.length === 0 ? styles.emptyContent : styles.list
        }
        refreshControl={
          <RefreshControl refreshing={isRefreshing} onRefresh={() => void refresh()} />
        }
      >
        {state.orders.length === 0 ? (
          <View style={styles.centre}>
            <AppIcon name="bag" size={60} color={colors.beige} />
            <Text style={styles.emptyTitle}>No orders yet</Text>
            <Text style={styles.emptyNote}>
              Orders you place will appear here.
            </Text>
          </View>
        ) : (
          state.orders.map((order) => <OrderCard key={order._id} order={order} />)
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function OrderCard({ order }: { order: Order }) {
  const placed = order.createdAt ? new Date(order.createdAt) : null;
  const itemCount = order.items.reduce((count, item) => count + item.quantity, 0);

  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Text style={styles.orderRef}>
          Order #{order._id.slice(-6).toUpperCase()}
        </Text>
        <View style={styles.statusPill}>
          <Text style={styles.statusText}>{order.status}</Text>
        </View>
      </View>

      {placed && !Number.isNaN(placed.getTime()) && (
        <Text style={styles.placed}>
          {placed.toLocaleDateString(undefined, {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
          })}
        </Text>
      )}

      <View style={styles.items}>
        {order.items.map((item, index) => (
          <Text key={`${order._id}-${item.productId}-${index}`} style={styles.item}>
            {item.quantity} × {item.name}
            <Text style={styles.itemPrice}>
              {'   '}${(item.price * item.quantity).toFixed(2)}
            </Text>
          </Text>
        ))}
      </View>

      <View style={styles.cardFooter}>
        <Text style={styles.meta}>
          {itemCount} {itemCount === 1 ? 'item' : 'items'}
          {order.paymentMethod ? ` • ${order.paymentMethod}` : ''}
        </Text>
        {order.totalPrice !== undefined && (
          <Text style={styles.total}>${order.totalPrice.toFixed(2)}</Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  centre: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 8 },
  list: { padding: 16, gap: 12 },
  emptyContent: { flexGrow: 1 },
  emptyTitle: { ...typography.subheading, color: colors.black, marginTop: 8 },
  emptyNote: {
    color: colors.muted,
    fontFamily: fonts.regular,
    fontSize: 15,
    textAlign: 'center',
  },
  errorText: {
    color: colors.black,
    fontFamily: fonts.regular,
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 22,
  },
  retryButton: {
    marginTop: 14,
    paddingHorizontal: 26,
    paddingVertical: 12,
    borderRadius: radii.input,
    backgroundColor: colors.beigeTransparent,
  },
  retryText: { ...typography.button, color: colors.white },
  pressed: { opacity: 0.85 },
  card: {
    padding: 14,
    borderRadius: radii.input,
    backgroundColor: colors.white,
    gap: 8,
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  orderRef: { color: colors.black, fontFamily: fonts.bold, fontSize: 16 },
  statusPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    backgroundColor: colors.beigeTransparent,
  },
  statusText: { color: colors.white, fontFamily: fonts.medium, fontSize: 12 },
  placed: { color: colors.muted, fontFamily: fonts.regular, fontSize: 13 },
  items: { gap: 4 },
  item: { color: colors.black, fontFamily: fonts.regular, fontSize: 14 },
  itemPrice: { color: colors.muted },
  cardFooter: {
    marginTop: 4,
    paddingTop: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  meta: { color: colors.muted, fontFamily: fonts.regular, fontSize: 13 },
  total: { color: colors.black, fontFamily: fonts.bold, fontSize: 16 },
});
