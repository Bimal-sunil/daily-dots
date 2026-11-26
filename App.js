import React, { useState, useEffect, useCallback, useMemo } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Platform,
} from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { useFonts } from "expo-font";

import { THEME } from "./src/theme";
import { loadHabits, saveHabits } from "./src/utils/storage";
import { getTodayDateString, formatFriendlyDate } from "./src/utils/date";
import HabitCard from "./src/components/HabitCard";
import CompactHabitCard from "./src/components/CompactHabitCard";
import EmptyState from "./src/components/EmptyState";
import AddHabitModal from "./src/components/AddHabitModal";
import EditHabitModal from "./src/components/EditHabitModal";
import HabitDetailsModal from "./src/components/HabitDetailsModal";
import Icon from "./src/components/Icon";
import FloatingNavbar from "./src/components/FloatingNavbar";
import WeekStrip from "./src/components/WeekStrip";

export default function App() {
  const [fontsLoaded] = useFonts({
    "Bitcount Prop Single": require("./assets/fonts/BitcountPropSingle-Regular.ttf"),
  });

  const [habits, setHabits] = useState([]);
  const [isLoaded, setIsLoaded] = useState(false);

  // Selected date for viewing / logging (defaults to Today)
  const todayStr = useMemo(() => getTodayDateString(), []);
  const [selectedDate, setSelectedDate] = useState(getTodayDateString());

  // Modals and tabs state
  const [currentTab, setCurrentTab] = useState("home");
  const [habitsFilter, setHabitsFilter] = useState("active");
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingHabit, setEditingHabit] = useState(null);
  const [detailsHabitId, setDetailsHabitId] = useState(null);

  // Web font link fallback for environments without custom index.html
  useEffect(() => {
    if (Platform.OS === "web" && typeof document !== "undefined") {
      const fontId = "google-font-bitcount";
      if (!document.getElementById(fontId)) {
        const link = document.createElement("link");
        link.id = fontId;
        link.rel = "stylesheet";
        link.href =
          "https://fonts.googleapis.com/css2?family=Bitcount+Prop+Single:wght@100..900&display=swap";
        document.head.appendChild(link);
      }
    }
  }, []);

  // Load habits once on launch
  useEffect(() => {
    let isMounted = true;
    (async () => {
      const stored = await loadHabits();
      if (isMounted) {
        setHabits(stored || []);
        setIsLoaded(true);
      }
    })();
    return () => {
      isMounted = false;
    };
  }, []);

  // Save habits whenever they change (after initial load)
  useEffect(() => {
    if (isLoaded) {
      saveHabits(habits);
    }
  }, [habits, isLoaded]);

  // Add habit
  const handleAddHabit = useCallback((habitData) => {
    const payload =
      typeof habitData === "string" ? { name: habitData } : habitData;
    const newHabit = {
      id: `${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
      name: payload.name,
      description: payload.description || "",
      time: payload.time || "",
      frequency: payload.frequency || { type: "daily" },
      createdAt: getTodayDateString(),
      archived: false,
      history: {},
    };
    setHabits((prev) => [newHabit, ...prev]);
  }, []);

  // Toggle completion for a specific date (Today or Backfill)
  const handleToggleDate = useCallback((habitId, dateStr) => {
    setHabits((prev) =>
      prev.map((h) => {
        if (h.id !== habitId) return h;
        const currentVal = Boolean(h.history && h.history[dateStr]);
        return {
          ...h,
          history: {
            ...h.history,
            [dateStr]: !currentVal,
          },
        };
      }),
    );
  }, []);

  // Update habit details
  const handleUpdateHabit = useCallback((habitId, updates) => {
    setHabits((prev) =>
      prev.map((h) => (h.id === habitId ? { ...h, ...updates } : h)),
    );
  }, []);

  // Archive / unarchive habit
  const handleToggleArchive = useCallback((habitId) => {
    setHabits((prev) =>
      prev.map((h) => (h.id === habitId ? { ...h, archived: !h.archived } : h)),
    );
  }, []);

  const activeHabits = useMemo(
    () => habits.filter((h) => !h.archived),
    [habits],
  );
  const archivedHabits = useMemo(
    () => habits.filter((h) => h.archived),
    [habits],
  );
  const detailsHabit = useMemo(
    () => habits.find((h) => h.id === detailsHabitId) || null,
    [habits, detailsHabitId],
  );

  const getGreeting = () => {
    const currentHour = new Date().getHours();

    if (currentHour < 13) {
      return "Good Morning!";
    }

    if (currentHour < 18) {
      return "Good Afternoon!";
    }

    return "Good Evening!";
  };

  // Date calculations based on selectedDate
  const isViewingToday = selectedDate === todayStr;

  const activeDateObj = useMemo(() => {
    if (!selectedDate) return new Date();
    const [y, m, d] = selectedDate.split("-").map(Number);
    return new Date(y, m - 1, d);
  }, [selectedDate]);

  const dateDisplay = useMemo(() => {
    return activeDateObj
      .toLocaleDateString(undefined, {
        month: "short",
        year: "numeric",
        weekday: "long",
      })
      .toUpperCase();
  }, [activeDateObj]);

  const dayNumberDisplay = useMemo(() => {
    return String(activeDateObj.getDate());
  }, [activeDateObj]);

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.safeArea} edges={["top", "left", "right"]}>
        <StatusBar style="dark" />

        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerTextCol}>
            <View style={styles.dayRow}>
              <Text style={styles.todayDay}>{dayNumberDisplay}</Text>
              {!isViewingToday && (
                <TouchableOpacity
                  style={styles.todayBadge}
                  onPress={() => setSelectedDate(todayStr)}
                  activeOpacity={0.7}
                  accessibilityLabel="Return to today"
                >
                  <Text style={styles.todayBadgeText}>TODAY ↺</Text>
                </TouchableOpacity>
              )}
            </View>
            <Text style={styles.todayDate}>{dateDisplay}</Text>
            <Text style={styles.greetingText}>
              {isViewingToday
                ? getGreeting()
                : `LOGGING FOR ${formatFriendlyDate(selectedDate).toUpperCase()}`}
            </Text>
          </View>

          <View style={styles.headerActions}>
            <TouchableOpacity
              style={styles.addButton}
              onPress={() => setIsAddOpen(true)}
              activeOpacity={0.8}
            >
              <Icon name="plus" size={20} color={THEME.bg} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Week Strip Navigation (Home tab) */}
        {currentTab === "home" && (
          <WeekStrip
            selectedDate={selectedDate}
            onSelectDate={setSelectedDate}
            habits={activeHabits}
          />
        )}

        {/* Main Content */}
        {!isLoaded || !fontsLoaded ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="small" color={THEME.accent} />
            <Text style={styles.loadingText}>INITIALIZING RETRO GRID...</Text>
          </View>
        ) : (
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
          >
            {currentTab === "home" ? (
              activeHabits.length === 0 ? (
                <EmptyState onAddPress={() => setIsAddOpen(true)} />
              ) : (
                activeHabits.map((habit) => (
                  <CompactHabitCard
                    key={habit.id}
                    habit={habit}
                    selectedDate={selectedDate}
                    onToggleDate={handleToggleDate}
                    onPress={(h) => setDetailsHabitId(h.id)}
                  />
                ))
              )
            ) : (
              <View>
                <View style={styles.habitsHeaderRow}>
                  <View>
                    <Text style={styles.tabSectionTitle}>
                      {habitsFilter === "archived"
                        ? "ARCHIVED HABITS"
                        : "ALL HABITS"}
                    </Text>
                    <Text style={styles.tabSectionSubtitle}>
                      {habitsFilter === "archived"
                        ? `${archivedHabits.length} preserved habit${
                            archivedHabits.length !== 1 ? "s" : ""
                          }`
                        : `${activeHabits.length} active habit${
                            activeHabits.length !== 1 ? "s" : ""
                          }`}
                    </Text>
                  </View>

                  <View style={styles.filterPills}>
                    <TouchableOpacity
                      style={[
                        styles.filterPill,
                        habitsFilter === "active" && styles.filterPillActive,
                      ]}
                      onPress={() => setHabitsFilter("active")}
                      activeOpacity={0.8}
                    >
                      <Text
                        style={[
                          styles.filterPillText,
                          habitsFilter === "active" &&
                            styles.filterPillTextActive,
                        ]}
                      >
                        ACTIVE
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[
                        styles.filterPill,
                        habitsFilter === "archived" && styles.filterPillActive,
                      ]}
                      onPress={() => setHabitsFilter("archived")}
                      activeOpacity={0.8}
                    >
                      <Text
                        style={[
                          styles.filterPillText,
                          habitsFilter === "archived" &&
                            styles.filterPillTextActive,
                        ]}
                      >
                        ARCHIVED ({archivedHabits.length})
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>

                {habitsFilter === "archived" ? (
                  archivedHabits.length === 0 ? (
                    <View style={styles.emptyArchiveCard}>
                      <Text style={styles.emptyArchiveTitle}>
                        NO ARCHIVED HABITS
                      </Text>
                      <Text style={styles.emptyArchiveText}>
                        When you archive habits instead of deleting them, they
                        will safely appear here with all historical dots intact.
                      </Text>
                    </View>
                  ) : (
                    archivedHabits.map((habit) => (
                      <HabitCard
                        key={habit.id}
                        habit={habit}
                        selectedDate={selectedDate}
                        onToggleDate={handleToggleDate}
                        onEdit={(h) => setEditingHabit(h)}
                        onPress={(h) => setDetailsHabitId(h.id)}
                      />
                    ))
                  )
                ) : activeHabits.length === 0 ? (
                  <EmptyState onAddPress={() => setIsAddOpen(true)} />
                ) : (
                  activeHabits.map((habit) => (
                    <HabitCard
                      key={habit.id}
                      habit={habit}
                      selectedDate={selectedDate}
                      onToggleDate={handleToggleDate}
                      onEdit={(h) => setEditingHabit(h)}
                      onPress={(h) => setDetailsHabitId(h.id)}
                    />
                  ))
                )}
              </View>
            )}
          </ScrollView>
        )}

        {/* Floating Bottom Navbar */}
        <FloatingNavbar currentTab={currentTab} onSelectTab={setCurrentTab} />

        {/* Modals */}
        <AddHabitModal
          visible={isAddOpen}
          onClose={() => setIsAddOpen(false)}
          onAdd={handleAddHabit}
        />

        <EditHabitModal
          visible={Boolean(editingHabit)}
          habit={editingHabit}
          onClose={() => setEditingHabit(null)}
          onSave={handleUpdateHabit}
          onToggleArchive={handleToggleArchive}
        />

        <HabitDetailsModal
          visible={Boolean(detailsHabit)}
          habit={detailsHabit}
          onClose={() => setDetailsHabitId(null)}
          onToggleDate={handleToggleDate}
          onEdit={(h) => setEditingHabit(h)}
        />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: THEME.bg,
    paddingHorizontal: 16,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  headerTextCol: {
    flex: 1,
    minWidth: 0,
    paddingRight: 12,
  },
  greetingText: {
    fontFamily: THEME.fontFamily,
    fontSize: 22,
    lineHeight: 28,
    marginTop: 2,
  },
  todayDate: {
    fontFamily: THEME.fontFamily,
    fontSize: 16,
    color: THEME.text,
    letterSpacing: 1,
  },
  todayDay: {
    fontFamily: THEME.fontFamily,
    fontSize: THEME.type.h1,
    color: THEME.text,
  },
  dayRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 12,
  },
  todayBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    backgroundColor: THEME.accent,
  },
  todayBadgeText: {
    fontFamily: THEME.fontFamily,
    fontSize: 12,
    fontWeight: "bold",
    color: THEME.bg,
    letterSpacing: 0.5,
  },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    flexShrink: 0,
  },
  addButton: {
    backgroundColor: THEME.accent,
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: "center",
    justifyContent: "center",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    fontFamily: THEME.fontFamily,
    fontSize: THEME.type.body,
    color: THEME.text,
    marginTop: 12,
    letterSpacing: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 110,
  },
  habitsHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: 16,
    paddingHorizontal: 4,
  },
  filterPills: {
    flexDirection: "row",
    gap: 6,
  },
  filterPill: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: THEME.text,
    backgroundColor: "transparent",
  },
  filterPillActive: {
    backgroundColor: THEME.text,
  },
  filterPillText: {
    fontFamily: THEME.fontFamily,
    fontSize: 11,
    fontWeight: "bold",
    color: THEME.text,
    letterSpacing: 0.5,
  },
  filterPillTextActive: {
    color: THEME.bg,
  },
  tabSectionTitle: {
    fontFamily: THEME.fontFamily,
    fontSize: THEME.type.h4,
    fontWeight: "bold",
    color: THEME.text,
    letterSpacing: 1,
  },
  tabSectionSubtitle: {
    fontFamily: THEME.fontFamily,
    fontSize: THEME.type.body,
    color: THEME.accent,
    marginTop: 4,
  },
  emptyArchiveCard: {
    padding: 24,
    backgroundColor: THEME.bg,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: THEME.cardBorder,
    alignItems: "center",
    marginTop: 20,
  },
  emptyArchiveTitle: {
    fontFamily: THEME.fontFamily,
    fontSize: THEME.type.h5,
    fontWeight: "bold",
    color: THEME.text,
    letterSpacing: 1,
    marginBottom: 8,
  },
  emptyArchiveText: {
    fontFamily: THEME.fontFamily,
    fontSize: THEME.type.body,
    color: THEME.text,
    textAlign: "center",
    lineHeight: 20,
  },
});
