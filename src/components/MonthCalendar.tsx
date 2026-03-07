import dayjs, { Dayjs } from "dayjs";
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { getMonthMatrix, toDateKey } from "../utils/date";

type MonthCalendarProps = {
  month: Dayjs;
  selectedDate: string;
  onChangeMonth: (next: Dayjs) => void;
  onSelectDate: (dateKey: string) => void;
  markedDates?: Set<string>;
  multiSelectedDates?: Set<string>;
  onToggleMultiDate?: (dateKey: string) => void;
  onPressToday?: () => void;
  onPressJump?: () => void;
};

const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function MonthCalendar({
  month,
  selectedDate,
  onChangeMonth,
  onSelectDate,
  markedDates,
  multiSelectedDates,
  onToggleMultiDate,
  onPressToday,
  onPressJump
}: MonthCalendarProps) {
  const weeks = getMonthMatrix(month);
  const todayKey = toDateKey(new Date());

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Pressable onPress={() => onChangeMonth(month.subtract(1, "month"))} style={styles.navBtn}>
          <Text style={styles.navText}>{"<"}</Text>
        </Pressable>
        <Text style={styles.monthText}>{month.format("MMMM YYYY")}</Text>
        <Pressable onPress={() => onChangeMonth(month.add(1, "month"))} style={styles.navBtn}>
          <Text style={styles.navText}>{">"}</Text>
        </Pressable>
      </View>
      {onPressToday || onPressJump ? (
        <View style={styles.quickRow}>
          {onPressToday ? (
            <Pressable onPress={onPressToday} style={styles.quickBtn}>
              <Text style={styles.quickText}>Today</Text>
            </Pressable>
          ) : null}
          {onPressJump ? (
            <Pressable onPress={onPressJump} style={styles.quickBtn}>
              <Text style={styles.quickText}>Jump</Text>
            </Pressable>
          ) : null}
        </View>
      ) : null}

      <View style={styles.weekRow}>
        {weekdays.map((d) => (
          <Text key={d} style={styles.weekday}>
            {d}
          </Text>
        ))}
      </View>

      {weeks.map((week, idx) => (
        <View key={`${month.valueOf()}_${idx}`} style={styles.weekRow}>
          {week.map((day) => {
            const key = toDateKey(day.toDate());
            const isSelected = key === selectedDate;
            const isToday = key === todayKey;
            const isInMonth = day.month() === month.month();
            const hasTask = markedDates?.has(key);
            const isMultiSelected = multiSelectedDates?.has(key);
            const active = onToggleMultiDate ? isMultiSelected : isSelected;

            return (
              <Pressable
                key={key}
                style={[styles.dayCell, active && styles.dayCellSelected, isToday && styles.dayCellToday]}
                onPress={() => {
                  if (onToggleMultiDate) {
                    onToggleMultiDate(key);
                    return;
                  }
                  onSelectDate(key);
                }}
              >
                <Text style={[styles.dayText, !isInMonth && styles.dayTextMuted, active && styles.dayTextActive]}>
                  {day.date()}
                </Text>
                {hasTask ? <View style={[styles.dot, active && styles.dotActive]} /> : <View style={styles.dotSpace} />}
              </Pressable>
            );
          })}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: "#D9E6F8",
    shadowColor: "#123963",
    shadowOpacity: 0.07,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10
  },
  navBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#ECF3FF",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#D7E6FA"
  },
  navText: {
    color: "#315E90",
    fontSize: 18,
    fontWeight: "700"
  },
  monthText: {
    fontSize: 18,
    color: "#1A3658",
    fontWeight: "700"
  },
  quickRow: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 8,
    marginBottom: 8
  },
  quickBtn: {
    backgroundColor: "#EDF4FF",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#D9E8FC",
    paddingHorizontal: 11,
    paddingVertical: 6
  },
  quickText: {
    color: "#2E5D8E",
    fontSize: 12,
    fontWeight: "700"
  },
  weekRow: {
    flexDirection: "row",
    marginBottom: 4
  },
  weekday: {
    flex: 1,
    textAlign: "center",
    color: "#69819C",
    fontSize: 12,
    fontWeight: "600"
  },
  dayCell: {
    flex: 1,
    alignItems: "center",
    borderRadius: 10,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: "transparent"
  },
  dayCellSelected: {
    backgroundColor: "#DCEBFF",
    borderColor: "#BFD5F3"
  },
  dayCellToday: {
    borderColor: "#D2E3FA"
  },
  dayText: {
    color: "#213B58",
    fontSize: 14,
    fontWeight: "700"
  },
  dayTextMuted: {
    color: "#A4B4C5"
  },
  dayTextActive: {
    color: "#0E4B8B"
  },
  dot: {
    marginTop: 4,
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#4C85C5"
  },
  dotActive: {
    backgroundColor: "#0E4B8B"
  },
  dotSpace: {
    width: 6,
    height: 6,
    marginTop: 4
  }
});
