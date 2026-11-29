import { router } from 'expo-router';
import { Alert, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { categoryIcon, type FurnitureProduct } from '../constants/products';
import { colors, fonts, radii } from '../constants/theme';
import { useCart } from '../context/CartContext';
import { AppIcon } from './AppIcon';

export function ProductCard({ product }: { product: FurnitureProduct }) {
  const { addItem } = useCart();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={product.name}
      onPress={() =>
        router.push({ pathname: '/product/[id]', params: { id: product.id } })
      }
      // Flutter scales the card to 0.95 while held.
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      {product.image ? (
        <Image source={product.image} style={styles.image} resizeMode="cover" />
      ) : (
        <View style={[styles.image, styles.imagePlaceholder]}>
          <AppIcon name={categoryIcon(product.category)} size={42} color={colors.white} />
        </View>
      )}
      <View style={styles.spacer} />
      <View style={styles.details}>
        <View style={styles.nameRow}>
          <Text style={styles.name} numberOfLines={1}>
            {product.name}
          </Text>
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
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    // Flutter's grid uses childAspectRatio: 0.75 (width / height).
    aspectRatio: 0.75,
    overflow: 'hidden',
    borderRadius: radii.input,
    backgroundColor: colors.beigeTransparent,
    elevation: 6,
    shadowColor: '#000000',
    shadowOpacity: 0.22,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 3 },
    minWidth: 0,
  },
  pressed: { transform: [{ scale: 0.95 }] },
  image: { width: '100%', height: 160 },
  imagePlaceholder: {
    backgroundColor: '#B9A99C',
    alignItems: 'center',
    justifyContent: 'center',
  },
  spacer: { flex: 1 },
  details: { paddingHorizontal: 8, paddingTop: 6, paddingBottom: 8 },
  nameRow: { minHeight: 30, flexDirection: 'row', alignItems: 'center', gap: 4 },
  name: { flex: 1, color: colors.black, fontFamily: fonts.bold, fontSize: 16 },
  price: { color: '#222222', fontFamily: fonts.regular, fontSize: 14, marginTop: 4 },
});
