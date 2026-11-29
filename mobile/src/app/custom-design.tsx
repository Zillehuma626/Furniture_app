import { router } from 'expo-router';
import { useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppIcon } from '../components/AppIcon';
import { BottomNavigation } from '../components/BottomNavigation';
import { ScreenHeader } from '../components/ScreenHeader';
import {
  bedSteps,
  defaultSelection,
  findOption,
  type BedSelection,
} from '../constants/bedDesign';
import { colors, fonts, radii, typography } from '../constants/theme';

export default function CustomDesignScreen() {
  const [stepIndex, setStepIndex] = useState(0);
  const [selection, setSelection] = useState<BedSelection>(defaultSelection);

  const step = bedSteps[stepIndex];
  const isLastStep = stepIndex === bedSteps.length - 1;
  const selectedValue = selection[step.key];
  const selectedOption = findOption(step.key, selectedValue);

  function choose(value: string) {
    setSelection((previous) => ({ ...previous, [step.key]: value }));
  }

  function next() {
    if (!isLastStep) {
      setStepIndex((index) => index + 1);
      return;
    }
    router.push({ pathname: '/custom-design-summary', params: selection });
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <ScreenHeader title="Custom Bed Design" />
      <ScrollView contentContainerStyle={styles.content}>
        <View
          style={styles.indicator}
          accessibilityRole="progressbar"
          accessibilityLabel={`Step ${stepIndex + 1} of ${bedSteps.length}`}
        >
          {bedSteps.map((item, index) => (
            <View
              key={item.key}
              style={[styles.stepDot, index === stepIndex && styles.currentDot]}
            >
              <Text
                style={[styles.stepNumber, index === stepIndex && styles.currentNumber]}
              >
                {index + 1}
              </Text>
            </View>
          ))}
        </View>

        <Text style={styles.title}>{step.title}</Text>
        <Text style={styles.subtitle}>{step.subtitle}</Text>

        <View style={styles.preview}>
          {selectedOption?.image ? (
            <Image
              source={selectedOption.image}
              resizeMode="contain"
              style={styles.previewImage}
              accessibilityLabel={`${selectedValue} preview`}
            />
          ) : selectedOption?.swatch ? (
            <View
              accessibilityLabel={`${selectedValue} colour swatch`}
              style={[styles.colorPreview, { backgroundColor: selectedOption.swatch }]}
            />
          ) : (
            <View style={styles.noPreview}>
              <AppIcon name="bed" size={46} color={colors.muted} />
              <Text style={styles.noPreviewText}>No preview for this step</Text>
            </View>
          )}
        </View>

        <View
          style={styles.options}
          accessibilityRole="radiogroup"
          accessibilityLabel={step.subtitle}
        >
          {step.options.map((option) => {
            const isSelected = selectedValue === option.value;

            return (
              <Pressable
                key={option.value}
                accessibilityRole="radio"
                accessibilityState={{ selected: isSelected }}
                onPress={() => choose(option.value)}
                style={({ pressed }) => [
                  styles.option,
                  isSelected && styles.selectedOption,
                  pressed && styles.pressed,
                ]}
              >
                {option.swatch !== undefined && (
                  <View style={[styles.swatch, { backgroundColor: option.swatch }]} />
                )}
                <Text style={styles.optionText} numberOfLines={2}>
                  {option.value}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.actions}>
          {stepIndex > 0 && (
            <Pressable
              accessibilityRole="button"
              onPress={() => setStepIndex((index) => index - 1)}
              style={({ pressed }) => [styles.previousButton, pressed && styles.pressed]}
            >
              <Text style={styles.buttonText}>PREVIOUS</Text>
            </Pressable>
          )}
          <Pressable
            accessibilityRole="button"
            onPress={next}
            style={({ pressed }) => [styles.nextButton, pressed && styles.pressed]}
          >
            <Text style={styles.buttonText}>{isLastStep ? 'FINISH' : 'NEXT'}</Text>
          </Pressable>
        </View>
      </ScrollView>
      <BottomNavigation />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  content: { padding: 16, alignItems: 'center', paddingBottom: 28 },
  indicator: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
    marginVertical: 8,
  },
  stepDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(217,214,191,0.77)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  currentDot: { backgroundColor: colors.beige },
  stepNumber: { color: colors.black, fontFamily: fonts.bold, fontSize: 12 },
  currentNumber: { color: colors.white },
  title: { ...typography.heading, color: colors.black, marginTop: 12 },
  subtitle: {
    color: colors.muted,
    fontFamily: fonts.regular,
    fontSize: 16,
    textAlign: 'center',
  },
  preview: {
    width: '100%',
    height: 250,
    marginVertical: 20,
    padding: 12,
    borderRadius: radii.input,
    backgroundColor: '#F0F0F0',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  previewImage: { width: '100%', height: '100%' },
  colorPreview: { width: '100%', height: '100%', borderRadius: 4 },
  noPreview: { alignItems: 'center', gap: 10 },
  noPreviewText: { color: colors.muted, fontFamily: fonts.regular, fontSize: 14 },
  options: {
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    columnGap: 12,
  },
  option: {
    width: '48%',
    minHeight: 50,
    marginBottom: 12,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 26,
    borderWidth: 2,
    borderColor: colors.border,
    backgroundColor: colors.white,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  selectedOption: { backgroundColor: colors.beigeTransparent, borderColor: colors.beige },
  pressed: { opacity: 0.85 },
  swatch: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(0,0,0,0.25)',
  },
  optionText: {
    flexShrink: 1,
    color: colors.black,
    fontFamily: fonts.regular,
    fontSize: 14,
    textAlign: 'center',
  },
  actions: { flexDirection: 'row', justifyContent: 'center', gap: 16, marginTop: 8 },
  previousButton: {
    paddingHorizontal: 24,
    paddingVertical: 15,
    borderRadius: radii.pill,
    backgroundColor: '#888888',
  },
  nextButton: {
    minWidth: 130,
    paddingHorizontal: 28,
    paddingVertical: 15,
    borderRadius: radii.pill,
    backgroundColor: colors.beige,
    alignItems: 'center',
  },
  buttonText: { color: colors.white, fontFamily: fonts.bold, fontSize: 15 },
});
