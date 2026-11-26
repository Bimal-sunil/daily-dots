import React, { useMemo, useState, useCallback } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { getWeeksGrid } from '../utils/date';
import { THEME } from '../theme';

const DOT_SIZE = 14;
const DOT_GAP = 5;
const DEFAULT_COLS = 12;

export default function DotGrid({ history = {} }) {
  const [colsCount, setColsCount] = useState(DEFAULT_COLS);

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

  // Each entry in `weeks` is a column of 7 days (Sunday at index 0 -> Saturday at index 6)
  const weeks = useMemo(() => getWeeksGrid(colsCount), [colsCount]);

  return (
    <View style={styles.container}>
      {/* 7 rows (Sun–Sat), dynamic columns fitting card width */}
      <View style={styles.grid} onLayout={handleLayout}>
        {weeks.map((week, colIdx) => (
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
        ))}
      </View>

      <View style={styles.footerRow}>
        <Text style={styles.footerText}>{colsCount}w ago</Text>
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
  grid: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: DOT_GAP,
    width: '100%',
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
