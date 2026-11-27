import {
  CreateTaskInput,
  Task,
  TASK_PRIORITIES,
  TaskFormErrors,
  TaskFormValues,
  TaskPriority,
} from '../types/task';
import { fromApiDate, isValidDueDate, toApiDate } from './date';

/** Ограничения сервера (после удаления пробелов по краям): раздел 3 справочника. */
export const TITLE_MAX_LENGTH = 120;
export const SUBJECT_MAX_LENGTH = 80;

export const EMPTY_FORM_VALUES: TaskFormValues = {
  title: '',
  subject: '',
  priority: 'medium',
  dueDate: '',
};

export function taskToFormValues(task: Task): TaskFormValues {
  return {
    title: task.title,
    subject: task.subject,
    priority: task.priority,
    dueDate: task.dueDate === null ? '' : fromApiDate(task.dueDate),
  };
}

/** Значения формы → тело запроса. Пустой срок отправляется как null (так сервер убирает срок). */
export function formValuesToInput(values: TaskFormValues): CreateTaskInput {
  return {
    title: values.title.trim(),
    subject: values.subject.trim(),
    priority: values.priority,
    dueDate: toApiDate(values.dueDate),
  };
}

export function validateTaskForm(values: TaskFormValues): TaskFormErrors {
  const errors: TaskFormErrors = {};
  const title = values.title.trim();
  const subject = values.subject.trim();

  if (title === '') {
    errors.title = 'Укажите название задачи';
  } else if (title.length > TITLE_MAX_LENGTH) {
    errors.title = `Название не длиннее ${TITLE_MAX_LENGTH} символов`;
  }
  if (subject === '') {
    errors.subject = 'Укажите предмет';
  } else if (subject.length > SUBJECT_MAX_LENGTH) {
    errors.subject = `Предмет не длиннее ${SUBJECT_MAX_LENGTH} символов`;
  }
  if (values.dueDate.trim() !== '' && !isValidDueDate(values.dueDate)) {
    errors.dueDate = 'Дата должна быть в формате ДД.ММ.ГГГГ';
  }
  return errors;
}

export function hasErrors(errors: TaskFormErrors): boolean {
  return Object.keys(errors).length > 0;
}

/** Есть ли в форме хоть что-то, что стоит сохранять как черновик. */
export function hasFormContent(values: TaskFormValues): boolean {
  return values.title.trim() !== '' || values.subject.trim() !== '' || values.dueDate.trim() !== '';
}

function isPriority(value: unknown): value is TaskPriority {
  return TASK_PRIORITIES.some((priority) => priority === value);
}

/** Безопасно читает черновик из хранилища (подходит и для черновиков из ЛР №2). */
export function parseStoredDraft(raw: unknown): TaskFormValues | null {
  if (typeof raw !== 'object' || raw === null) return null;
  const record = raw as Record<string, unknown>;
  return {
    title: typeof record.title === 'string' ? record.title : '',
    subject: typeof record.subject === 'string' ? record.subject : '',
    priority: isPriority(record.priority) ? record.priority : 'medium',
    dueDate: typeof record.dueDate === 'string' ? record.dueDate : '',
  };
}
