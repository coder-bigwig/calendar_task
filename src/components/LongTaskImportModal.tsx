import dayjs from "dayjs";
import React, { useEffect, useMemo, useState } from "react";
import { Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { MonthCalendar } from "./MonthCalendar";

type LongTaskImportModalProps = {
  visible: boolean;
  onClose: () => void;
  onSubmit: (title: string, dates: string[]) => void;
  markedDates: Set<string>;
};

export function LongTaskImportModal({ visible, onClose, onSubmit, markedDates }: LongTaskImportModalProps) {
  const [title, setTitle] = useState("");
  const [month, setMonth] = useState(dayjs());
  const [selectedDates, setSelectedDates] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!visible) return;
    setTitle("");
    setMonth(dayjs());
    setSelectedDates(new Set());
  }, [visible]);

  const selectedCount = useMemo(() => selectedDates.size, [selectedDates]);
  const selectedDateList = useMemo(() => [...selectedDates].sort(), [selectedDates]);

  const toggleDate = (dateKey: string) => {
    setSelectedDates((prev) => {
      const next = new Set(prev);
      if (next.has(dateKey)) next.delete(dateKey);
      else next.add(dateKey);
      return next;
    });
  };

  const submit = () => {
    const safeTitle = title.trim();
    if (!safeTitle || selectedDateList.length === 0) return;
    onSubmit(safeTitle, selectedDateList);
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.sheet}>
          <Text style={styles.title}>Create Long Task</Text>
          <TextInput
            value={title}
            onChangeText={setTitle}
            placeholder="Task title"
            placeholderTextColor="#8AA0B9"
            style={styles.input}
          />
          <Text style={styles.helper}>Select dates to import ({selectedCount})</Text>
          <MonthCalendar
            month={month}
            selectedDate={month.format("YYYY-MM-DD")}
            onChangeMonth={setMonth}
            onSelectDate={() => undefined}
            markedDates={markedDates}
            multiSelectedDates={selectedDates}
            onToggleMultiDate={toggleDate}
          />

          <ScrollView style={styles.dateList} contentContainerStyle={{ paddingBottom: 6 }}>
            {selectedDateList.length === 0 ? (
              <Text style={styles.empty}>No date selected</Text>
            ) : (
              selectedDateList.map((date) => (
                <View style={styles.dateChip} key={date}>
                  <Text style={styles.dateChipText}>{date}</Text>
                </View>
              ))
            )}
          </ScrollView>

          <View style={styles.actions}>
            <Pressable onPress={onClose} style={[styles.btn, styles.secondary]}>
              <Text style={styles.secondaryText}>Cancel</Text>
            </Pressable>
            <Pressable onPress={submit} style={[styles.btn, styles.primary]}>
              <Text style={styles.primaryText}>Import</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(12,23,40,0.35)",
    justifyContent: "flex-end"
  },
  sheet: {
    backgroundColor: "#FDFEFF",
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    maxHeight: "92%",
    padding: 14,
    paddingBottom: 18
  },
  title: {
    fontSize: 17,
    fontWeight: "700",
    color: "#102A45",
    marginBottom: 10
  },
  input: {
    borderWidth: 1,
    borderColor: "#D9E4F0",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: "#18314D",
    fontSize: 15
  },
  helper: {
    marginTop: 10,
    marginBottom: 8,
    color: "#436180",
    fontWeight: "600",
    fontSize: 12
  },
  dateList: {
    marginTop: 10,
    maxHeight: 78
  },
  empty: {
    color: "#8398AE",
    fontSize: 12
  },
  dateChip: {
    alignSelf: "flex-start",
    marginRight: 8,
    marginBottom: 8,
    backgroundColor: "#EAF1FA",
    borderRadius: 16,
    paddingVertical: 5,
    paddingHorizontal: 10
  },
  dateChipText: {
    fontSize: 12,
    color: "#2A4E73",
    fontWeight: "600"
  },
  actions: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 8,
    gap: 10
  },
  btn: {
    flex: 1,
    borderRadius: 11,
    paddingVertical: 10,
    alignItems: "center"
  },
  secondary: {
    backgroundColor: "#EDF3FB"
  },
  primary: {
    backgroundColor: "#2D6BAC"
  },
  secondaryText: {
    color: "#2F4B69",
    fontWeight: "600"
  },
  primaryText: {
    color: "#FFFFFF",
    fontWeight: "700"
  }
});
