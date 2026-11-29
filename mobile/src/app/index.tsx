import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ImageBackground, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, elevation8, radii, typography } from '../constants/theme';

export default function WelcomeScreen() {
  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <ImageBackground
        source={require('../../assets/images/splash_bg.jpg')}
        resizeMode="cover"
        style={StyleSheet.absoluteFill}
      />
      <LinearGradient
        colors={['transparent', colors.scrim]}
        style={StyleSheet.absoluteFill}
      />
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        <View style={styles.spacer} />
        <Text style={styles.title}>Discover your Dream{'\n'}furniture here</Text>
        {/* Flutter anchors these with Positioned(left: 55) / Positioned(right: 55)
            inside a 55pt Stack, so they overlap in the middle. Sign In is the
            second child, so it paints on top of Register. */}
        <View style={styles.buttonRow}>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push('/register')}
            style={({ pressed }) => [
              styles.button,
              styles.registerButton,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.registerText}>Register</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push('/login')}
            style={({ pressed }) => [
              styles.button,
              styles.signInButton,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.signInText}>Sign In</Text>
          </Pressable>
        </View>
        <View style={styles.bottomSpace} />
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.black },
  safeArea: { flex: 1, paddingHorizontal: 32, alignItems: 'center' },
  spacer: { flex: 1 },
  title: {
    ...typography.heading,
    fontSize: 26,
    lineHeight: 36,
    color: colors.white,
    textAlign: 'center',
    marginBottom: 40,
  },
  buttonRow: {
    height: 55,
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
  },
  button: {
    position: 'absolute',
    paddingHorizontal: 36,
    paddingVertical: 14,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
    ...elevation8,
  },
  registerButton: { left: 55, backgroundColor: colors.black },
  signInButton: { right: 55, backgroundColor: colors.beigeTransparent },
  registerText: { ...typography.button, color: colors.beige },
  signInText: { ...typography.button, color: colors.black },
  pressed: { opacity: 0.85 },
  bottomSpace: { height: 60 },
});
