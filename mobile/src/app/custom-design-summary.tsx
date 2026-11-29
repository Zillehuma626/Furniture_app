import { useLocalSearchParams } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { Alert, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppIcon } from '../components/AppIcon';
import { ScreenHeader } from '../components/ScreenHeader';
import {
  bedSteps,
  CUSTOM_BED_PRICE,
  defaultSelection,
  findOption,
  paymentMethods,
  type BedSelection,
} from '../constants/bedDesign';
import { colors, fonts, radii, typography } from '../constants/theme';

export default function CustomDesignSummaryScreen() {
  const params = useLocalSearchParams<Partial<Record<string, string>>>();

  // Route params arrive as strings and can be tampered with, so only accept a
  // value that is actually one of the options for that step.
  const selection = bedSteps.reduce<BedSelection>((accumulated, step) => {
    const supplied = params[step.key];
    accumulated[step.key] =
      typeof supplied === 'string' && findOption(step.key, supplied) !== undefined
        ? supplied
        : defaultSelection[step.key];
    return accumulated;
  }, {} as BedSelection);

  const headboard = findOption('headboard', selection.headboard);
  const color = findOption('color', selection.color);

  async function openPaymentSite(name: string, url: string) {
    try {
      await WebBrowser.openBrowserAsync(url);
    } catch {
      Alert.alert('Could not open link', `Unable to open the ${name} website.`);
    }
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <ScreenHeader title="Final Product Details" />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.productSummary}>
          <View style={styles.previewBox}>
            {headboard?.image ? (
              <Image
                source={headboard.image}
                resizeMode="cover"
                style={styles.previewImage}
                accessibilityLabel={`${selection.headboard} headboard`}
              />
            ) : (
              <AppIcon name="bed" size={48} color={colors.white} />
            )}
            {color?.swatch !== undefined && (
              <View
                accessibilityLabel={`${selection.color} finish`}
                style={[styles.colorChip, { backgroundColor: color.swatch }]}
              />
            )}
          </View>

          <View style={styles.summaryDetails}>
            <Text style={styles.summaryTitle}>Bed Details:</Text>
            <Text style={styles.price}>{CUSTOM_BED_PRICE}</Text>
            {bedSteps.map((step) => (
              <Text key={step.key} style={styles.summaryLine}>
                <Text style={styles.summaryLabel}>{step.summaryLabel}: </Text>
                {selection[step.key]}
              </Text>
            ))}
          </View>
        </View>

        <Text style={styles.paymentTitle}>Payment Methods:</Text>
        <View style={styles.paymentMethods}>
          {paymentMethods.map((method) => (
            <Pressable
              key={method.name}
              accessibilityRole="link"
              accessibilityLabel={`Open the ${method.name} website`}
              onPress={() => void openPaymentSite(method.name, method.url)}
              style={({ pressed }) => [styles.paymentBadge, pressed && styles.pressed]}
            >
              <Image
                source={method.image}
                resizeMode="contain"
                style={styles.paymentImage}
              />
            </Pressable>
          ))}
        </View>
        <Text style={styles.paymentNote}>
          These open each provider&apos;s website for reference. Online payment is
          not connected yet, so choose a payment method at checkout.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  content: { padding: 16, paddingBottom: 28 },
  productSummary: { flexDirection: 'row', gap: 14, marginTop: 10 },
  previewBox: {
    width: '46%',
    minHeight: 210,
    borderRadius: radii.input,
    backgroundColor: '#C9C2BB',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  previewImage: { width: '100%', height: '100%' },
  colorChip: {
    position: 'absolute',
    right: 10,
    bottom: 10,
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 2,
    borderColor: colors.white,
  },
  summaryDetails: { flex: 1 },
  summaryTitle: { ...typography.heading, color: colors.black },
  price: {
    color: colors.black,
    fontFamily: fonts.bold,
    fontSize: 18,
    marginVertical: 12,
  },
  summaryLine: {
    color: colors.black,
    fontFamily: fonts.regular,
    fontSize: 14,
    marginBottom: 6,
  },
  summaryLabel: { fontFamily: fonts.bold },
  paymentTitle: {
    ...typography.subheading,
    color: colors.black,
    marginTop: 32,
    marginBottom: 10,
  },
  paymentMethods: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  paymentBadge: {
    width: 62,
    height: 62,
    borderRadius: 24,
    backgroundColor: colors.beigeTransparent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { opacity: 0.8 },
  paymentImage: { width: 40, height: 40 },
  paymentNote: {
    color: colors.muted,
    fontFamily: fonts.regular,
    fontSize: 14,
    marginTop: 14,
    lineHeight: 20,
  },
});
