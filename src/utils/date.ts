const DUE_DATE_PATTERN = /^(\d{2})\.(\d{2})\.(\d{4})$/;

function pad(value: number): string {
  return String(value).padStart(2, '0');
}

/** Разбирает строку ДД.ММ.ГГГГ. Возвращает null, если формат или дата некорректны (например, 31.02.2026). */
export function parseDueDate(text: string): Date | null {
  const match = DUE_DATE_PATTERN.exec(text.trim());
  if (!match) return null;

  const day = Number(match[1]);
  const month = Number(match[2]);
  const year = Number(match[3]);
  const date = new Date(year, month - 1, day);

  const isReal = date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
  return isReal ? date : null;
}

export function isValidDueDate(text: string): boolean {
  return parseDueDate(text) !== null;
}

const API_DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

/** Разбирает срок в формате сервера YYYY-MM-DD. Несуществующие даты (2026-02-31) дают null. */
export function parseApiDate(text: string): Date | null {
  const match = API_DATE_PATTERN.exec(text);
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(year, month - 1, day);

  const isReal = date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
  return isReal ? date : null;
}

/** «ДД.ММ.ГГГГ» (как вводит пользователь) → «ГГГГ-ММ-ДД» (как ждёт сервер). Пустая или неверная строка → null. */
export function toApiDate(text: string): string | null {
  const date = parseDueDate(text);
  if (!date) return null;
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** «ГГГГ-ММ-ДД» (с сервера) → «ДД.ММ.ГГГГ» (для экрана и формы). Неверная строка → пустая. */
export function fromApiDate(text: string): string {
  const date = parseApiDate(text);
  return date ? formatDueDate(date) : '';
}

export function formatDueDate(date: Date): string {
  return `${pad(date.getDate())}.${pad(date.getMonth() + 1)}.${date.getFullYear()}`;
}

export function formatDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return `${formatDueDate(date)} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function addDays(date: Date, days: number): Date {
  const result = new Date(date.getTime());
  result.setDate(result.getDate() + days);
  return result;
}
