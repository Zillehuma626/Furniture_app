import type { ImageSourcePropType } from 'react-native';

export type FurnitureProduct = {
  id: string;
  name: string;
  image?: ImageSourcePropType;
  price: number;
  description: string;
  category: string;
};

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
    id: 'trending-wardrobes',
    name: 'Wardrobes',
    image: require('../../assets/images/divan.jpg'),
    price: 400,
    description: 'Spacious wardrobe with sliding doors and mirror.',
    category: 'Storage',
  },
  {
    id: 'trending-tables',
    name: 'Tables',
    image: require('../../assets/images/sofatop.jpeg'),
    price: 150,
    description: 'Dining table that seats six, with a solid wood finish.',
    category: 'Table',
  },
  {
    id: 'trending-desks',
    name: 'Desks',
    image: require('../../assets/images/chair.jpeg'),
    price: 180,
    description: 'Office desk with drawers and cable management design.',
    category: 'Table',
  },
];

export function getProduct(id: string): FurnitureProduct | undefined {
  return [...products, ...trendingProducts].find((product) => product.id === id);
}
