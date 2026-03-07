import AsyncStorage from "@react-native-async-storage/async-storage";
import dayjs from "dayjs";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { CompletionSummary, ISODate, LongTask, Task } from "../types/task";
import { endOfMonth, endOfWeek, startOfMonth, startOfWeek, toDateKey } from "../utils/date";

type TaskState = {
  tasksByDate: Record<ISODate, Task[]>;
  longTasks: Record<string, LongTask>;
  addTask: (date: ISODate, title: string) => void;
  toggleTask: (date: ISODate, taskId: string) => void;
  updateTaskTitle: (date: ISODate, taskId: string, title: string) => void;
  createLongTaskAndImport: (title: string, dates: ISODate[]) => void;
  getDateSummary: (date: ISODate) => CompletionSummary;
  getWeekSummary: (date: ISODate) => CompletionSummary;
  getMonthSummary: (date: ISODate) => CompletionSummary;
};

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

const calculateSummary = (tasks: Task[]): CompletionSummary => {
  const total = tasks.length;
  const completed = tasks.filter((t) => t.isCompleted).length;
  const rate = total === 0 ? 0 : Math.round((completed / total) * 100);
  return { total, completed, rate };
};

const collectRangeTasks = (
  tasksByDate: Record<ISODate, Task[]>,
  start: dayjs.Dayjs,
  end: dayjs.Dayjs
) => {
  const result: Task[] = [];
  let cursor = start.startOf("day");

  while (cursor.isBefore(end) || cursor.isSame(end, "day")) {
    const key = cursor.format("YYYY-MM-DD");
    result.push(...(tasksByDate[key] ?? []));
    cursor = cursor.add(1, "day");
  }
  return result;
};

export const sortTasksForDisplay = (tasks: Task[]) =>
  [...tasks].sort((a, b) => {
    if (a.isCompleted !== b.isCompleted) {
      return a.isCompleted ? 1 : -1;
    }
    return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
  });

export const useTaskStore = create<TaskState>()(
  persist(
    (set, get) => ({
      tasksByDate: {},
      longTasks: {},
      addTask: (date, title) => {
        const safeTitle = title.trim();
        if (!safeTitle) return;

        set((state) => {
          const task = createTask(date, safeTitle);
          const current = state.tasksByDate[date] ?? [];
          return {
            tasksByDate: {
              ...state.tasksByDate,
              [date]: [...current, task]
            }
          };
        });
      },
      toggleTask: (date, taskId) => {
        set((state) => {
          const current = state.tasksByDate[date] ?? [];
          return {
            tasksByDate: {
              ...state.tasksByDate,
              [date]: current.map((task) =>
                task.id === taskId
                  ? {
                      ...task,
                      isCompleted: !task.isCompleted,
                      updatedAt: new Date().toISOString()
                    }
                  : task
              )
            }
          };
        });
      },
      updateTaskTitle: (date, taskId, title) => {
        const safeTitle = title.trim();
        if (!safeTitle) return;

        set((state) => {
          const current = state.tasksByDate[date] ?? [];
          return {
            tasksByDate: {
              ...state.tasksByDate,
              [date]: current.map((task) =>
                task.id === taskId
                  ? {
                      ...task,
                      title: safeTitle,
                      updatedAt: new Date().toISOString()
                    }
                  : task
              )
            }
          };
        });
      },
      createLongTaskAndImport: (title, dates) => {
        const safeTitle = title.trim();
        if (!safeTitle || dates.length === 0) return;

        const uniqueDates = Array.from(new Set(dates.map((d) => toDateKey(d))));
        const now = new Date().toISOString();
        const longTaskId = makeId("long");
        const longTask: LongTask = {
          id: longTaskId,
          title: safeTitle,
          createdAt: now,
          updatedAt: now
        };

        set((state) => {
          const nextTasksByDate = { ...state.tasksByDate };
          uniqueDates.forEach((date) => {
            const current = nextTasksByDate[date] ?? [];
            nextTasksByDate[date] = [...current, createTask(date, safeTitle, longTaskId)];
          });

          return {
            longTasks: {
              ...state.longTasks,
              [longTaskId]: longTask
            },
            tasksByDate: nextTasksByDate
          };
        });
      },
      getDateSummary: (date) => {
        const tasks = get().tasksByDate[date] ?? [];
        return calculateSummary(tasks);
      },
      getWeekSummary: (date) => {
        const tasks = collectRangeTasks(get().tasksByDate, startOfWeek(date), endOfWeek(date));
        return calculateSummary(tasks);
      },
      getMonthSummary: (date) => {
        const tasks = collectRangeTasks(get().tasksByDate, startOfMonth(date), endOfMonth(date));
        return calculateSummary(tasks);
      }
    }),
    {
      name: "calendar-task-storage-v1",
      storage: createJSONStorage(() => AsyncStorage)
    }
  )
);
