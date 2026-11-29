import type { ImageSourcePropType } from 'react-native';
import type { AppIconName } from '../components/AppIcon';

export type FurnitureProduct = {
  id: string;
  name: string;
  /**
   * Undefined when the repo has no photo for this product. The Flutter app
   * referenced assets that were never added (table.jpeg, chairs.jpg, beds.jpg,
   * sofas.jpg, wardrobes.jpg, tables.jpg, desks.jpg) and fell back to a
   * broken-image icon. Rather than dress those up with an unrelated photo, we
   * show a placeholder until the real images land.
   */
  image?: ImageSourcePropType;
  price: number;
  description: string;
  category: string;
};

/** Icon shown in place of a missing product photo. */
export function categoryIcon(category: string): AppIconName {
  switch (category.toLowerCase()) {
    case 'chair':
      return 'chair';
    case 'bed':
      return 'bed';
    case 'storage':
      return 'bag';
    default:
      return 'table';
  }
}

export const products: FurnitureProduct[] = [
  {
    id: 'luxury-sofa',
    name: 'Luxury Sofa',
    image: require('../../assets/images/sofa.jpeg'),
    price: 499,
    description: 'A luxurious and comfortable sofa.',
    category: 'Chair',
  },
  {
    id: 'modern-chair',
    name: 'Modern Chair',
    image: require('../../assets/images/chair.jpeg'),
    price: 199,
    description: 'A stylish modern chair for your living room.',
    category: 'Chair',
  },
  {
    id: 'king-size-bed',
    name: 'King Size Bed',
    image: require('../../assets/images/bed1.jpeg'),
    price: 1399.99,
    description: 'A large king-sized bed for ultimate comfort.',
    category: 'Bed',
  },
  {
    // assets/images/table.jpeg is referenced by the Flutter app but missing.
    id: 'dining-table',
    name: 'Dining Table',
    price: 899.99,
    description: 'Elegant dining table for family dinners.',
    category: 'Table',
  },
];

export const trendingProducts: FurnitureProduct[] = [
  {
    id: 'trending-chairs',
    name: 'Chairs',
    image: require('../../assets/images/chair.jpeg'),
    price: 120,
    description: 'Comfortable wooden chair perfect for living rooms.',
    category: 'Chair',
  },
  {
    id: 'trending-beds',
    name: 'Beds',
    image: require('../../assets/images/bed1.jpeg'),
    price: 350,
    description: 'Queen-sized bed with storage drawers and modern design.',
    category: 'Bed',
  },
  {
    id: 'trending-sofas',
    name: 'Sofas',
    image: require('../../assets/images/sofa.jpeg'),
    price: 270,
    description: 'Elegant 3-seater sofa with soft cushions and fabric.',
    category: 'Chair',
  },
  {
    // No wardrobe photo in the repo yet.
    id: 'trending-wardrobes',
    name: 'Wardrobes',
    price: 400,
    description: 'Spacious wardrobe with sliding doors and mirror.',
    category: 'Storage',
  },
  {
    // No table photo in the repo yet.
    id: 'trending-tables',
    name: 'Tables',
    price: 150,
    description: 'Dining table that seats six, with a solid wood finish.',
    category: 'Table',
  },
  {
    // No desk photo in the repo yet.
    id: 'trending-desks',
    name: 'Desks',
    price: 180,
    description: 'Office desk with drawers and cable management design.',
    category: 'Table',
  },
];

export function getProduct(id: string): FurnitureProduct | undefined {
  return [...products, ...trendingProducts].find((product) => product.id === id);
}
