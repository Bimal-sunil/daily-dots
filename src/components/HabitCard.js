import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { calculateStreaks, formatStreak } from "../utils/streak";
import { getTodayDateString } from "../utils/date";
import { THEME } from "../theme";
import { formatFrequencyLabel } from "../utils/frequency";
import DotGrid from "./DotGrid";

export default function HabitCard({
  habit,
  selectedDate,
  onToggleDate,
  onEdit,
  onPress,
}) {
  const todayStr = getTodayDateString();
  const activeDate = selectedDate || todayStr;
  const isDoneOnDate = Boolean(habit.history && habit.history[activeDate]);
  const { currentStreak, bestStreak, unit } = calculateStreaks(
    habit.history || {},
    habit.frequency
  );

  return (
    <View style={styles.card}>
      <View style={styles.topRow}>
        {/* Selected date check-in button */}
        <TouchableOpacity
          style={[styles.checkButton, isDoneOnDate && styles.checkButtonDone]}
          onPress={() => onToggleDate(habit.id, activeDate)}
          activeOpacity={0.7}
          accessibilityLabel={`Mark ${habit.name} for ${activeDate}`}
        >
          <Text style={[styles.checkIcon, isDoneOnDate && styles.checkIconDone]}>
            {isDoneOnDate ? "●" : "○"}
          </Text>
        </TouchableOpacity>

        {/* Habit info (tapping opens details) */}
        <TouchableOpacity
          style={styles.titleContainer}
          onPress={() => onPress && onPress(habit)}
          activeOpacity={0.85}
          accessibilityRole="button"
          accessibilityLabel={`View details for ${habit.name}`}
        >
          <Text style={styles.habitName} numberOfLines={1}>
            {habit.name}
          </Text>
          <View style={styles.streakRow}>
            <Text style={styles.streakText}>
              CURR:{" "}
              <Text style={styles.streakValue}>
                {formatStreak(currentStreak, unit, true)}
              </Text>
            </Text>
            <Text style={styles.streakDivider}>|</Text>
            <Text style={styles.streakText}>
              BEST:{" "}
              <Text style={styles.streakValue}>
                {formatStreak(bestStreak, unit, true)}
              </Text>
            </Text>
          </View>
          <View style={styles.metaRow}>
            <Text style={styles.metaBadge}>
              {formatFrequencyLabel(habit.frequency)}
            </Text>
            {Boolean(habit.time) && (
              <Text style={styles.metaTime}>• {habit.time}</Text>
            )}
          </View>
          {Boolean(habit.description) && (
            <Text style={styles.descriptionText} numberOfLines={2}>
              {habit.description}
            </Text>
          )}
        </TouchableOpacity>

        {/* Action button */}
        <TouchableOpacity
          style={styles.editButton}
          onPress={() => onEdit(habit)}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Text style={styles.editButtonText}>EDIT</Text>
        </TouchableOpacity>
      </View>

      {/* Dot Matrix (tapping opens details) */}
      <TouchableOpacity
        onPress={() => onPress && onPress(habit)}
        activeOpacity={0.9}
        accessibilityRole="button"
        accessibilityLabel={`View calendar for ${habit.name}`}
      >
        <DotGrid history={habit.history || {}} createdAt={habit.createdAt} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: THEME.cardBg,
    borderRadius: 8,
    borderWidth: 2,
    padding: 16,
    marginBottom: 16,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  checkButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 2,
    borderColor: THEME.cardBorder,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
    backgroundColor: THEME.text,
  },
  checkButtonDone: {
    borderColor: THEME.accent,
    backgroundColor: THEME.accent,
  },
  checkIcon: {
    fontFamily: THEME.fontFamily,
    fontSize: 24,
    color: THEME.accent,
    lineHeight: 24,
  },
  checkIconDone: {
    color: THEME.bg,
  },
  titleContainer: {
    flex: 1,
  },
  habitName: {
    fontFamily: THEME.fontFamily,
    fontSize: THEME.type.h5,
    fontWeight: "bold",
    color: THEME.bg,
    letterSpacing: 0.5,
  },
  streakRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 4,
  },
  streakText: {
    fontFamily: THEME.fontFamily,
    fontSize: THEME.type.body,
    color: THEME.bg,
  },
  streakValue: {
    color: THEME.accent,
    fontWeight: "bold",
  },
  streakDivider: {
    marginHorizontal: 8,
    color: THEME.cardBorder,
    fontSize: THEME.type.body,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 6,
    marginTop: 4,
  },
  metaBadge: {
    fontFamily: THEME.fontFamily,
    fontSize: 11,
    color: THEME.accent,
    fontWeight: "bold",
    letterSpacing: 0.5,
  },
  metaTime: {
    fontFamily: THEME.fontFamily,
    fontSize: 11,
    color: THEME.bg,
    opacity: 0.85,
  },
  descriptionText: {
    fontFamily: THEME.fontFamily,
    fontSize: 12,
    color: THEME.bg,
    opacity: 0.72,
    marginTop: 4,
  },
  editButton: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 4,
    borderWidth: 1.5,
    borderColor: THEME.cardBorder,
    backgroundColor: THEME.bg,
  },
  editButtonText: {
    fontFamily: THEME.fontFamily,
    fontSize: THEME.type.body,
    color: THEME.text,
    fontWeight: "bold",
  },
});
