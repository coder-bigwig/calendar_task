import dayjs, { type Dayjs } from "dayjs";
import { computed, ref } from "vue";
import { storeToRefs } from "pinia";
import { useTaskStore } from "@/stores/task";
import type { ISODate, Task } from "@/types/task";
import { toDateKey } from "@/utils/date";

export function useHomeTaskPage() {
  const taskStore = useTaskStore();
  const { markedTaskDates, pendingLedgerDraftCount } = storeToRefs(taskStore);

  const today = toDateKey(new Date());
  const selectedDate = ref<ISODate>(today);
  const month = ref<Dayjs>(dayjs(today));
  const createVisible = ref(false);
  const editVisible = ref(false);
  const longTaskVisible = ref(false);
  const jumpVisible = ref(false);
  const editingTask = ref<Task | null>(null);

  const selectedDateTasks = computed(() => taskStore.getDateTasks(selectedDate.value));
  const completedCount = computed(() => selectedDateTasks.value.filter((task) => task.isCompleted).length);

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
    createVisible.value = true;
  };

  const openEdit = (task: Task) => {
    editingTask.value = task;
    editVisible.value = true;
  };

  const closeEdit = () => {
    editVisible.value = false;
    editingTask.value = null;
  };

  const submitCreate = (title: string) => {
    taskStore.addTask(selectedDate.value, title);
    createVisible.value = false;
  };

  const submitEdit = (title: string) => {
    if (!editingTask.value) {
      return;
    }

    taskStore.updateTaskTitle(editingTask.value.date, editingTask.value.id, title);
    closeEdit();
  };

  const submitLongTask = (title: string, dates: ISODate[]) => {
    taskStore.createLongTaskAndImport(title, dates);
    longTaskVisible.value = false;
  };

  const deleteTask = (task: Task) => {
    uni.showModal({
      title: "Delete task",
      content: `Delete "${task.title}"?`,
      confirmColor: "#B14141",
      success: ({ confirm }) => {
        if (!confirm) {
          return;
        }

        taskStore.deleteTask(task.date, task.id);
        if (editingTask.value?.id === task.id) {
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
    markedDates: markedTaskDates,
    pendingLedgerDraftCount,
    month,
    selectedDate,
    selectedDateTasks,
    completedCount,
    createVisible,
    editVisible,
    longTaskVisible,
    jumpVisible,
    editingTask,
    selectDate,
    changeMonth,
    goToday,
    openCreate,
    openEdit,
    closeEdit,
    submitCreate,
    submitEdit,
    submitLongTask,
    deleteTask,
    submitJump,
    toggleTask: (date: ISODate, taskId: string) => taskStore.toggleTask(date, taskId)
  };
}
