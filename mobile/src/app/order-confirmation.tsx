import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppIcon } from '../components/AppIcon';
import { ScreenHeader } from '../components/ScreenHeader';
import { colors } from '../constants/theme';

export default function OrderConfirmationScreen() {
  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <ScreenHeader title="Order Confirmed" />
      <View style={styles.content}>
        <AppIcon name="check" size={80} color="#2E7D32" />
        <Text style={styles.message}>Thank you! Your order has been placed.</Text>
        <Pressable accessibilityRole="button" onPress={() => router.replace('/home')} style={styles.button}>
          <Text style={styles.buttonText}>Continue Shopping</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  content: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  message: { color: colors.black, fontSize: 20, textAlign: 'center', marginTop: 20 },
  button: { marginTop: 28, paddingHorizontal: 24, paddingVertical: 12, borderRadius: 12, backgroundColor: colors.beige },
  buttonText: { color: colors.white, fontWeight: '700' },
});
