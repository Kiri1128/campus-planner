import { Stack } from 'expo-router';
import React from 'react';
import { useAppTheme } from '../../src/hooks/useAppTheme';

/** Публичный раздел: здесь только экран входа, заголовок навигатора не нужен. */
export default function AuthLayout() {
  const { colors } = useAppTheme();

  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }} />;
}
