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

export type ExpenseSource = "manual" | "wechat" | "wechat-notification";

export type ExpenseRecord = {
  id: string;
  date: ISODate;
  occurredAt: string;
  amount: number;
  merchant: string;
  note: string;
  source: ExpenseSource;
  paymentMethod?: string;
  transactionType?: string;
  status?: string;
  externalId?: string;
  createdAt: string;
  updatedAt: string;
};

export type ExpenseInput = {
  amount: number;
  merchant: string;
  note?: string;
  date?: ISODate;
  occurredAt?: string;
  source?: ExpenseSource;
  paymentMethod?: string;
  transactionType?: string;
  status?: string;
  externalId?: string;
};

export type ExpenseSummary = {
  totalAmount: number;
  entryCount: number;
  averageAmount: number;
  maxAmount: number;
};

export type WechatImportResult = {
  importedCount: number;
  skippedCount: number;
  dateCount: number;
  totalAmount: number;
};

export type LedgerDraftStatus = "pending" | "scheduled" | "completed" | "dismissed";

export type LedgerDraft = {
  id: string;
  amount: number;
  merchant: string;
  note: string;
  occurredAt: string;
  defaultDate: ISODate;
  remindAt?: string;
  source: ExpenseSource;
  status: LedgerDraftStatus;
  sourceKey?: string;
  createdAt: string;
  updatedAt: string;
};

export type NativePaymentPayload = {
  amount: number;
  occurredAt: string;
  merchant?: string;
  draftId?: string;
  sourceKey?: string;
};

export type PersistedTaskState = {
  tasksByDate: Record<ISODate, Task[]>;
  longTasks: Record<string, LongTask>;
  expensesByDate: Record<ISODate, ExpenseRecord[]>;
  ledgerDrafts: Record<string, LedgerDraft>;
};
