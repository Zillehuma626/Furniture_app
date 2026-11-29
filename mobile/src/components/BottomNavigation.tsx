import { router, usePathname } from 'expo-router';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, fonts } from '../constants/theme';
import { AppIcon, type AppIconName } from './AppIcon';

type TabRoute = '/home' | '/trending' | '/custom-design' | '/profile';

const tabs: { label: string; icon: AppIconName; route?: TabRoute }[] = [
  { label: 'Home', icon: 'home', route: '/home' },
  { label: 'Trends', icon: 'trends', route: '/trending' },
  // The Flutter bottom bar has an AR tab that is not wired to a screen either.
  { label: 'AR', icon: 'camera' },
  { label: 'Custom Design', icon: 'heart', route: '/custom-design' },
  { label: 'Profile', icon: 'profile', route: '/profile' },
];

export function BottomNavigation() {
  const pathname = usePathname();

  return (
    <View style={styles.container}>
      {tabs.map((tab) => {
        const isSelected = tab.route !== undefined && pathname === tab.route;

        return (
          <Pressable
            key={tab.label}
            accessibilityRole="button"
            accessibilityState={{ selected: isSelected }}
            accessibilityLabel={tab.label}
            onPress={() => {
              if (!tab.route) {
                Alert.alert(tab.label, 'This feature is not available yet.');
                return;
              }
              if (tab.route !== pathname) {
                // navigate, not replace. replace tore the current screen out
                // of the stack, so after switching tabs the only thing left
                // underneath was the welcome screen and back landed there.
                // navigate returns to an existing entry instead of stacking
                // a duplicate.
                router.navigate(tab.route);
              }
            }}
            style={styles.tab}
          >
            <AppIcon
              name={tab.icon}
              size={22}
              color={isSelected ? colors.beige : colors.black}
            />
            <Text
              style={[styles.label, isSelected && styles.selected]}
              numberOfLines={1}
            >
              {tab.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    minHeight: 58,
    backgroundColor: colors.background,
    borderTopColor: 'rgba(0,0,0,0.08)',
    borderTopWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: 2,
  },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 3 },
  label: { color: colors.black, fontFamily: fonts.regular, fontSize: 10 },
  selected: { color: colors.beige, fontFamily: fonts.bold },
});
