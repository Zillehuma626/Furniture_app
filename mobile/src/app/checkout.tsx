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
import { AppIcon } from '../components/AppIcon';
import { ScreenHeader } from '../components/ScreenHeader';
import { colors, fonts, radii, typography } from '../constants/theme';
import { useAuth } from '../context/AuthContext';
import { useCards } from '../context/CardsContext';
import { useCart } from '../context/CartContext';
// Aliased: this screen already has a local `placeOrder` submit handler.
import { placeOrder as submitOrder } from '../services/orders';
import { brandLabel, isNotExpired, maskedNumber, parseExpiry } from '../utils/card';

type PaymentMethod = 'COD' | 'CreditCard';

const NAME_PATTERN = /^[a-zA-Z\s]+$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// Flutter accepted +44xxxxxxxxxx or 07xxxxxxxxx.
const UK_PHONE_PATTERNS = [/^\+44\d{10}$/, /^07\d{9}$/];

type Errors = Partial<
  Record<'name' | 'email' | 'phone' | 'shipping' | 'billing', string>
>;

export default function CheckoutScreen() {
  const { token, user } = useAuth();
  const { items, totalPrice, clearCart } = useCart();
  const { cards } = useCards();

  const [name, setName] = useState(user?.name ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [shippingAddress, setShippingAddress] = useState(user?.address ?? '');
  const [billingAddress, setBillingAddress] = useState('');
  const [sameAddress, setSameAddress] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('COD');
  const [selectedCardId, setSelectedCardId] = useState<string | null>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  function validate(): Errors {
    const next: Errors = {};

    if (!name.trim()) {
      next.name = 'Enter full name';
    } else if (!NAME_PATTERN.test(name.trim())) {
      next.name = 'Invalid name';
    }

    if (!email.trim()) {
      next.email = 'Enter email';
    } else if (!EMAIL_PATTERN.test(email.trim())) {
      next.email = 'Invalid email';
    }

    const trimmedPhone = phone.replace(/\s/g, '');
    if (!trimmedPhone) {
      next.phone = 'Enter phone number';
    } else if (!UK_PHONE_PATTERNS.some((pattern) => pattern.test(trimmedPhone))) {
      next.phone = 'Enter valid UK number';
    }

    if (!shippingAddress.trim()) {
      next.shipping = 'Enter shipping address';
    }
    if (!billingAddress.trim()) {
      next.billing = 'Enter billing address';
    }

    return next;
  }

  async function placeOrder() {
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length > 0) {
      return;
    }

    if (!token) {
      Alert.alert('Sign in required', 'You must be logged in to place an order.');
      return;
    }
    if (items.length === 0) {
      Alert.alert('Cart is empty', 'Add something to your cart before checking out.');
      return;
    }
    if (paymentMethod === 'CreditCard' && selectedCardId === null) {
      Alert.alert('Select a card', 'Please select a credit card.');
      return;
    }

    setIsSubmitting(true);
    try {
      // The token is attached by the HTTP layer, which also derives the
      // order's owner, so no user id is sent from here.
      await submitOrder({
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

  const canSubmit = !isSubmitting && items.length > 0;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <ScreenHeader title="Checkout" />
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
      >
        <Text style={styles.section}>Personal Information</Text>
        <Field
          label="Full Name"
          value={name}
          onChangeText={setName}
          autoCapitalize="words"
          error={errors.name}
        />
        <Field
          label="Email Address"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          error={errors.email}
        />
        <Field
          label="Phone Number"
          value={phone}
          onChangeText={setPhone}
          keyboardType="phone-pad"
          error={errors.phone}
          hint="UK format: 07700900123 or +447700900123"
        />

        <Text style={styles.section}>Shipping Address</Text>
        <Field
          label="Shipping Address"
          value={shippingAddress}
          onChangeText={(value) => {
            setShippingAddress(value);
            if (sameAddress) {
              setBillingAddress(value);
            }
          }}
          error={errors.shipping}
        />

        <Text style={styles.section}>Billing Address</Text>
        <Field
          label="Billing Address"
          value={billingAddress}
          onChangeText={setBillingAddress}
          editable={!sameAddress}
          error={errors.billing}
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

        {paymentMethod === 'CreditCard' && (
          <View style={styles.cardSection}>
            <Text style={styles.subSection}>Choose Card</Text>

            {cards.length === 0 ? (
              <Text style={styles.cardsEmpty}>
                You have no saved cards yet.
              </Text>
            ) : (
              cards.map((card) => {
                const expiry = parseExpiry(card.expiry);
                const expired = expiry !== null && !isNotExpired(expiry);
                const selected = selectedCardId === card.id;

                return (
                  <Pressable
                    key={card.id}
                    accessibilityRole="radio"
                    accessibilityState={{ selected, disabled: expired }}
                    disabled={expired}
                    onPress={() => setSelectedCardId(card.id)}
                    style={[
                      styles.cardRow,
                      selected && styles.cardRowSelected,
                      expired && styles.dimmed,
                    ]}
                  >
                    <View style={[styles.radio, selected && styles.radioSelected]} />
                    <AppIcon name="card" size={26} color={colors.beige} />
                    <View style={styles.cardRowDetails}>
                      <Text style={styles.cardRowNumber}>
                        {maskedNumber(card.last4)}
                      </Text>
                      <Text style={styles.cardRowMeta} numberOfLines={1}>
                        {card.holder} • Exp: {card.expiry}
                        {expired ? ' • Expired' : ''}
                      </Text>
                    </View>
                    <Text style={styles.cardRowBrand}>{brandLabel(card.brand)}</Text>
                  </Pressable>
                );
              })
            )}

            <Pressable
              accessibilityRole="button"
              onPress={() => router.push('/card-form')}
              style={styles.addCardRow}
            >
              <AppIcon name="add" size={22} color={colors.black} />
              <Text style={styles.bodyText}>Add New Card</Text>
            </Pressable>
          </View>
        )}

        <Pressable
          accessibilityRole="button"
          disabled={!canSubmit}
          onPress={() => void placeOrder()}
          style={({ pressed }) => [
            styles.confirmButton,
            (!canSubmit || pressed) && styles.dimmed,
          ]}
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
  autoCapitalize = 'none',
  editable = true,
  error,
  hint,
}: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  keyboardType?: 'default' | 'email-address' | 'phone-pad';
  autoCapitalize?: 'none' | 'words';
  editable?: boolean;
  error?: string;
  hint?: string;
}) {
  return (
    <View style={styles.field}>
      <TextInput
        accessibilityLabel={label}
        placeholder={label}
        placeholderTextColor={colors.muted}
        value={value}
        onChangeText={onChangeText}
        keyboardType={keyboardType}
        autoCapitalize={autoCapitalize}
        editable={editable}
        style={[
          styles.input,
          !editable && styles.inputDisabled,
          error !== undefined && styles.inputError,
        ]}
      />
      {error !== undefined ? (
        <Text style={styles.error}>{error}</Text>
      ) : hint !== undefined ? (
        <Text style={styles.hint}>{hint}</Text>
      ) : null}
    </View>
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
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={styles.paymentRow}
    >
      <View style={[styles.radio, selected && styles.radioSelected]} />
      <Text style={styles.bodyText}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  content: { padding: 16, paddingBottom: 28 },
  section: {
    ...typography.subheading,
    color: colors.black,
    marginTop: 18,
    marginBottom: 8,
  },
  subSection: {
    color: colors.black,
    fontFamily: fonts.bold,
    fontSize: 16,
    marginBottom: 8,
  },
  field: { marginVertical: 6 },
  input: {
    minHeight: 50,
    paddingHorizontal: 14,
    color: colors.black,
    fontFamily: fonts.regular,
    fontSize: 16,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.input,
  },
  inputDisabled: { backgroundColor: '#EFEFE6', color: colors.muted },
  inputError: { borderColor: colors.red },
  error: { color: colors.red, fontFamily: fonts.regular, fontSize: 13, marginTop: 4 },
  hint: { color: colors.muted, fontFamily: fonts.regular, fontSize: 13, marginTop: 4 },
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
  checkMark: { color: colors.white, fontFamily: fonts.bold, fontSize: 13 },
  bodyText: { color: colors.black, fontFamily: fonts.regular, fontSize: 15 },
  paymentRow: { minHeight: 42, flexDirection: 'row', alignItems: 'center', gap: 10 },
  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: colors.beige,
  },
  radioSelected: { backgroundColor: colors.beige, borderColor: colors.beige },
  cardSection: { marginTop: 14, gap: 10 },
  cardsEmpty: { color: colors.muted, fontFamily: fonts.regular, fontSize: 15 },
  cardRow: {
    minHeight: 68,
    padding: 12,
    borderRadius: radii.input,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  cardRowSelected: { borderColor: colors.beige, borderWidth: 2 },
  cardRowDetails: { flex: 1 },
  cardRowNumber: { color: colors.black, fontFamily: fonts.bold, fontSize: 16 },
  cardRowMeta: { color: colors.muted, fontFamily: fonts.regular, fontSize: 13 },
  cardRowBrand: { color: colors.muted, fontFamily: fonts.regular, fontSize: 12 },
  addCardRow: {
    minHeight: 46,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  confirmButton: {
    minHeight: 50,
    width: 200,
    marginTop: 24,
    alignSelf: 'center',
    borderRadius: radii.input,
    backgroundColor: colors.beigeTransparent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmText: { ...typography.button, color: colors.white },
  dimmed: { opacity: 0.6 },
});
