import React from 'react';
import { Pressable, StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Fonts, Spacing } from '../theme';

export function BrandHeader({
  onSearch,
  onBag,
  cartCount = 0,
  subtitle,
  bordered = true,
}: {
  onSearch?: () => void;
  onBag?: () => void;
  cartCount?: number;
  subtitle?: string;
  bordered?: boolean;
}) {
  return (
    <View style={[styles.header, bordered && styles.headerBorder]}>
      <View style={styles.brandCol}>
        <Text style={styles.brand}>VERO LEATHER</Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </View>
      <View style={styles.headerActions}>
        {onSearch ? <IconButton icon="search-outline" label="Search" onPress={onSearch} /> : null}
        {onBag ? (
          <View style={styles.bagWrap}>
            <IconButton icon="bag-outline" label="Shopping bag" onPress={onBag} />
            {cartCount > 0 ? (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{cartCount > 9 ? '9+' : cartCount}</Text>
              </View>
            ) : null}
          </View>
        ) : null}
      </View>
    </View>
  );
}

export function IconButton({
  icon,
  label,
  onPress,
  light = false,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress: () => void;
  light?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={8}
      style={({ pressed }) => [styles.iconButton, pressed && { opacity: 0.5 }]}
    >
      <Ionicons name={icon} size={20} color={light ? Colors.white : Colors.charcoal} />
    </Pressable>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  action,
  onAction,
}: {
  eyebrow?: string;
  title: string;
  action?: string;
  onAction?: () => void;
}) {
  return (
    <View style={styles.sectionHeading}>
      <View style={styles.headingCopy}>
        {eyebrow ? <Text style={styles.eyebrow}>{eyebrow}</Text> : null}
        <Text style={styles.sectionTitle}>{title}</Text>
      </View>
      {action && onAction ? (
        <Pressable onPress={onAction} hitSlop={10} style={({ pressed }) => [styles.actionBtn, pressed && { opacity: 0.55 }]}>
          <Text style={styles.action}>{action}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

export function SearchField({
  value,
  onChangeText,
  onClear,
  placeholder = 'Search leather goods',
  editable = true,
}: TextInputProps & { onClear?: () => void }) {
  return (
    <View style={styles.searchField}>
      <Ionicons name="search-outline" size={17} color={Colors.textSecondary} />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={Colors.textMuted}
        editable={editable}
        pointerEvents={editable ? 'auto' : 'none'}
        style={styles.searchInput}
        returnKeyType="search"
      />
      {value && onClear ? (
        <Pressable onPress={onClear} hitSlop={8}>
          <Ionicons name="close-circle" size={17} color={Colors.textMuted} />
        </Pressable>
      ) : null}
    </View>
  );
}

export function Pill({
  label,
  active = false,
  onPress,
}: {
  label: string;
  active?: boolean;
  onPress?: () => void;
}) {
  const content = <Text style={[styles.pillText, active && styles.pillTextActive]}>{label}</Text>;
  if (!onPress) return <View style={[styles.pill, active && styles.pillActive]}>{content}</View>;
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.pill, active && styles.pillActive, pressed && { opacity: 0.78 }]}>
      {content}
    </Pressable>
  );
}

export function SegmentTab({
  label,
  active = false,
  onPress,
}: {
  label: string;
  active?: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable onPress={onPress} style={[styles.segment, active && styles.segmentActive]} hitSlop={6}>
      <Text style={[styles.segmentText, active && styles.segmentTextActive]}>{label}</Text>
    </Pressable>
  );
}

export function Field({ label, error, ...props }: TextInputProps & { label: string; error?: string }) {
  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        {...props}
        placeholderTextColor={Colors.textMuted}
        style={[styles.input, props.multiline && styles.multiline, error && styles.inputError]}
      />
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.md,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: Colors.ivory,
    minHeight: 58,
  },
  headerBorder: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.stone,
  },
  brandCol: {
    justifyContent: 'center',
  },
  brand: {
    fontFamily: Fonts.serif,
    fontSize: 18,
    letterSpacing: 2.6,
    color: Colors.charcoal,
  },
  subtitle: {
    fontFamily: Fonts.sans,
    fontSize: 11.5,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  bagWrap: {
    position: 'relative',
  },
  iconButton: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    position: 'absolute',
    right: 2,
    top: 3,
    minWidth: 15,
    height: 15,
    paddingHorizontal: 3,
    borderRadius: 8,
    backgroundColor: Colors.cognac,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    color: Colors.white,
    fontFamily: Fonts.sansMedium,
    fontSize: 9,
    fontWeight: '700',
  },
  sectionHeading: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginBottom: Spacing.lg,
  },
  headingCopy: {
    flex: 1,
    paddingRight: Spacing.md,
  },
  eyebrow: {
    fontFamily: Fonts.sansMedium,
    fontSize: 10,
    letterSpacing: 1.4,
    color: Colors.olive,
    marginBottom: 4,
    textTransform: 'uppercase',
  },
  sectionTitle: {
    fontFamily: Fonts.serif,
    fontSize: 23,
    lineHeight: 28,
    color: Colors.charcoal,
    letterSpacing: -0.2,
  },
  actionBtn: {
    paddingBottom: 2,
    borderBottomWidth: 1,
    borderBottomColor: Colors.charcoal,
  },
  action: {
    fontFamily: Fonts.sansMedium,
    fontSize: 11,
    letterSpacing: 0.6,
    color: Colors.charcoal,
  },
  searchField: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minHeight: 46,
    paddingHorizontal: 14,
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.stone,
  },
  searchInput: {
    flex: 1,
    fontFamily: Fonts.sans,
    color: Colors.text,
    fontSize: 14,
    paddingVertical: 0,
  },
  pill: {
    borderWidth: 1,
    borderColor: Colors.stone,
    backgroundColor: Colors.white,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  pillActive: {
    borderColor: Colors.charcoal,
    backgroundColor: Colors.charcoal,
  },
  pillText: {
    fontFamily: Fonts.sansMedium,
    fontSize: 11.5,
    color: Colors.textSecondary,
  },
  pillTextActive: {
    color: Colors.white,
  },
  segment: {
    paddingBottom: 10,
    borderBottomWidth: 1.5,
    borderBottomColor: 'transparent',
  },
  segmentActive: {
    borderBottomColor: Colors.charcoal,
  },
  segmentText: {
    fontFamily: Fonts.sansMedium,
    fontSize: 12.5,
    letterSpacing: 0.4,
    color: Colors.textSecondary,
  },
  segmentTextActive: {
    color: Colors.charcoal,
    fontWeight: '600',
  },
  field: {
    marginBottom: Spacing.lg,
  },
  fieldLabel: {
    fontFamily: Fonts.sansMedium,
    fontSize: 10,
    letterSpacing: 1.2,
    color: Colors.textSecondary,
    marginBottom: 6,
  },
  input: {
    minHeight: 48,
    borderWidth: 1,
    borderColor: Colors.stone,
    backgroundColor: Colors.white,
    paddingHorizontal: 14,
    fontFamily: Fonts.sans,
    fontSize: 14,
    color: Colors.text,
  },
  multiline: {
    minHeight: 90,
    textAlignVertical: 'top',
    paddingTop: 12,
  },
  inputError: {
    borderColor: Colors.danger,
  },
  error: {
    fontFamily: Fonts.sans,
    fontSize: 11.5,
    color: Colors.danger,
    marginTop: 5,
  },
});

export const editorialStyles = styles;
