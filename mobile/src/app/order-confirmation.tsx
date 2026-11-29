import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppIcon } from '../components/AppIcon';
import { ScreenHeader } from '../components/ScreenHeader';
import { colors, fonts, radii, typography } from '../constants/theme';

export default function OrderConfirmationScreen() {
  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <ScreenHeader title="Order Confirmed" />
      <View style={styles.content}>
        <AppIcon name="check" size={80} color={colors.green} />
        <Text style={styles.message}>Thank you! Your order has been placed.</Text>
        <View style={styles.actions}>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.replace('/order-history')}
            style={({ pressed }) => [styles.secondaryButton, pressed && styles.pressed]}
          >
            <Text style={styles.secondaryText}>View Order</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.replace('/home')}
            style={({ pressed }) => [styles.button, pressed && styles.pressed]}
          >
            <Text style={styles.buttonText}>Continue Shopping</Text>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  content: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  message: {
    color: colors.black,
    fontFamily: fonts.regular,
    fontSize: 20,
    textAlign: 'center',
    marginTop: 20,
  },
  actions: { flexDirection: 'row', gap: 12, marginTop: 28 },
  button: {
    paddingHorizontal: 24,
    paddingVertical: 13,
    borderRadius: radii.input,
    backgroundColor: colors.beigeTransparent,
  },
  buttonText: { ...typography.button, fontSize: 15, color: colors.white },
  secondaryButton: {
    paddingHorizontal: 24,
    paddingVertical: 13,
    borderRadius: radii.input,
    borderWidth: 1,
    borderColor: colors.beige,
  },
  secondaryText: { ...typography.button, fontSize: 15, color: colors.black },
  pressed: { opacity: 0.85 },
});
