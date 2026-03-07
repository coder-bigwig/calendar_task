import dayjs from "dayjs";
import React, { useEffect, useState } from "react";
import { Modal, Pressable, StyleSheet, Text, TextInput, View } from "react-native";

type DateJumpModalProps = {
  visible: boolean;
  initialValue: string;
  onClose: () => void;
  onSubmit: (dateKey: string) => void;
};

const isValidDateKey = (value: string) =>
  /^\d{4}-\d{2}-\d{2}$/.test(value) && dayjs(value).isValid() && dayjs(value).format("YYYY-MM-DD") === value;

export function DateJumpModal({ visible, initialValue, onClose, onSubmit }: DateJumpModalProps) {
  const [value, setValue] = useState(initialValue);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!visible) return;
    setValue(initialValue);
    setError("");
  }, [initialValue, visible]);

  const submit = () => {
    const safe = value.trim();
    if (!isValidDateKey(safe)) {
      setError("Use YYYY-MM-DD, e.g. 2026-03-07");
      return;
    }
    onSubmit(safe);
  };

  return (
    <Modal animationType="slide" transparent visible={visible} onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.sheet}>
          <Text style={styles.title}>Jump To Date</Text>
          <TextInput
            value={value}
            onChangeText={setValue}
            style={styles.input}
            placeholder="YYYY-MM-DD"
            placeholderTextColor="#8AA0B9"
            autoFocus
          />
          {error ? <Text style={styles.error}>{error}</Text> : null}
          <View style={styles.actions}>
            <Pressable onPress={onClose} style={[styles.btn, styles.secondary]}>
              <Text style={styles.secondaryText}>Cancel</Text>
            </Pressable>
            <Pressable onPress={submit} style={[styles.btn, styles.primary]}>
              <Text style={styles.primaryText}>Go</Text>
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
  error: {
    color: "#B14141",
    marginTop: 8,
    fontSize: 12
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
