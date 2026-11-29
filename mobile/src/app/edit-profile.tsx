import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ScreenHeader } from '../components/ScreenHeader';
import { colors } from '../constants/theme';
import { useAuth } from '../context/AuthContext';

export default function EditProfileScreen() {
  const { user, updateUser } = useAuth();
  const [name, setName] = useState(user?.name ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [address, setAddress] = useState(user?.address ?? '');

  async function save() {
    if (!name.trim() || !email.trim()) {
      Alert.alert('Missing details', 'Name and email are required.');
      return;
    }
    try {
      await updateUser({
        ...user,
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        address: address.trim(),
      });
      router.back();
    } catch (error) {
      Alert.alert('Unable to save profile', error instanceof Error ? error.message : 'Please try again.');
    }
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <ScreenHeader title="Edit Profile" />
      <ScrollView contentContainerStyle={styles.content}>
        <Field label="Name" value={name} onChangeText={setName} />
        <Field label="Email" value={email} onChangeText={setEmail} />
        <Field label="Phone" value={phone} onChangeText={setPhone} />
        <Field label="Address" value={address} onChangeText={setAddress} />
        <Pressable accessibilityRole="button" onPress={() => void save()} style={styles.button}>
          <Text style={styles.buttonText}>Save</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

function Field({
  label,
  value,
  onChangeText,
}: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
}) {
  return (
    <TextInput
      accessibilityLabel={label}
      placeholder={label}
      placeholderTextColor={colors.muted}
      value={value}
      onChangeText={onChangeText}
      style={styles.input}
    />
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  content: { padding: 16, flexGrow: 1, justifyContent: 'center' },
  input: {
    minHeight: 52,
    marginBottom: 18,
    paddingHorizontal: 14,
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 12,
    color: colors.black,
  },
  button: { minHeight: 48, width: 160, alignSelf: 'center', alignItems: 'center', justifyContent: 'center', backgroundColor: colors.beige, borderRadius: 12 },
  buttonText: { color: colors.white, fontSize: 16, fontWeight: '700' },
});
