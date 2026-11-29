import { ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ProductCard } from '../components/ProductCard';
import { ScreenHeader } from '../components/ScreenHeader';
import { trendingProducts } from '../constants/products';
import { colors } from '../constants/theme';

export default function TrendingProductsScreen() {
  const { width } = useWindowDimensions();
  const cardWidth = (width - 64) / 2;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <ScreenHeader title="Trending Products" />
      <ScrollView contentContainerStyle={styles.grid}>
        {trendingProducts.map((product) => (
          <View key={product.id} style={{ width: cardWidth }}>
            <ProductCard product={product} />
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  grid: {
    padding: 16,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 16,
  },
});
