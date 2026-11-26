import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { calculateStreaks, formatStreak } from "../utils/streak";
import { getTodayDateString } from "../utils/date";
import { THEME } from "../theme";

export default function CompactHabitCard({
  habit,
  selectedDate,
  onToggleDate,
  onPress,
}) {
  const todayStr = getTodayDateString();
  const activeDate = selectedDate || todayStr;
  const isDoneOnDate = Boolean(habit.history && habit.history[activeDate]);
  const { currentStreak, unit } = calculateStreaks(
    habit.history || {},
    habit.frequency
  );

  const streakLabel = formatStreak(currentStreak, unit, false);

  return (
    <View style={styles.card}>
      <TouchableOpacity
        style={styles.leftCol}
        onPress={() => onPress && onPress(habit)}
        activeOpacity={0.85}
        accessibilityRole="button"
        accessibilityLabel={`View details for ${habit.name}`}
      >
        <Text style={styles.habitName} numberOfLines={1}>
          {habit.name}
        </Text>
        <Text style={styles.streakText}>
          Streak : <Text style={styles.streakValue}>{streakLabel}</Text>
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.checkOuterRing}
        onPress={() => onToggleDate(habit.id, activeDate)}
        activeOpacity={0.7}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        accessibilityLabel={`Mark ${habit.name} for ${activeDate}`}
      >
        <View
          style={[
            styles.checkInnerCircle,
            isDoneOnDate && styles.checkInnerCircleDone,
          ]}
        />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: THEME.cardBg,
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginBottom: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  leftCol: {
    flex: 1,
    paddingRight: 12,
  },
  habitName: {
    fontFamily: THEME.fontFamily,
    fontSize: 19,
    fontWeight: "bold",
    color: THEME.bg,
    letterSpacing: 0.4,
  },
  streakText: {
    fontFamily: THEME.fontFamily,
    fontSize: 13,
    color: THEME.bg,
    marginTop: 4,
  },
  streakValue: {
    color: THEME.accent,
    fontWeight: "bold",
  },
  checkOuterRing: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: THEME.bg,
    alignItems: "center",
    justifyContent: "center",
  },
  checkInnerCircle: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 1.5,
    borderColor: THEME.accent,
    backgroundColor: "transparent",
  },
  checkInnerCircleDone: {
    backgroundColor: THEME.accent,
  },
});
