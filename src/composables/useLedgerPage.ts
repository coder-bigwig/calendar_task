import dayjs, { type Dayjs } from "dayjs";
import { computed, ref } from "vue";
import { onLoad } from "@dcloudio/uni-app";
import { storeToRefs } from "pinia";
import { usePermissionGuide } from "@/composables/usePermissionGuide";
import { useTaskStore } from "@/stores/task";
import type { ExpenseRecord, ISODate, LedgerDraft } from "@/types/task";
import { toDateKey } from "@/utils/date";
import { cancelNativeLedgerReminder, scheduleNativeLedgerReminder } from "@/utils/nativeBridge";

type ExpenseFormValue = {
  amount: number;
  merchant: string;
  note: string;
  date: ISODate;
};

const toLocalReminderParts = (value: string) => {
  const target = dayjs(value);
  return {
    date: target.format("YYYY-MM-DD"),
    time: target.format("HH:mm")
  };
};

export function useLedgerPage() {
  const taskStore = useTaskStore();
  const { markedExpenseDates, activeLedgerDrafts } = storeToRefs(taskStore);
  const { status: permissionStatus, allReady: allPermissionsReady, refreshStatus: refreshPermissionStatus } = usePermissionGuide();

  const today = toDateKey(new Date());
  const selectedDate = ref<ISODate>(today);
  const month = ref<Dayjs>(dayjs(today));
  const createVisible = ref(false);
  const editVisible = ref(false);
  const importVisible = ref(false);
  const jumpVisible = ref(false);
  const draftActionVisible = ref(false);
  const draftEditorVisible = ref(false);
  const reminderVisible = ref(false);
  const editingExpense = ref<ExpenseRecord | null>(null);
  const activeDraftId = ref("");
  const reminderSeed = ref(toLocalReminderParts(dayjs().add(1, "hour").startOf("hour").toISOString()));

  const selectedDateExpenses = computed(() => taskStore.getDateExpenses(selectedDate.value));
  const selectedDateSummary = computed(() => taskStore.getDateExpenseSummary(selectedDate.value));
  const activeDraft = computed<LedgerDraft | null>(() =>
    activeDraftId.value ? taskStore.getLedgerDraft(activeDraftId.value) : null
  );

  const expenseInitialValue = computed(() => {
    if (editingExpense.value) {
      return {
        amount: editingExpense.value.amount,
        merchant: editingExpense.value.merchant,
        note: editingExpense.value.note,
        date: editingExpense.value.date,
        occurredAt: editingExpense.value.occurredAt
      };
    }

    return undefined;
  });

  const draftExpenseInitialValue = computed(() => {
    if (!activeDraft.value) {
      return undefined;
    }

    return {
      amount: activeDraft.value.amount,
      merchant: activeDraft.value.merchant || "微信支付",
      note: activeDraft.value.note,
      date: activeDraft.value.defaultDate,
      occurredAt: activeDraft.value.occurredAt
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
      content: `Delete ${expense.merchant} · ¥${expense.amount.toFixed(2)}?`,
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

  const showDraftAction = (draftId: string) => {
    if (!draftId || !taskStore.getLedgerDraft(draftId)) {
      return;
    }

    activeDraftId.value = draftId;
    const draft = taskStore.getLedgerDraft(draftId);
    if (draft?.remindAt) {
      reminderSeed.value = toLocalReminderParts(draft.remindAt);
    }
    draftActionVisible.value = true;
  };

  const closeDraftAction = () => {
    draftActionVisible.value = false;
  };

  const openDraftEditor = () => {
    draftActionVisible.value = false;
    draftEditorVisible.value = true;
    if (activeDraft.value) {
      selectDate(activeDraft.value.defaultDate);
    }
  };

  const submitDraftExpense = (payload: ExpenseFormValue) => {
    if (!activeDraft.value) {
      return;
    }

    if (taskStore.completeLedgerDraft(activeDraft.value.id, payload)) {
      activeDraftId.value = "";
      draftActionVisible.value = false;
      draftEditorVisible.value = false;
      reminderVisible.value = false;
      cancelNativeLedgerReminder(activeDraft.value.id);
      selectDate(payload.date);
      uni.showToast({
        title: "Saved",
        icon: "success"
      });
    }
  };

  const openReminder = () => {
    const draft = activeDraft.value;
    if (!draft) {
      return;
    }

    reminderSeed.value = toLocalReminderParts(draft.remindAt ?? dayjs().add(1, "hour").startOf("hour").toISOString());
    draftActionVisible.value = false;
    reminderVisible.value = true;
  };

  const closeReminder = () => {
    reminderVisible.value = false;
  };

  const submitReminder = (payload: { date: string; time: string }) => {
    const draft = activeDraft.value;
    if (!draft) {
      return;
    }

    const remindAt = dayjs(`${payload.date} ${payload.time}`).toISOString();
    if (!taskStore.scheduleLedgerDraft(draft.id, remindAt)) {
      return;
    }

    scheduleNativeLedgerReminder({
      draftId: draft.id,
      amount: draft.amount,
      occurredAt: draft.occurredAt,
      remindAt
    });

    reminderVisible.value = false;
    uni.showToast({
      title: "Reminder scheduled",
      icon: "none"
    });
  };

  const dismissDraft = () => {
    if (!activeDraft.value) {
      return;
    }

    taskStore.dismissLedgerDraft(activeDraft.value.id);
    cancelNativeLedgerReminder(activeDraft.value.id);
    activeDraftId.value = "";
    draftActionVisible.value = false;
    reminderVisible.value = false;
  };

  const handleDraftQuery = (draftId?: string) => {
    if (!draftId) {
      return;
    }

    showDraftAction(draftId);
  };

  onLoad((query) => {
    const draftId = query && typeof query.draftId === "string" ? query.draftId : "";
    handleDraftQuery(draftId);
    refreshPermissionStatus();
  });

  return {
    markedDates: markedExpenseDates,
    activeLedgerDrafts,
    permissionStatus,
    allPermissionsReady,
    month,
    selectedDate,
    selectedDateExpenses,
    selectedDateSummary,
    createVisible,
    editVisible,
    importVisible,
    jumpVisible,
    draftActionVisible,
    draftEditorVisible,
    reminderVisible,
    editingExpense,
    activeDraft,
    expenseInitialValue,
    draftExpenseInitialValue,
    reminderSeed,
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
    showDraftAction,
    closeDraftAction,
    openDraftEditor,
    closeDraftEditor: () => {
      draftEditorVisible.value = false;
    },
    submitDraftExpense,
    openReminder,
    closeReminder,
    submitReminder,
    dismissDraft,
    handleDraftQuery,
    openImport: () => {
      importVisible.value = true;
    },
    closeImport: () => {
      importVisible.value = false;
    },
    closeCreate: () => {
      createVisible.value = false;
    },
    openPermissionGuide: () => {
      uni.navigateTo({
        url: "/pages/permissions/index"
      });
    }
  };
}
