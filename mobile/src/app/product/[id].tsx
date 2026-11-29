import { useLocalSearchParams } from 'expo-router';
import { Alert, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppIcon } from '../../components/AppIcon';
import { ScreenHeader } from '../../components/ScreenHeader';
import { getProduct } from '../../constants/products';
import { colors } from '../../constants/theme';
import { useCart } from '../../context/CartContext';

export default function ProductDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const product = getProduct(id ?? '');
  const { addItem } = useCart();

  if (!product) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        <ScreenHeader title="Product" />
        <View style={styles.message}><Text>Product not found.</Text></View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <ScreenHeader title={product.name} />
      <Image
        source={product.image ?? require('../../../assets/images/sofatop.jpeg')}
        resizeMode="cover"
        style={styles.image}
      />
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
        style={styles.addButton}
      >
        <AppIcon name="cart" size={22} color={colors.white} />
        <Text style={styles.addText}>Add to Cart</Text>
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  image: { width: '100%', height: 260, borderBottomLeftRadius: 24, borderBottomRightRadius: 24 },
  details: { padding: 20 },
  name: { color: colors.black, fontSize: 26, fontWeight: '700' },
  price: { color: colors.green, fontSize: 22, fontWeight: '600', marginTop: 8 },
  descriptionHeading: { color: colors.black, fontSize: 20, fontWeight: '700', marginTop: 20 },
  description: { color: colors.black, fontSize: 16, lineHeight: 23, marginTop: 8 },
  addButton: {
    minHeight: 54,
    margin: 16,
    borderRadius: 10,
    backgroundColor: colors.beige,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 10,
  },
  addText: { color: colors.white, fontSize: 18, fontWeight: '600' },
  message: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
