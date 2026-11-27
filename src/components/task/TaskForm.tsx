import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useAppTheme } from '../../hooks/useAppTheme';
import { useTaskForm } from '../../hooks/useTaskForm';
import { fontSize, spacing } from '../../theme/spacing';
import { CreateTaskInput, PRIORITY_LABELS, TASK_PRIORITIES, TaskFormValues } from '../../types/task';
import AppButton from '../ui/AppButton';
import AppInput from '../ui/AppInput';
import ErrorBanner from '../ui/ErrorBanner';
import Chip from '../ui/Chip';

interface TaskFormProps {
  /** Если переданы — форма открывается заполненной (редактирование или восстановление черновика). */
  initialValues?: TaskFormValues;
  submitLabel: string;
  onSubmit: (input: CreateTaskInput) => void;
  /** Вызывается при каждом изменении полей (нужно для сохранения черновика). */
  onChangeValues?: (values: TaskFormValues) => void;
  /** Идёт отправка на сервер: кнопка и поля блокируются, чтобы нельзя было отправить форму повторно. */
  isSubmitting?: boolean;
  /** Текст ошибки сервера (например, «Поле title слишком длинное.»). */
  submitError?: string | null;
}

/** Одна форма и для создания, и для редактирования: отличаются только initialValues и onSubmit. */
export default function TaskForm({
  initialValues,
  submitLabel,
  onSubmit,
  onChangeValues,
  isSubmitting = false,
  submitError = null,
}: TaskFormProps) {
  const { colors } = useAppTheme();
  const { values, errors, setField, submit } = useTaskForm({ initialValues, onSubmit, onChangeValues });

  return (
    <View>
      <AppInput
        label="Название"
        value={values.title}
        onChangeText={(text) => setField('title', text)}
        placeholder="Например, сдать лабораторную №3"
        editable={!isSubmitting}
        error={errors.title}
      />
      <AppInput
        label="Предмет"
        value={values.subject}
        onChangeText={(text) => setField('subject', text)}
        placeholder="Например, Мобильная разработка"
        editable={!isSubmitting}
        error={errors.subject}
      />
      <AppInput
        label="Срок (ДД.ММ.ГГГГ), необязательно"
        value={values.dueDate}
        onChangeText={(text) => setField('dueDate', text)}
        placeholder="30.10.2026"
        keyboardType="numbers-and-punctuation"
        editable={!isSubmitting}
        error={errors.dueDate}
      />

      <Text style={[styles.label, { color: colors.textSecondary }]}>Приоритет</Text>
      <View style={styles.priorityRow}>
        {TASK_PRIORITIES.map((priority) => (
          <Chip
            key={priority}
            label={PRIORITY_LABELS[priority]}
            selected={values.priority === priority}
            onPress={() => setField('priority', priority)}
          />
        ))}
      </View>

      {submitError ? <ErrorBanner message={submitError} /> : null}

      <AppButton
        title={isSubmitting ? 'Сохранение…' : submitLabel}
        onPress={submit}
        disabled={isSubmitting}
        style={styles.submit}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  label: {
    fontSize: fontSize.sm,
    fontWeight: '600',
    marginBottom: spacing.xs + 2,
  },
  priorityRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  submit: {
    marginTop: spacing.lg + 4,
  },
});
