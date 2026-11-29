import { useState } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ScreenHeader } from '../components/ScreenHeader';
import { colors } from '../constants/theme';

const steps = [
  {
    title: 'Select Base',
    subtitle: 'Select your bed base',
    options: ['Ottoman', 'Divan'],
  },
  {
    title: 'Select Headboard',
    subtitle: 'Choose your bed headboard',
    options: [
      'Vertical Lines Standing',
      'Cubes Floor Standing',
      'Minimalist Floor Standing',
      'Chesterfield Standing',
      'Straight Circle Winged',
      'Cubed Small Headboard',
      'Horizontal Lined Small',
      'Modern Minimalists Small',
    ],
  },
  {
    title: 'Select Size',
    subtitle: 'Choose your bed size',
    options: ['Single Bed', 'Small Double Bed', 'Double', 'King Size', 'Super King'],
  },
  {
    title: 'Select Fabric',
    subtitle: 'Choose your bed fabric',
    options: ['Plush', 'Wool', 'Naples', 'Linen', 'Cricket Velvet', 'Chenielle'],
  },
  {
    title: 'Select Color',
    subtitle: 'Choose your bed color',
    options: [
      'Ivory', 'Beige', 'Pink', 'Duck Egg', 'White', 'Silver', 'Mink',
      'Midnight Blue', 'Silver(light)', 'Grey(light)', 'Grey(dark)', 'Green',
      'Turquoise', 'Mustard', 'Steel', 'Camel', 'Lilac', 'Maroon', 'Black',
    ],
  },
];

const colorValues: Record<string, string> = {
  Ivory: '#FFF8E1',
  Beige: '#F5F5DC',
  Pink: '#E91E63',
  'Duck Egg': '#E0F7FA',
  White: '#FFFFFF',
  Silver: '#C0C0C0',
  Mink: '#6D4C41',
  'Midnight Blue': '#003366',
  'Silver(light)': '#D3D3D3',
  'Grey(light)': '#B0B0B0',
  'Grey(dark)': '#505050',
  Green: '#4CAF50',
  Turquoise: '#40E0D0',
  Mustard: '#FFDB58',
  Steel: '#4682B4',
  Camel: '#C19A6B',
  Lilac: '#B9AEDC',
  Maroon: '#800000',
  Black: '#000000',
};

const baseImages: Record<string, number> = {
  Ottoman: require('../../assets/images/ottoman.jpg'),
  Divan: require('../../assets/images/divan.jpg'),
};

const headboardImages: Record<string, number> = {
  'Vertical Lines Standing': require('../../assets/images/headboard_vertical_lines.jpg'),
  'Cubes Floor Standing': require('../../assets/images/headboard_cubes.jpeg'),
  'Minimalist Floor Standing': require('../../assets/images/headboard_minimalist.jpeg'),
  'Chesterfield Standing': require('../../assets/images/headboard_chesterfield.jpeg'),
  'Straight Circle Winged': require('../../assets/images/headboard_circle_winged.jpeg'),
  'Cubed Small Headboard': require('../../assets/images/headboard_cubed_small.jpeg'),
  'Horizontal Lined Small': require('../../assets/images/headboard_horizontal_lined.jpeg'),
  'Modern Minimalists Small': require('../../assets/images/headboard_modern_minimalist.jpeg'),
};

const fabricImages: Record<string, number> = {
  Plush: require('../../assets/images/plush.jpeg'),
  Wool: require('../../assets/images/wool.jpeg'),
  Naples: require('../../assets/images/naples.jpeg'),
  Linen: require('../../assets/images/linen.jpeg'),
  'Cricket Velvet': require('../../assets/images/velvet.jpeg'),
  Chenielle: require('../../assets/images/chenielle.jpeg'),
};

export default function CustomDesignScreen() {
  const [step, setStep] = useState(0);
  const [selected, setSelected] = useState(['Ottoman', 'Vertical Lines Standing', 'Single Bed', 'Plush', 'Ivory']);
  const current = steps[step];
  const selectedValue = selected[step];

  function choose(value: string) {
    setSelected((previous) => previous.map((item, index) => index === step ? value : item));
  }

  const preview = step === 0
    ? baseImages[selected[0]]
    : step === 1
      ? headboardImages[selected[1]]
      : step === 3
        ? fabricImages[selected[3]]
        : undefined;

  if (step === steps.length) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        <ScreenHeader title="Final Product Details" />
        <ScrollView contentContainerStyle={styles.summary}>
          <View style={styles.productSummary}>
            <View style={styles.previewPlaceholder}>
              <Text style={styles.placeholderText}>Bed preview</Text>
            </View>
            <View style={styles.summaryDetails}>
              <Text style={styles.summaryTitle}>Bed Details:</Text>
              <Text style={styles.price}>Price: £250.00</Text>
              {steps.map((item, index) => (
                <Text key={item.title} style={styles.summaryLine}>
                  {item.title.replace('Select ', '')}: {selected[index]}
                </Text>
              ))}
            </View>
          </View>
          <Text style={styles.paymentTitle}>Payment Methods:</Text>
          <View style={styles.paymentMethods}>
            {[
              ['PayPal', require('../../assets/images/paypal.png')],
              ['Razorpay', require('../../assets/images/razorpay.png')],
              ['Stripe', require('../../assets/images/stripe.png')],
              ['MasterCard', require('../../assets/images/mastercard.png')],
              ['Visa', require('../../assets/images/visa.png')],
            ].map(([label, image]) => (
              <View key={String(label)} style={styles.paymentBadge}>
                <Image source={image as number} resizeMode="contain" style={styles.paymentImage} />
              </View>
            ))}
          </View>
          <Text style={styles.paymentNote}>
            Choose a payment method at checkout. Online payment is not connected yet.
          </Text>
          <Pressable onPress={() => setStep(steps.length - 1)} style={styles.nextButton}>
            <Text style={styles.buttonText}>BACK TO DESIGN</Text>
          </Pressable>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <ScreenHeader title="Custom Bed Design" />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.indicator}>
          {steps.map((item, index) => (
            <View key={item.title} style={[styles.stepDot, index === step && styles.currentDot]}>
              <Text style={[styles.stepNumber, index === step && styles.currentNumber]}>
                {index + 1}
              </Text>
            </View>
          ))}
        </View>
        <Text style={styles.title}>{current.title}</Text>
        <Text style={styles.subtitle}>{current.subtitle}</Text>
        <View style={styles.preview}>
          {preview ? (
            <Image source={preview} resizeMode="contain" style={styles.previewImage} />
          ) : step === 4 ? (
            <View style={[styles.colorPreview, { backgroundColor: colorValues[selected[4]] }]} />
          ) : null}
        </View>
        <View style={styles.options}>
          {current.options.map((option) => (
            <Pressable
              key={option}
              accessibilityRole="radio"
              accessibilityState={{ selected: selectedValue === option }}
              onPress={() => choose(option)}
              style={[styles.option, selectedValue === option && styles.selectedOption]}
            >
              <Text style={styles.optionText}>{option}</Text>
            </Pressable>
          ))}
        </View>
        <View style={styles.actions}>
          {step > 0 && (
            <Pressable onPress={() => setStep((value) => value - 1)} style={styles.previousButton}>
              <Text style={styles.buttonText}>PREVIOUS</Text>
            </Pressable>
          )}
          <Pressable
            onPress={() => setStep((value) => value + 1)}
            style={styles.nextButton}
          >
            <Text style={styles.buttonText}>{step === steps.length - 1 ? 'FINISH' : 'NEXT'}</Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  content: { padding: 16, alignItems: 'center', paddingBottom: 28 },
  indicator: { flexDirection: 'row', justifyContent: 'center', gap: 12, marginVertical: 8 },
  stepDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(217,214,191,0.77)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  currentDot: { backgroundColor: colors.beige },
  stepNumber: { color: colors.black, fontSize: 12, fontWeight: '700' },
  currentNumber: { color: colors.white },
  title: { color: colors.black, fontSize: 22, fontWeight: '700', marginTop: 12 },
  subtitle: { color: colors.muted, fontSize: 16, textAlign: 'center' },
  preview: {
    width: '100%',
    height: 250,
    marginVertical: 20,
    padding: 12,
    borderRadius: 12,
    backgroundColor: '#F0F0F0',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  previewImage: { width: '100%', height: '100%' },
  colorPreview: { width: '100%', height: '100%' },
  options: { width: '100%', flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', columnGap: 12 },
  option: {
    width: '48%',
    minHeight: 50,
    marginBottom: 12,
    paddingHorizontal: 10,
    borderRadius: 26,
    borderWidth: 2,
    borderColor: colors.border,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectedOption: { backgroundColor: colors.beigeTransparent, borderColor: colors.beige },
  optionText: { color: colors.black, fontSize: 14, textAlign: 'center' },
  actions: { flexDirection: 'row', justifyContent: 'center', gap: 16, marginTop: 8 },
  previousButton: { paddingHorizontal: 24, paddingVertical: 15, borderRadius: 30, backgroundColor: '#888888' },
  nextButton: { minWidth: 130, paddingHorizontal: 28, paddingVertical: 15, borderRadius: 30, backgroundColor: colors.beige, alignItems: 'center' },
  buttonText: { color: colors.white, fontSize: 15, fontWeight: '700' },
  summary: { padding: 16 },
  productSummary: { flexDirection: 'row', gap: 14 },
  previewPlaceholder: { width: '46%', minHeight: 210, backgroundColor: '#D5D5D5', alignItems: 'center', justifyContent: 'center' },
  placeholderText: { color: colors.white },
  summaryDetails: { flex: 1 },
  summaryTitle: { color: colors.black, fontSize: 22, fontWeight: '700' },
  price: { color: colors.black, fontSize: 18, fontWeight: '700', marginVertical: 12 },
  summaryLine: { color: colors.black, marginBottom: 5, fontSize: 13 },
  paymentTitle: { color: colors.black, fontSize: 18, fontWeight: '700', marginTop: 32, marginBottom: 8 },
  paymentMethods: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  paymentBadge: { width: 62, height: 62, borderRadius: 24, backgroundColor: colors.beige, alignItems: 'center', justifyContent: 'center' },
  paymentImage: { width: 40, height: 40 },
  paymentNote: { color: colors.muted, marginTop: 12, lineHeight: 20 },
});
