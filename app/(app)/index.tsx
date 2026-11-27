import { router, Stack } from 'expo-router';
import React from 'react';
import { Pressable, RefreshControl, StyleSheet, Text } from 'react-native';
import Animated, { FadeInDown, FadeOutRight, LayoutAnimationConfig, LinearTransition } from 'react-native-reanimated';
import SwipeableTaskCard from '../../src/components/task/SwipeableTaskCard';
import TaskFilterBar from '../../src/components/task/TaskFilterBar';
import TaskProgress from '../../src/components/task/TaskProgress';
import TaskSortBar from '../../src/components/task/TaskSortBar';
import AppButton from '../../src/components/ui/AppButton';
import AppInput from '../../src/components/ui/AppInput';
import EmptyState from '../../src/components/ui/EmptyState';
import ErrorBanner from '../../src/components/ui/ErrorBanner';
import ErrorState from '../../src/components/ui/ErrorState';
import LoadingState from '../../src/components/ui/LoadingState';
import Screen from '../../src/components/ui/Screen';
import { getErrorMessage } from '../../src/api/errors';
import { useDeleteTaskMutation, useUpdateTaskMutation } from '../../src/features/tasks/useTaskMutations';
import { useTaskList } from '../../src/hooks/useTaskList';
import { duration } from '../../src/theme/animation';
import { spacing } from '../../src/theme/spacing';
import { ROUTES, taskDetailsRoute, taskEditRoute } from '../../src/types/navigation';
import { Task } from '../../src/types/task';
import { getNextStatus } from '../../src/utils/task';

const ENTERING = FadeInDown.duration(duration.normal);
const EXITING = FadeOutRight.duration(duration.fast);

export default function TaskListScreen() {
  const list = useTaskList();
  const updateTask = useUpdateTaskMutation();
  const deleteTask = useDeleteTaskMutation();

  const hasNoTasks = list.counts.total === 0;

  // Над этой задачей прямо сейчас выполняется запрос (смена статуса или удаление).
  const isBusy = (id: string) =>
    (updateTask.isPending && updateTask.variables?.id === id) || (deleteTask.isPending && deleteTask.variables === id);

  // Ошибка последнего действия над задачей или неудачного обновления списка.
  const actionError = updateTask.error ?? deleteTask.error;
  const bannerMessage = actionError
    ? getErrorMessage(actionError, 'Не удалось выполнить действие.')
    : list.refreshError;

  const renderTask = ({ item }: { item: Task }) => (
    // Появление и исчезновение карточек (ЛР №4). Задача исчезает из списка, когда после удаления
    // на сервере кэш обновился; сама анимация выхода только визуальная.
    <Animated.View entering={ENTERING} exiting={EXITING} style={styles.cardWrapper}>
      <SwipeableTaskCard
        task={item}
        busy={isBusy(item.id)}
        onOpen={() => router.push(taskDetailsRoute(item.id))}
        onEdit={() => router.push(taskEditRoute(item.id))}
        onRemove={() => deleteTask.mutate(item.id)}
        onToggleStatus={() => updateTask.mutate({ id: item.id, input: { status: getNextStatus(item.status) } })}
      />
    </Animated.View>
  );

  const header = (
    <Stack.Screen
      options={{
        headerRight: () => (
          <Pressable onPress={() => router.push(ROUTES.settings)} hitSlop={8} accessibilityLabel="Настройки">
            <Text style={styles.headerIcon}>⚙️</Text>
          </Pressable>
        ),
      }}
    />
  );

  // 1. Первая загрузка
  if (list.isLoading) {
    return (
      <Screen>
        {header}
        <LoadingState label="Загружаем задачи…" />
      </Screen>
    );
  }

  // 2. Ошибка первой загрузки: экран ошибки и кнопка «Повторить»
  if (list.loadError) {
    return (
      <Screen>
        {header}
        <ErrorState title="Не удалось загрузить задачи" message={list.loadError} onRetry={list.retry} />
      </Screen>
    );
  }

  // 3. Данные получены (список может быть пустым)
  return (
    <Screen>
      {header}

      <TaskProgress counts={list.counts} />

      {bannerMessage ? <ErrorBanner message={bannerMessage} /> : null}

      {!hasNoTasks && (
        <>
          <AppInput
            value={list.query}
            onChangeText={list.setQuery}
            placeholder="Поиск по названию или предмету"
            autoCorrect={false}
            autoCapitalize="none"
            clearButtonMode="while-editing"
          />
          <TaskFilterBar value={list.statusFilter} counts={list.counts} onChange={list.setStatusFilter} />
          <TaskSortBar value={list.sortMode} onChange={list.setSortMode} />
        </>
      )}

      {/* skipEntering: карточки, которые уже есть при открытии экрана, не «выезжают» заново */}
      <LayoutAnimationConfig skipEntering>
        <Animated.FlatList
          style={styles.list}
          data={list.visibleTasks}
          keyExtractor={(task) => task.id}
          keyboardShouldPersistTaps="handled"
          itemLayoutAnimation={LinearTransition}
          renderItem={renderTask}
          // Pull-to-refresh: потянуть список вниз, чтобы заново запросить задачи с сервера
          refreshControl={<RefreshControl refreshing={list.isRefreshing} onRefresh={list.onRefresh} />}
          ListEmptyComponent={
            hasNoTasks ? (
              <EmptyState
                icon="🗒️"
                title="Задач пока нет"
                description="Добавьте первую учебную задачу, чтобы ничего не забыть."
                actionLabel="Добавить задачу"
                onAction={() => router.push(ROUTES.newTask)}
              />
            ) : (
              <EmptyState
                icon="🔍"
                title="Ничего не найдено"
                description="Измените запрос поиска или фильтр по статусу."
                actionLabel="Сбросить фильтры"
                onAction={list.resetFilters}
              />
            )
          }
        />
      </LayoutAnimationConfig>

      {!hasNoTasks && (
        <AppButton title="Добавить задачу" onPress={() => router.push(ROUTES.newTask)} style={styles.addButton} />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  headerIcon: {
    fontSize: 20,
  },
  list: {
    flex: 1,
  },
  cardWrapper: {
    marginBottom: spacing.sm + 4,
  },
  addButton: {
    marginTop: spacing.sm,
  },
});
