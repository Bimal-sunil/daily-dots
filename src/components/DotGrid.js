import React, { useMemo, useState, useCallback, useRef } from 'react';
import { View, Text, ScrollView, StyleSheet, Platform } from 'react-native';
import { getWeeksGrid, getWeeksCountFromStart } from '../utils/date';
import { THEME } from '../theme';

const DOT_SIZE = 14;
const DOT_GAP = 5;
const DEFAULT_COLS = 12;

export default function DotGrid({ history = {}, createdAt }) {
  const [colsCount, setColsCount] = useState(DEFAULT_COLS);
  const scrollRef = useRef(null);
  const didInitialScrollRef = useRef(false);

  const handleLayout = useCallback((e) => {
    const width = e?.nativeEvent?.layout?.width;
    if (width && width > 0) {
      const fitting = Math.max(
        1,
        Math.floor((width + DOT_GAP) / (DOT_SIZE + DOT_GAP))
      );
      setColsCount((prev) => (prev !== fitting ? fitting : prev));
    }
  }, []);

  const earliestDateStr = useMemo(() => {
    const completedDates = Object.keys(history)
      .filter((d) => Boolean(history[d]))
      .sort();
    const earliestHistory = completedDates[0];

    if (createdAt && earliestHistory) {
      return createdAt < earliestHistory ? createdAt : earliestHistory;
    }
    return earliestHistory || createdAt || null;
  }, [history, createdAt]);

  const totalWeeks = useMemo(
    () => getWeeksCountFromStart(earliestDateStr, colsCount),
    [earliestDateStr, colsCount]
  );

  const isScrollable = totalWeeks > colsCount;

  // Each entry in `weeks` is a column of 7 days (Sunday at index 0 -> Saturday at index 6)
  const weeks = useMemo(() => getWeeksGrid(totalWeeks), [totalWeeks]);

  const columns = weeks.map((week, colIdx) => (
    <View key={colIdx} style={styles.column}>
      {week.map((day) => {
        const isDone = !day.isFuture && Boolean(history[day.dateStr]);

        return (
          <View
            key={day.dateStr}
            style={[
              styles.dot,
              isDone ? styles.dotFilled : styles.dotEmpty,
              day.isToday && styles.dotToday,
              day.isFuture && styles.dotFuture,
            ]}
          />
        );
      })}
    </View>
  ));

  return (
    <View style={styles.container}>
      {/* 7 rows (Sun–Sat), scrollable horizontally when history exceeds card width */}
      <View style={styles.gridWrapper} onLayout={handleLayout}>
        {isScrollable ? (
          <ScrollView
            ref={scrollRef}
            horizontal
            nestedScrollEnabled
            showsHorizontalScrollIndicator={false}
            decelerationRate="normal"
            scrollEventThrottle={16}
            style={Platform.OS === 'web' ? styles.webScroll : undefined}
            contentContainerStyle={styles.scrollGrid}
            onContentSizeChange={() => {
              if (!didInitialScrollRef.current) {
                didInitialScrollRef.current = true;
                scrollRef.current?.scrollToEnd({ animated: false });
              }
            }}
          >
            {columns}
          </ScrollView>
        ) : (
          <View style={styles.grid}>{columns}</View>
        )}
      </View>

      <View style={styles.footerRow}>
        <Text style={styles.footerText}>{totalWeeks}w ago</Text>
        <Text style={styles.footerText}>This week</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 12,
    paddingTop: 12,
  },
  gridWrapper: {
    width: '100%',
  },
  grid: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: DOT_GAP,
    width: '100%',
  },
  scrollGrid: {
    flexDirection: 'row',
    gap: DOT_GAP,
  },
  webScroll: {
    WebkitOverflowScrolling: 'touch',
    touchAction: 'pan-x',
  },
  column: {
    flexDirection: 'column',
    gap: DOT_GAP,
  },
  dot: {
    width: DOT_SIZE,
    height: DOT_SIZE,
    borderRadius: DOT_SIZE / 2,
    flexShrink: 0,
  },
  dotFilled: {
    backgroundColor: THEME.accent,
  },
  dotEmpty: {
    backgroundColor: 'rgba(245, 245, 245, 0.22)',
  },
  dotToday: {
    borderWidth: 2,
    borderColor: THEME.accent,
  },
  dotFuture: {
    backgroundColor: 'rgba(245, 245, 245, 0.08)',
    borderWidth: 0,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  footerText: {
    fontFamily: THEME.fontFamily,
    fontSize: THEME.type.body,
    color: THEME.bg,
    opacity: 0.7,
  },
});
