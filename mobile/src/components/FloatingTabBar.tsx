import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Keyboard,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStore } from '../context/StoreContext';
import { Colors, Fonts, Radius, Shadows } from '../theme';

type TabBarProps = Parameters<NonNullable<React.ComponentProps<typeof Tabs>['tabBar']>>[0];

const BAR_SIDE_MARGIN = 16;
const BAR_BOTTOM_SPACING = 16;
const BAR_ESTIMATED_HEIGHT = 68;
const CONTENT_EXTRA_GAP = 16;
const TRANSITION_MS = 200;

interface TabMeta {
  label: string;
  activeIcon: keyof typeof Ionicons.glyphMap;
  inactiveIcon: keyof typeof Ionicons.glyphMap;
  badgeColor?: string;
}

const TAB_META: Record<string, TabMeta> = {
  index: {
    label: 'Home',
    activeIcon: 'home',
    inactiveIcon: 'home-outline',
  },
  categories: {
    label: 'Discover',
    activeIcon: 'compass',
    inactiveIcon: 'compass-outline',
  },
  wishlist: {
    label: 'Wishlist',
    activeIcon: 'heart',
    inactiveIcon: 'heart-outline',
    badgeColor: Colors.cognacText,
  },
  cart: {
    label: 'Bag',
    activeIcon: 'bag',
    inactiveIcon: 'bag-outline',
    badgeColor: Colors.darkEspresso,
  },
  profile: {
    label: 'Profile',
    activeIcon: 'person',
    inactiveIcon: 'person-outline',
  },
};

export function useFloatingTabBarOffset(): number {
  const insets = useSafeAreaInsets();
  return BAR_ESTIMATED_HEIGHT + BAR_BOTTOM_SPACING + insets.bottom + CONTENT_EXTRA_GAP;
}

function FloatingTabItem({
  routeName,
  fallbackLabel,
  focused,
  badge,
  compact,
  onPress,
  onLongPress,
  accessibilityLabel,
  testID,
}: {
  routeName: string;
  fallbackLabel: string;
  focused: boolean;
  badge?: number;
  compact: boolean;
  onPress: () => void;
  onLongPress: () => void;
  accessibilityLabel?: string;
  testID?: string;
}) {
  const meta = TAB_META[routeName] ?? {
    label: fallbackLabel,
    activeIcon: 'ellipse' as const,
    inactiveIcon: 'ellipse-outline' as const,
  };

  const activeAnim = useRef(new Animated.Value(focused ? 1 : 0)).current;
  const pressScale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.timing(activeAnim, {
      toValue: focused ? 1 : 0,
      duration: TRANSITION_MS,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [focused, activeAnim]);

  const handlePressIn = () => {
    Animated.timing(pressScale, {
      toValue: 0.92,
      duration: 90,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.timing(pressScale, {
      toValue: 1,
      duration: 140,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
    }).start();
  };

  const showBadge = typeof badge === 'number' && badge > 0 && Boolean(meta.badgeColor);
  const badgeText = badge && badge > 9 ? '9+' : String(badge ?? '');

  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      accessibilityRole="tab"
      accessibilityState={focused ? { selected: true } : {}}
      accessibilityLabel={accessibilityLabel || meta.label}
      testID={testID}
      style={styles.tabItem}
    >
      <Animated.View style={[styles.tabInner, { transform: [{ scale: pressScale }] }]}>
        <Animated.View
          pointerEvents="none"
          style={[
            styles.activePill,
            { opacity: activeAnim },
          ]}
        />
        <View style={styles.iconBox}>
          <Ionicons
            name={focused ? meta.activeIcon : meta.inactiveIcon}
            size={21}
            color={focused ? Colors.darkEspresso : Colors.onSurfaceVariant}
          />
          {showBadge ? (
            <View style={[styles.badge, { backgroundColor: meta.badgeColor }]}>
              <Text style={styles.badgeText} allowFontScaling={false}>
                {badgeText}
              </Text>
            </View>
          ) : null}
        </View>
        <Text
          style={[
            styles.label,
            compact && styles.labelCompact,
            focused ? styles.labelActive : styles.labelInactive,
          ]}
          numberOfLines={1}
        >
          {meta.label}
        </Text>
      </Animated.View>
    </Pressable>
  );
}

export function FloatingTabBar({ state, descriptors, navigation }: TabBarProps) {
  const { cartCount, wishlistIds } = useStore();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [keyboardVisible, setKeyboardVisible] = useState(false);

  useEffect(() => {
    if (Platform.OS === 'web') return;
    const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';
    const showSub = Keyboard.addListener(showEvent, () => setKeyboardVisible(true));
    const hideSub = Keyboard.addListener(hideEvent, () => setKeyboardVisible(false));
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  if (keyboardVisible) return null;

  const compact = width < 360;
  const sideMargin = width < 360 ? 12 : BAR_SIDE_MARGIN;
  const bottomOffset =
    Platform.OS === 'web'
      ? Math.max(BAR_BOTTOM_SPACING, BAR_BOTTOM_SPACING + insets.bottom)
      : BAR_BOTTOM_SPACING + insets.bottom;

  return (
    <View
      pointerEvents="box-none"
      style={[
        styles.outer,
        {
          paddingHorizontal: sideMargin,
          paddingBottom: bottomOffset,
        },
        Platform.OS === 'web'
          ? ({
              paddingBottom: `calc(${BAR_BOTTOM_SPACING}px + env(safe-area-inset-bottom, 0px))`,
            } as object)
          : null,
      ]}
    >
      <View style={styles.bar}>
        {state.routes.map((route, index) => {
          const { options } = descriptors[route.key];
          const focused = state.index === index;

          const badge =
            route.name === 'wishlist'
              ? wishlistIds.length
              : route.name === 'cart'
                ? cartCount
                : undefined;

          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });
            if (!focused && !event.defaultPrevented) {
              navigation.navigate(route.name, route.params);
            }
          };

          const onLongPress = () => {
            navigation.emit({
              type: 'tabLongPress',
              target: route.key,
            });
          };

          const fallbackLabel =
            typeof options.title === 'string' ? options.title : route.name;

          return (
            <FloatingTabItem
              key={route.key}
              routeName={route.name}
              fallbackLabel={fallbackLabel}
              focused={focused}
              badge={badge}
              compact={compact}
              onPress={onPress}
              onLongPress={onLongPress}
              accessibilityLabel={options.tabBarAccessibilityLabel}
              testID={options.tabBarButtonTestID}
            />
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
  },
  bar: {
    width: '100%',
    maxWidth: 358,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surfaceCard,
    borderRadius: Radius.pill,
    borderWidth: 1,
    borderColor: 'rgba(210, 196, 190, 0.5)',
    paddingHorizontal: 6,
    paddingVertical: 6,
    gap: 2,
    ...Shadows.nav,
  },
  tabItem: {
    flex: 1,
    minWidth: 0,
    minHeight: 48,
  },
  tabInner: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
    paddingHorizontal: 2,
    borderRadius: Radius.pill,
    minHeight: 48,
    overflow: 'visible',
  },
  activePill: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: Radius.pill,
    backgroundColor: Colors.espressoTint,
  },
  iconBox: {
    position: 'relative',
    width: 24,
    height: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
  },
  badge: {
    position: 'absolute',
    top: -5,
    right: -10,
    minWidth: 17,
    height: 17,
    borderRadius: 8.5,
    paddingHorizontal: 3,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: Colors.surfaceCard,
  },
  badgeText: {
    fontFamily: Fonts.sansMedium,
    fontSize: 9,
    lineHeight: 11,
    fontWeight: '700',
    color: Colors.white,
    textAlign: 'center',
  },
  label: {
    fontFamily: Fonts.sansMedium,
    fontSize: 11,
    lineHeight: 14,
    letterSpacing: 0.1,
    textAlign: 'center',
  },
  labelCompact: {
    fontSize: 10.5,
    lineHeight: 13,
    letterSpacing: 0,
  },
  labelActive: {
    color: Colors.darkEspresso,
    fontWeight: '700',
  },
  labelInactive: {
    color: Colors.onSurfaceVariant,
    fontWeight: '500',
  },
});
