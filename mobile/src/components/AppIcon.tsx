import { SymbolView } from 'expo-symbols';
import { Text } from 'react-native';

const icons = {
  cart: { ios: 'cart.fill', android: 'shopping_cart', web: 'shopping_cart' },
  search: { ios: 'magnifyingglass', android: 'search', web: 'search' },
  home: { ios: 'house.fill', android: 'home', web: 'home' },
  trends: {
    ios: 'chart.line.uptrend.xyaxis',
    android: 'trending_up',
    web: 'trending_up',
  },
  camera: { ios: 'camera.fill', android: 'camera_alt', web: 'camera_alt' },
  heart: { ios: 'heart.fill', android: 'favorite', web: 'favorite' },
  profile: {
    ios: 'person.crop.circle.fill',
    android: 'account_circle',
    web: 'account_circle',
  },
  chair: { ios: 'chair.lounge.fill', android: 'chair', web: 'chair' },
  table: {
    ios: 'rectangle.split.3x3.fill',
    android: 'table_restaurant',
    web: 'table_restaurant',
  },
  bed: { ios: 'bed.double.fill', android: 'bed', web: 'bed' },
  back: { ios: 'arrow.left', android: 'arrow_back', web: 'arrow_back' },
  add: { ios: 'plus', android: 'add', web: 'add' },
  remove: { ios: 'minus', android: 'remove', web: 'remove' },
  delete: { ios: 'trash', android: 'delete', web: 'delete' },
  bag: { ios: 'bag.fill', android: 'shopping_bag', web: 'shopping_bag' },
  check: {
    ios: 'checkmark.circle.fill',
    android: 'check_circle',
    web: 'check_circle',
  },
  edit: { ios: 'pencil', android: 'edit', web: 'edit' },
  logout: { ios: 'rectangle.portrait.and.arrow.right', android: 'logout', web: 'logout' },
  arrow: {
    ios: 'arrow.forward',
    android: 'arrow_forward',
    web: 'arrow_forward',
  },
  card: {
    ios: 'creditcard.fill',
    android: 'credit_card',
    web: 'credit_card',
  },
} as const;

export type AppIconName = keyof typeof icons;

type Props = {
  name: AppIconName;
  size?: number;
  color?: string;
};

export function AppIcon({ name, size = 24, color = '#000000' }: Props) {
  return (
    <SymbolView
      name={icons[name]}
      size={size}
      tintColor={color}
      fallback={<Text style={{ color, fontSize: size }}>•</Text>}
    />
  );
}
