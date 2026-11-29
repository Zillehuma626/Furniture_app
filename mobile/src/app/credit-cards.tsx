import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ScreenHeader } from '../components/ScreenHeader';
import { colors } from '../constants/theme';

export default function CreditCardsScreen() {
  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <ScreenHeader title="My Credit Cards" />
      <View style={styles.content}>
        <Text style={styles.empty}>No saved cards.</Text>
        <Text style={styles.note}>
          Card storage and payment processing are not connected in the Expo version yet.
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  content: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  empty: { color: colors.black, fontSize: 18 },
  note: { color: colors.muted, fontSize: 15, lineHeight: 22, textAlign: 'center', marginTop: 12 },
});
