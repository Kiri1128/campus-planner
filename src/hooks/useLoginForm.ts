import { useCallback, useRef, useState } from 'react';
import { getErrorMessage } from '../api/errors';
import { EMPTY_LOGIN_VALUES, LoginErrors, LoginValues, validateLoginValues } from '../utils/auth';
import { useAuth } from './useAuth';

/** Состояние и отправка формы входа. Экран только рисует поля и кнопку. */
export function useLoginForm() {
  const { signIn } = useAuth();
  const [values, setValues] = useState<LoginValues>(EMPTY_LOGIN_VALUES);
  const [errors, setErrors] = useState<LoginErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Флаг в ref срабатывает мгновенно, а состояние обновляется только после перерисовки:
  // так двойное нажатие подряд гарантированно не отправит форму дважды.
  const submittingRef = useRef(false);

  const setField = useCallback((field: keyof LoginValues, value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => (prev[field] ? { ...prev, [field]: undefined } : prev));
    setSubmitError(null);
  }, []);

  const submit = useCallback(async () => {
    if (submittingRef.current) return;

    const found = validateLoginValues(values);
    if (found.login || found.password) {
      setErrors(found);
      return;
    }

    submittingRef.current = true;
    setIsSubmitting(true);
    setSubmitError(null);
    try {
      await signIn({ login: values.login.trim(), password: values.password });
      // Успех: контекст обновился, защита маршрутов сама откроет основной раздел.
    } catch (error) {
      setSubmitError(getErrorMessage(error, 'Не удалось выполнить вход. Попробуйте ещё раз.'));
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  }, [values, signIn]);

  return { values, errors, submitError, isSubmitting, setField, submit };
}
