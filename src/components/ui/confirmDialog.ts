import { Alert, Platform } from 'react-native';

interface ConfirmDestructiveOptions {
  title: string;
  message: string;
  confirmLabel: string;
  onConfirm: () => void;
}

/**
 * Диалог подтверждения опасного действия.
 * На телефоне — системный Alert, в браузере (Alert там не работает) — window.confirm.
 * onConfirm вызывается только если пользователь согласился.
 */
export function confirmDestructive({ title, message, confirmLabel, onConfirm }: ConfirmDestructiveOptions): void {
  if (Platform.OS === 'web') {
    const webConfirm = (globalThis as { confirm?: (text?: string) => boolean }).confirm;
    if (webConfirm?.(`${title}\n${message}`)) {
      onConfirm();
    }
    return;
  }

  Alert.alert(title, message, [
    { text: 'Отмена', style: 'cancel' },
    { text: confirmLabel, style: 'destructive', onPress: onConfirm },
  ]);
}
