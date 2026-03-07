import React, { useEffect, useState } from "react";
import { Modal, Pressable, StyleSheet, Text, TextInput, View } from "react-native";

type TaskEditorModalProps = {
  visible: boolean;
  title: string;
  submitText: string;
  initialValue?: string;
  onClose: () => void;
  onSubmit: (title: string) => void;
};

export function TaskEditorModal({
  visible,
  title,
  submitText,
  initialValue = "",
  onClose,
  onSubmit
}: TaskEditorModalProps) {
  const [value, setValue] = useState(initialValue);

  useEffect(() => {
    if (visible) setValue(initialValue);
  }, [initialValue, visible]);

  const submit = () => {
    const safeValue = value.trim();
    if (!safeValue) return;
    onSubmit(safeValue);
    setValue("");
  };

  return (
    <Modal animationType="slide" transparent visible={visible} onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.sheet}>
          <Text style={styles.title}>{title}</Text>
          <TextInput
            value={value}
            onChangeText={setValue}
            style={styles.input}
            placeholder="Task title"
            placeholderTextColor="#8AA0B9"
            autoFocus
          />
          <View style={styles.actions}>
            <Pressable onPress={onClose} style={[styles.btn, styles.secondary]}>
              <Text style={styles.secondaryText}>Cancel</Text>
            </Pressable>
            <Pressable onPress={submit} style={[styles.btn, styles.primary]}>
              <Text style={styles.primaryText}>{submitText}</Text>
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
    padding: 16,
    paddingBottom: 24
  },
  title: {
    color: "#13243A",
    fontSize: 17,
    fontWeight: "700",
    marginBottom: 12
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
  actions: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 14,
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
