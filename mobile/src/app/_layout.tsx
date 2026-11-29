// Import each weight from its own subpath. The package root re-exports all
// 18 Poppins weights, and importing from it ships every one of them.
import { Poppins_400Regular } from '@expo-google-fonts/poppins/400Regular';
import { Poppins_500Medium } from '@expo-google-fonts/poppins/500Medium';
import { Poppins_600SemiBold } from '@expo-google-fonts/poppins/600SemiBold';
import { Poppins_700Bold } from '@expo-google-fonts/poppins/700Bold';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider, useAuth } from '../context/AuthContext';
import { CardsProvider } from '../context/CardsContext';
import { CartProvider } from '../context/CartContext';
import { colors } from '../constants/theme';

// Hold the native splash screen until fonts are loaded and the saved
// session has been restored, so the app never flashes an empty frame.
void SplashScreen.preventAutoHideAsync();

function Navigation() {
  const { isReady } = useAuth();
  const [fontsLoaded, fontError] = useFonts({
    Poppins_400Regular,
    Poppins_500Medium,
    Poppins_600SemiBold,
    Poppins_700Bold,
  });

  // If the fonts fail we still start, falling back to the system font,
  // rather than leaving the user on the splash screen forever.
  const appIsReady = isReady && (fontsLoaded || fontError !== null);

  useEffect(() => {
    if (appIsReady) {
      void SplashScreen.hideAsync();
    }
  }, [appIsReady]);

  if (!appIsReady) {
    return null;
  }

  return (
    <>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.background },
          animation: 'slide_from_right',
        }}
      />
    </>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <CartProvider>
          <CardsProvider>
            <Navigation />
          </CardsProvider>
        </CartProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
