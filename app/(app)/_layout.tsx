import { Stack } from 'expo-router';
import React from 'react';
import { useAppTheme } from '../../src/hooks/useAppTheme';

/** Защищённый раздел: сюда попадает только авторизованный пользователь (защиту задаёт корневой layout). */
export default function AppLayout() {
  const { colors } = useAppTheme();

  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: colors.card },
        headerTintColor: colors.text,
        headerTitleStyle: { color: colors.text },
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen name="index" options={{ title: 'Мои задачи' }} />
      <Stack.Screen name="task/new" options={{ title: 'Новая задача' }} />
      <Stack.Screen name="task/[id]" options={{ title: 'Задача' }} />
      <Stack.Screen name="task/edit/[id]" options={{ title: 'Редактирование' }} />
      <Stack.Screen name="settings" options={{ title: 'Настройки' }} />
    </Stack>
  );
}
