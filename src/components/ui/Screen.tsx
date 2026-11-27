import React, { ReactNode } from 'react';
import { ScrollView, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppTheme } from '../../hooks/useAppTheme';
import { spacing } from '../../theme/spacing';

interface ScreenProps {
  children?: ReactNode;
  /** Оборачивает содержимое в ScrollView (для форм и длинных экранов). */
  scroll?: boolean;
  style?: StyleProp<ViewStyle>;
}

/** Безопасная область + фон темы + общие отступы. Верхний отступ берёт на себя заголовок навигатора. */
export default function Screen({ children, scroll = false, style }: ScreenProps) {
  const { colors } = useAppTheme();

  return (
    <SafeAreaView edges={['bottom', 'left', 'right']} style={[styles.root, { backgroundColor: colors.background }]}>
      {scroll ? (
        <ScrollView contentContainerStyle={[styles.content, style]} keyboardShouldPersistTaps="handled">
          {children}
        </ScrollView>
      ) : (
        <View style={[styles.root, styles.content, style]}>{children}</View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  content: {
    padding: spacing.md,
  },
});
