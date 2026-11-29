import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import {
  Image,
  ImageBackground,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppIcon, type AppIconName } from '../components/AppIcon';
import { BottomNavigation } from '../components/BottomNavigation';
import { ProductGrid } from '../components/ProductGrid';
import { products } from '../constants/products';
import { colors, fonts, radii, typography } from '../constants/theme';

const categories: { title: string; icon: AppIconName }[] = [
  { title: 'Chair', icon: 'chair' },
  { title: 'Table', icon: 'table' },
  { title: 'Bed', icon: 'bed' },
];

export default function HomeScreen() {
  const [searchOpen, setSearchOpen] = useState(false);
  const [search, setSearch] = useState('');

  // Flutter opens a full-screen SearchDelegate that matches on name or
  // category; here the same filter runs inline over the grid.
  const filteredProducts = useMemo(() => {
    const query = search.trim().toLowerCase();
    return query
      ? products.filter((product) =>
          `${product.name} ${product.category}`.toLowerCase().includes(query),
        )
      : products;
  }, [search]);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Open cart"
          hitSlop={8}
          onPress={() => router.push('/cart')}
          style={styles.headerButton}
        >
          <AppIcon name="cart" size={25} />
        </Pressable>
        <Image
          source={require('../../assets/images/mosfurex.png')}
          resizeMode="contain"
          style={styles.logo}
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={searchOpen ? 'Close search' : 'Search products'}
          hitSlop={8}
          onPress={() => {
            setSearchOpen((open) => !open);
            setSearch('');
          }}
          style={styles.headerButton}
        >
          <AppIcon name={searchOpen ? 'back' : 'search'} size={25} />
        </Pressable>
      </View>
      {searchOpen && (
        <TextInput
          autoFocus
          value={search}
          onChangeText={setSearch}
          placeholder="Search products"
          placeholderTextColor={colors.muted}
          returnKeyType="search"
          style={styles.searchInput}
        />
      )}
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.categories}>
          {categories.map((category) => (
            <Pressable
              key={category.title}
              accessibilityRole="button"
              onPress={() =>
                router.push({
                  pathname: '/category/[category]',
                  params: { category: category.title },
                })
              }
              style={({ pressed }) => [styles.category, pressed && styles.pressed]}
            >
              <AppIcon name={category.icon} size={30} />
              <Text style={styles.categoryText}>{category.title}</Text>
            </Pressable>
          ))}
        </View>
        <ImageBackground
          source={require('../../assets/images/sofatop.jpeg')}
          resizeMode="cover"
          imageStyle={styles.bannerImage}
          style={styles.banner}
        >
          <View style={styles.bannerText}>
            <Text style={styles.bannerTitle}>High-quality sofa offers</Text>
            <Text style={styles.bannerOffer}>50% off</Text>
          </View>
          <AppIcon name="arrow" size={22} color={colors.white} />
        </ImageBackground>
        <Text style={styles.heading}>{search ? 'Search Results' : 'Products'}</Text>
        {filteredProducts.length > 0 ? (
          <ProductGrid products={filteredProducts} />
        ) : (
          <Text style={styles.emptySearch}>No products found</Text>
        )}
      </ScrollView>
      <BottomNavigation />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  header: {
    height: 56,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.background,
  },
  headerButton: { width: 40, height: 44, alignItems: 'center', justifyContent: 'center' },
  logo: { flex: 1, height: 42, marginHorizontal: 20 },
  searchInput: {
    height: 46,
    marginHorizontal: 16,
    marginBottom: 8,
    paddingHorizontal: 14,
    color: colors.black,
    fontFamily: fonts.regular,
    fontSize: 16,
    backgroundColor: colors.white,
    borderColor: colors.beige,
    borderWidth: 1,
    borderRadius: radii.input,
  },
  scrollContent: { paddingBottom: 18 },
  categories: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    flexDirection: 'row',
    justifyContent: 'space-evenly',
  },
  category: {
    width: 80,
    height: 80,
    borderRadius: 10,
    backgroundColor: colors.beigeTransparent,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },
  pressed: { opacity: 0.75 },
  categoryText: { color: colors.black, fontFamily: fonts.regular, fontSize: 14 },
  banner: {
    height: 250,
    marginHorizontal: 16,
    marginVertical: 8,
    padding: 20,
    borderRadius: radii.card,
    overflow: 'hidden',
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  bannerImage: { borderRadius: radii.card },
  bannerText: { gap: 10 },
  bannerTitle: { color: colors.white, fontFamily: fonts.bold, fontSize: 16 },
  bannerOffer: { color: colors.white, fontFamily: fonts.bold, fontSize: 20 },
  heading: {
    ...typography.heading,
    marginHorizontal: 16,
    marginTop: 8,
    marginBottom: 12,
    color: colors.black,
  },
  emptySearch: {
    margin: 20,
    color: colors.muted,
    fontFamily: fonts.regular,
    fontSize: 16,
    textAlign: 'center',
  },
});
