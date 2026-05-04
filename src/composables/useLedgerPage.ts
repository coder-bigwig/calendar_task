import dayjs, { type Dayjs } from "dayjs";
import { computed, ref } from "vue";
import { useTaskStore } from "@/stores/task";
import type { ExpenseRecord, ISODate } from "@/types/task";
import { toDateKey } from "@/utils/date";

type ExpenseFormValue = {
  amount: number;
  merchant: string;
  note: string;
  date: ISODate;
};

export function useLedgerPage() {
  const taskStore = useTaskStore();

  const today = toDateKey(new Date());
  const selectedDate = ref<ISODate>(today);
  const month = ref<Dayjs>(dayjs(today));
  const createVisible = ref(false);
  const editVisible = ref(false);
  const importVisible = ref(false);
  const jumpVisible = ref(false);
  const editingExpense = ref<ExpenseRecord | null>(null);

  const markedDates = computed(() => taskStore.markedExpenseDates);
  const selectedDateExpenses = computed(() => taskStore.getDateExpenses(selectedDate.value));
  const selectedDateSummary = computed(() => taskStore.getDateExpenseSummary(selectedDate.value));

  const expenseInitialValue = computed(() => {
    if (!editingExpense.value) {
      return undefined;
    }

    return {
      amount: editingExpense.value.amount,
      merchant: editingExpense.value.merchant,
      note: editingExpense.value.note,
      date: editingExpense.value.date,
      occurredAt: editingExpense.value.occurredAt
    };
  });

  const selectDate = (dateKey: ISODate) => {
    selectedDate.value = dateKey;
    month.value = dayjs(dateKey);
  };

  const changeMonth = (nextMonth: Dayjs) => {
    month.value = nextMonth;
    const currentDay = dayjs(selectedDate.value).date();
    const targetDay = Math.min(currentDay, nextMonth.daysInMonth());
    selectedDate.value = nextMonth.date(targetDay).format("YYYY-MM-DD");
  };

  const goToday = () => {
    const dateKey = toDateKey(new Date());
    selectedDate.value = dateKey;
    month.value = dayjs(dateKey);
  };

  const openCreate = () => {
    editingExpense.value = null;
    createVisible.value = true;
  };

  const openEdit = (expense: ExpenseRecord) => {
    editingExpense.value = expense;
    editVisible.value = true;
  };

  const closeEdit = () => {
    editVisible.value = false;
    editingExpense.value = null;
  };

  const submitCreate = (payload: ExpenseFormValue) => {
    if (taskStore.addExpense(payload.date, payload)) {
      createVisible.value = false;
    }
  };

  const submitEdit = (payload: ExpenseFormValue) => {
    if (!editingExpense.value) {
      return;
    }

    if (taskStore.updateExpense(editingExpense.value.date, editingExpense.value.id, payload)) {
      closeEdit();
      if (payload.date !== selectedDate.value) {
        selectDate(payload.date);
      }
    }
  };

  const submitWechatImport = (value: string) => {
    try {
      const result = taskStore.importWechatCsvText(value);
      importVisible.value = false;
      uni.showModal({
        title: "Import Complete",
        content:
          result.importedCount > 0
            ? `Imported ${result.importedCount} payments, total ¥${result.totalAmount.toFixed(2)}. Skipped ${result.skippedCount} rows.`
            : "No new expense record was imported. Check whether the CSV contains expense rows.",
        showCancel: false
      });
    } catch (error) {
      uni.showModal({
        title: "Import Failed",
        content: error instanceof Error ? error.message : "Unable to parse the WeChat CSV content.",
        showCancel: false
      });
    }
  };

  const deleteExpense = (expense: ExpenseRecord) => {
    uni.showModal({
      title: "Delete Expense",
      content: `Delete ${expense.merchant} / ¥${expense.amount.toFixed(2)}?`,
      confirmColor: "#B14141",
      success: ({ confirm }) => {
        if (!confirm) {
          return;
        }

        taskStore.deleteExpense(expense.date, expense.id);
        if (editingExpense.value?.id === expense.id) {
          closeEdit();
        }
      }
    });
  };

  const submitJump = (dateKey: ISODate) => {
    selectDate(dateKey);
    jumpVisible.value = false;
  };

  return {
    markedDates,
    month,
    selectedDate,
    selectedDateExpenses,
    selectedDateSummary,
    createVisible,
    editVisible,
    importVisible,
    jumpVisible,
    editingExpense,
    expenseInitialValue,
    selectDate,
    changeMonth,
    goToday,
    openCreate,
    openEdit,
    closeEdit,
    submitCreate,
    submitEdit,
    submitWechatImport,
    deleteExpense,
    submitJump,
    openImport: () => {
      importVisible.value = true;
    },
    closeImport: () => {
      importVisible.value = false;
    },
    closeCreate: () => {
      createVisible.value = false;
    }
  };
}
