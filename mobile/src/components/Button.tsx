import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  type ViewStyle,
} from 'react-native';
import { Colors, Fonts, Radius, Spacing } from '../theme';

interface PrimaryButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'charcoal' | 'espresso' | 'cognac' | 'olive' | 'outline' | 'ghost' | 'danger' | 'light';
  loading?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
  accessibilityLabel?: string;
}

export function Button({
  title,
  onPress,
  variant = 'primary',
  loading = false,
  disabled = false,
  style,
  accessibilityLabel,
}: PrimaryButtonProps) {
  const isDisabled = disabled || loading;

  const bg =
    variant === 'cognac'
      ? Colors.cognacTan
      : variant === 'olive'
        ? Colors.mutedOlive
        : variant === 'light' || variant === 'secondary'
          ? Colors.surfaceCard
          : variant === 'outline' || variant === 'ghost' || variant === 'danger'
            ? 'transparent'
            : Colors.darkEspresso;

  const borderColor =
    variant === 'ghost'
      ? 'transparent'
      : variant === 'outline'
        ? Colors.outlineVariant
        : variant === 'danger'
          ? Colors.danger
          : variant === 'light' || variant === 'secondary'
            ? Colors.surfaceCard
            : bg;

  const textColor =
    variant === 'outline'
      ? Colors.darkEspresso
      : variant === 'ghost'
        ? Colors.onSurfaceVariant
        : variant === 'danger'
          ? Colors.danger
          : variant === 'light' || variant === 'secondary'
            ? Colors.darkEspresso
            : Colors.white;

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel || title}
      android_ripple={{
        color: variant === 'outline' || variant === 'ghost' || variant === 'secondary' ? Colors.espressoTint : 'rgba(255,255,255,0.14)',
      }}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: bg,
          borderColor,
          opacity: isDisabled ? 0.45 : pressed ? 0.86 : 1,
          transform: [{ scale: pressed && !isDisabled ? 0.985 : 1 }],
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={textColor} size="small" />
      ) : (
        <Text style={[styles.text, { color: textColor }]}>{title}</Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 50,
    paddingHorizontal: Spacing.xxl,
    borderWidth: 1,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    fontFamily: Fonts.sansMedium,
    fontSize: 14,
    fontWeight: '600',
    letterSpacing: 0.2,
  },
});
