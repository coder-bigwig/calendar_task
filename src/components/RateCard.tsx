import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { CompletionSummary } from "../types/task";

type RateCardProps = {
  title: string;
  summary: CompletionSummary;
  accentColor: string;
};

export function RateCard({ title, summary, accentColor }: RateCardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.row}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.percent}>{summary.rate}%</Text>
      </View>
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${summary.rate}%`, backgroundColor: accentColor }]} />
      </View>
      <Text style={styles.meta}>
        {summary.total === 0 ? "No tasks in this period" : `${summary.completed}/${summary.total} completed`}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: "#DCE8F8",
    marginBottom: 2,
    shadowColor: "#123963",
    shadowOpacity: 0.06,
    shadowRadius: 9,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8
  },
  title: {
    color: "#1C3D63",
    fontSize: 15,
    fontWeight: "700"
  },
  percent: {
    color: "#17314D",
    fontSize: 20,
    fontWeight: "800"
  },
  track: {
    height: 11,
    borderRadius: 9,
    backgroundColor: "#EAF1FB",
    overflow: "hidden"
  },
  fill: {
    height: "100%",
    borderRadius: 8
  },
  meta: {
    marginTop: 8,
    color: "#607991",
    fontSize: 12
  }
});
