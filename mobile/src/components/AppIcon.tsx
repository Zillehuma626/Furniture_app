import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { type ComponentProps } from 'react';

type MaterialIconName = ComponentProps<typeof MaterialIcons>['name'];

/**
 * One icon set across every platform.
 *
 * This used to render through expo-symbols, which is built on Apple's SF
 * Symbols. On anything other than iOS it could fall through to a bullet
 * character, so an Android build risked showing a dot in place of every
 * icon in the app. MaterialIcons ships its own font with the bundle and
 * draws identically on iOS, Android and web.
 */
const icons = {
  cart: 'shopping-cart',
  home: 'home',
  trends: 'trending-up',
  camera: 'photo-camera',
  heart: 'favorite',
  profile: 'account-circle',
  search: 'search',
  chair: 'chair',
  table: 'table-restaurant',
  bed: 'bed',
  back: 'arrow-back',
  add: 'add',
  remove: 'remove',
  delete: 'delete',
  bag: 'shopping-bag',
  check: 'check-circle',
  edit: 'edit',
  logout: 'logout',
  arrow: 'arrow-forward',
  card: 'credit-card',
} as const satisfies Record<string, MaterialIconName>;

export type AppIconName = keyof typeof icons;

type Props = {
  name: AppIconName;
  size?: number;
  color?: string;
};

export function AppIcon({ name, size = 24, color = '#000000' }: Props) {
  return <MaterialIcons name={icons[name]} size={size} color={color} />;
}
