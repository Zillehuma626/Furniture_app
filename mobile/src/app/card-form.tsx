import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import {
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
import { colors, fonts, radii, typography } from '../constants/theme';
import { useCards } from '../context/CardsContext';
import {
  brandLabel,
  detectBrand,
  digitsOnly,
  expectedCvvLength,
  formatCardNumber,
  formatExpiry,
  isBefore,
  isNotExpired,
  isValidCardNumber,
  isValidCvv,
  parseExpiry,
} from '../utils/card';

type Errors = Partial<
  Record<'holder' | 'number' | 'validFrom' | 'expiry' | 'cvv', string>
>;

// Letters, spaces, hyphen and apostrophe ('), so hyphenated and
// apostrophe names both pass.
const HOLDER_PATTERN = /^[a-zA-Z\s'-]+$/;

export default function CardFormScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { addCard, updateCard, getCard } = useCards();
  const existing = id ? getCard(id) : undefined;
  const isEditing = existing !== undefined;

  const [holder, setHolder] = useState(existing?.holder ?? '');
  // On edit we never get the original number back - only the last four were
  // ever stored - so it has to be re-entered to change the card.
  const [number, setNumber] = useState('');
  const [validFrom, setValidFrom] = useState(existing?.validFrom ?? '');
  const [expiry, setExpiry] = useState(existing?.expiry ?? '');
  const [cvv, setCvv] = useState('');
  const [errors, setErrors] = useState<Errors>({});
  const [isSaving, setIsSaving] = useState(false);

  const brand = useMemo(() => detectBrand(digitsOnly(number)), [number]);

  function validate(): Errors {
    const next: Errors = {};

    if (!holder.trim()) {
      next.holder = 'Enter the card holder name';
    } else if (!HOLDER_PATTERN.test(holder.trim())) {
      next.holder = 'Use letters only';
    }

    if (!isValidCardNumber(number)) {
      next.number = 'Enter a valid card number';
    }

    const parsedFrom = validFrom.trim() ? parseExpiry(validFrom) : null;
    if (validFrom.trim() && !parsedFrom) {
      next.validFrom = 'Use MM/YY';
    }

    const parsedExpiry = parseExpiry(expiry);
    if (!parsedExpiry) {
      next.expiry = 'Use MM/YY';
    } else if (!isNotExpired(parsedExpiry)) {
      next.expiry = 'This card has expired';
    } else if (parsedFrom && !isBefore(parsedFrom, parsedExpiry)) {
      next.expiry = 'Valid till must come after valid from';
    }

    if (!isValidCvv(cvv, brand)) {
      next.cvv = `Enter the ${expectedCvvLength(brand)} digit security code`;
    }

    return next;
  }

  async function save() {
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length > 0) {
      return;
    }

    const digits = digitsOnly(number);
    setIsSaving(true);
    try {
      // Only these fields leave this screen. The full number and the CVV
      // stay in component state and go when it unmounts.
      const record = {
        brand,
        last4: digits.slice(-4),
        holder: holder.trim(),
        validFrom: validFrom.trim() || undefined,
        expiry: formatExpiry(expiry),
      };

      if (isEditing) {
        await updateCard(existing.id, record);
      } else {
        await addCard(record);
      }
      router.back();
    } catch (error) {
      Alert.alert(
        'Could not save card',
        error instanceof Error ? error.message : 'Please try again.',
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <ScreenHeader title={isEditing ? 'Edit Card' : 'Add Card'} />
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
      >
        <Field
          label="Card Holder Name"
          value={holder}
          onChangeText={setHolder}
          autoCapitalize="words"
          error={errors.holder}
        />
        <Field
          label="Card Number"
          value={formatCardNumber(number)}
          onChangeText={(value) => setNumber(digitsOnly(value))}
          keyboardType="number-pad"
          error={errors.number}
          hint={brand === 'unknown' ? undefined : brandLabel(brand)}
        />
        <Field
          label="Valid From (MM/YY)"
          value={validFrom}
          onChangeText={(value) => setValidFrom(formatExpiry(value))}
          keyboardType="number-pad"
          error={errors.validFrom}
          hint="Optional - most cards no longer print this"
        />
        <Field
          label="Valid Till (MM/YY)"
          value={expiry}
          onChangeText={(value) => setExpiry(formatExpiry(value))}
          keyboardType="number-pad"
          error={errors.expiry}
        />
        <Field
          label="CVV"
          value={cvv}
          onChangeText={(value) =>
            setCvv(digitsOnly(value).slice(0, expectedCvvLength(brand)))
          }
          keyboardType="number-pad"
          secureTextEntry
          error={errors.cvv}
        />

        <View style={styles.notice}>
          <Text style={styles.noticeText}>
            Only the card brand, last four digits, holder name and expiry are
            saved on this device. The full number and security code are never
            stored.
          </Text>
        </View>

        <Pressable
          accessibilityRole="button"
          disabled={isSaving}
          onPress={() => void save()}
          style={({ pressed }) => [
            styles.saveButton,
            (isSaving || pressed) && styles.dimmed,
          ]}
        >
          <Text style={styles.saveText}>{isSaving ? 'Saving…' : 'Save'}</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

function Field({
  label,
  value,
  onChangeText,
  error,
  hint,
  keyboardType = 'default',
  secureTextEntry = false,
  autoCapitalize = 'none',
}: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  error?: string;
  hint?: string;
  keyboardType?: 'default' | 'number-pad';
  secureTextEntry?: boolean;
  autoCapitalize?: 'none' | 'words';
}) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        value={value}
        onChangeText={onChangeText}
        keyboardType={keyboardType}
        secureTextEntry={secureTextEntry}
        autoCapitalize={autoCapitalize}
        autoCorrect={false}
        placeholderTextColor={colors.muted}
        style={[styles.input, error !== undefined && styles.inputError]}
      />
      {error !== undefined ? (
        <Text style={styles.error}>{error}</Text>
      ) : hint !== undefined ? (
        <Text style={styles.hint}>{hint}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.white },
  content: { padding: 16, paddingBottom: 32 },
  field: { marginBottom: 16 },
  label: {
    color: colors.black,
    fontFamily: fonts.medium,
    fontSize: 14,
    marginBottom: 6,
  },
  input: {
    minHeight: 52,
    paddingHorizontal: 14,
    color: colors.black,
    fontFamily: fonts.regular,
    fontSize: 16,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.beige,
    borderRadius: radii.input,
  },
  inputError: { borderColor: colors.red },
  error: { color: colors.red, fontFamily: fonts.regular, fontSize: 13, marginTop: 4 },
  hint: { color: colors.muted, fontFamily: fonts.regular, fontSize: 13, marginTop: 4 },
  notice: {
    marginTop: 4,
    marginBottom: 20,
    padding: 12,
    borderRadius: radii.input,
    backgroundColor: colors.background,
  },
  noticeText: {
    color: colors.muted,
    fontFamily: fonts.regular,
    fontSize: 13,
    lineHeight: 19,
  },
  saveButton: {
    minHeight: 50,
    alignSelf: 'center',
    minWidth: 200,
    paddingHorizontal: 30,
    borderRadius: radii.input,
    backgroundColor: colors.beigeTransparent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveText: { ...typography.button, color: colors.white },
  dimmed: { opacity: 0.6 },
});
