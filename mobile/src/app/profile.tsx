import { router } from 'expo-router';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppIcon, type AppIconName } from '../components/AppIcon';
import { ScreenHeader } from '../components/ScreenHeader';
import { colors } from '../constants/theme';
import { useAuth } from '../context/AuthContext';

const options: {
  label: string;
  icon: AppIconName;
  route?: '/edit-profile' | '/credit-cards';
}[] = [
  { label: 'Edit Profile', icon: 'edit', route: '/edit-profile' },
  { label: 'Order History', icon: 'bag' },
  { label: 'Credit Card Information', icon: 'cart', route: '/credit-cards' },
  { label: 'Logout', icon: 'logout' },
];

export default function ProfileScreen() {
  const { user, signOut } = useAuth();

  async function activate(label: string, route?: '/edit-profile' | '/credit-cards') {
    if (label === 'Logout') {
      try {
        await signOut();
        router.replace('/');
      } catch (error) {
        Alert.alert('Unable to log out', error instanceof Error ? error.message : 'Please try again.');
      }
      return;
    }
    if (route) {
      router.push(route);
      return;
    }
    Alert.alert('Order History', 'No order history is available yet.');
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <ScreenHeader title="Profile" />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.avatar}>
          <AppIcon name="profile" size={76} color={colors.white} />
        </View>
        <Text style={styles.name}>{user?.name ?? ''}</Text>
        <View style={styles.details}>
          <Detail label="Email" value={user?.email ?? ''} />
          <Detail label="Phone" value={user?.phone ?? ''} />
          <Detail label="Address" value={user?.address ?? ''} />
        </View>
        <View style={styles.options}>
          {options.map((option, index) => (
            <View key={option.label}>
              <Pressable
                accessibilityRole="button"
                onPress={() => void activate(option.label, option.route)}
                style={styles.option}
              >
                <AppIcon name={option.icon} size={23} color={colors.beige} />
                <Text style={styles.optionText}>{option.label}</Text>
              </Pressable>
              {index < options.length - 1 && <View style={styles.divider} />}
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <Text style={styles.detailText}>
      <Text style={styles.detailLabel}>{label}: </Text>{value}
    </Text>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  content: { padding: 16, alignItems: 'center' },
  avatar: {
    width: 120,
    height: 120,
    marginTop: 20,
    borderRadius: 60,
    backgroundColor: colors.beige,
    alignItems: 'center',
    justifyContent: 'center',
  },
  name: { color: colors.black, fontSize: 24, fontWeight: '700', marginTop: 10 },
  details: { alignSelf: 'stretch', marginTop: 24, gap: 10 },
  detailText: { color: colors.black, fontSize: 17 },
  detailLabel: { fontWeight: '700' },
  options: { alignSelf: 'stretch', marginTop: 24 },
  option: { minHeight: 58, flexDirection: 'row', alignItems: 'center', gap: 18, paddingHorizontal: 8 },
  optionText: { color: colors.black, fontSize: 18 },
  divider: { height: StyleSheet.hairlineWidth, backgroundColor: colors.beige },
});
