import { useCallback, useEffect, useState } from 'react';
import { CreateTaskInput, TaskFormErrors, TaskFormField, TaskFormValues } from '../types/task';
import { EMPTY_FORM_VALUES, formValuesToInput, hasErrors, validateTaskForm } from '../utils/taskForm';

interface UseTaskFormOptions {
  initialValues?: TaskFormValues;
  onSubmit: (input: CreateTaskInput) => void;
  onChangeValues?: (values: TaskFormValues) => void;
}

export function useTaskForm({ initialValues, onSubmit, onChangeValues }: UseTaskFormOptions) {
  const [values, setValues] = useState<TaskFormValues>(initialValues ?? EMPTY_FORM_VALUES);
  const [errors, setErrors] = useState<TaskFormErrors>({});

  useEffect(() => {
    onChangeValues?.(values);
  }, [values, onChangeValues]);

  const setField = useCallback(<K extends keyof TaskFormValues>(field: K, value: TaskFormValues[K]) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => {
      if (!(field in prev)) return prev;
      const next = { ...prev };
      delete next[field as TaskFormField];
      return next;
    });
  }, []);

  const submit = useCallback(() => {
    const found = validateTaskForm(values);
    if (hasErrors(found)) {
      setErrors(found);
      return;
    }
    onSubmit(formValuesToInput(values));
  }, [values, onSubmit]);

  return { values, errors, setField, submit };
}
