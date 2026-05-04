import dayjs from "dayjs";
import { defineStore } from "pinia";
import type { CompletionSummary, ISODate, LongTask, PersistedTaskState, Task } from "@/types/task";
import { DATE_FMT, endOfMonth, endOfWeek, startOfMonth, startOfWeek, toDateKey } from "@/utils/date";

const STORAGE_KEY = "calendar-task-storage-v3";
const LEGACY_STORAGE_KEY = "calendar-task-storage-v2";

const emptyState = (): PersistedTaskState => ({
  tasksByDate: {},
  longTasks: {}
});

const makeId = (prefix: string) =>
  `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;

const createTask = (date: ISODate, title: string, sourceLongTaskId?: string): Task => {
  const now = new Date().toISOString();
  return {
    id: makeId("task"),
    date,
    title: title.trim(),
    isCompleted: false,
    isFromLongTask: Boolean(sourceLongTaskId),
    sourceLongTaskId,
    createdAt: now,
    updatedAt: now
  };
};

const calculateTaskSummary = (tasks: Task[]): CompletionSummary => {
  const total = tasks.length;
  const completed = tasks.filter((task) => task.isCompleted).length;
  const rate = total === 0 ? 0 : Math.round((completed / total) * 100);

  return {
    total,
    completed,
    rate
  };
};

const collectRangeTasks = (
  tasksByDate: Record<ISODate, Task[]>,
  start: dayjs.Dayjs,
  end: dayjs.Dayjs
) => {
  const tasks: Task[] = [];
  let cursor = start.startOf("day");

  while (cursor.isBefore(end) || cursor.isSame(end, "day")) {
    tasks.push(...(tasksByDate[cursor.format(DATE_FMT)] ?? []));
    cursor = cursor.add(1, "day");
  }

  return tasks;
};

const readPersistedState = (): PersistedTaskState => {
  try {
    const raw = uni.getStorageSync(STORAGE_KEY) || uni.getStorageSync(LEGACY_STORAGE_KEY);
    if (!raw) {
      return emptyState();
    }

    const parsed = typeof raw === "string" ? (JSON.parse(raw) as Partial<PersistedTaskState>) : raw;
    return {
      tasksByDate: parsed.tasksByDate ?? {},
      longTasks: parsed.longTasks ?? {}
    };
  } catch (error) {
    console.warn("Failed to read app state", error);
    return emptyState();
  }
};

const writePersistedState = (state: PersistedTaskState) => {
  try {
    uni.setStorageSync(STORAGE_KEY, state);
  } catch (error) {
    console.warn("Failed to persist app state", error);
  }
};

export const sortTasksForDisplay = (tasks: Task[]) =>
  [...tasks].sort((left, right) => {
    if (left.isCompleted !== right.isCompleted) {
      return left.isCompleted ? 1 : -1;
    }

    return new Date(left.createdAt).getTime() - new Date(right.createdAt).getTime();
  });

export const useTaskStore = defineStore("task", {
  state: (): PersistedTaskState => readPersistedState(),
  getters: {
    markedTaskDates(state) {
      return new Set(Object.keys(state.tasksByDate).filter((dateKey) => (state.tasksByDate[dateKey] ?? []).length > 0));
    }
  },
  actions: {
    persistState() {
      writePersistedState({
        tasksByDate: this.tasksByDate,
        longTasks: this.longTasks
      });
    },
    addTask(date: ISODate, title: string) {
      const safeTitle = title.trim();
      if (!safeTitle) {
        return;
      }

      const current = this.tasksByDate[date] ?? [];
      this.tasksByDate = {
        ...this.tasksByDate,
        [date]: [...current, createTask(date, safeTitle)]
      };
      this.persistState();
    },
    toggleTask(date: ISODate, taskId: string) {
      const current = this.tasksByDate[date] ?? [];
      this.tasksByDate = {
        ...this.tasksByDate,
        [date]: current.map((task) =>
          task.id === taskId
            ? {
                ...task,
                isCompleted: !task.isCompleted,
                updatedAt: new Date().toISOString()
              }
            : task
        )
      };
      this.persistState();
    },
    updateTaskTitle(date: ISODate, taskId: string, title: string) {
      const safeTitle = title.trim();
      if (!safeTitle) {
        return;
      }

      const current = this.tasksByDate[date] ?? [];
      this.tasksByDate = {
        ...this.tasksByDate,
        [date]: current.map((task) =>
          task.id === taskId
            ? {
                ...task,
                title: safeTitle,
                updatedAt: new Date().toISOString()
              }
            : task
        )
      };
      this.persistState();
    },
    deleteTask(date: ISODate, taskId: string) {
      const current = this.tasksByDate[date] ?? [];
      const targetTask = current.find((task) => task.id === taskId);
      if (!targetTask) {
        return;
      }

      const nextDateTasks = current.filter((task) => task.id !== taskId);
      const nextTasksByDate = { ...this.tasksByDate };

      if (nextDateTasks.length === 0) {
        delete nextTasksByDate[date];
      } else {
        nextTasksByDate[date] = nextDateTasks;
      }

      this.tasksByDate = nextTasksByDate;

      if (targetTask.sourceLongTaskId) {
        const longTaskId = targetTask.sourceLongTaskId;
        const stillUsed = Object.values(nextTasksByDate).some((tasks) =>
          tasks.some((task) => task.sourceLongTaskId === longTaskId)
        );

        if (!stillUsed) {
          const nextLongTasks = { ...this.longTasks };
          delete nextLongTasks[longTaskId];
          this.longTasks = nextLongTasks;
        }
      }

      this.persistState();
    },
    createLongTaskAndImport(title: string, dates: ISODate[]) {
      const safeTitle = title.trim();
      if (!safeTitle || dates.length === 0) {
        return;
      }

      const uniqueDates = Array.from(new Set(dates.map((date) => toDateKey(date))));
      const now = new Date().toISOString();
      const longTaskId = makeId("long");
      const longTask: LongTask = {
        id: longTaskId,
        title: safeTitle,
        createdAt: now,
        updatedAt: now
      };

      const nextTasksByDate = { ...this.tasksByDate };
      uniqueDates.forEach((date) => {
        const current = nextTasksByDate[date] ?? [];
        nextTasksByDate[date] = [...current, createTask(date, safeTitle, longTaskId)];
      });

      this.longTasks = {
        ...this.longTasks,
        [longTaskId]: longTask
      };
      this.tasksByDate = nextTasksByDate;
      this.persistState();
    },
    getDateTasks(date: ISODate) {
      return sortTasksForDisplay(this.tasksByDate[date] ?? []);
    },
    getDateTaskSummary(date: ISODate) {
      return calculateTaskSummary(this.tasksByDate[date] ?? []);
    },
    getWeekTaskSummary(date: ISODate) {
      return calculateTaskSummary(collectRangeTasks(this.tasksByDate, startOfWeek(date), endOfWeek(date)));
    },
    getMonthTaskSummary(date: ISODate) {
      return calculateTaskSummary(collectRangeTasks(this.tasksByDate, startOfMonth(date), endOfMonth(date)));
    },
    clearInvalidDates() {
      const cleanedTasks = Object.entries(this.tasksByDate).filter(([dateKey]) => dayjs(dateKey).isValid());
      this.tasksByDate = Object.fromEntries(cleanedTasks);
      this.persistState();
    }
  }
});
