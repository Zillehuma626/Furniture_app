import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppIcon } from '../components/AppIcon';
import { ScreenHeader } from '../components/ScreenHeader';
import { colors, fonts, radii, typography } from '../constants/theme';
import { useCart } from '../context/CartContext';

export default function CartScreen() {
  const { items, totalPrice, increaseQuantity, decreaseQuantity, removeItem } =
    useCart();

  if (items.length === 0) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        <ScreenHeader title="Your Cart" />
        <View style={styles.empty}>
          <Text style={styles.emptyText}>Your cart is empty</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <ScreenHeader title="Your Cart" />
      <ScrollView contentContainerStyle={styles.list}>
        {items.map((item) => (
          <View key={item.id} style={styles.item}>
            <AppIcon name="bag" size={38} color="#795548" />
            <View style={styles.itemDetails}>
              <Text style={styles.name} numberOfLines={2}>
                {item.name}
              </Text>
              <View style={styles.quantityRow}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Decrease ${item.name} quantity`}
                  onPress={() => decreaseQuantity(item.id)}
                  hitSlop={6}
                  style={styles.quantityButton}
                >
                  <AppIcon name="remove" size={18} color={colors.red} />
                </Pressable>
                <Text style={styles.quantity}>Qty: {item.quantity}</Text>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Increase ${item.name} quantity`}
                  onPress={() => increaseQuantity(item.id)}
                  hitSlop={6}
                  style={styles.quantityButton}
                >
                  <AppIcon name="add" size={18} color={colors.green} />
                </Pressable>
              </View>
            </View>
            <View style={styles.trailing}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Remove ${item.name}`}
                onPress={() => removeItem(item.id)}
                hitSlop={8}
              >
                <AppIcon name="delete" size={22} color={colors.red} />
              </Pressable>
              <Text style={styles.price}>
                ${(item.price * item.quantity).toFixed(2)}
              </Text>
            </View>
          </View>
        ))}
      </ScrollView>
      <View style={styles.checkout}>
        <Text style={styles.total}>Total: ${totalPrice.toFixed(2)}</Text>
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push('/checkout')}
          style={({ pressed }) => [styles.checkoutButton, pressed && styles.pressed]}
        >
          <Text style={styles.checkoutText}>Proceed to Checkout</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 16 },
  emptyText: { color: colors.red, fontFamily: fonts.regular, fontSize: 18 },
  list: { padding: 16 },
  item: {
    minHeight: 92,
    marginBottom: 10,
    padding: 12,
    borderRadius: radii.input,
    backgroundColor: colors.white,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  itemDetails: { flex: 1 },
  name: { color: colors.black, fontFamily: fonts.bold, fontSize: 16 },
  quantityRow: { flexDirection: 'row', alignItems: 'center', marginTop: 6 },
  quantityButton: {
    width: 30,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quantity: {
    color: colors.black,
    fontFamily: fonts.bold,
    fontSize: 14,
    marginHorizontal: 2,
  },
  trailing: {
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    minHeight: 54,
  },
  price: { color: colors.black, fontFamily: fonts.bold, fontSize: 14 },
  checkout: {
    padding: 16,
    borderTopColor: colors.border,
    borderTopWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    gap: 12,
  },
  total: { ...typography.subheading, color: colors.black },
  checkoutButton: {
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: radii.input,
    backgroundColor: colors.beige,
  },
  pressed: { opacity: 0.85 },
  checkoutText: { ...typography.button, color: colors.white },
});
