import { router } from 'expo-router';
import { useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppIcon } from '../components/AppIcon';
import { colors, fonts, radii, typography } from '../constants/theme';
import { useAuth } from '../context/AuthContext';

export default function RegisterScreen() {
  const { signUp } = useAuth();
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function submit() {
    if (!name.trim() || !password || !email.trim() || !phone.trim()) {
      Alert.alert('Missing details', 'Please fill in all required fields.');
      return;
    }
    // The backend rejects anything shorter, so catch it before the round trip.
    if (password.length < 6) {
      Alert.alert('Invalid password', 'Use at least 6 characters.');
      return;
    }

    setIsSubmitting(true);
    try {
      await signUp({
        name: name.trim(),
        password,
        email: email.trim(),
        phone: phone.trim(),
      });
      // Registering does not sign you in; the user is sent to login.
      Alert.alert('Success', 'Registration successful! Please log in.', [
        { text: 'OK', onPress: () => router.replace('/login') },
      ]);
    } catch (error) {
      Alert.alert(
        'Registration failed',
        error instanceof Error ? error.message : 'Please try again.',
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          onPress={() => router.back()}
          style={styles.back}
        >
          <AppIcon name="back" size={24} />
        </Pressable>
        <Text style={styles.title}>Welcome!</Text>
        <TextInput
          accessibilityLabel="Username"
          autoComplete="name"
          returnKeyType="next"
          placeholder="Username"
          placeholderTextColor={colors.muted}
          value={name}
          onChangeText={setName}
          style={styles.input}
        />
        <TextInput
          accessibilityLabel="Password"
          autoComplete="new-password"
          returnKeyType="next"
          placeholder="Password"
          placeholderTextColor={colors.muted}
          secureTextEntry
          value={password}
          onChangeText={setPassword}
          style={styles.input}
        />
        <TextInput
          accessibilityLabel="Email"
          autoCapitalize="none"
          autoComplete="email"
          keyboardType="email-address"
          returnKeyType="next"
          placeholder="Email"
          placeholderTextColor={colors.muted}
          value={email}
          onChangeText={setEmail}
          style={styles.input}
        />
        <TextInput
          accessibilityLabel="Phone number"
          autoComplete="tel"
          keyboardType="phone-pad"
          returnKeyType="done"
          placeholder="Phone number"
          placeholderTextColor={colors.muted}
          value={phone}
          onChangeText={setPhone}
          style={styles.input}
        />
        <Pressable
          accessibilityRole="button"
          disabled={isSubmitting}
          onPress={() => void submit()}
          style={({ pressed }) => [
            styles.submit,
            (isSubmitting || pressed) && styles.dimmed,
          ]}
        >
          <Text style={styles.submitText}>
            {isSubmitting ? 'Registering…' : 'Register'}
          </Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.beigeTransparent },
  content: { flexGrow: 1, paddingHorizontal: 24, paddingTop: 16, paddingBottom: 24 },
  back: { height: 48, width: 48, justifyContent: 'center', alignSelf: 'flex-start' },
  title: { ...typography.title, color: colors.black, marginTop: 20, marginBottom: 20 },
  input: {
    minHeight: 52,
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: radii.input,
    color: colors.black,
    fontFamily: fonts.regular,
    fontSize: 16,
    paddingHorizontal: 14,
    marginBottom: 10,
  },
  submit: {
    alignSelf: 'center',
    marginTop: 20,
    paddingHorizontal: 50,
    paddingVertical: 12,
    borderRadius: radii.button,
    backgroundColor: colors.black,
    alignItems: 'center',
  },
  submitText: { ...typography.button, color: colors.beige },
  dimmed: { opacity: 0.6 },
});
