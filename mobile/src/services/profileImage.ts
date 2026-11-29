import AsyncStorage from '@react-native-async-storage/async-storage';
import { File, Paths } from 'expo-file-system';
import * as ImagePicker from 'expo-image-picker';

/**
 * The profile photo.
 *
 * The Flutter screen saved the path the image picker handed back, which
 * points into a cache directory the OS is free to clear. Once it did, the
 * stored path pointed at nothing and the avatar silently broke. Here the
 * picked file is copied into the app's document directory first, which is
 * not purged, and only that copy's path is remembered.
 *
 * The file name carries a timestamp so a newly chosen photo never reuses a
 * path React Native has already cached a bitmap for.
 */

const STORAGE_KEY = 'mosfurex-profile-image-v1';

export type PickResult =
  | { status: 'saved'; uri: string }
  | { status: 'cancelled' }
  | { status: 'denied'; message: string };

export async function loadProfileImageUri(): Promise<string | null> {
  try {
    const uri = await AsyncStorage.getItem(STORAGE_KEY);
    if (!uri) {
      return null;
    }

    // The file can be gone if the app was reinstalled or cleared.
    return new File(uri).exists ? uri : null;
  } catch (error) {
    console.error('Unable to read the profile photo:', error);
    return null;
  }
}

async function persist(sourceUri: string): Promise<string> {
  const previous = await AsyncStorage.getItem(STORAGE_KEY);

  const destination = new File(Paths.document, `profile-${Date.now()}.jpg`);
  await new File(sourceUri).copy(destination);
  await AsyncStorage.setItem(STORAGE_KEY, destination.uri);

  // Remove the old copy so the documents directory does not accumulate
  // every photo the user has ever chosen.
  if (previous) {
    try {
      const old = new File(previous);
      if (old.exists) {
        old.delete();
      }
    } catch (error) {
      console.error('Unable to remove the previous profile photo:', error);
    }
  }

  return destination.uri;
}

const PICKER_OPTIONS: ImagePicker.ImagePickerOptions = {
  mediaTypes: ['images'],
  allowsEditing: true,
  aspect: [1, 1],
  quality: 0.8,
};

export async function pickFromLibrary(): Promise<PickResult> {
  // Asked for at the moment it is needed, rather than demanding camera and
  // library access up front the way the Flutter screen did.
  const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!permission.granted) {
    return {
      status: 'denied',
      message: 'Photo library access is needed to choose a picture.',
    };
  }

  const result = await ImagePicker.launchImageLibraryAsync(PICKER_OPTIONS);
  if (result.canceled || result.assets.length === 0) {
    return { status: 'cancelled' };
  }

  return { status: 'saved', uri: await persist(result.assets[0].uri) };
}

export async function captureWithCamera(): Promise<PickResult> {
  const permission = await ImagePicker.requestCameraPermissionsAsync();
  if (!permission.granted) {
    return {
      status: 'denied',
      message: 'Camera access is needed to take a picture.',
    };
  }

  const result = await ImagePicker.launchCameraAsync(PICKER_OPTIONS);
  if (result.canceled || result.assets.length === 0) {
    return { status: 'cancelled' };
  }

  return { status: 'saved', uri: await persist(result.assets[0].uri) };
}

export async function deleteProfileImage(): Promise<void> {
  const uri = await AsyncStorage.getItem(STORAGE_KEY);
  await AsyncStorage.removeItem(STORAGE_KEY);

  if (!uri) {
    return;
  }

  try {
    const file = new File(uri);
    if (file.exists) {
      file.delete();
    }
  } catch (error) {
    console.error('Unable to delete the profile photo:', error);
  }
}
