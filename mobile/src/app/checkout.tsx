import { router } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ScreenHeader } from '../components/ScreenHeader';
import { colors } from '../constants/theme';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
// Aliased: this screen already has a local `placeOrder` submit handler.
import { placeOrder as submitOrder } from '../services/orders';

type PaymentMethod = 'COD' | 'CreditCard';

export default function CheckoutScreen() {
  const { token, user } = useAuth();
  const { items, totalPrice, clearCart } = useCart();
  const [name, setName] = useState(user?.name ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [shippingAddress, setShippingAddress] = useState(user?.address ?? '');
  const [billingAddress, setBillingAddress] = useState('');
  const [sameAddress, setSameAddress] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('COD');
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function placeOrder() {
    if (!name.trim() || !email.trim() || !phone.trim() || !shippingAddress.trim() || !billingAddress.trim()) {
      Alert.alert('Missing details', 'Please complete all personal and address fields.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      Alert.alert('Invalid email', 'Enter a valid email address.');
      return;
    }
    if (paymentMethod === 'CreditCard') {
      Alert.alert('Card payment unavailable', 'Credit card payments are not connected in the Expo version yet.');
      return;
    }
    if (!token || !user?.id) {
      Alert.alert('Sign in required', 'You must be logged in to place an order.');
      return;
    }
    if (items.length === 0) {
      Alert.alert('Cart is empty', 'Add something to your cart before checking out.');
      return;
    }

    setIsSubmitting(true);
    try {
      // The token is attached by the HTTP layer; a 401 clears the session.
      await submitOrder({
        userId: user.id,
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        address: shippingAddress.trim(),
        paymentMethod,
        totalPrice,
        items: items.map(({ id, name: itemName, price, quantity }) => ({
          productId: id,
          name: itemName,
          price,
          quantity,
        })),
      });
      clearCart();
      router.replace('/order-confirmation');
    } catch (error) {
      Alert.alert(
        'Order failed',
        error instanceof Error ? error.message : 'Please try again.',
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <ScreenHeader title="Checkout" />
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={styles.section}>Personal Information</Text>
        <Field label="Full Name" value={name} onChangeText={setName} />
        <Field label="Email Address" value={email} onChangeText={setEmail} keyboardType="email-address" />
        <Field label="Phone Number" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
        <Text style={styles.section}>Shipping Address</Text>
        <Field label="Shipping Address" value={shippingAddress} onChangeText={setShippingAddress} />
        <Text style={styles.section}>Billing Address</Text>
        <Field
          label="Billing Address"
          value={billingAddress}
          onChangeText={setBillingAddress}
        />
        <Pressable
          accessibilityRole="checkbox"
          accessibilityState={{ checked: sameAddress }}
          onPress={() => {
            const next = !sameAddress;
            setSameAddress(next);
            setBillingAddress(next ? shippingAddress : '');
          }}
          style={styles.checkRow}
        >
          <View style={[styles.checkbox, sameAddress && styles.checked]}>
            {sameAddress && <Text style={styles.checkMark}>✓</Text>}
          </View>
          <Text style={styles.bodyText}>Same as Shipping Address</Text>
        </Pressable>
        <Text style={styles.section}>Payment Method</Text>
        <PaymentOption
          label="Cash on Delivery"
          selected={paymentMethod === 'COD'}
          onPress={() => setPaymentMethod('COD')}
        />
        <PaymentOption
          label="Credit Card"
          selected={paymentMethod === 'CreditCard'}
          onPress={() => setPaymentMethod('CreditCard')}
        />
        <Pressable
          accessibilityRole="button"
          disabled={isSubmitting || items.length === 0}
          onPress={() => void placeOrder()}
          style={[styles.confirmButton, (isSubmitting || items.length === 0) && styles.disabled]}
        >
          {isSubmitting ? (
            <ActivityIndicator color={colors.white} />
          ) : (
            <Text style={styles.confirmText}>Confirm Order</Text>
          )}
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

function Field({
  label,
  value,
  onChangeText,
  keyboardType = 'default',
}: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  keyboardType?: 'default' | 'email-address' | 'phone-pad';
}) {
  return (
    <TextInput
      accessibilityLabel={label}
      placeholder={label}
      placeholderTextColor={colors.muted}
      value={value}
      onChangeText={onChangeText}
      keyboardType={keyboardType}
      style={styles.input}
    />
  );
}

function PaymentOption({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable accessibilityRole="radio" accessibilityState={{ selected }} onPress={onPress} style={styles.paymentRow}>
      <View style={[styles.radio, selected && styles.radioSelected]} />
      <Text style={styles.bodyText}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  content: { padding: 16, paddingBottom: 28 },
  section: { color: colors.black, fontSize: 18, fontWeight: '700', marginTop: 12, marginBottom: 8 },
  input: {
    minHeight: 50,
    marginVertical: 6,
    paddingHorizontal: 14,
    color: colors.black,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
  },
  checkRow: { minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 10 },
  checkbox: {
    width: 22,
    height: 22,
    borderWidth: 1,
    borderColor: colors.beige,
    borderRadius: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checked: { backgroundColor: colors.beige },
  checkMark: { color: colors.white, fontWeight: '700' },
  bodyText: { color: colors.black, fontSize: 15 },
  paymentRow: { minHeight: 42, flexDirection: 'row', alignItems: 'center', gap: 10 },
  radio: { width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: colors.beige },
  radioSelected: { backgroundColor: colors.beige, borderColor: colors.beige },
  confirmButton: {
    minHeight: 50,
    width: 200,
    marginTop: 20,
    alignSelf: 'center',
    borderRadius: 12,
    backgroundColor: colors.beige,
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmText: { color: colors.white, fontSize: 16, fontWeight: '700' },
  disabled: { opacity: 0.6 },
});
