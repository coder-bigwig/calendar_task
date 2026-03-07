import dayjs from "dayjs";
import React, { useMemo, useState } from "react";
import { ScrollView, StyleSheet, Text, View, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { DateJumpModal } from "../components/DateJumpModal";
import { LongTaskImportModal } from "../components/LongTaskImportModal";
import { MonthCalendar } from "../components/MonthCalendar";
import { TaskEditorModal } from "../components/TaskEditorModal";
import { TaskItem } from "../components/TaskItem";
import { sortTasksForDisplay, useTaskStore } from "../store/useTaskStore";
import { Task } from "../types/task";
import { toDateKey } from "../utils/date";

export function HomeScreen() {
  const today = toDateKey(new Date());
  const [selectedDate, setSelectedDate] = useState(today);
  const [month, setMonth] = useState(dayjs(today));
  const [createVisible, setCreateVisible] = useState(false);
  const [editVisible, setEditVisible] = useState(false);
  const [longTaskVisible, setLongTaskVisible] = useState(false);
  const [jumpVisible, setJumpVisible] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  const tasksByDate = useTaskStore((state) => state.tasksByDate);
  const addTask = useTaskStore((state) => state.addTask);
  const toggleTask = useTaskStore((state) => state.toggleTask);
  const updateTaskTitle = useTaskStore((state) => state.updateTaskTitle);
  const createLongTaskAndImport = useTaskStore((state) => state.createLongTaskAndImport);

  const markedDates = useMemo(
    () => new Set(Object.keys(tasksByDate).filter((key) => (tasksByDate[key] ?? []).length > 0)),
    [tasksByDate]
  );

  const selectedDateTasks = useMemo(
    () => sortTasksForDisplay(tasksByDate[selectedDate] ?? []),
    [tasksByDate, selectedDate]
  );
  const completedCount = selectedDateTasks.filter((task) => task.isCompleted).length;

  const onTapDate = (dateKey: string) => {
    setSelectedDate(dateKey);
    setMonth(dayjs(dateKey));
  };

  const onChangeMonth = (nextMonth: dayjs.Dayjs) => {
    setMonth(nextMonth);
    const currentDay = dayjs(selectedDate).date();
    const targetDay = Math.min(currentDay, nextMonth.daysInMonth());
    const nextDate = nextMonth.date(targetDay).format("YYYY-MM-DD");
    setSelectedDate(nextDate);
  };

  const goToday = () => {
    const dateKey = toDateKey(new Date());
    setSelectedDate(dateKey);
    setMonth(dayjs(dateKey));
  };

  const openEdit = (task: Task) => {
    setEditingTask(task);
    setEditVisible(true);
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.heroCard}>
          <View>
            <Text style={styles.pageTitle}>Calendar Tasks</Text>
            <Text style={styles.subTitle}>Focus on one day, finish what matters.</Text>
          </View>
          <View style={styles.heroBadge}>
            <Text style={styles.heroBadgeText}>{selectedDate}</Text>
          </View>
        </View>

        <MonthCalendar
          month={month}
          selectedDate={selectedDate}
          onChangeMonth={onChangeMonth}
          onSelectDate={onTapDate}
          markedDates={markedDates}
          onPressToday={goToday}
          onPressJump={() => setJumpVisible(true)}
        />

        <View style={styles.taskHeader}>
          <View>
            <Text style={styles.sectionTitle}>Tasks</Text>
            <View style={styles.statRow}>
              <View style={styles.statChip}>
                <Text style={styles.statChipText}>Total {selectedDateTasks.length}</Text>
              </View>
              <View style={styles.statChip}>
                <Text style={styles.statChipText}>Done {completedCount}</Text>
              </View>
            </View>
          </View>
          <View style={styles.quickActions}>
            <Pressable style={[styles.actionBtn, styles.secondaryBtn]} onPress={() => setLongTaskVisible(true)}>
              <Ionicons name="repeat-outline" size={13} color="#294D73" />
              <Text style={styles.secondaryBtnText}>Long</Text>
            </Pressable>
            <Pressable style={[styles.actionBtn, styles.primaryBtn]} onPress={() => setCreateVisible(true)}>
              <Ionicons name="add-outline" size={14} color="#FFFFFF" />
              <Text style={styles.primaryBtnText}>Add</Text>
            </Pressable>
          </View>
        </View>

        <View>
          {selectedDateTasks.length === 0 ? (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyText}>No task on this date.</Text>
            </View>
          ) : (
            selectedDateTasks.map((task) => (
              <TaskItem
                key={task.id}
                task={task}
                onToggle={() => toggleTask(selectedDate, task.id)}
                onPressTask={() => openEdit(task)}
              />
            ))
          )}
        </View>
      </ScrollView>

      <TaskEditorModal
        visible={createVisible}
        title={`Create task on ${selectedDate}`}
        submitText="Create"
        onClose={() => setCreateVisible(false)}
        onSubmit={(title) => {
          addTask(selectedDate, title);
          setCreateVisible(false);
        }}
      />

      <TaskEditorModal
        visible={editVisible}
        title="Edit task"
        submitText="Save"
        initialValue={editingTask?.title ?? ""}
        onClose={() => {
          setEditVisible(false);
          setEditingTask(null);
        }}
        onSubmit={(title) => {
          if (!editingTask) return;
          updateTaskTitle(editingTask.date, editingTask.id, title);
          setEditVisible(false);
          setEditingTask(null);
        }}
      />

      <LongTaskImportModal
        visible={longTaskVisible}
        markedDates={markedDates}
        onClose={() => setLongTaskVisible(false)}
        onSubmit={(title, dates) => {
          createLongTaskAndImport(title, dates);
          setLongTaskVisible(false);
        }}
      />

      <DateJumpModal
        visible={jumpVisible}
        initialValue={selectedDate}
        onClose={() => setJumpVisible(false)}
        onSubmit={(dateKey) => {
          onTapDate(dateKey);
          setJumpVisible(false);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#EEF4FF"
  },
  content: {
    padding: 14,
    paddingBottom: 28,
    gap: 12
  },
  heroCard: {
    borderRadius: 20,
    backgroundColor: "#DDEAFF",
    paddingHorizontal: 14,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: "#C9DCF6",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start"
  },
  pageTitle: {
    color: "#132746",
    fontSize: 24,
    fontWeight: "800"
  },
  subTitle: {
    marginTop: 4,
    color: "#4E6C8A",
    fontSize: 13
  },
  heroBadge: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: "#C6D8EF"
  },
  heroBadgeText: {
    color: "#274A70",
    fontSize: 11,
    fontWeight: "700"
  },
  taskHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end"
  },
  sectionTitle: {
    color: "#13243A",
    fontSize: 20,
    fontWeight: "800"
  },
  statRow: {
    marginTop: 6,
    flexDirection: "row",
    gap: 6
  },
  statChip: {
    borderRadius: 999,
    backgroundColor: "#DFEAFB",
    paddingHorizontal: 10,
    paddingVertical: 4
  },
  statChipText: {
    color: "#34597F",
    fontWeight: "700",
    fontSize: 11
  },
  quickActions: {
    flexDirection: "row",
    gap: 8
  },
  actionBtn: {
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    minWidth: 68,
    justifyContent: "center"
  },
  primaryBtn: {
    backgroundColor: "#2E6FB3",
    borderWidth: 1,
    borderColor: "#245F9F"
  },
  secondaryBtn: {
    backgroundColor: "#E6F0FD",
    borderWidth: 1,
    borderColor: "#CCE0F7"
  },
  primaryBtnText: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: 12
  },
  secondaryBtnText: {
    color: "#294D73",
    fontWeight: "700",
    fontSize: 12
  },
  emptyCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#DCE8F8",
    padding: 24
  },
  emptyText: {
    color: "#66809B",
    textAlign: "center",
    fontSize: 13
  }
});
