import { Ionicons } from "@expo/vector-icons";
import { StatusBar } from "expo-status-bar";
import React, { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { HomeScreen } from "./src/screens/HomeScreen";
import { StatsScreen } from "./src/screens/StatsScreen";

export default function App() {
  const [tab, setTab] = useState<"home" | "stats">("home");

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      <View style={styles.content}>{tab === "home" ? <HomeScreen /> : <StatsScreen />}</View>
      <View style={styles.tabDock}>
        <Pressable style={[styles.tabItem, tab === "home" && styles.tabItemActive]} onPress={() => setTab("home")}>
          <Ionicons
            name="calendar-outline"
            size={20}
            color={tab === "home" ? "#2A6CAD" : "#7E93A8"}
          />
          <Text style={[styles.tabLabel, tab === "home" && styles.tabLabelActive]}>Home</Text>
        </Pressable>
        <Pressable style={[styles.tabItem, tab === "stats" && styles.tabItemActive]} onPress={() => setTab("stats")}>
          <Ionicons
            name="stats-chart-outline"
            size={20}
            color={tab === "stats" ? "#2A6CAD" : "#7E93A8"}
          />
          <Text style={[styles.tabLabel, tab === "stats" && styles.tabLabelActive]}>Stats</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#EEF4FF"
  },
  content: {
    flex: 1
  },
  tabDock: {
    height: 78,
    flexDirection: "row",
    paddingHorizontal: 12,
    paddingTop: 8,
    paddingBottom: 10,
    borderTopWidth: 1,
    borderTopColor: "#D8E3F2",
    backgroundColor: "#F6FAFF"
  },
  tabItem: {
    flex: 1,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    marginHorizontal: 4
  },
  tabItemActive: {
    backgroundColor: "#E3EEFC"
  },
  tabLabel: {
    marginTop: 3,
    fontSize: 12,
    fontWeight: "700",
    color: "#7E93A8"
  },
  tabLabelActive: {
    color: "#2A6CAD"
  }
});
