import { router } from 'expo-router';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppIcon } from '../components/AppIcon';
import { ScreenHeader } from '../components/ScreenHeader';
import { colors, fonts, radii, typography } from '../constants/theme';
import { useCards } from '../context/CardsContext';
import { brandLabel, isNotExpired, maskedNumber, parseExpiry } from '../utils/card';

export default function CreditCardsScreen() {
  const { cards, isReady, isFull, removeCard } = useCards();

  function confirmRemove(id: string, label: string) {
    Alert.alert('Remove card', `Remove ${label}?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: () => {
          removeCard(id).catch((error: unknown) => {
            Alert.alert(
              'Could not remove card',
              error instanceof Error ? error.message : 'Please try again.',
            );
          });
        },
      },
    ]);
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <ScreenHeader title="My Credit Cards" />

      {isReady && cards.length === 0 ? (
        <View style={styles.empty}>
          <AppIcon name="card" size={64} color={colors.beige} />
          <Text style={styles.emptyTitle}>No saved cards</Text>
          <Text style={styles.emptyNote}>
            Add a card to pick it quickly at checkout.
          </Text>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.list}>
          {cards.map((card) => {
            const expiry = parseExpiry(card.expiry);
            const expired = expiry !== null && !isNotExpired(expiry);
            const label = `${brandLabel(card.brand)} ${maskedNumber(card.last4)}`;

            return (
              <View key={card.id} style={styles.card}>
                <AppIcon name="card" size={34} color={colors.beige} />
                <View style={styles.cardDetails}>
                  <Text style={styles.cardNumber}>{maskedNumber(card.last4)}</Text>
                  <Text style={styles.cardMeta} numberOfLines={1}>
                    {card.holder} • Exp: {card.expiry}
                  </Text>
                  <Text style={styles.cardBrand}>
                    {brandLabel(card.brand)}
                    {expired ? ' • Expired' : ''}
                  </Text>
                </View>
                <View style={styles.actions}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Edit ${label}`}
                    hitSlop={8}
                    onPress={() =>
                      router.push({ pathname: '/card-form', params: { id: card.id } })
                    }
                  >
                    <AppIcon name="edit" size={22} color={colors.beige} />
                  </Pressable>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Remove ${label}`}
                    hitSlop={8}
                    onPress={() => confirmRemove(card.id, label)}
                  >
                    <AppIcon name="delete" size={22} color={colors.red} />
                  </Pressable>
                </View>
              </View>
            );
          })}
        </ScrollView>
      )}

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Add a card"
        disabled={isFull}
        onPress={() => router.push('/card-form')}
        style={({ pressed }) => [
          styles.addButton,
          (isFull || pressed) && styles.dimmed,
        ]}
      >
        <AppIcon name="add" size={24} color={colors.white} />
        <Text style={styles.addText}>Add Card</Text>
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 8 },
  emptyTitle: { ...typography.subheading, color: colors.black, marginTop: 8 },
  emptyNote: {
    color: colors.muted,
    fontFamily: fonts.regular,
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center',
  },
  list: { padding: 16, gap: 12 },
  card: {
    minHeight: 86,
    padding: 14,
    borderRadius: radii.input,
    backgroundColor: colors.white,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  cardDetails: { flex: 1, gap: 2 },
  cardNumber: { color: colors.black, fontFamily: fonts.bold, fontSize: 17 },
  cardMeta: { color: colors.black, fontFamily: fonts.regular, fontSize: 14 },
  cardBrand: { color: colors.muted, fontFamily: fonts.regular, fontSize: 13 },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 18 },
  addButton: {
    minHeight: 52,
    margin: 16,
    borderRadius: radii.input,
    backgroundColor: colors.beigeTransparent,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  addText: { ...typography.button, color: colors.white },
  dimmed: { opacity: 0.6 },
});
