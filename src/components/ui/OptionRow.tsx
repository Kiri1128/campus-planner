import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { useAppTheme } from '../../hooks/useAppTheme';
import { fontSize, radius, spacing } from '../../theme/spacing';

interface OptionRowProps {
  label: string;
  icon?: string;
  selected: boolean;
  onPress: () => void;
}

export default function OptionRow({ label, icon, selected, onPress }: OptionRowProps) {
  const { colors } = useAppTheme();

  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[
        styles.row,
        {
          backgroundColor: colors.card,
          borderColor: selected ? colors.primary : colors.border,
          borderWidth: selected ? 2 : 1,
        },
      ]}
    >
      {icon ? <Text style={styles.icon}>{icon}</Text> : null}
      <Text style={[styles.label, { color: colors.text }]}>{label}</Text>
      {selected ? <Text style={[styles.check, { color: colors.primary }]}>✓</Text> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radius.lg - 2,
    padding: spacing.md,
    marginBottom: spacing.sm + 4,
  },
  icon: {
    fontSize: fontSize.xl - 2,
    marginRight: spacing.md - 4,
  },
  label: {
    flex: 1,
    fontSize: fontSize.md,
    fontWeight: '600',
  },
  check: {
    fontWeight: '700',
  },
});
