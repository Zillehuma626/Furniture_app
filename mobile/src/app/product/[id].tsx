import { useLocalSearchParams } from 'expo-router';
import { Alert, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppIcon } from '../../components/AppIcon';
import { ScreenHeader } from '../../components/ScreenHeader';
import { categoryIcon, getProduct } from '../../constants/products';
import { colors, fonts, typography } from '../../constants/theme';
import { useCart } from '../../context/CartContext';

export default function ProductDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const product = getProduct(id ?? '');
  const { addItem } = useCart();

  if (!product) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        <ScreenHeader title="Product" />
        <View style={styles.message}>
          <Text style={styles.messageText}>Product not found.</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <ScreenHeader title={product.name} />
      {product.image ? (
        <Image source={product.image} resizeMode="cover" style={styles.image} />
      ) : (
        <View style={[styles.image, styles.imagePlaceholder]}>
          <AppIcon name={categoryIcon(product.category)} size={90} color={colors.white} />
        </View>
      )}
      <ScrollView contentContainerStyle={styles.details}>
        <Text style={styles.name}>{product.name}</Text>
        <Text style={styles.price}>${product.price.toFixed(2)}</Text>
        <Text style={styles.descriptionHeading}>Product Description</Text>
        <Text style={styles.description}>{product.description}</Text>
      </ScrollView>
      <Pressable
        accessibilityRole="button"
        onPress={() => {
          addItem({ id: product.id, name: product.name, price: product.price });
          Alert.alert('Added to cart', `${product.name} added to cart.`);
        }}
        style={({ pressed }) => [styles.addButton, pressed && styles.pressed]}
      >
        <AppIcon name="cart" size={22} color={colors.white} />
        <Text style={styles.addText}>Add to Cart</Text>
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  image: {
    width: '100%',
    height: 260,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  imagePlaceholder: {
    backgroundColor: '#B9A99C',
    alignItems: 'center',
    justifyContent: 'center',
  },
  details: { padding: 20, paddingBottom: 40 },
  name: { fontFamily: fonts.bold, fontSize: 26, color: colors.black },
  price: {
    fontFamily: fonts.semiBold,
    fontSize: 22,
    color: colors.green,
    marginTop: 8,
  },
  descriptionHeading: {
    fontFamily: fonts.bold,
    fontSize: 20,
    color: colors.black,
    marginTop: 20,
  },
  description: {
    fontFamily: fonts.regular,
    fontSize: 16,
    // Flutter sets height: 1.4 on this TextStyle.
    lineHeight: 22.4,
    color: colors.black,
    marginTop: 8,
  },
  addButton: {
    minHeight: 54,
    paddingVertical: 16,
    backgroundColor: colors.beigeTransparent,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 10,
  },
  pressed: { opacity: 0.85 },
  addText: { ...typography.button, fontSize: 18, color: colors.white },
  message: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  messageText: { fontFamily: fonts.regular, fontSize: 16, color: colors.black },
});
