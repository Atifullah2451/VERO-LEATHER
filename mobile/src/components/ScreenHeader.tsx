import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Colors, Fonts, Spacing } from '../theme';

interface ScreenHeaderProps {
  title: string;
  showBack?: boolean;
  rightIcon?: keyof typeof Ionicons.glyphMap;
  onRightPress?: () => void;
  rightLabel?: string;
  uppercase?: boolean;
  onBack?: () => void;
  fallbackRoute?: string;
}

export function ScreenHeader({
  title,
  showBack = true,
  rightIcon,
  onRightPress,
  rightLabel,
  uppercase = false,
  onBack,
  fallbackRoute = '/(tabs)',
}: ScreenHeaderProps) {
  const router = useRouter();
  return (
    <View style={styles.header}>
      <View style={styles.side}>
        {showBack ? (
          <Pressable
            onPress={() => {
              if (onBack) return onBack();
              if (router.canGoBack()) return router.back();
              router.replace(fallbackRoute as never);
            }}
            hitSlop={10}
            style={({ pressed }) => [styles.iconBtn, pressed && { opacity: 0.5 }]}
            accessibilityLabel="Go back"
            accessibilityRole="button"
          >
            <Ionicons name="arrow-back-outline" size={20} color={Colors.charcoal} />
          </Pressable>
        ) : null}
      </View>

      <Text
        style={[
          styles.title,
          uppercase && styles.titleUppercase,
        ]}
        numberOfLines={1}
      >
        {title}
      </Text>

      <View style={[styles.side, { alignItems: 'flex-end' }]}>
        {rightLabel && onRightPress ? (
          <Pressable onPress={onRightPress} hitSlop={10} style={({ pressed }) => [styles.labelBtn, pressed && { opacity: 0.5 }]}>
            <Text style={styles.rightLabelText}>{rightLabel}</Text>
          </Pressable>
        ) : rightIcon && onRightPress ? (
          <Pressable onPress={onRightPress} hitSlop={10} style={({ pressed }) => [styles.iconBtn, pressed && { opacity: 0.5 }]}>
            <Ionicons name={rightIcon} size={20} color={Colors.charcoal} />
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

interface EmptyStateProps {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  description: string;
  actionTitle?: string;
  onAction?: () => void;
}

export function EmptyState({ icon, title, description, actionTitle, onAction }: EmptyStateProps) {
  return (
    <View style={styles.emptyWrap}>
      <View style={styles.emptyIconWrap}>
        <Ionicons name={icon} size={26} color={Colors.olive} />
      </View>
      <Text style={styles.emptyTitle}>{title}</Text>
      <Text style={styles.emptyDesc}>{description}</Text>
      {actionTitle && onAction ? (
        <Pressable onPress={onAction} style={({ pressed }) => [styles.emptyBtn, pressed && { opacity: 0.84 }]}>
          <Text style={styles.emptyBtnText}>{actionTitle}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.md,
    backgroundColor: Colors.ivory,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.stone,
  },
  side: {
    minWidth: 54,
    justifyContent: 'center',
  },
  iconBtn: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
  },
  labelBtn: {
    paddingHorizontal: 8,
    paddingVertical: 8,
  },
  rightLabelText: {
    fontFamily: Fonts.sansMedium,
    fontSize: 12,
    color: Colors.cognac,
    fontWeight: '600',
  },
  title: {
    flex: 1,
    textAlign: 'center',
    fontFamily: Fonts.serif,
    fontSize: 18,
    color: Colors.charcoal,
    letterSpacing: -0.1,
  },
  titleUppercase: {
    fontSize: 12,
    letterSpacing: 1.5,
    textTransform: 'uppercase',
    fontFamily: Fonts.sansMedium,
    fontWeight: '600',
  },
  emptyWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.xxxl,
    paddingVertical: Spacing.huge,
  },
  emptyIconWrap: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: Colors.oliveTint,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.lg,
  },
  emptyTitle: {
    fontFamily: Fonts.serif,
    fontSize: 22,
    color: Colors.charcoal,
    textAlign: 'center',
    marginBottom: 8,
  },
  emptyDesc: {
    fontFamily: Fonts.sans,
    fontSize: 13.5,
    lineHeight: 20,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: Spacing.xxl,
    maxWidth: 280,
  },
  emptyBtn: {
    backgroundColor: Colors.darkEspresso,
    paddingHorizontal: 28,
    paddingVertical: 14,
    borderRadius: 999,
  },
  emptyBtnText: {
    fontFamily: Fonts.sansMedium,
    color: Colors.white,
    fontSize: 13.5,
    fontWeight: '600',
    letterSpacing: 0.2,
  },
});
