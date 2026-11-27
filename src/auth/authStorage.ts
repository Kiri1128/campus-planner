import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

/**
 * Ключ SecureStore. Допустимы только латиница, цифры, «.», «-» и «_»:
 * ключ вида «@campus-planner/access-token» (с «@» и «/») SecureStore отвергнет с ошибкой.
 */
export const ACCESS_TOKEN_KEY = 'campus-planner.access-token';

// В браузере SecureStore недоступен. Там токен живёт только в памяти (до перезагрузки страницы),
// но НИКОГДА не попадает в AsyncStorage или localStorage.
let webMemoryToken: string | null = null;

export async function saveToken(token: string): Promise<void> {
  if (Platform.OS === 'web') {
    webMemoryToken = token;
    return;
  }
  await SecureStore.setItemAsync(ACCESS_TOKEN_KEY, token);
}

export async function readToken(): Promise<string | null> {
  if (Platform.OS === 'web') return webMemoryToken;
  try {
    return await SecureStore.getItemAsync(ACCESS_TOKEN_KEY);
  } catch {
    // Значение токена в лог не выводим — только факт ошибки.
    console.warn('Не удалось прочитать данные из защищённого хранилища.');
    return null;
  }
}

export async function removeToken(): Promise<void> {
  if (Platform.OS === 'web') {
    webMemoryToken = null;
    return;
  }
  await SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY);
}
