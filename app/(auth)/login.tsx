import React from 'react';
import { StyleSheet, Text } from 'react-native';
import AppButton from '../../src/components/ui/AppButton';
import AppInput from '../../src/components/ui/AppInput';
import ErrorBanner from '../../src/components/ui/ErrorBanner';
import Screen from '../../src/components/ui/Screen';
import { useAppTheme } from '../../src/hooks/useAppTheme';
import { useLoginForm } from '../../src/hooks/useLoginForm';
import { fontSize, spacing } from '../../src/theme/spacing';

export default function LoginScreen() {
  const { colors } = useAppTheme();
  const { values, errors, submitError, isSubmitting, setField, submit } = useLoginForm();

  return (
    <Screen scroll style={styles.content}>
      <Text style={[styles.title, { color: colors.text }]}>Campus Planner</Text>
      <Text style={[styles.subtitle, { color: colors.textSecondary }]}>Войдите, чтобы открыть планировщик задач</Text>

      <AppInput
        label="Логин"
        value={values.login}
        onChangeText={(text) => setField('login', text)}
        placeholder="Введите логин"
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="username"
        returnKeyType="next"
        editable={!isSubmitting}
        error={errors.login}
      />
      <AppInput
        label="Пароль"
        value={values.password}
        onChangeText={(text) => setField('password', text)}
        placeholder="Введите пароль"
        secureTextEntry
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="current-password"
        returnKeyType="go"
        onSubmitEditing={submit}
        editable={!isSubmitting}
        error={errors.password}
      />

      {submitError ? <ErrorBanner message={submitError} /> : null}

      <AppButton
        title={isSubmitting ? 'Выполняется вход…' : 'Войти'}
        onPress={submit}
        disabled={isSubmitting}
        style={styles.button}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingTop: spacing.xl * 2,
  },
  title: {
    fontSize: fontSize.xl + 6,
    fontWeight: '800',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: fontSize.md,
    textAlign: 'center',
    marginTop: spacing.sm,
    marginBottom: spacing.xl,
  },
  button: {
    marginTop: spacing.sm,
  },
});
