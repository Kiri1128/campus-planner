# Соответствие требованиям ЛР №1–7

Историческая справка: как каждая лабораторная работа реализована в проекте. Актуальное описание приложения — в [README.md](../README.md).

---

# Campus Planner

Планировщик учебных задач: Expo SDK 57 + Expo Router + TypeScript.
Лабораторные: ЛР №1 (список, форма), ЛР №2 (навигация, тема, AsyncStorage, черновик),
ЛР №3 (архитектура, типизация, UI-компоненты, токены, утилиты, поиск),
ЛР №4 (анимации на React Native Reanimated),
ЛР №5 (жесты: свайп карточки на react-native-gesture-handler),
ЛР №6 (авторизация, защищённые маршруты, безопасное хранение токена),
ЛР №7 (серверные задачи и TanStack Query).

## Запуск

Нужны Node.js 18+ и Expo Go на телефоне (версия SDK 57).

```bash
cd campus-planner
npm install
copy .env.example .env     # Windows (macOS/Linux: cp .env.example .env), затем впишите адрес API в .env
npx expo start -c          # -c очищает кэш Metro (после изменения .env тоже нужен)
```

Дальше: QR-код камерой/Expo Go, либо `a` (Android-эмулятор), `i` (iOS-симулятор), `w` (браузер).
Если телефон не видит компьютер: `npx expo start --tunnel`.

## Структура

```text
app/                         — только маршруты (тонкие экраны)
  _layout.tsx                  провайдеры, экран загрузки, защита групп маршрутов
  (auth)/_layout.tsx           публичная группа
  (auth)/login.tsx             экран входа
  (app)/_layout.tsx            защищённая группа (Stack с заголовками)
  (app)/index.tsx              список + поиск + фильтр по статусу
  (app)/settings.tsx           тема + аккаунт + «Выйти»
  (app)/task/new.tsx           создание (+ восстановление черновика)
  (app)/task/[id].tsx          детали
  (app)/task/edit/[id].tsx     редактирование
src/
  components/
    ui/       Screen, AppButton, AppInput, EmptyState, Badge, Chip, OptionRow, Collapsible, confirmDialog
    task/     TaskCard, SwipeableTaskCard, StatusCheck, TaskProgress, TaskForm, TaskDetails, TaskFilterBar,
              TaskNotFound, DraftRestorePrompt
  context/    ThemeContext   (тема + сохранение в AsyncStorage)
  hooks/      useTasks, useAppTheme, useTaskList, useTaskForm, useTaskDraft, useTaskFromRoute,
              useAnimatedValue (useTimingValue / useSpringValue), useAuth, useLoginForm
  types/      task.ts (модель, Create/UpdateTaskInput, Pick/Omit), navigation.ts (маршруты)
  theme/      colors.ts (светлая/тёмная палитры), spacing.ts (отступы, радиусы, шрифты),
              animation.ts (длительности и параметры пружин), gesture.ts (пороги свайпа)
  utils/      task.ts (подсчёт, сортировка, фильтры, поиск, просрочка, чтение из хранилища),
              taskForm.ts (валидация и преобразование формы), date.ts (даты ДД.ММ.ГГГГ),
              auth.ts (проверка формы входа, имя пользователя), math.ts (clamp01); swipe.ts (ограничение смещения и выбор действия по свайпу);
              в task.ts также getCompletionRatio
  storage/    asyncStorage.ts (обёртка над AsyncStorage: задачи, тема, черновик)
  api/        config, errors, client (общий запрос), auth, tasks, queryClient, types
  auth/       AuthContext, authStorage (SecureStore), restoreSession
  features/tasks/  queryKeys, invalidation, useTasksQuery, useTaskQuery, useTaskMutations
  providers/  QueryProvider (QueryClient и выход при 401)
mock-api/     server.js — учебный сервер (вход и задачи) для проверки без реального API
```

## Соответствие ЛР №3

| Требование | Где |
|---|---|
| Модель `Task`, `CreateTaskInput`, `UpdateTaskInput` | `src/types/task.ts` |
| Нет `any` | во всём коде приложения (`unknown` + type guards при чтении хранилища) |
| Операции над задачами (в ЛР №7 перенесены на сервер) | было `TasksContext`, теперь `src/features/tasks/useTaskMutations.ts` |
| `useTasks()` с понятной ошибкой вне провайдера | `src/hooks/useTasks.ts` |
| UI-компоненты (≥4, на ≥2 экранах) | `src/components/ui/` |
| Дизайн-токены; тема выбирает набор цветов | `src/theme/`, `ThemeContext` берёт `themes[mode]` |
| Чистые функции: подсчёт, сортировка по приоритету, фильтр по статусу, просрочка | `src/utils/task.ts` |
| Экраны без смеси формы/массива/навигации | логика в хуках (`useTaskForm`, `useTaskList`, `useTaskDraft`), разметка — в компонентах |
| Доп. задание: поиск через `filterTasks` + `EmptyState` для пустой выдачи | `src/utils/task.ts`, `app/index.tsx` |

## Совместимость с данными ЛР №2

Задачи из прошлой версии (статусы `todo / in_progress / done`, поле `description`)
при запуске автоматически переводятся в новую модель (`active / completed`,
предмет «Без предмета») — см. `parseStoredTasks`. Тема и черновик продолжают работать.

## Соответствие ЛР №4 (Reanimated)

| Сценарий | Хук / функция | Где |
|---|---|---|
| 1. Смена статуса: фон карточки, прозрачность, цвет заголовка, «выпрыгивающая» галочка | `withSpring` (`useSpringValue`), `interpolateColor`, `interpolate` | `TaskCard`, `StatusCheck` |
| 2. Раскрываемая карточка «Подробнее» (предмет, срок, действия), поворот стрелки | `withTiming` (`useTimingValue`), `interpolate` высоты | `TaskCard`, `ui/Collapsible` |
| 3. Появление и исчезновение карточек | `entering` (`FadeInDown`), `exiting` (`FadeOutRight`), `itemLayoutAnimation` | `app/index.tsx` |
| 4. Полоса «Прогресс» = completed / total (0..1) | `withTiming`, `useAnimatedStyle`, `interpolateColor` | `TaskProgress`, `getCompletionRatio` |

Как это согласуется с требованиями:

- **`SharedValue` не дублирует данные.** Статус задачи по-прежнему меняется только через `useTasks()`.
  `useSpringValue(completed ? 1 : 0)` лишь плавно «догоняет» значение, вычисленное из `task.status`,
  поэтому источник истины один. То же с прогрессом: цель берётся из `counts`, а не хранится отдельно.
- **Удаление не блокируется анимацией.** `removeTask` убирает запись из состояния сразу;
  `exiting` — только визуальная задержка удаления элемента из дерева.
- **Прозрачность зажимается** (`Extrapolation.CLAMP`), потому что пружина может «перелетать» за 1;
  для масштаба галочки перелёт, наоборот, разрешён — отсюда эффект «отскока».
- **Бесконечных анимаций нет**: все анимации запускаются действием пользователя или изменением данных.
- Анимации не ломают прошлые сценарии: добавление, редактирование, удаление, поиск и фильтры работают как раньше;
  карточки, уже бывшие на экране при открытии, не «выезжают» заново (`LayoutAnimationConfig skipEntering`).

Подключение: `react-native-reanimated` и `react-native-worklets` (версии подобраны под Expo SDK 57).
Babel-плагин подключается автоматически через `babel-preset-expo`, дополнительных настроек в `babel.config.js` не нужно.

## Соответствие ЛР №5 (жесты)

| Требование | Реализация | Где |
|---|---|---|
| `GestureDetector` и панорамный жест | `Gesture.Pan()` + `GestureDetector` вокруг карточки | `SwipeableTaskCard.tsx` |
| Корневой контейнер жестов | `GestureHandlerRootView` | `app/_layout.tsx` |
| Ограничение смещения и порог | `clampSwipeOffset`, `getSwipeAction`, константа `SWIPE_ACTION_THRESHOLD` | `utils/swipe.ts`, `theme/gesture.ts` |
| Свайп вправо меняет статус | `runOnJS(onToggleStatus)()` → `toggleTaskStatus(id)` | `SwipeableTaskCard.tsx`, `app/index.tsx` |
| Свайп влево — подтверждение удаления | `runOnJS(requestRemove)()` → `Alert` → только после «Удалить» `removeTask(id)` | `SwipeableTaskCard.tsx`, `ui/confirmDialog.ts` |
| Незавершённый свайп возвращает карточку | `withSpring(0)` в `onEnd` | `SwipeableTaskCard.tsx` |
| Видно, какое действие будет выполнено | зелёная («Выполнить / Вернуть») и красная («Удалить») области под карточкой, прозрачность через `interpolate` | `SwipeableTaskCard.tsx` |
| Обычное нажатие по карточке работает | `activeOffsetX` (жест включается после 12 px по горизонтали) и `failOffsetY` (по вертикали уступает прокрутке) | `SwipeableTaskCard.tsx`, `theme/gesture.ts` |

Все пороги вынесены в `src/theme/gesture.ts`.

## Если Metro пишет «[Worklets] Mismatch between JavaScript code version and Worklets Babel plugin version»

Это значит, что Babel использует плагин другой версии, чем установленный пакет `react-native-worklets`.
1. Закройте Metro, удалите `node_modules` и `package-lock.json`, выполните `npm install`.
2. Проверьте `npm ls react-native-worklets` (должна быть одна версия, `0.10.1`).
3. Запустите `npx expo start -c` (очистка кэша Metro обязательна).
4. Убедитесь, что в родительских папках проекта нет другой папки `node_modules`.

## Соответствие ЛР №6 (авторизация)

### Настройка

1. Скопируйте `.env.example` в `.env` и укажите адрес Campus API из справочника преподавателя:
   `EXPO_PUBLIC_API_URL=<базовый адрес без «/» на конце>`. Файл `.env` в `.gitignore`, в репозиторий не попадает.
   Реальный адрес в README, `.env.example` и исходный код не записывайте: в справочнике курса есть правила
   размещения адреса сервера при публикации репозитория.
2. После изменения `.env` перезапустите Metro: `npx expo start -c`.
3. Войдите учебной учётной записью, которую выдал преподаватель (пароли выдаются индивидуально).

### Контракт сервера (справочник Campus API)

- Типы `User`, `LoginInput`, `LoginResponse`, `UserResponse`, `ApiErrorResponse` лежат в `src/api/types.ts` и совпадают со справочником.
- `POST /auth/login` → `{ accessToken, expiresIn, user }`; `GET /auth/me` → `{ user }`; ошибки приложения → `{ error }`.
- Токен живёт 12 часов (`expiresIn = 43200` секунд), refresh-токена и серверного выхода нет: после истечения срока `/auth/me`
  отвечает `401`, токен удаляется, и нужно войти заново. Выход локальный: токен удаляется из SecureStore и из состояния.
- Проверка полей перед отправкой повторяет ограничения сервера: логин до 64, пароль до 200 символов, пробелы по краям
  сервер удаляет сам, поэтому пустота и длина считаются без них.

### Запасной вариант: mock-сервер (если реальный API недоступен)

```bash
npm run mock-api          # http://localhost:3000, вход: student01 / student123 (только для mock; второй пользователь: student02 / student123)
```
- Android-эмулятор: `EXPO_PUBLIC_API_URL=http://10.0.2.2:3000`
- Телефон с Expo Go: `EXPO_PUBLIC_API_URL=http://<IP компьютера в Wi-Fi>:3000` (компьютер и телефон в одной сети)

Перезапуск mock-сервера делает все выданные токены недействительными: так удобно проверить, что при `401`
сохранённый токен удаляется и открывается экран входа.

### Требования

| Требование | Где реализовано |
|---|---|
| Токен хранится только в `expo-secure-store` | `src/auth/authStorage.ts` (ключ `campus-planner.access-token`; «@» и «/» в ключе SecureStore запрещены) |
| Сессия восстанавливается через `/auth/me` | `src/auth/restoreSession.ts`, вызывается из `AuthContext` при запуске |
| Группы `(auth)` и `(app)` | `app/(auth)/…`, `app/(app)/…` |
| Нет перенаправления, пока идёт восстановление | `app/_layout.tsx`: пока `isLoading`, показывается индикатор, группы не выбираются |
| Ошибка входа видна пользователю | `useLoginForm` → `getErrorMessage` → красный блок на `login.tsx` |
| Прямой переход в `(app)` без сессии невозможен | `Stack.Protected guard={isAuthenticated}` в `app/_layout.tsx` |
| Выход и `401` удаляют токен | `signOut` (кнопка в настройках) и `restoreSession` |
| Локальные задачи работают | `TasksContext` и AsyncStorage не менялись |

Решения, которые стоит знать:
- Токен удаляется только при `401`. Если при запуске нет сети, токен остаётся (он может быть ещё действителен), но в этот запуск пользователь попадает на экран входа.
- В браузере (`w`) SecureStore недоступен: токен живёт только в памяти и не сохраняется между перезагрузками.
- Пароль и токен нигде не выводятся в консоль и не передаются в параметрах маршрутов.

## Соответствие ЛР №7 (серверные данные и TanStack Query)

Задачи теперь хранятся на сервере и принадлежат текущему пользователю. Локального массива задач в приложении нет:
источник данных — кэш TanStack Query.

| Требование | Где реализовано |
|---|---|
| Все HTTP-обращения к задачам в отдельном модуле | `src/api/tasks.ts` (адреса, заголовки, разбор ответов), общий запрос `src/api/client.ts` |
| Список и детали через TanStack Query | `src/features/tasks/useTasksQuery.ts`, `useTaskQuery.ts` |
| `useQuery` и три мутации | `useTaskMutations.ts`: `useCreateTaskMutation`, `useUpdateTaskMutation`, `useDeleteTaskMutation` |
| Ключи учитывают пользователя | `src/features/tasks/queryKeys.ts`: `['tasks', userId]`, `['tasks', userId, id]` |
| Кэш актуален после изменений (инвалидация) | `src/features/tasks/invalidation.ts` |
| Загрузка, ошибка, повтор, пустой список, pull-to-refresh | `app/(app)/index.tsx`, `src/hooks/useTaskList.ts`, `ui/LoadingState`, `ui/ErrorState`, `RefreshControl` |
| Bearer-токен во всех запросах | `src/api/tasks.ts` передаёт токен в `client.ts` |
| `401` завершает сессию, остальные ошибки нет | `src/api/queryClient.ts` (QueryCache и MutationCache), `src/providers/QueryProvider.tsx` |
| Серверный массив не дублируется в Context | `TasksContext` удалён |
| `QueryClient` создаётся один раз | `QueryProvider` (`useState` с функцией-инициализатором) |

Решения, которые стоит знать:
- Поиск и фильтр по статусу выполняются в приложении по уже загруженному списку (`filterTasks` из ЛР №3):
  так счётчики «Все / Активные / Завершённые» и полоса прогресса всегда считаются по всем задачам.
  Сервер умеет фильтровать сам (`?status=`, `?q=`), но тогда счётчики пришлось бы запрашивать отдельно.
- Срок на сервере хранится как `ГГГГ-ММ-ДД`, а в форме вводится как `ДД.ММ.ГГГГ`: перевод выполняют `toApiDate` и `fromApiDate`
  (`src/utils/date.ts`) на границе формы и отображения.
- Повторные запросы только при сбое связи и один раз; ответы сервера (400, 401, 404, 500) не повторяются.
- Мутации не повторяются автоматически: повтор создания мог бы создать дубликат.
- Старые локальные задачи из ЛР №1–6 остаются в AsyncStorage под ключом `@campus-planner/tasks`, но приложением больше не читаются.
