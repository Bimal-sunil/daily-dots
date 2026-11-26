import React, { useMemo } from 'react';
import { View, StyleSheet, Platform } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { THEME } from '../theme';

/**
 * ProgressRing
 * Continuous circular progress ring for the WeekStrip date bubble.
 * - Base track: full 360° circle in subtle light gray (#D4D4D4).
 * - Progress arc: continuous dark (#202020) arc starting at 12 o'clock,
 *   proportional to completed / total habits (e.g. 1/4 = 90° arc).
 * - Today or Selected day: fills the interior with the accent color (#EE6C4D)
 *   with ZERO offset/gap relative to the progress outline.
 * - 100% cross-platform parity on Web and iOS/Android.
 */
export default function ProgressRing({
  size = 42,
  total = 0,
  completed = 0,
  isSelected = false,
  isToday = false,
}) {
  const svgXml = useMemo(() => {
    const cx = size / 2;
    const cy = size / 2;
    const strokeWidth = 2.75;
    const r = (size - strokeWidth) / 2 - 0.5; // ~19.125px for size 42
    const circ = 2 * Math.PI * r;
    const circRounded = circ.toFixed(2);

    const progress =
      total > 0 ? Math.min(1.0, Math.max(0.0, completed / total)) : 0.0;
    const offset = (circ * (1.0 - progress)).toFixed(2);

    // Track color: clean light gray
    const trackColor = '#D4D4D4';
    // Progress color: accent color (#EE6C4D)
    const progressColor = THEME.accent;

    const elements = [];

    // 1. Base track circle (transparent fill)
    elements.push(
      `<circle cx="${cx}" cy="${cy}" r="${r.toFixed(
        2
      )}" fill="none" stroke="${trackColor}" stroke-width="${strokeWidth}" />`
    );

    // 2. Progress arc (starts at 12 o'clock / -90° and sweeps clockwise)
    if (progress > 0) {
      elements.push(
        `<circle cx="${cx}" cy="${cy}" r="${r.toFixed(
          2
        )}" fill="none" stroke="${progressColor}" stroke-width="${strokeWidth}" stroke-dasharray="${circRounded}" stroke-dashoffset="${offset}" stroke-linecap="butt" transform="rotate(-90 ${cx} ${cy})" />`
      );
    }

    return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" fill="none" xmlns="http://www.w3.org/2000/svg">
      ${elements.join('\n      ')}
    </svg>`;
  }, [size, total, completed, isSelected, isToday]);

  // Web: Native HTML SVG injection (immune to react-native-web CSS quirks)
  if (Platform.OS === 'web') {
    return (
      <span
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: size,
          height: size,
          lineHeight: 0,
          pointerEvents: 'none',
        }}
        dangerouslySetInnerHTML={{ __html: svgXml }}
      />
    );
  }

  // Mobile (iOS / Android): SvgXml from react-native-svg
  return (
    <View
      style={[styles.svgWrapper, { width: size, height: size }]}
      pointerEvents="none"
    >
      <SvgXml xml={svgXml} width={size} height={size} />
    </View>
  );
}

const styles = StyleSheet.create({
  svgWrapper: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
});
