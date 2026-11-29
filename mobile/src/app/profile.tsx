import { router } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppIcon, type AppIconName } from '../components/AppIcon';
import { BottomNavigation } from '../components/BottomNavigation';
import { ScreenHeader } from '../components/ScreenHeader';
import { colors, fonts, radii, typography } from '../constants/theme';
import { useAuth } from '../context/AuthContext';
import * as profileImage from '../services/profileImage';

type OptionRoute = '/edit-profile' | '/order-history' | '/credit-cards';

const options: { label: string; icon: AppIconName; route?: OptionRoute }[] = [
  { label: 'Edit Profile', icon: 'edit', route: '/edit-profile' },
  { label: 'Order History', icon: 'bag', route: '/order-history' },
  { label: 'Credit Card Information', icon: 'card', route: '/credit-cards' },
  { label: 'Logout', icon: 'logout' },
];

export default function ProfileScreen() {
  const { user, signOut } = useAuth();
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [viewerOpen, setViewerOpen] = useState(false);
  const [isBusy, setIsBusy] = useState(false);

  useEffect(() => {
    void profileImage.loadProfileImageUri().then(setPhotoUri);
  }, []);

  const runPicker = useCallback(
    async (pick: () => Promise<profileImage.PickResult>) => {
      setSheetOpen(false);
      setIsBusy(true);
      try {
        const result = await pick();
        if (result.status === 'saved') {
          setPhotoUri(result.uri);
        } else if (result.status === 'denied') {
          Alert.alert('Permission needed', result.message);
        }
      } catch (error) {
        Alert.alert(
          'Could not update photo',
          error instanceof Error ? error.message : 'Please try again.',
        );
      } finally {
        setIsBusy(false);
      }
    },
    [],
  );

  async function removePhoto() {
    setSheetOpen(false);
    await profileImage.deleteProfileImage();
    setPhotoUri(null);
  }

  async function activate(label: string, route?: OptionRoute) {
    if (label === 'Logout') {
      try {
        await signOut();
        router.replace('/');
      } catch (error) {
        Alert.alert(
          'Unable to log out',
          error instanceof Error ? error.message : 'Please try again.',
        );
      }
      return;
    }
    if (route) {
      router.push(route);
    }
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <ScreenHeader title="Profile" />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.avatarWrapper}>
          <Pressable
            accessibilityRole="imagebutton"
            accessibilityLabel={photoUri ? 'View profile photo' : 'No profile photo'}
            onPress={() => photoUri && setViewerOpen(true)}
            style={styles.avatar}
          >
            {photoUri ? (
              <Image source={{ uri: photoUri }} style={styles.avatarImage} />
            ) : (
              <AppIcon name="profile" size={76} color={colors.white} />
            )}
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Change profile photo"
            disabled={isBusy}
            onPress={() => setSheetOpen(true)}
            style={({ pressed }) => [styles.cameraButton, pressed && styles.pressed]}
          >
            <AppIcon name="camera" size={20} color={colors.white} />
          </Pressable>
        </View>

        <Text style={styles.name}>{user?.name ?? ''}</Text>

        <View style={styles.details}>
          <Detail label="Email" value={user?.email} />
          <Detail label="Phone" value={user?.phone} />
          <Detail label="Address" value={user?.address} />
        </View>

        <View style={styles.options}>
          {options.map((option, index) => (
            <View key={option.label}>
              <Pressable
                accessibilityRole="button"
                onPress={() => void activate(option.label, option.route)}
                style={({ pressed }) => [styles.option, pressed && styles.pressed]}
              >
                <AppIcon name={option.icon} size={23} color={colors.beige} />
                <Text style={styles.optionText}>{option.label}</Text>
              </Pressable>
              {index < options.length - 1 && <View style={styles.divider} />}
            </View>
          ))}
        </View>
      </ScrollView>

      <PhotoSheet
        visible={sheetOpen}
        hasPhoto={photoUri !== null}
        onClose={() => setSheetOpen(false)}
        onLibrary={() => void runPicker(profileImage.pickFromLibrary)}
        onCamera={() => void runPicker(profileImage.captureWithCamera)}
        onDelete={() => void removePhoto()}
      />

      <Modal
        visible={viewerOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setViewerOpen(false)}
      >
        <Pressable style={styles.viewerBackdrop} onPress={() => setViewerOpen(false)}>
          {photoUri && (
            <Image
              source={{ uri: photoUri }}
              resizeMode="contain"
              style={styles.viewerImage}
            />
          )}
        </Pressable>
      </Modal>

      <BottomNavigation />
    </SafeAreaView>
  );
}

function Detail({ label, value }: { label: string; value?: string }) {
  return (
    <Text style={styles.detailText}>
      <Text style={styles.detailLabel}>{label}: </Text>
      {value?.trim() ? value : <Text style={styles.detailEmpty}>Not set</Text>}
    </Text>
  );
}

function PhotoSheet({
  visible,
  hasPhoto,
  onClose,
  onLibrary,
  onCamera,
  onDelete,
}: {
  visible: boolean;
  hasPhoto: boolean;
  onClose: () => void;
  onLibrary: () => void;
  onCamera: () => void;
  onDelete: () => void;
}) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <Pressable style={styles.sheetBackdrop} onPress={onClose}>
        <Pressable style={styles.sheet} onPress={(event) => event.stopPropagation()}>
          <View style={styles.sheetHandle} />
          <SheetRow icon="bag" label="Upload from Gallery" onPress={onLibrary} />
          <SheetRow icon="camera" label="Capture with Camera" onPress={onCamera} />
          {hasPhoto && (
            <SheetRow
              icon="delete"
              label="Delete Profile Picture"
              onPress={onDelete}
              destructive
            />
          )}
          <SheetRow icon="back" label="Cancel" onPress={onClose} />
        </Pressable>
      </Pressable>
    </Modal>
  );
}

function SheetRow({
  icon,
  label,
  onPress,
  destructive = false,
}: {
  icon: AppIconName;
  label: string;
  onPress: () => void;
  destructive?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.sheetRow, pressed && styles.pressed]}
    >
      <AppIcon name={icon} size={24} color={destructive ? colors.red : colors.beige} />
      <Text style={[styles.sheetLabel, destructive && styles.sheetLabelDestructive]}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  content: { padding: 16, alignItems: 'center', paddingBottom: 24 },
  avatarWrapper: { marginTop: 20 },
  avatar: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: colors.beige,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  avatarImage: { width: '100%', height: '100%' },
  cameraButton: {
    position: 'absolute',
    right: -2,
    bottom: -2,
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#607D8B',
    borderWidth: 2,
    borderColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { opacity: 0.8 },
  name: { ...typography.heading, fontSize: 24, color: colors.black, marginTop: 12 },
  details: { alignSelf: 'stretch', marginTop: 24, gap: 10 },
  detailText: { color: colors.black, fontFamily: fonts.regular, fontSize: 17 },
  detailLabel: { fontFamily: fonts.bold },
  detailEmpty: { color: colors.muted },
  options: { alignSelf: 'stretch', marginTop: 24 },
  option: {
    minHeight: 58,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 18,
    paddingHorizontal: 8,
  },
  optionText: { color: colors.black, fontFamily: fonts.regular, fontSize: 18 },
  divider: { height: StyleSheet.hairlineWidth, backgroundColor: colors.beige },
  sheetBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: colors.white,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 30,
  },
  sheetHandle: {
    width: 42,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.border,
    alignSelf: 'center',
    marginBottom: 10,
  },
  sheetRow: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    paddingHorizontal: 4,
  },
  sheetLabel: { color: colors.black, fontFamily: fonts.regular, fontSize: 17 },
  sheetLabelDestructive: { color: colors.red },
  viewerBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.9)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  viewerImage: { width: '100%', height: '80%', borderRadius: radii.input },
});
