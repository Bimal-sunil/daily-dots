import React from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import { THEME } from "../theme";
import { FREQUENCY_TYPES, WEEK_DAY_OPTIONS } from "../utils/frequency";

const MONTH_DAYS = Array.from({ length: 31 }, (_, i) => i + 1);

export default function HabitFormFields({
  name,
  onChangeName,
  description,
  onChangeDescription,
  time,
  onChangeTime,
  frequency,
  onChangeFrequency,
  onFocusField,
  onBlurField,
  onSubmitName,
  autoFocusName = false,
}) {
  const toggleWeekDay = (dayVal) => {
    const current = frequency.weekDays || [];
    const next = current.includes(dayVal)
      ? current.filter((d) => d !== dayVal)
      : [...current, dayVal];
    onChangeFrequency({ ...frequency, weekDays: next });
  };

  const toggleMonthDay = (dayNum) => {
    const current = frequency.monthDays || [];
    const next = current.includes(dayNum)
      ? current.filter((d) => d !== dayNum)
      : [...current, dayNum];
    onChangeFrequency({ ...frequency, monthDays: next });
  };

  const adjustPeriodCount = (delta) => {
    const maxCount = frequency.periodUnit === "month" ? 31 : 7;
    const next = Math.min(
      maxCount,
      Math.max(1, (frequency.periodCount || 1) + delta)
    );
    onChangeFrequency({ ...frequency, periodCount: next });
  };

  const setPeriodUnit = (unit) => {
    const maxCount = unit === "month" ? 31 : 7;
    const clampedCount = Math.min(maxCount, frequency.periodCount || 1);
    onChangeFrequency({
      ...frequency,
      periodUnit: unit,
      periodCount: clampedCount,
    });
  };

  return (
    <View>
      <Text style={styles.fieldLabel}>HABIT NAME</Text>
      <TextInput
        style={styles.input}
        placeholder="e.g. Morning stretch"
        placeholderTextColor="#888888"
        value={name}
        onChangeText={onChangeName}
        onFocus={onFocusField}
        onBlur={onBlurField}
        autoFocus={autoFocusName}
        onSubmitEditing={onSubmitName}
        returnKeyType="done"
      />

      <Text style={styles.fieldLabel}>DESCRIPTION (OPTIONAL)</Text>
      <TextInput
        style={[styles.input, styles.descriptionInput]}
        placeholder="e.g. 10 mins mobility after waking up"
        placeholderTextColor="#888888"
        value={description}
        onChangeText={onChangeDescription}
        onFocus={onFocusField}
        onBlur={onBlurField}
        multiline
        numberOfLines={2}
      />

      <Text style={styles.fieldLabel}>TIME (OPTIONAL)</Text>
      <TextInput
        style={styles.input}
        placeholder="e.g. 07:30 AM"
        placeholderTextColor="#888888"
        value={time}
        onChangeText={onChangeTime}
        onFocus={onFocusField}
        onBlur={onBlurField}
        returnKeyType="done"
      />

      <Text style={styles.fieldLabel}>FREQUENCY</Text>
      <View style={styles.freqTypeGrid}>
        {FREQUENCY_TYPES.map((item) => {
          const isActive = frequency.type === item.id;
          return (
            <TouchableOpacity
              key={item.id}
              style={[styles.freqTypeChip, isActive && styles.chipActive]}
              onPress={() => onChangeFrequency({ ...frequency, type: item.id })}
              activeOpacity={0.8}
            >
              <Text
                style={[styles.chipText, isActive && styles.chipTextActive]}
              >
                {item.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {frequency.type === "week_days" && (
        <View style={styles.subPickerBox}>
          <Text style={styles.subLabel}>SELECT DAYS OF WEEK</Text>
          <View style={styles.weekDaysRow}>
            {WEEK_DAY_OPTIONS.map((d) => {
              const selected = (frequency.weekDays || []).includes(d.value);
              return (
                <TouchableOpacity
                  key={d.value}
                  style={[styles.dayChip, selected && styles.chipActive]}
                  onPress={() => toggleWeekDay(d.value)}
                  activeOpacity={0.8}
                >
                  <Text
                    style={[
                      styles.dayChipText,
                      selected && styles.chipTextActive,
                    ]}
                  >
                    {d.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      )}

      {frequency.type === "month_days" && (
        <View style={styles.subPickerBox}>
          <Text style={styles.subLabel}>SELECT DAYS OF MONTH</Text>
          <View style={styles.monthGrid}>
            {MONTH_DAYS.map((dayNum) => {
              const selected = (frequency.monthDays || []).includes(dayNum);
              return (
                <TouchableOpacity
                  key={dayNum}
                  style={[styles.monthChip, selected && styles.chipActive]}
                  onPress={() => toggleMonthDay(dayNum)}
                  activeOpacity={0.8}
                >
                  <Text
                    style={[
                      styles.monthChipText,
                      selected && styles.chipTextActive,
                    ]}
                  >
                    {dayNum}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      )}

      {frequency.type === "period" && (
        <View style={styles.subPickerBox}>
          <Text style={styles.subLabel}>DAYS PER PERIOD</Text>
          <View style={styles.periodRow}>
            <View style={styles.stepper}>
              <TouchableOpacity
                style={styles.stepperBtn}
                onPress={() => adjustPeriodCount(-1)}
                activeOpacity={0.8}
              >
                <Text style={styles.stepperBtnText}>-</Text>
              </TouchableOpacity>
              <Text style={styles.stepperValue}>
                {frequency.periodCount || 1}
              </Text>
              <TouchableOpacity
                style={styles.stepperBtn}
                onPress={() => adjustPeriodCount(1)}
                activeOpacity={0.8}
              >
                <Text style={styles.stepperBtnText}>+</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.periodConnector}>DAYS /</Text>

            <View style={styles.unitToggle}>
              {["week", "month"].map((unit) => {
                const isActive = (frequency.periodUnit || "week") === unit;
                return (
                  <TouchableOpacity
                    key={unit}
                    style={[styles.unitBtn, isActive && styles.chipActive]}
                    onPress={() => setPeriodUnit(unit)}
                    activeOpacity={0.8}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        isActive && styles.chipTextActive,
                      ]}
                    >
                      {unit.toUpperCase()}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  fieldLabel: {
    fontFamily: THEME.fontFamily,
    fontSize: 12,
    color: THEME.bg,
    fontWeight: "bold",
    letterSpacing: 1,
    marginBottom: 6,
  },
  input: {
    fontFamily: THEME.fontFamily,
    fontSize: THEME.type.body,
    color: THEME.text,
    backgroundColor: THEME.bg,
    borderWidth: 1.5,
    borderColor: THEME.cardBorder,
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 14,
  },
  descriptionInput: {
    minHeight: 56,
    textAlignVertical: "top",
  },
  freqTypeGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 12,
  },
  freqTypeChip: {
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: "rgba(245, 245, 245, 0.35)",
    backgroundColor: "transparent",
  },
  chipActive: {
    backgroundColor: THEME.accent,
    borderColor: THEME.accent,
  },
  chipText: {
    fontFamily: THEME.fontFamily,
    fontSize: 12,
    color: THEME.bg,
    fontWeight: "bold",
  },
  dayChipText: {
    fontFamily: THEME.fontFamily,
    fontSize: 10,
    color: THEME.bg,
    fontWeight: "bold",
  },
  chipTextActive: {
    color: THEME.bg,
  },
  subPickerBox: {
    backgroundColor: "rgba(245, 245, 245, 0.06)",
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "rgba(245, 245, 245, 0.2)",
    padding: 10,
    marginBottom: 14,
  },
  subLabel: {
    fontFamily: THEME.fontFamily,
    fontSize: 11,
    color: THEME.bg,
    opacity: 0.75,
    letterSpacing: 0.8,
    marginBottom: 8,
  },
  weekDaysRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 4,
  },
  dayChip: {
    flex: 1,
    paddingVertical: 7,
    paddingHorizontal: 2,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: "rgba(245, 245, 245, 0.3)",
    alignItems: "center",
  },
  monthGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 5,
  },
  monthChip: {
    width: 32,
    height: 30,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: "rgba(245, 245, 245, 0.3)",
    alignItems: "center",
    justifyContent: "center",
  },
  monthChipText: {
    fontFamily: THEME.fontFamily,
    fontSize: 12,
    color: THEME.bg,
    fontWeight: "bold",
  },
  periodRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  stepper: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  stepperBtn: {
    width: 30,
    height: 30,
    borderRadius: 5,
    backgroundColor: THEME.bg,
    alignItems: "center",
    justifyContent: "center",
  },
  stepperBtnText: {
    fontFamily: THEME.fontFamily,
    fontSize: 16,
    color: THEME.text,
    fontWeight: "bold",
  },
  stepperValue: {
    fontFamily: THEME.fontFamily,
    fontSize: 16,
    color: THEME.bg,
    fontWeight: "bold",
    minWidth: 22,
    textAlign: "center",
  },
  periodConnector: {
    fontFamily: THEME.fontFamily,
    fontSize: 12,
    color: THEME.bg,
    opacity: 0.8,
  },
  unitToggle: {
    flexDirection: "row",
    gap: 6,
  },
  unitBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: "rgba(245, 245, 245, 0.3)",
  },
});
