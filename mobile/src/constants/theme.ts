export const colors = {
  beige: '#D6BFAF',
  beigeTransparent: 'rgba(214, 191, 175, 0.85)',
  background: '#F5F5DC',
  black: '#000000',
  white: '#FFFFFF',
  muted: '#77716D',
  border: '#DED6CF',
  green: '#2E7D32',
  red: '#C62828',
  /** AppTheme.primaryColor from the Flutter theme. */
  primary: '#00FFF5',
  /** Scrim over the welcome photo: Flutter's Color.fromARGB(150, 0, 0, 0). */
  scrim: 'rgba(0, 0, 0, 0.588)',
} as const;

/**
 * Poppins, matching the Flutter app's GoogleFonts.poppinsTextTheme().
 * React Native has no synthetic bold for custom fonts, so pick the
 * family for the weight you want instead of using fontWeight.
 */
export const fonts = {
  regular: 'Poppins_400Regular',
  medium: 'Poppins_500Medium',
  semiBold: 'Poppins_600SemiBold',
  bold: 'Poppins_700Bold',
} as const;

/** Text styles taken from the Flutter screens and AppTheme.textTheme. */
export const typography = {
  /** Screen titles: "Hello Again!", "Welcome!" */
  title: { fontFamily: fonts.bold, fontSize: 28 },
  /** Section headings inside a screen. */
  heading: { fontFamily: fonts.bold, fontSize: 22 },
  subheading: { fontFamily: fonts.semiBold, fontSize: 18 },
  body: { fontFamily: fonts.regular, fontSize: 16 },
  /** AppTheme.elevatedButtonTheme: fontSize 16, FontWeight.w600. */
  button: { fontFamily: fonts.semiBold, fontSize: 16 },
  label: { fontFamily: fonts.medium, fontSize: 14 },
  caption: { fontFamily: fonts.regular, fontSize: 13 },
} as const;

/** Corner radii used across the Flutter screens. */
export const radii = {
  input: 12,
  button: 20,
  card: 15,
  pill: 30,
} as const;

/** Flutter's Material elevation, approximated for both platforms. */
export const elevation8 = {
  elevation: 8,
  shadowColor: '#000000',
  shadowOpacity: 0.3,
  shadowRadius: 6,
  shadowOffset: { width: 0, height: 4 },
} as const;
