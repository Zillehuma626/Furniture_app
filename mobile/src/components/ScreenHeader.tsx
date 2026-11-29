import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { colors } from '../constants/theme';
import { AppIcon } from './AppIcon';

export function ScreenHeader({ title }: { title: string }) {
  return (
    <View style={styles.container}>
      <Pressable accessibilityRole="button" accessibilityLabel="Go back" onPress={() => router.back()}>
        <AppIcon name="back" size={24} color={colors.white} />
      </Pressable>
      <Text style={styles.title} numberOfLines={1}>{title}</Text>
      <View style={styles.trailing} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 56,
    paddingHorizontal: 16,
    backgroundColor: colors.beigeTransparent,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: { flex: 1, color: colors.white, fontSize: 18, fontWeight: '700', textAlign: 'center' },
  trailing: { width: 24 },
});
