import { TaskPriority } from '../types/task';

export type ThemeMode = 'light' | 'dark';

export interface ThemeColors {
  background: string;
  card: string;
  cardCompleted: string;
  border: string;
  text: string;
  textSecondary: string;
  primary: string;
  onPrimary: string;
  danger: string;
  onDanger: string;
  success: string;
  priority: Record<TaskPriority, string>;
}

export const lightColors: ThemeColors = {
  background: '#F5F6FA',
  card: '#FFFFFF',
  cardCompleted: '#EAF6EE',
  border: '#E2E4EA',
  text: '#14161A',
  textSecondary: '#6B7280',
  primary: '#4F46E5',
  onPrimary: '#FFFFFF',
  danger: '#DC2626',
  onDanger: '#FFFFFF',
  success: '#16A34A',
  priority: { low: '#22C55E', medium: '#F59E0B', high: '#EF4444' },
};

export const darkColors: ThemeColors = {
  background: '#111318',
  card: '#1B1E26',
  cardCompleted: '#17281E',
  border: '#2A2E38',
  text: '#F3F4F6',
  textSecondary: '#9CA3AF',
  primary: '#818CF8',
  onPrimary: '#111318',
  danger: '#F87171',
  onDanger: '#111318',
  success: '#4ADE80',
  priority: { low: '#22C55E', medium: '#F59E0B', high: '#EF4444' },
};

export const themes: Record<ThemeMode, ThemeColors> = {
  light: lightColors,
  dark: darkColors,
};

export function isThemeMode(value: unknown): value is ThemeMode {
  return value === 'light' || value === 'dark';
}
