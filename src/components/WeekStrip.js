import React, { useMemo } from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { getCurrentWeekDays, getTodayDateString } from "../utils/date";
import { isHabitScheduledForDate } from "../utils/frequency";
import { THEME } from "../theme";
import ProgressRing from "./ProgressRing";

export default function WeekStrip({ selectedDate, onSelectDate, habits = [] }) {
  const weekDays = useMemo(() => getCurrentWeekDays(), []);
  const todayStr = getTodayDateString();
  const activeDate = selectedDate || todayStr;

  return (
    <View style={styles.container}>
      <View style={styles.daysRow}>
        {weekDays.map((day) => {
          const isSelected = activeDate === day.dateStr;
          const isToday = day.isToday;
          const isFuture = day.isFuture;

          const scheduledHabits = habits.filter((h) =>
            isHabitScheduledForDate(h, day.dateStr)
          );
          const totalHabits = scheduledHabits.length;
          const completedCount = isFuture
            ? 0
            : scheduledHabits.filter((h) =>
                Boolean(h.history && h.history[day.dateStr])
              ).length;

          const a11yLabel = `${day.dayShort} ${day.dayNumber}${isToday ? ", Today" : ""}${
            totalHabits > 0
              ? `, ${completedCount} of ${totalHabits} habits completed`
              : ""
          }`;

          return (
            <TouchableOpacity
              key={day.dateStr}
              style={[styles.dayItem, isFuture && styles.dayItemDisabled]}
              onPress={() => !isFuture && onSelectDate(day.dateStr)}
              disabled={isFuture}
              activeOpacity={0.7}
              accessibilityLabel={a11yLabel}
              accessibilityRole="button"
              accessibilityState={{ selected: isSelected, disabled: isFuture }}
            >
              {/* Circular date bubble with segmented progress ring */}
              <View style={styles.circleContainer}>
                <ProgressRing
                  size={42}
                  total={totalHabits}
                  completed={completedCount}
                  isSelected={isSelected}
                  isToday={isToday}
                />
                <Text style={styles.dayNumber}>
                  {day.dayNumber}
                </Text>
              </View>

              {/* Day text outside the circle on the bottom */}
              <Text
                style={[
                  styles.dayText,
                  isSelected && styles.dayTextSelected,
                  isToday && !isSelected && styles.dayTextToday,
                ]}
              >
                {day.dayShort}
              </Text>

              {/* Today indicator dot under text */}
              {isToday && <View style={styles.todayDot} />}
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 12,
    marginBottom: 4,
  },
  daysRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 6,
  },
  dayItem: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  dayItemDisabled: {
    opacity: 0.3,
  },
  circleContainer: {
    width: 42,
    height: 42,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  dayNumber: {
    fontFamily: THEME.fontFamily,
    fontSize: 16,
    fontWeight: "bold",
    color: THEME.text,
    textAlign: "center",
    width: "100%",
    includeFontPadding: false,
    textAlignVertical: "center",
  },
  dayNumberSelected: {
    color: THEME.bg, // #F5F5F5 light text
  },
  dayText: {
    fontFamily: THEME.fontFamily,
    fontSize: 11,
    color: THEME.text,
    fontWeight: "bold",
    letterSpacing: 0.5,
    marginTop: 6,
    textAlign: "center",
  },
  dayTextSelected: {
    color: THEME.accent, // #EE6C4D accent
  },
  dayTextToday: {
    color: THEME.accent,
  },
  todayDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    marginTop: 3,
    backgroundColor: THEME.accent,
  },
});
