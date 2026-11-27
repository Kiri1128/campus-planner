import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { AuthProvider } from '../src/auth/AuthContext';
import { ThemeProvider } from '../src/context/ThemeContext';
import { useAppTheme } from '../src/hooks/useAppTheme';
import { useAuth } from '../src/hooks/useAuth';
import QueryProvider from '../src/providers/QueryProvider';

function AppNavigator() {
  const { colors, mode, isLoading: themeLoading } = useAppTheme();
  const { isLoading: authLoading, isAuthenticated } = useAuth();

  // Пока читается тема и восстанавливается сессия, группу маршрутов не выбираем:
  // иначе авторизованного пользователя на мгновение отправило бы на экран входа.
  if (themeLoading || authLoading) {
    return (
      <View style={[styles.loading, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <>
      <StatusBar style={mode === 'dark' ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
        {/* Stack.Protected: при guard=false экраны группы недоступны, даже по прямому адресу. */}
        <Stack.Protected guard={isAuthenticated}>
          <Stack.Screen name="(app)" />
        </Stack.Protected>
        <Stack.Protected guard={!isAuthenticated}>
          <Stack.Screen name="(auth)" />
        </Stack.Protected>
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return (
    // Без GestureHandlerRootView жесты (Gesture.Pan и др.) не работают
    <GestureHandlerRootView style={styles.root}>
      <ThemeProvider>
        <AuthProvider>
          <QueryProvider>
            <AppNavigator />
          </QueryProvider>
        </AuthProvider>
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
