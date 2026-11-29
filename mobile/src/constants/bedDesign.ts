import type { ImageSourcePropType } from 'react-native';

/**
 * The bed customiser, as data.
 *
 * In the Flutter screen the option labels lived in one list and their preview
 * images in a separate switch keyed by those labels, so the two could drift
 * apart silently. They did: the fabric list offered "Chenielle" while the
 * preview switch matched on "Chenille", so that option showed no preview at
 * all. Here each option carries its own preview, which makes that class of
 * mismatch impossible.
 */

export type BedStepKey = 'base' | 'headboard' | 'size' | 'fabric' | 'color';

export type BedOption = {
  value: string;
  /** Preview photo, where one exists for this option. */
  image?: ImageSourcePropType;
  /** Colour swatch, used by the colour step instead of a photo. */
  swatch?: string;
};

export type BedStep = {
  key: BedStepKey;
  title: string;
  subtitle: string;
  /** Label used on the summary screen, e.g. "Base: Ottoman". */
  summaryLabel: string;
  options: BedOption[];
};

export const bedSteps: BedStep[] = [
  {
    key: 'base',
    title: 'Select Base',
    subtitle: 'Select your bed base',
    summaryLabel: 'Base',
    options: [
      { value: 'Ottoman', image: require('../../assets/images/ottoman.jpg') },
      { value: 'Divan', image: require('../../assets/images/divan.jpg') },
    ],
  },
  {
    key: 'headboard',
    title: 'Select Headboard',
    subtitle: 'Choose your bed headboard',
    summaryLabel: 'Headboard',
    options: [
      {
        value: 'Vertical Lines Standing',
        image: require('../../assets/images/headboard_vertical_lines.jpg'),
      },
      {
        value: 'Cubes Floor Standing',
        image: require('../../assets/images/headboard_cubes.jpeg'),
      },
      {
        value: 'Minimalist Floor Standing',
        image: require('../../assets/images/headboard_minimalist.jpeg'),
      },
      {
        value: 'Chesterfield Standing',
        image: require('../../assets/images/headboard_chesterfield.jpeg'),
      },
      {
        value: 'Straight Circle Winged',
        image: require('../../assets/images/headboard_circle_winged.jpeg'),
      },
      {
        value: 'Cubed Small Headboard',
        image: require('../../assets/images/headboard_cubed_small.jpeg'),
      },
      {
        value: 'Horizontal Lined Small',
        image: require('../../assets/images/headboard_horizontal_lined.jpeg'),
      },
      {
        value: 'Modern Minimalists Small',
        image: require('../../assets/images/headboard_modern_minimalist.jpeg'),
      },
    ],
  },
  {
    key: 'size',
    title: 'Select Size',
    subtitle: 'Choose your bed size',
    summaryLabel: 'Size',
    // No photographs exist for the sizes, so this step shows an explicit
    // "no preview" state rather than the empty grey box Flutter left behind.
    options: [
      { value: 'Single Bed' },
      { value: 'Small Double Bed' },
      { value: 'Double' },
      { value: 'King Size' },
      { value: 'Super King' },
    ],
  },
  {
    key: 'fabric',
    title: 'Select Fabric',
    subtitle: 'Choose your bed fabric',
    summaryLabel: 'Fabric',
    options: [
      { value: 'Plush', image: require('../../assets/images/plush.jpeg') },
      { value: 'Wool', image: require('../../assets/images/wool.jpeg') },
      { value: 'Naples', image: require('../../assets/images/naples.jpeg') },
      { value: 'Linen', image: require('../../assets/images/linen.jpeg') },
      { value: 'Cricket Velvet', image: require('../../assets/images/velvet.jpeg') },
      // Spelled "Chenielle" to match the existing catalogue and asset name.
      { value: 'Chenielle', image: require('../../assets/images/chenielle.jpeg') },
    ],
  },
  {
    key: 'color',
    title: 'Select Color',
    subtitle: 'Choose your bed color',
    summaryLabel: 'Color',
    options: [
      { value: 'Ivory', swatch: '#FFF8E1' },
      { value: 'Beige', swatch: '#F5F5DC' },
      { value: 'Pink', swatch: '#E91E63' },
      { value: 'Duck Egg', swatch: '#E0F7FA' },
      { value: 'White', swatch: '#FFFFFF' },
      { value: 'Silver', swatch: '#C0C0C0' },
      { value: 'Mink', swatch: '#6D4C41' },
      { value: 'Midnight Blue', swatch: '#003366' },
      { value: 'Silver(light)', swatch: '#D3D3D3' },
      { value: 'Grey(light)', swatch: '#B0B0B0' },
      { value: 'Grey(dark)', swatch: '#505050' },
      { value: 'Green', swatch: '#4CAF50' },
      { value: 'Turquoise', swatch: '#40E0D0' },
      { value: 'Mustard', swatch: '#FFDB58' },
      { value: 'Steel', swatch: '#4682B4' },
      // Flutter had this as Color(0x00c19a6b) - a 00 alpha channel, so the
      // swatch rendered fully transparent instead of camel.
      { value: 'Camel', swatch: '#C19A6B' },
      { value: 'Lilac', swatch: '#B9AEDC' },
      { value: 'Maroon', swatch: '#800000' },
      { value: 'Black', swatch: '#000000' },
    ],
  },
];

/** Every step keyed by name, for looking one up without scanning. */
export const bedStepsByKey: Record<BedStepKey, BedStep> = Object.fromEntries(
  bedSteps.map((step) => [step.key, step]),
) as Record<BedStepKey, BedStep>;

export type BedSelection = Record<BedStepKey, string>;

/** The first option of each step, matching the Flutter initial state. */
export const defaultSelection: BedSelection = Object.fromEntries(
  bedSteps.map((step) => [step.key, step.options[0].value]),
) as BedSelection;

export function findOption(key: BedStepKey, value: string): BedOption | undefined {
  return bedStepsByKey[key].options.find((option) => option.value === value);
}

/**
 * Fixed price, carried over from the Flutter screen. It does not vary with
 * the configuration, so a Super King in velvet costs the same as a single in
 * plush. Replace with real pricing when it exists.
 */
export const CUSTOM_BED_PRICE = 'Price: £250.00';

export const paymentMethods = [
  {
    name: 'PayPal',
    url: 'https://www.paypal.com',
    image: require('../../assets/images/paypal.png'),
  },
  {
    name: 'Razorpay',
    url: 'https://razorpay.com',
    image: require('../../assets/images/razorpay.png'),
  },
  {
    name: 'Stripe',
    url: 'https://stripe.com',
    image: require('../../assets/images/stripe.png'),
  },
  {
    name: 'MasterCard',
    url: 'https://www.mastercard.com',
    image: require('../../assets/images/mastercard.png'),
  },
  {
    name: 'Visa',
    url: 'https://www.visa.com',
    image: require('../../assets/images/visa.png'),
  },
] as const;
