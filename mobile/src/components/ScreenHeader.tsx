import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, fonts } from '../constants/theme';
import { AppIcon } from './AppIcon';

export function ScreenHeader({ title }: { title: string }) {
  return (
    <View style={styles.container}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Go back"
        hitSlop={8}
        // Opened directly with nothing beneath it, back() would do nothing at
        // all and the button would look broken, so fall back to home.
        onPress={() => (router.canGoBack() ? router.back() : router.replace('/home'))}
      >
        <AppIcon name="back" size={24} color={colors.white} />
      </Pressable>
      <Text style={styles.title} numberOfLines={1}>
        {title}
      </Text>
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
  title: {
    flex: 1,
    color: colors.white,
    fontFamily: fonts.bold,
    fontSize: 18,
    textAlign: 'center',
  },
  trailing: { width: 24 },
});
