import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { AppIcon, type AppIconName } from './AppIcon';
import { colors } from '../constants/theme';

const tabs: {
  label: string;
  icon: AppIconName;
  route?: '/home' | '/trending' | '/custom-design' | '/profile';
}[] = [
  { label: 'Home', icon: 'home', route: '/home' },
  { label: 'Trends', icon: 'trends', route: '/trending' },
  { label: 'AR', icon: 'camera' },
  { label: 'Custom Design', icon: 'heart', route: '/custom-design' },
  { label: 'Profile', icon: 'profile', route: '/profile' },
];

export function BottomNavigation() {
  return (
    <View style={styles.container}>
      {tabs.map((tab, index) => (
        <Pressable
          key={tab.label}
          accessibilityRole="button"
          accessibilityLabel={tab.label}
          onPress={() => {
            if (tab.route) {
              router.replace(tab.route);
            }
          }}
          style={styles.tab}
        >
          <AppIcon
            name={tab.icon}
            size={22}
            color={index === 0 ? colors.beige : colors.black}
          />
          <Text style={[styles.label, index === 0 && styles.selected]} numberOfLines={1}>
            {tab.label}
          </Text>
        </Pressable>
      ))}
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
  label: { color: colors.black, fontSize: 10 },
  selected: { color: colors.beige, fontWeight: '700' },
});
