/**
 * Penyimpanan token login siswa.
 * - Android/iOS: expo-secure-store (Keystore / Keychain)
 * - Web: SecureStore tidak tersedia, jadi jatuh ke AsyncStorage (localStorage)
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';

const KEY = 'dolan.siswa.token';

let secureAvailable: boolean | null = null;

async function canUseSecure() {
  if (secureAvailable === null) {
    try {
      secureAvailable = await SecureStore.isAvailableAsync();
    } catch {
      secureAvailable = false;
    }
  }
  return secureAvailable;
}

export async function simpanToken(token: string) {
  if (await canUseSecure()) await SecureStore.setItemAsync(KEY, token);
  else await AsyncStorage.setItem(KEY, token);
}

export async function ambilToken(): Promise<string | null> {
  try {
    if (await canUseSecure()) return await SecureStore.getItemAsync(KEY);
    return await AsyncStorage.getItem(KEY);
  } catch {
    return null;
  }
}

export async function hapusToken() {
  try {
    if (await canUseSecure()) await SecureStore.deleteItemAsync(KEY);
    else await AsyncStorage.removeItem(KEY);
  } catch {
    // abaikan
  }
}
