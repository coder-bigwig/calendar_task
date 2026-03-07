import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Task } from "../types/task";

type TaskItemProps = {
  task: Task;
  onToggle: () => void;
  onPressTask: () => void;
};

export function TaskItem({ task, onToggle, onPressTask }: TaskItemProps) {
  return (
    <View style={[styles.row, task.isCompleted && styles.rowDone]}>
      <Pressable style={[styles.square, task.isCompleted && styles.squareDone]} onPress={onToggle}>
        {task.isCompleted ? <Ionicons name="checkmark" size={15} color="#FFFFFF" /> : null}
      </Pressable>
      <Pressable style={styles.titleWrap} onPress={onPressTask}>
        <Text style={[styles.title, task.isCompleted && styles.titleDone]}>{task.title}</Text>
        {task.isFromLongTask ? <Text style={styles.tag}>Long Task</Text> : null}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFFEE",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#D9E6F7",
    paddingHorizontal: 12,
    paddingVertical: 12,
    marginBottom: 10,
    shadowColor: "#14385F",
    shadowOpacity: 0.07,
    shadowRadius: 9,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2
  },
  rowDone: {
    backgroundColor: "#F1F5FA"
  },
  square: {
    width: 25,
    height: 25,
    borderRadius: 7,
    borderWidth: 2,
    borderColor: "#85A1BE",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12
  },
  squareDone: {
    backgroundColor: "#4A79AD",
    borderColor: "#4A79AD"
  },
  titleWrap: {
    flex: 1
  },
  title: {
    color: "#173252",
    fontSize: 15,
    fontWeight: "700"
  },
  titleDone: {
    color: "#768A9F",
    textDecorationLine: "line-through"
  },
  tag: {
    marginTop: 4,
    color: "#3E6D9F",
    fontSize: 11,
    fontWeight: "700"
  }
});
