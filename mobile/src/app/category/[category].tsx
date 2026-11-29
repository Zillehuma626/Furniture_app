import { useLocalSearchParams } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ProductGrid } from '../../components/ProductGrid';
import { ScreenHeader } from '../../components/ScreenHeader';
import { products } from '../../constants/products';
import { colors, fonts } from '../../constants/theme';

export default function CategoryProductsScreen() {
  const { category } = useLocalSearchParams<{ category: string }>();
  const title = category ?? '';
  const filtered = products.filter(
    (product) => product.category.toLowerCase() === title.toLowerCase(),
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <ScreenHeader title={`${title} Products`} />
      {filtered.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>No products available in this category</Text>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <ProductGrid products={filtered} />
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  scrollContent: { paddingVertical: 16 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  emptyText: {
    color: colors.black,
    fontFamily: fonts.regular,
    fontSize: 16,
    textAlign: 'center',
  },
});
