import { ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BottomNavigation } from '../components/BottomNavigation';
import { ProductGrid } from '../components/ProductGrid';
import { ScreenHeader } from '../components/ScreenHeader';
import { trendingProducts } from '../constants/products';
import { colors } from '../constants/theme';

export default function TrendingProductsScreen() {
  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <ScreenHeader title="Trending Products" />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <ProductGrid products={trendingProducts} />
      </ScrollView>
      <BottomNavigation />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  scrollContent: { paddingVertical: 16 },
});
