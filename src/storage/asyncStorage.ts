import AsyncStorage from '@react-native-async-storage/async-storage';

/** Ключ локальных задач из ЛР №1–6: с ЛР №7 задачи хранятся на сервере, приложение этот ключ больше не читает. */
const LEGACY_TASKS_KEY = '@campus-planner/tasks';

export const STORAGE_KEYS = {
  THEME: '@campus-planner/theme',
  DRAFT: '@campus-planner/draft',
} as const;

export async function loadJson<T>(key: string): Promise<T | null> {
  try {
    const raw = await AsyncStorage.getItem(key);
    if (raw === null) return null;
    return JSON.parse(raw) as T;
  } catch {
    // Объект ошибки в лог не выводим: сообщение JSON.parse может содержать фрагмент сохранённых данных.
    console.warn(`Не удалось прочитать ${key} из AsyncStorage`);
    return null;
  }
}

export async function saveJson<T>(key: string, value: T): Promise<void> {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  } catch {
    console.warn(`Не удалось сохранить ${key} в AsyncStorage`);
  }
}

export async function removeItem(key: string): Promise<void> {
  try {
    await AsyncStorage.removeItem(key);
  } catch {
    console.warn(`Не удалось удалить ${key} из AsyncStorage`);
  }
}

/**
 * Удаляет с устройства личные данные пользователя (черновик задачи и устаревшие локальные задачи).
 * Вызывается при выходе: следующий вошедший на этом устройстве не должен увидеть чужой черновик.
 * Тема оформления остаётся: это настройка устройства, а не данные пользователя.
 */
export async function clearLocalUserData(): Promise<void> {
  await Promise.all([removeItem(STORAGE_KEYS.DRAFT), removeItem(LEGACY_TASKS_KEY)]);
}
