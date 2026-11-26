import React, { useState, useEffect, useMemo } from "react";
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  TouchableWithoutFeedback,
  ScrollView,
  Platform,
} from "react-native";
import { THEME } from "../theme";
import { getMonthCalendarDays } from "../utils/date";
import { calculateStreaks, formatStreak } from "../utils/streak";
import { formatFrequencyLabel } from "../utils/frequency";

const WEEK_HEADERS = ["S", "M", "T", "W", "T", "F", "S"];

export default function HabitDetailsModal({
  visible,
  habit,
  onClose,
  onToggleDate,
  onEdit,
}) {
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth();

  const [viewYear, setViewYear] = useState(currentYear);
  const [viewMonth, setViewMonth] = useState(currentMonth);

  useEffect(() => {
    if (visible) {
      const today = new Date();
      setViewYear(today.getFullYear());
      setViewMonth(today.getMonth());
    }
  }, [visible, habit?.id]);

  const calendarCells = useMemo(
    () => getMonthCalendarDays(viewYear, viewMonth),
    [viewYear, viewMonth]
  );

  // Pad trailing empty cells so the last row always has 7 columns
  const rows = useMemo(() => {
    const padded = [...calendarCells];
    while (padded.length % 7 !== 0) {
      padded.push(null);
    }
    const result = [];
    for (let i = 0; i < padded.length; i += 7) {
      result.push(padded.slice(i, i + 7));
    }
    return result;
  }, [calendarCells]);

  if (!habit) return null;

  const history = habit.history || {};
  const { currentStreak, bestStreak, unit } = calculateStreaks(
    history,
    habit.frequency
  );
  const totalCompleted = Object.values(history).filter(Boolean).length;

  const isCurrentMonth =
    viewYear === currentYear && viewMonth === currentMonth;

  const monthTitle = new Date(viewYear, viewMonth, 1)
    .toLocaleDateString(undefined, { month: "long", year: "numeric" })
    .toUpperCase();

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (isCurrentMonth) return;
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.overlay}>
          <TouchableWithoutFeedback>
            <View style={styles.modalCard}>
              <ScrollView
                bounces={false}
                showsVerticalScrollIndicator={false}
              >
                {/* Header */}
                <View style={styles.headerRow}>
                  <View style={styles.headerTextCol}>
                    <Text style={styles.habitName}>{habit.name}</Text>
                    <View style={styles.metaRow}>
                      <Text style={styles.metaBadge}>
                        {formatFrequencyLabel(habit.frequency)}
                      </Text>
                      {Boolean(habit.time) && (
                        <Text style={styles.metaTime}>• {habit.time}</Text>
                      )}
                    </View>
                  </View>

                  {onEdit && (
                    <TouchableOpacity
                      style={styles.editButton}
                      onPress={() => {
                        onClose();
                        onEdit(habit);
                      }}
                      activeOpacity={0.8}
                    >
                      <Text style={styles.editButtonText}>EDIT</Text>
                    </TouchableOpacity>
                  )}
                </View>

                {Boolean(habit.description) && (
                  <Text style={styles.descriptionText}>
                    {habit.description}
                  </Text>
                )}

                {/* Stats Row */}
                <View style={styles.statsRow}>
                  <View style={styles.statBox}>
                    <Text style={styles.statValue}>
                      {formatStreak(currentStreak, unit, true)}
                    </Text>
                    <Text style={styles.statLabel}>CURRENT</Text>
                  </View>
                  <View style={styles.statBox}>
                    <Text style={styles.statValue}>
                      {formatStreak(bestStreak, unit, true)}
                    </Text>
                    <Text style={styles.statLabel}>BEST</Text>
                  </View>
                  <View style={styles.statBox}>
                    <Text style={styles.statValue}>{totalCompleted}</Text>
                    <Text style={styles.statLabel}>TOTAL</Text>
                  </View>
                </View>

                {/* Calendar Section */}
                <View style={styles.calendarBox}>
                  <View style={styles.monthNavRow}>
                    <TouchableOpacity
                      style={styles.navBtn}
                      onPress={handlePrevMonth}
                      activeOpacity={0.7}
                      accessibilityLabel="Previous month"
                    >
                      <Text style={styles.navBtnText}>‹</Text>
                    </TouchableOpacity>

                    <Text style={styles.monthTitle}>{monthTitle}</Text>

                    <TouchableOpacity
                      style={[
                        styles.navBtn,
                        isCurrentMonth && styles.navBtnDisabled,
                      ]}
                      onPress={handleNextMonth}
                      disabled={isCurrentMonth}
                      activeOpacity={0.7}
                      accessibilityLabel="Next month"
                    >
                      <Text style={styles.navBtnText}>›</Text>
                    </TouchableOpacity>
                  </View>

                  {/* Day of week headers */}
                  <View style={styles.weekRow}>
                    {WEEK_HEADERS.map((letter, idx) => (
                      <View key={idx} style={styles.dayCellWrapper}>
                        <Text style={styles.weekHeaderText}>{letter}</Text>
                      </View>
                    ))}
                  </View>

                  {/* Day grid */}
                  {rows.map((row, rIdx) => (
                    <View key={rIdx} style={styles.weekRow}>
                      {row.map((cell, cIdx) => {
                        if (!cell) {
                          return (
                            <View key={`empty-${cIdx}`} style={styles.dayCellWrapper} />
                          );
                        }

                        const isDone = Boolean(history[cell.dateStr]);

                        return (
                          <View key={cell.dateStr} style={styles.dayCellWrapper}>
                            <TouchableOpacity
                              style={[
                                styles.dayCell,
                                isDone && styles.dayCellDone,
                                cell.isToday && !isDone && styles.dayCellToday,
                                cell.isFuture && styles.dayCellFuture,
                              ]}
                              onPress={() =>
                                !cell.isFuture &&
                                onToggleDate(habit.id, cell.dateStr)
                              }
                              disabled={cell.isFuture}
                              activeOpacity={0.7}
                              accessibilityLabel={`${cell.dateStr}, ${
                                isDone ? "completed" : "not completed"
                              }`}
                            >
                              <Text
                                style={[
                                  styles.dayCellText,
                                  isDone && styles.dayCellTextDone,
                                ]}
                              >
                                {cell.day}
                              </Text>
                            </TouchableOpacity>
                          </View>
                        );
                      })}
                    </View>
                  ))}

                  <Text style={styles.calendarHint}>
                    Tap any past day or today to mark or unmark completion.
                  </Text>
                </View>

                <TouchableOpacity
                  style={styles.closeButton}
                  onPress={onClose}
                  activeOpacity={0.8}
                >
                  <Text style={styles.closeButtonText}>CLOSE</Text>
                </TouchableOpacity>
              </ScrollView>
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(32, 32, 32, 0.65)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 16,
  },
  modalCard: {
    width: "100%",
    maxWidth: 420,
    maxHeight: "88%",
    backgroundColor: THEME.cardBg,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: THEME.cardBorder,
    padding: 20,
    ...Platform.select({
      web: {
        boxShadow: "0px 8px 28px rgba(0, 0, 0, 0.35)",
      },
      default: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.3,
        shadowRadius: 10,
        elevation: 10,
      },
    }),
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 12,
  },
  headerTextCol: {
    flex: 1,
  },
  habitName: {
    fontFamily: THEME.fontFamily,
    fontSize: THEME.type.h5,
    fontWeight: "bold",
    color: THEME.bg,
    letterSpacing: 0.5,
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
    fontSize: 12,
    color: THEME.accent,
    fontWeight: "bold",
    letterSpacing: 0.5,
  },
  metaTime: {
    fontFamily: THEME.fontFamily,
    fontSize: 12,
    color: THEME.bg,
    opacity: 0.85,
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
  descriptionText: {
    fontFamily: THEME.fontFamily,
    fontSize: 13,
    color: THEME.bg,
    opacity: 0.8,
    marginTop: 10,
    lineHeight: 18,
  },
  statsRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 14,
    marginBottom: 14,
  },
  statBox: {
    flex: 1,
    backgroundColor: "rgba(245, 245, 245, 0.06)",
    borderWidth: 1,
    borderColor: "rgba(245, 245, 245, 0.18)",
    borderRadius: 6,
    paddingVertical: 8,
    alignItems: "center",
  },
  statValue: {
    fontFamily: THEME.fontFamily,
    fontSize: 18,
    color: THEME.accent,
    fontWeight: "bold",
  },
  statLabel: {
    fontFamily: THEME.fontFamily,
    fontSize: 10,
    color: THEME.bg,
    opacity: 0.7,
    marginTop: 2,
    letterSpacing: 0.8,
  },
  calendarBox: {
    backgroundColor: "rgba(245, 245, 245, 0.05)",
    borderWidth: 1,
    borderColor: "rgba(245, 245, 245, 0.2)",
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
  },
  monthNavRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  navBtn: {
    width: 30,
    height: 30,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "rgba(245, 245, 245, 0.3)",
    alignItems: "center",
    justifyContent: "center",
  },
  navBtnDisabled: {
    opacity: 0.25,
  },
  navBtnText: {
    fontFamily: THEME.fontFamily,
    fontSize: 18,
    color: THEME.bg,
    fontWeight: "bold",
    lineHeight: 20,
  },
  monthTitle: {
    fontFamily: THEME.fontFamily,
    fontSize: 14,
    color: THEME.bg,
    fontWeight: "bold",
    letterSpacing: 1,
  },
  weekRow: {
    flexDirection: "row",
    width: "100%",
    marginBottom: 4,
  },
  dayCellWrapper: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 2,
  },
  weekHeaderText: {
    fontFamily: THEME.fontFamily,
    fontSize: 11,
    color: THEME.bg,
    opacity: 0.55,
    fontWeight: "bold",
  },
  dayCell: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(245, 245, 245, 0.1)",
  },
  dayCellDone: {
    backgroundColor: THEME.accent,
  },
  dayCellToday: {
    borderWidth: 1.5,
    borderColor: THEME.accent,
  },
  dayCellFuture: {
    opacity: 0.22,
  },
  dayCellText: {
    fontFamily: THEME.fontFamily,
    fontSize: 13,
    color: THEME.bg,
    fontWeight: "bold",
    includeFontPadding: false,
    textAlignVertical: "center",
  },
  dayCellTextDone: {
    color: THEME.bg,
  },
  calendarHint: {
    fontFamily: THEME.fontFamily,
    fontSize: 11,
    color: THEME.bg,
    opacity: 0.6,
    textAlign: "center",
    marginTop: 8,
  },
  closeButton: {
    alignSelf: "flex-end",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 6,
    backgroundColor: THEME.bg,
  },
  closeButtonText: {
    fontFamily: THEME.fontFamily,
    fontSize: THEME.type.body,
    color: THEME.text,
    fontWeight: "bold",
  },
});
