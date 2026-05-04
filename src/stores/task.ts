import dayjs from "dayjs";
import { defineStore } from "pinia";
import type {
  CompletionSummary,
  ExpenseInput,
  ExpenseRecord,
  ExpenseSummary,
  ISODate,
  LedgerDraft,
  LongTask,
  NativePaymentPayload,
  PersistedTaskState,
  Task,
  WechatImportResult
} from "@/types/task";
import { DATE_FMT, endOfMonth, endOfWeek, startOfMonth, startOfWeek, toDateKey } from "@/utils/date";

const STORAGE_KEY = "calendar-task-storage-v3";
const LEGACY_STORAGE_KEY = "calendar-task-storage-v2";
const WX_HEADER_TIME = "交易时间";
const WX_HEADER_AMOUNT = "金额";
const WX_HEADER_DIRECTION = "收/支";
const WX_HEADER_DIRECTION_ALT = "收支";
const WX_HEADER_STATUS = "当前状态";
const WX_HEADER_STATUS_ALT = "交易状态";
const WX_HEADER_MERCHANT = "交易对方";
const WX_HEADER_GOODS = "商品";
const WX_HEADER_PAYMENT = "支付方式";
const WX_HEADER_TYPE = "交易类型";
const WX_HEADER_TRADE_NO = "交易单号";
const WX_HEADER_MERCHANT_NO = "商户单号";
const WX_DIRECTION_EXPENSE = "支出";
const WX_STATUS_SUCCESS = ["成功", "完成", "已完成"];
const WX_MERCHANT_ORDER_LABEL = "商户单号";
const WX_DEFAULT_MERCHANT = "微信支付";
const IMPORT_ERROR_MESSAGE = "没有识别到微信账单表头，请粘贴包含表头的 CSV 内容。";

const emptyState = (): PersistedTaskState => ({
  tasksByDate: {},
  longTasks: {},
  expensesByDate: {},
  ledgerDrafts: {}
});

const makeId = (prefix: string) =>
  `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;

const roundCurrency = (value: number) => Math.round(value * 100) / 100;

const parseCurrency = (value: string | number) => {
  if (typeof value === "number") {
    return Number.isFinite(value) ? roundCurrency(value) : NaN;
  }

  const normalized = value.replace(/[,\s\u00A5\uFFE5]/g, "").trim();
  if (!normalized) {
    return NaN;
  }

  return roundCurrency(Number(normalized));
};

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

const createExpense = (date: ISODate, input: ExpenseInput): ExpenseRecord => {
  const now = new Date().toISOString();
  const merchant = input.merchant.trim();
  const note = input.note?.trim() ?? "";
  const occurredAt =
    input.occurredAt && dayjs(input.occurredAt).isValid()
      ? dayjs(input.occurredAt).toISOString()
      : dayjs(`${date}T12:00:00`).toISOString();

  return {
    id: makeId("expense"),
    date,
    occurredAt,
    amount: roundCurrency(input.amount),
    merchant,
    note,
    source: input.source ?? "manual",
    paymentMethod: input.paymentMethod?.trim(),
    transactionType: input.transactionType?.trim(),
    status: input.status?.trim(),
    externalId: input.externalId?.trim(),
    createdAt: now,
    updatedAt: now
  };
};

const createLedgerDraft = (payload: NativePaymentPayload): LedgerDraft => {
  const now = new Date().toISOString();
  const occurredAt = dayjs(payload.occurredAt).isValid() ? dayjs(payload.occurredAt).toISOString() : now;

  return {
    id: payload.draftId?.trim() || makeId("draft"),
    amount: roundCurrency(payload.amount),
    merchant: payload.merchant?.trim() ?? "",
    note: "",
    occurredAt,
    defaultDate: toDateKey(occurredAt),
    source: "wechat-notification",
    status: "pending",
    sourceKey: payload.sourceKey?.trim(),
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

const calculateExpenseSummary = (expenses: ExpenseRecord[]): ExpenseSummary => {
  const entryCount = expenses.length;
  const totalAmount = roundCurrency(expenses.reduce((sum, expense) => sum + expense.amount, 0));
  const averageAmount = entryCount === 0 ? 0 : roundCurrency(totalAmount / entryCount);
  const maxAmount = entryCount === 0 ? 0 : roundCurrency(Math.max(...expenses.map((expense) => expense.amount)));

  return {
    totalAmount,
    entryCount,
    averageAmount,
    maxAmount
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

const collectRangeExpenses = (
  expensesByDate: Record<ISODate, ExpenseRecord[]>,
  start: dayjs.Dayjs,
  end: dayjs.Dayjs
) => {
  const expenses: ExpenseRecord[] = [];
  let cursor = start.startOf("day");

  while (cursor.isBefore(end) || cursor.isSame(end, "day")) {
    expenses.push(...(expensesByDate[cursor.format(DATE_FMT)] ?? []));
    cursor = cursor.add(1, "day");
  }

  return expenses;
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
      longTasks: parsed.longTasks ?? {},
      expensesByDate: parsed.expensesByDate ?? {},
      ledgerDrafts: parsed.ledgerDrafts ?? {}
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

const parseCsvRows = (text: string) => {
  const rows: string[][] = [];
  let row: string[] = [];
  let value = "";
  let inQuotes = false;

  const pushValue = () => {
    row.push(value);
    value = "";
  };

  const pushRow = () => {
    const hasContent = row.some((cell) => cell.trim().length > 0);
    if (hasContent) {
      rows.push(row);
    }
    row = [];
  };

  const normalized = text.replace(/^\uFEFF/, "");
  for (let index = 0; index < normalized.length; index += 1) {
    const char = normalized[index];

    if (char === "\"") {
      if (inQuotes && normalized[index + 1] === "\"") {
        value += "\"";
        index += 1;
      } else {
        inQuotes = !inQuotes;
      }
      continue;
    }

    if (char === "," && !inQuotes) {
      pushValue();
      continue;
    }

    if ((char === "\n" || char === "\r") && !inQuotes) {
      if (char === "\r" && normalized[index + 1] === "\n") {
        index += 1;
      }
      pushValue();
      pushRow();
      continue;
    }

    value += char;
  }

  if (value.length > 0 || row.length > 0) {
    pushValue();
    pushRow();
  }

  return rows;
};

const normalizeCell = (value: string) => value.replace(/\s+/g, " ").trim();

const findHeaderIndex = (rows: string[][]) =>
  rows.findIndex((row) => {
    const headers = row.map(normalizeCell);
    return headers.some((header) => header.includes(WX_HEADER_TIME)) && headers.some((header) => header.includes(WX_HEADER_AMOUNT));
  });

const getColumnIndex = (headers: string[], keywords: string[]) =>
  headers.findIndex((header) => keywords.some((keyword) => header.includes(keyword)));

const normalizeWechatRow = (headers: string[], row: string[]) => {
  const getValue = (keywords: string[]) => {
    const index = getColumnIndex(headers, keywords);
    return index >= 0 ? normalizeCell(row[index] ?? "") : "";
  };

  const occurredAt = getValue([WX_HEADER_TIME]);
  const direction = getValue([WX_HEADER_DIRECTION, WX_HEADER_DIRECTION_ALT]);
  const amountText = getValue([`${WX_HEADER_AMOUNT}(元)`, WX_HEADER_AMOUNT]);
  const status = getValue([WX_HEADER_STATUS, WX_HEADER_STATUS_ALT]);
  const merchant = getValue([WX_HEADER_MERCHANT, WX_HEADER_GOODS]);
  const goods = getValue([WX_HEADER_GOODS]);
  const paymentMethod = getValue([WX_HEADER_PAYMENT]);
  const transactionType = getValue([WX_HEADER_TYPE]);
  const transactionNo = getValue([WX_HEADER_TRADE_NO]);
  const merchantOrderNo = getValue([WX_HEADER_MERCHANT_NO]);
  const note = [goods, merchantOrderNo ? `${WX_MERCHANT_ORDER_LABEL} ${merchantOrderNo}` : ""]
    .filter(Boolean)
    .join(" / ");

  return {
    occurredAt,
    direction,
    amountText,
    status,
    merchant,
    note,
    paymentMethod,
    transactionType,
    externalId: transactionNo || merchantOrderNo
  };
};

const shouldImportWechatExpense = (direction: string, status: string, amount: number) => {
  const normalizedDirection = direction.replace(/\s+/g, "");
  const normalizedStatus = status.replace(/\s+/g, "");

  if (Number.isNaN(amount) || amount === 0) {
    return false;
  }

  if (normalizedDirection && !normalizedDirection.includes(WX_DIRECTION_EXPENSE)) {
    return false;
  }

  if (normalizedStatus && !WX_STATUS_SUCCESS.some((keyword) => normalizedStatus.includes(keyword))) {
    return false;
  }

  return amount > 0;
};

const hasDuplicateExpense = (expenses: ExpenseRecord[], candidate: ExpenseRecord) =>
  expenses.some((expense) => {
    if (candidate.externalId && expense.externalId) {
      return expense.externalId === candidate.externalId;
    }

    return (
      expense.date === candidate.date &&
      expense.amount === candidate.amount &&
      expense.merchant === candidate.merchant &&
      expense.occurredAt === candidate.occurredAt
    );
  });

export const sortTasksForDisplay = (tasks: Task[]) =>
  [...tasks].sort((left, right) => {
    if (left.isCompleted !== right.isCompleted) {
      return left.isCompleted ? 1 : -1;
    }

    return new Date(left.createdAt).getTime() - new Date(right.createdAt).getTime();
  });

export const sortExpensesForDisplay = (expenses: ExpenseRecord[]) =>
  [...expenses].sort((left, right) => {
    const occurredDelta = new Date(right.occurredAt).getTime() - new Date(left.occurredAt).getTime();
    if (occurredDelta !== 0) {
      return occurredDelta;
    }

    return new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime();
  });

export const sortDraftsForDisplay = (drafts: LedgerDraft[]) =>
  [...drafts].sort((left, right) => {
    const leftRank = left.status === "scheduled" ? 0 : 1;
    const rightRank = right.status === "scheduled" ? 0 : 1;
    if (leftRank !== rightRank) {
      return leftRank - rightRank;
    }

    const leftTime = left.remindAt ? new Date(left.remindAt).getTime() : new Date(left.occurredAt).getTime();
    const rightTime = right.remindAt ? new Date(right.remindAt).getTime() : new Date(right.occurredAt).getTime();
    return rightTime - leftTime;
  });

export const useTaskStore = defineStore("task", {
  state: (): PersistedTaskState => readPersistedState(),
  getters: {
    markedTaskDates(state) {
      return new Set(Object.keys(state.tasksByDate).filter((dateKey) => (state.tasksByDate[dateKey] ?? []).length > 0));
    },
    markedExpenseDates(state) {
      return new Set(Object.keys(state.expensesByDate).filter((dateKey) => (state.expensesByDate[dateKey] ?? []).length > 0));
    },
    activeLedgerDrafts(state) {
      return sortDraftsForDisplay(
        Object.values(state.ledgerDrafts).filter((draft) => draft.status === "pending" || draft.status === "scheduled")
      );
    },
    pendingLedgerDraftCount(): number {
      return this.activeLedgerDrafts.length;
    }
  },
  actions: {
    persistState() {
      writePersistedState({
        tasksByDate: this.tasksByDate,
        longTasks: this.longTasks,
        expensesByDate: this.expensesByDate,
        ledgerDrafts: this.ledgerDrafts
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
    addExpense(date: ISODate, input: ExpenseInput) {
      const merchant = input.merchant.trim();
      const amount = roundCurrency(input.amount);

      if (!merchant || !Number.isFinite(amount) || amount <= 0) {
        return false;
      }

      const targetDate = input.date ?? date;
      const current = this.expensesByDate[targetDate] ?? [];
      this.expensesByDate = {
        ...this.expensesByDate,
        [targetDate]: [...current, createExpense(targetDate, { ...input, amount, merchant })]
      };
      this.persistState();
      return true;
    },
    updateExpense(date: ISODate, expenseId: string, input: ExpenseInput) {
      const merchant = input.merchant.trim();
      const amount = roundCurrency(input.amount);
      const targetDate = input.date ?? date;

      if (!merchant || !Number.isFinite(amount) || amount <= 0) {
        return false;
      }

      const current = this.expensesByDate[date] ?? [];
      const target = current.find((expense) => expense.id === expenseId);
      if (!target) {
        return false;
      }

      const updated: ExpenseRecord = {
        ...target,
        date: targetDate,
        amount,
        merchant,
        note: input.note?.trim() ?? "",
        occurredAt:
          input.occurredAt && dayjs(input.occurredAt).isValid()
            ? dayjs(input.occurredAt).toISOString()
            : target.occurredAt,
        updatedAt: new Date().toISOString()
      };

      const nextExpensesByDate = { ...this.expensesByDate };
      const remaining = current.filter((expense) => expense.id !== expenseId);
      if (remaining.length === 0) {
        delete nextExpensesByDate[date];
      } else {
        nextExpensesByDate[date] = remaining;
      }

      const nextDateExpenses = nextExpensesByDate[targetDate] ?? [];
      nextExpensesByDate[targetDate] = [...nextDateExpenses, updated];
      this.expensesByDate = nextExpensesByDate;
      this.persistState();
      return true;
    },
    deleteExpense(date: ISODate, expenseId: string) {
      const current = this.expensesByDate[date] ?? [];
      if (!current.some((expense) => expense.id === expenseId)) {
        return;
      }

      const nextDateExpenses = current.filter((expense) => expense.id !== expenseId);
      const nextExpensesByDate = { ...this.expensesByDate };

      if (nextDateExpenses.length === 0) {
        delete nextExpensesByDate[date];
      } else {
        nextExpensesByDate[date] = nextDateExpenses;
      }

      this.expensesByDate = nextExpensesByDate;
      this.persistState();
    },
    importWechatCsvText(text: string): WechatImportResult {
      const rows = parseCsvRows(text);
      const headerIndex = findHeaderIndex(rows);
      if (headerIndex < 0) {
        throw new Error(IMPORT_ERROR_MESSAGE);
      }

      const headers = rows[headerIndex].map(normalizeCell);
      const dataRows = rows.slice(headerIndex + 1);
      const nextExpensesByDate = { ...this.expensesByDate };
      const importedDates = new Set<string>();
      let importedCount = 0;
      let skippedCount = 0;
      let totalAmount = 0;

      dataRows.forEach((row) => {
        const normalized = normalizeWechatRow(headers, row);
        const amount = parseCurrency(normalized.amountText);
        if (!normalized.occurredAt || !dayjs(normalized.occurredAt).isValid()) {
          skippedCount += 1;
          return;
        }

        if (!shouldImportWechatExpense(normalized.direction, normalized.status, amount)) {
          skippedCount += 1;
          return;
        }

        const date = toDateKey(normalized.occurredAt);
        const expense = createExpense(date, {
          amount,
          merchant: normalized.merchant || WX_DEFAULT_MERCHANT,
          note: normalized.note,
          occurredAt: normalized.occurredAt,
          source: "wechat",
          paymentMethod: normalized.paymentMethod,
          transactionType: normalized.transactionType,
          status: normalized.status,
          externalId: normalized.externalId
        });

        const current = nextExpensesByDate[date] ?? [];
        if (hasDuplicateExpense(current, expense)) {
          skippedCount += 1;
          return;
        }

        nextExpensesByDate[date] = [...current, expense];
        importedDates.add(date);
        importedCount += 1;
        totalAmount = roundCurrency(totalAmount + expense.amount);
      });

      this.expensesByDate = nextExpensesByDate;
      this.persistState();

      return {
        importedCount,
        skippedCount,
        dateCount: importedDates.size,
        totalAmount
      };
    },
    ingestNativePayment(payload: NativePaymentPayload) {
      if (!Number.isFinite(payload.amount) || payload.amount <= 0) {
        return "";
      }

      if (payload.draftId && this.ledgerDrafts[payload.draftId]) {
        return payload.draftId;
      }

      if (payload.sourceKey) {
        const existing = Object.values(this.ledgerDrafts).find((draft) => draft.sourceKey === payload.sourceKey);
        if (existing) {
          return existing.id;
        }
      }

      const draft = createLedgerDraft(payload);
      this.ledgerDrafts = {
        ...this.ledgerDrafts,
        [draft.id]: draft
      };
      this.persistState();
      return draft.id;
    },
    scheduleLedgerDraft(draftId: string, remindAt: string) {
      const draft = this.ledgerDrafts[draftId];
      if (!draft || !dayjs(remindAt).isValid()) {
        return false;
      }

      this.ledgerDrafts = {
        ...this.ledgerDrafts,
        [draftId]: {
          ...draft,
          remindAt: dayjs(remindAt).toISOString(),
          status: "scheduled",
          updatedAt: new Date().toISOString()
        }
      };
      this.persistState();
      return true;
    },
    markLedgerDraftPending(draftId: string) {
      const draft = this.ledgerDrafts[draftId];
      if (!draft) {
        return;
      }

      this.ledgerDrafts = {
        ...this.ledgerDrafts,
        [draftId]: {
          ...draft,
          remindAt: undefined,
          status: "pending",
          updatedAt: new Date().toISOString()
        }
      };
      this.persistState();
    },
    dismissLedgerDraft(draftId: string) {
      const draft = this.ledgerDrafts[draftId];
      if (!draft) {
        return;
      }

      this.ledgerDrafts = {
        ...this.ledgerDrafts,
        [draftId]: {
          ...draft,
          status: "dismissed",
          updatedAt: new Date().toISOString()
        }
      };
      this.persistState();
    },
    completeLedgerDraft(draftId: string, input: ExpenseInput) {
      const draft = this.ledgerDrafts[draftId];
      if (!draft) {
        return false;
      }

      const targetDate = input.date ?? draft.defaultDate;
      const merchant = input.merchant.trim() || draft.merchant.trim() || WX_DEFAULT_MERCHANT;
      const amount = Number.isFinite(input.amount) && input.amount > 0 ? input.amount : draft.amount;

      const success = this.addExpense(targetDate, {
        ...input,
        amount,
        merchant,
        date: targetDate,
        occurredAt: draft.occurredAt,
        source: draft.source
      });

      if (!success) {
        return false;
      }

      this.ledgerDrafts = {
        ...this.ledgerDrafts,
        [draftId]: {
          ...draft,
          merchant,
          note: input.note?.trim() ?? draft.note,
          defaultDate: targetDate,
          status: "completed",
          remindAt: undefined,
          updatedAt: new Date().toISOString()
        }
      };
      this.persistState();
      return true;
    },
    updateLedgerDraftDraftData(draftId: string, payload: Partial<Pick<LedgerDraft, "merchant" | "note" | "defaultDate">>) {
      const draft = this.ledgerDrafts[draftId];
      if (!draft) {
        return;
      }

      this.ledgerDrafts = {
        ...this.ledgerDrafts,
        [draftId]: {
          ...draft,
          merchant: payload.merchant?.trim() ?? draft.merchant,
          note: payload.note?.trim() ?? draft.note,
          defaultDate: payload.defaultDate ?? draft.defaultDate,
          updatedAt: new Date().toISOString()
        }
      };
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
    getDateExpenses(date: ISODate) {
      return sortExpensesForDisplay(this.expensesByDate[date] ?? []);
    },
    getDateExpenseSummary(date: ISODate) {
      return calculateExpenseSummary(this.expensesByDate[date] ?? []);
    },
    getWeekExpenseSummary(date: ISODate) {
      return calculateExpenseSummary(collectRangeExpenses(this.expensesByDate, startOfWeek(date), endOfWeek(date)));
    },
    getMonthExpenseSummary(date: ISODate) {
      return calculateExpenseSummary(collectRangeExpenses(this.expensesByDate, startOfMonth(date), endOfMonth(date)));
    },
    getLedgerDraft(draftId: string) {
      return this.ledgerDrafts[draftId] ?? null;
    },
    clearInvalidDates() {
      const cleanedTasks = Object.entries(this.tasksByDate).filter(([dateKey]) => dayjs(dateKey).isValid());
      const cleanedExpenses = Object.entries(this.expensesByDate).filter(([dateKey]) => dayjs(dateKey).isValid());
      this.tasksByDate = Object.fromEntries(cleanedTasks);
      this.expensesByDate = Object.fromEntries(cleanedExpenses);
      this.persistState();
    }
  }
});
