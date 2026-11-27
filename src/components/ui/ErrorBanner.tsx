import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useAppTheme } from '../../hooks/useAppTheme';
import { fontSize, radius, spacing } from '../../theme/spacing';

export default function ErrorBanner({ message }: { message: string }) {
  const { colors } = useAppTheme();

  return (
    <View accessibilityRole="alert" style={[styles.box, { borderColor: colors.danger }]}>
      <Text style={[styles.text, { color: colors.danger }]}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    borderWidth: 1,
    borderRadius: radius.md,
    padding: spacing.md - 4,
    marginBottom: spacing.md,
  },
  text: {
    fontSize: fontSize.sm + 1,
    textAlign: 'center',
  },
});
