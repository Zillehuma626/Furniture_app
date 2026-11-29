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
import { colors, fonts, radii, typography } from '../constants/theme';
import { useAuth } from '../context/AuthContext';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type Errors = Partial<Record<'name' | 'email', string>>;

export default function EditProfileScreen() {
  const { user, updateProfile } = useAuth();
  const [name, setName] = useState(user?.name ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [address, setAddress] = useState(user?.address ?? '');
  const [errors, setErrors] = useState<Errors>({});
  const [isSaving, setIsSaving] = useState(false);

  const emailChanged = email.trim() !== (user?.email ?? '');

  async function save() {
    const found: Errors = {};
    if (!name.trim()) {
      found.name = 'Enter your name';
    }
    if (!email.trim()) {
      found.email = 'Enter your email';
    } else if (!EMAIL_PATTERN.test(email.trim())) {
      found.email = 'Enter a valid email address';
    }

    setErrors(found);
    if (Object.keys(found).length > 0) {
      return;
    }

    setIsSaving(true);
    try {
      // Goes to PUT /api/users/me and stores whatever the server echoes
      // back, so this survives a reinstall or a second device.
      await updateProfile({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        address: address.trim(),
      });
      router.back();
    } catch (error) {
      Alert.alert(
        'Unable to save profile',
        error instanceof Error ? error.message : 'Please try again.',
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <ScreenHeader title="Edit Profile" />
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
      >
        <Field label="Name" value={name} onChangeText={setName} autoCapitalize="words" error={errors.name} />
        <Field
          label="Email"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          error={errors.email}
          hint={
            emailChanged
              ? 'This is your sign-in email. Changing it means signing in with the new address.'
              : undefined
          }
        />
        <Field label="Phone" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
        <Field label="Address" value={address} onChangeText={setAddress} />

        <Pressable
          accessibilityRole="button"
          disabled={isSaving}
          onPress={() => void save()}
          style={({ pressed }) => [styles.button, (isSaving || pressed) && styles.dimmed]}
        >
          {isSaving ? (
            <ActivityIndicator color={colors.white} />
          ) : (
            <Text style={styles.buttonText}>Save Changes</Text>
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
  error,
  hint,
}: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  keyboardType?: 'default' | 'email-address' | 'phone-pad';
  autoCapitalize?: 'none' | 'words';
  error?: string;
  hint?: string;
}) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        value={value}
        onChangeText={onChangeText}
        keyboardType={keyboardType}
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
  safeArea: { flex: 1, backgroundColor: colors.background },
  content: { padding: 16, paddingBottom: 32 },
  field: { marginBottom: 18 },
  label: {
    color: colors.black,
    fontFamily: fonts.medium,
    fontSize: 14,
    marginBottom: 6,
  },
  input: {
    minHeight: 52,
    paddingHorizontal: 14,
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: radii.input,
    color: colors.black,
    fontFamily: fonts.regular,
    fontSize: 16,
  },
  inputError: { borderColor: colors.red },
  error: { color: colors.red, fontFamily: fonts.regular, fontSize: 13, marginTop: 4 },
  hint: { color: colors.muted, fontFamily: fonts.regular, fontSize: 13, marginTop: 4 },
  button: {
    minHeight: 48,
    minWidth: 180,
    alignSelf: 'center',
    marginTop: 10,
    paddingHorizontal: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.beigeTransparent,
    borderRadius: radii.input,
  },
  buttonText: { ...typography.button, color: colors.white },
  dimmed: { opacity: 0.6 },
});
