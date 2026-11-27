import { useCallback, useEffect, useState } from 'react';
import { loadJson, removeItem, saveJson, STORAGE_KEYS } from '../storage/asyncStorage';
import { TaskFormValues } from '../types/task';
import { hasFormContent, parseStoredDraft } from '../utils/taskForm';

/**
 * checking — читаем черновик из хранилища;
 * asking   — черновик найден, ждём решения пользователя;
 * ready    — можно показывать форму.
 */
export type DraftPhase = 'checking' | 'asking' | 'ready';

export function useTaskDraft() {
  const [phase, setPhase] = useState<DraftPhase>('checking');
  const [savedDraft, setSavedDraft] = useState<TaskFormValues | null>(null);
  const [initialValues, setInitialValues] = useState<TaskFormValues | undefined>(undefined);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const raw = await loadJson<unknown>(STORAGE_KEYS.DRAFT);
      const draft = parseStoredDraft(raw);
      if (cancelled) return;
      if (draft && hasFormContent(draft)) {
        setSavedDraft(draft);
        setPhase('asking');
      } else {
        setPhase('ready');
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const restoreDraft = useCallback(() => {
    setInitialValues(savedDraft ?? undefined);
    setPhase('ready');
  }, [savedDraft]);

  const clearDraft = useCallback(() => {
    void removeItem(STORAGE_KEYS.DRAFT);
  }, []);

  const discardDraft = useCallback(() => {
    clearDraft();
    setSavedDraft(null);
    setPhase('ready');
  }, [clearDraft]);

  /** Сохраняет черновик, а если форма опустела — удаляет, чтобы не восстанавливать устаревшее. */
  const saveDraft = useCallback((values: TaskFormValues) => {
    if (hasFormContent(values)) {
      void saveJson(STORAGE_KEYS.DRAFT, values);
    } else {
      void removeItem(STORAGE_KEYS.DRAFT);
    }
  }, []);

  return { phase, initialValues, restoreDraft, discardDraft, saveDraft, clearDraft };
}
