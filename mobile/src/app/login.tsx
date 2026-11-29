import { router } from 'expo-router';
import { useState } from 'react';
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
import { AppIcon } from '../components/AppIcon';
import { colors, fonts, radii, typography } from '../constants/theme';
import { useAuth } from '../context/AuthContext';

export default function LoginScreen() {
  const { signIn } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function submit() {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Missing details', 'Please fill in all fields.');
      return;
    }

    setIsSubmitting(true);
    try {
      await signIn(email.trim(), password);
      router.replace('/home');
    } catch (error) {
      Alert.alert(
        'Sign in failed',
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
        <View style={styles.intro}>
          <Text style={styles.title}>Hello Again!</Text>
          <Text style={styles.subtitle}>Welcome back you’ve been missed!</Text>
        </View>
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
          accessibilityLabel="Password"
          autoComplete="current-password"
          placeholder="Password"
          placeholderTextColor={colors.muted}
          secureTextEntry
          returnKeyType="go"
          onSubmitEditing={() => void submit()}
          value={password}
          onChangeText={setPassword}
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
            {isSubmitting ? 'Signing in…' : 'Sign In'}
          </Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.beigeTransparent },
  content: { flexGrow: 1, paddingHorizontal: 24, paddingTop: 16 },
  back: { height: 48, width: 48, justifyContent: 'center', alignSelf: 'flex-start' },
  intro: { marginTop: 30, marginBottom: 30 },
  title: { ...typography.title, color: colors.black },
  subtitle: {
    fontFamily: fonts.regular,
    fontSize: 14,
    color: colors.black,
    marginTop: 4,
  },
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
    marginBottom: 20,
  },
  submit: {
    alignSelf: 'center',
    marginTop: 10,
    paddingHorizontal: 50,
    paddingVertical: 12,
    borderRadius: radii.button,
    backgroundColor: colors.black,
    alignItems: 'center',
  },
  submitText: { ...typography.button, color: colors.beige },
  dimmed: { opacity: 0.6 },
});
