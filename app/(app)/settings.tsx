import React from 'react';
import { StyleSheet, Text } from 'react-native';
import AppButton from '../../src/components/ui/AppButton';
import OptionRow from '../../src/components/ui/OptionRow';
import Screen from '../../src/components/ui/Screen';
import { useAppTheme } from '../../src/hooks/useAppTheme';
import { useAuth } from '../../src/hooks/useAuth';
import { ThemeMode } from '../../src/theme/colors';
import { fontSize, spacing } from '../../src/theme/spacing';
import { getUserDisplayName } from '../../src/utils/auth';

const THEME_OPTIONS: { mode: ThemeMode; label: string; icon: string }[] = [
  { mode: 'light', label: 'Светлая тема', icon: '☀️' },
  { mode: 'dark', label: 'Тёмная тема', icon: '🌙' },
];

export default function SettingsScreen() {
  const { colors, mode, setMode } = useAppTheme();
  const { user, signOut } = useAuth();

  return (
    <Screen scroll>
      <Text style={[styles.heading, { color: colors.textSecondary }]}>Оформление приложения</Text>

      {THEME_OPTIONS.map((option) => (
        <OptionRow
          key={option.mode}
          label={option.label}
          icon={option.icon}
          selected={option.mode === mode}
          onPress={() => setMode(option.mode)}
        />
      ))}

      <Text style={[styles.hint, { color: colors.textSecondary }]}>
        Выбранная тема сохраняется автоматически и применится при следующем запуске.
      </Text>

      <Text style={[styles.heading, styles.accountHeading, { color: colors.textSecondary }]}>Аккаунт</Text>
      <Text style={[styles.account, { color: colors.text }]}>Вы вошли как {getUserDisplayName(user)}</Text>
      {/* После signOut защита маршрутов сама откроет экран входа */}
      <AppButton title="Выйти" variant="secondary" onPress={signOut} style={styles.signOut} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  heading: {
    fontSize: fontSize.sm,
    fontWeight: '600',
    marginBottom: spacing.md - 4,
    textTransform: 'uppercase',
  },
  hint: {
    marginTop: spacing.md,
    fontSize: fontSize.sm,
    lineHeight: 18,
  },
  accountHeading: {
    marginTop: spacing.xl,
  },
  account: {
    fontSize: fontSize.md,
    marginBottom: spacing.md,
  },
  signOut: {
    marginTop: spacing.xs,
  },
});
