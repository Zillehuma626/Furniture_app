import { StyleSheet, View, useWindowDimensions } from 'react-native';
import type { FurnitureProduct } from '../constants/products';
import { ProductCard } from './ProductCard';

const GRID_PADDING = 16;
const GRID_GAP = 16;

/**
 * Two-column product grid matching the Flutter SliverGridDelegate
 * (crossAxisCount: 2, spacing 16, padding 16).
 */
export function ProductGrid({ products }: { products: FurnitureProduct[] }) {
  const { width } = useWindowDimensions();
  const cardWidth = (width - GRID_PADDING * 2 - GRID_GAP) / 2;

  return (
    <View style={styles.grid}>
      {products.map((product) => (
        <View key={product.id} style={{ width: cardWidth }}>
          <ProductCard product={product} />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    paddingHorizontal: GRID_PADDING,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: GRID_GAP,
  },
});
