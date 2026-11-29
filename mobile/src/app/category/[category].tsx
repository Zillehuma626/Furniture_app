import { useLocalSearchParams } from 'expo-router';
import { ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ProductCard } from '../../components/ProductCard';
import { ScreenHeader } from '../../components/ScreenHeader';
import { products } from '../../constants/products';
import { colors } from '../../constants/theme';

export default function CategoryProductsScreen() {
  const { category } = useLocalSearchParams<{ category: string }>();
  const title = category ?? '';
  const filtered = products.filter(
    (product) => product.category.toLowerCase() === title.toLowerCase(),
  );
  const { width } = useWindowDimensions();
  const cardWidth = (width - 64) / 2;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <ScreenHeader title={`${title} Products`} />
      {filtered.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>No products available in this category</Text>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.grid}>
          {filtered.map((product) => (
            <View key={product.id} style={{ width: cardWidth }}>
              <ProductCard product={product} />
            </View>
          ))}
        </ScrollView>
      )}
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
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  emptyText: { color: colors.black, fontSize: 16, textAlign: 'center' },
});
