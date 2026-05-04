import dayjs from "dayjs";
import { computed, ref } from "vue";
import { storeToRefs } from "pinia";
import { useTaskStore } from "@/stores/task";
import type { ISODate } from "@/types/task";
import { toDateKey } from "@/utils/date";

export function useStatsPage() {
  const taskStore = useTaskStore();
  const { pendingLedgerDraftCount } = storeToRefs(taskStore);
  const anchorDate = ref<ISODate>(toDateKey(new Date()));

  const taskSummaries = computed(() => ({
    day: taskStore.getDateTaskSummary(anchorDate.value),
    week: taskStore.getWeekTaskSummary(anchorDate.value),
    month: taskStore.getMonthTaskSummary(anchorDate.value)
  }));

  const expenseSummaries = computed(() => ({
    day: taskStore.getDateExpenseSummary(anchorDate.value),
    week: taskStore.getWeekExpenseSummary(anchorDate.value),
    month: taskStore.getMonthExpenseSummary(anchorDate.value)
  }));

  const spotlight = computed(() => ({
    pendingLedgerDraftCount: pendingLedgerDraftCount.value,
    todayTaskTotal: taskSummaries.value.day.total,
    todayTaskCompleted: taskSummaries.value.day.completed,
    todayExpenseAmount: expenseSummaries.value.day.totalAmount
  }));

  const shiftAnchorDate = (offset: number) => {
    anchorDate.value = dayjs(anchorDate.value).add(offset, "day").format("YYYY-MM-DD");
  };

  return {
    anchorDate,
    taskSummaries,
    expenseSummaries,
    spotlight,
    shiftAnchorDate
  };
}
