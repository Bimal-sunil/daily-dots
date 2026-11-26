import React, { useEffect, useRef } from 'react';
import { View, TouchableOpacity, StyleSheet, Platform, Animated } from 'react-native';
import Home01Icon from '@hugeicons/core-free-icons/Home01Icon';
import LayoutDashboardIcon from '@hugeicons/core-free-icons/LayoutDashboardIcon';
import HugeIcon from './HugeIcon';
import { THEME } from '../theme';

const TAB_SIZE = 46;
const TAB_GAP = 16;
const PADDING_X = 12;
const PILL_HEIGHT = 62;
const TAB_STEP = TAB_SIZE + TAB_GAP;

const TABS = [
  { key: 'home', icon: Home01Icon, label: 'Home' },
  { key: 'habits', icon: LayoutDashboardIcon, label: 'All Habits' },
];

export default function FloatingNavbar({ currentTab = 'home', onSelectTab }) {
  const activeIndex = Math.max(
    0,
    TABS.findIndex((t) => t.key === currentTab)
  );
  const slideAnim = useRef(new Animated.Value(activeIndex * TAB_STEP)).current;

  useEffect(() => {
    Animated.spring(slideAnim, {
      toValue: activeIndex * TAB_STEP,
      friction: 16,
      tension: 180,
      useNativeDriver: Platform.OS !== 'web',
    }).start();
  }, [activeIndex, slideAnim]);

  return (
    <View style={styles.outerContainer} pointerEvents="box-none">
      <View style={styles.pillContainer}>
        {/* Sliding orange highlighter */}
        <Animated.View
          pointerEvents="none"
          style={[
            styles.activeSlider,
            { transform: [{ translateX: slideAnim }] },
          ]}
        />

        {TABS.map((tab) => {
          const isActive = currentTab === tab.key;

          return (
            <TouchableOpacity
              key={tab.key}
              style={styles.tabButton}
              onPress={() => onSelectTab(tab.key)}
              activeOpacity={0.8}
              accessibilityLabel={tab.label}
              accessibilityRole="tab"
              accessibilityState={{ selected: isActive }}
            >
              <HugeIcon
                icon={tab.icon}
                size={24}
                color={isActive ? THEME.text : THEME.bg}
                strokeWidth={2}
              />
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outerContainer: {
    position: 'absolute',
    bottom: Platform.OS === 'ios' ? 30 : 22,
    left: 0,
    right: 0,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 999,
  },
  pillContainer: {
    position: 'relative',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: THEME.text, // #202020 dark background
    borderRadius: 36,
    height: PILL_HEIGHT,
    paddingHorizontal: PADDING_X,
    gap: TAB_GAP,
    // Soft floating shadow
    ...Platform.select({
      web: {
        boxShadow: '0px 8px 24px rgba(0, 0, 0, 0.25)',
      },
      default: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.25,
        shadowRadius: 10,
        elevation: 10,
      },
    }),
  },
  activeSlider: {
    position: 'absolute',
    left: PADDING_X,
    top: (PILL_HEIGHT - TAB_SIZE) / 2,
    width: TAB_SIZE,
    height: TAB_SIZE,
    borderRadius: TAB_SIZE / 2,
    backgroundColor: THEME.accent, // #EE6C4D orange circle
  },
  tabButton: {
    width: TAB_SIZE,
    height: TAB_SIZE,
    borderRadius: TAB_SIZE / 2,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },
});
