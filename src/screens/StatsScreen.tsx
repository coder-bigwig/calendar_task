import dayjs from "dayjs";
import React, { useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { RateCard } from "../components/RateCard";
import { useTaskStore } from "../store/useTaskStore";
import { CompletionSummary, Task } from "../types/task";
import { toDateKey } from "../utils/date";

const makeSummary = (tasks: Task[]): CompletionSummary => {
  const total = tasks.length;
  const completed = tasks.filter((t) => t.isCompleted).length;
  const rate = total === 0 ? 0 : Math.round((completed / total) * 100);
  return { total, completed, rate };
};

const collectRange = (all: Record<string, Task[]>, start: dayjs.Dayjs, end: dayjs.Dayjs) => {
  const list: Task[] = [];
  let cursor = start.startOf("day");
  while (cursor.isBefore(end) || cursor.isSame(end, "day")) {
    list.push(...(all[cursor.format("YYYY-MM-DD")] ?? []));
    cursor = cursor.add(1, "day");
  }
  return list;
};

export function StatsScreen() {
  const tasksByDate = useTaskStore((state) => state.tasksByDate);
  const [anchorDate, setAnchorDate] = useState(toDateKey(new Date()));

  const summaries = useMemo(() => {
    const dayTasks = tasksByDate[anchorDate] ?? [];
    const weekTasks = collectRange(
      tasksByDate,
      dayjs(anchorDate).startOf("week"),
      dayjs(anchorDate).endOf("week")
    );
    const monthTasks = collectRange(
      tasksByDate,
      dayjs(anchorDate).startOf("month"),
      dayjs(anchorDate).endOf("month")
    );
    return {
      day: makeSummary(dayTasks),
      week: makeSummary(weekTasks),
      month: makeSummary(monthTasks)
    };
  }, [anchorDate, tasksByDate]);

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.heroCard}>
          <Text style={styles.pageTitle}>Completion Stats</Text>
          <Text style={styles.subTitle}>See your momentum at a glance.</Text>
        </View>

        <View style={styles.dateNav}>
          <Pressable onPress={() => setAnchorDate(dayjs(anchorDate).subtract(1, "day").format("YYYY-MM-DD"))}>
            <Text style={styles.dateNavBtn}>{"< Prev"}</Text>
          </Pressable>
          <Text style={styles.anchorDate}>{anchorDate}</Text>
          <Pressable onPress={() => setAnchorDate(dayjs(anchorDate).add(1, "day").format("YYYY-MM-DD"))}>
            <Text style={styles.dateNavBtn}>{"Next >"}</Text>
          </Pressable>
        </View>

        <RateCard title="Daily Completion Rate" summary={summaries.day} accentColor="#2E7BC2" />
        <RateCard title="Weekly Completion Rate" summary={summaries.week} accentColor="#3C9A72" />
        <RateCard title="Monthly Completion Rate" summary={summaries.month} accentColor="#D28B31" />
      </ScrollView>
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
    paddingBottom: 24,
    gap: 10
  },
  heroCard: {
    borderRadius: 20,
    backgroundColor: "#DDEAFF",
    paddingHorizontal: 14,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: "#C9DCF6"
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
  dateNav: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#DCE8F8",
    padding: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    shadowColor: "#123963",
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2
  },
  dateNavBtn: {
    color: "#2D649E",
    fontWeight: "700"
  },
  anchorDate: {
    color: "#173A60",
    fontWeight: "800"
  }
});
