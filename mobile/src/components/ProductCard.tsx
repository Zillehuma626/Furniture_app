import { Alert, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import type { FurnitureProduct } from '../constants/products';
import { colors } from '../constants/theme';
import { AppIcon } from './AppIcon';
import { useCart } from '../context/CartContext';

export function ProductCard({ product }: { product: FurnitureProduct }) {
  const { addItem } = useCart();

  return (
    <View style={styles.card}>
      <Pressable
        accessibilityRole="button"
        onPress={() =>
          router.push({ pathname: '/product/[id]', params: { id: product.id } })
        }
      >
        {product.image ? (
          <Image source={product.image} style={styles.image} resizeMode="cover" />
        ) : (
          <View style={[styles.image, styles.imagePlaceholder]}>
            <AppIcon name="table" size={42} color={colors.white} />
          </View>
        )}
      </Pressable>
      <View style={styles.details}>
        <View style={styles.nameRow}>
          <Text style={styles.name} numberOfLines={1}>{product.name}</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Add ${product.name} to cart`}
            onPress={() => {
              addItem({
                id: product.id,
                name: product.name,
                price: product.price,
              });
              Alert.alert('Added to cart', `${product.name} added to cart.`);
            }}
            hitSlop={8}
          >
            <AppIcon name="cart" size={20} color={colors.black} />
          </Pressable>
        </View>
        <Text style={styles.price}>${product.price.toFixed(2)}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    overflow: 'hidden',
    borderRadius: 12,
    backgroundColor: colors.beigeTransparent,
    elevation: 5,
    minWidth: 0,
  },
  image: { width: '100%', height: 160 },
  imagePlaceholder: {
    backgroundColor: '#B9A99C',
    alignItems: 'center',
    justifyContent: 'center',
  },
  details: { paddingHorizontal: 8, paddingTop: 6, paddingBottom: 10 },
  nameRow: { minHeight: 30, flexDirection: 'row', alignItems: 'center', gap: 4 },
  name: { flex: 1, color: colors.black, fontSize: 15, fontWeight: '700' },
  price: { color: '#222222', fontSize: 14, marginTop: 4 },
});
