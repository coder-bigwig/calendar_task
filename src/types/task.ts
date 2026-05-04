export type ISODate = string; // YYYY-MM-DD

export type Task = {
  id: string;
  date: ISODate;
  title: string;
  isCompleted: boolean;
  isFromLongTask: boolean;
  sourceLongTaskId?: string;
  createdAt: string;
  updatedAt: string;
};

export type LongTask = {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
};

export type CompletionSummary = {
  total: number;
  completed: number;
  rate: number;
};

export type PersistedTaskState = {
  tasksByDate: Record<ISODate, Task[]>;
  longTasks: Record<string, LongTask>;
};
