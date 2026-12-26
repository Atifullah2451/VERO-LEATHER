import React, { useEffect, useRef } from 'react';
import {
  Animated,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Colors, Fonts, Radius, Shadows, Spacing } from '../theme';

export function AuthShell({
  children,
  backRoute,
  heading,
  subtitle,
  footer,
}: {
  children: React.ReactNode;
  backRoute: string;
  heading: string;
  subtitle: string;
  footer: React.ReactNode;
}) {
  const router = useRouter();
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(12)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, { toValue: 1, duration: 340, useNativeDriver: true }),
      Animated.timing(translateY, { toValue: 0, duration: 340, useNativeDriver: true }),
    ]).start();
  }, [opacity, translateY]);

  const goBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace(backRoute as never);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <View style={styles.topBar}>
        <Pressable
          onPress={goBack}
          style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel="Go back"
        >
          <Ionicons name="arrow-back" size={20} color={Colors.darkEspresso} />
        </Pressable>
        <Text style={styles.wordmark}>VERO LEATHER</Text>
        <View style={styles.topBarSpacer} />
      </View>

      <KeyboardAvoidingView style={styles.keyboard} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Animated.View style={[styles.content, { opacity, transform: [{ translateY }] }]}>
            <Text style={styles.heading}>{heading}</Text>
            <Text style={styles.subtitle}>{subtitle}</Text>
            <View style={styles.formCard}>{children}</View>
            {footer}
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

export function AuthInput({
  label,
  labelRight,
  right,
  ...props
}: TextInputProps & {
  label: string;
  labelRight?: React.ReactNode;
  right?: React.ReactNode;
}) {
  return (
    <View style={styles.field}>
      <View style={styles.labelRow}>
        <Text style={styles.label}>{label}</Text>
        {labelRight}
      </View>
      <View style={styles.inputShell}>
        <TextInput
          {...props}
          placeholderTextColor={Colors.textMuted}
          style={styles.input}
        />
        {right}
      </View>
    </View>
  );
}

export function AuthError({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <View style={styles.errorBox} accessibilityRole="alert">
      <Ionicons name="alert-circle-outline" size={16} color={Colors.danger} />
      <Text style={styles.errorText}>{message}</Text>
    </View>
  );
}

export function AuthDivider() {
  return (
    <View style={styles.divider}>
      <View style={styles.dividerLine} />
      <Text style={styles.dividerText}>or continue with</Text>
      <View style={styles.dividerLine} />
    </View>
  );
}

export function AuthProviders() {
  return (
    <View style={styles.providers}>
      <View style={styles.providerButton} accessibilityLabel="Google sign-in is unavailable">
        <Ionicons name="logo-google" size={17} color={Colors.onSurfaceVariant} />
        <Text style={styles.providerText}>Google</Text>
      </View>
      <View style={styles.providerButton} accessibilityLabel="Apple sign-in is unavailable">
        <Ionicons name="logo-apple" size={18} color={Colors.onSurfaceVariant} />
        <Text style={styles.providerText}>Apple</Text>
      </View>
    </View>
  );
}

export function AuthFooter({
  prompt,
  action,
  onPress,
}: {
  prompt: string;
  action: string;
  onPress: () => void;
}) {
  return (
    <View style={styles.footer}>
      <Text style={styles.footerText}>{prompt}</Text>
      <Pressable onPress={onPress} hitSlop={8} accessibilityRole="button">
        <Text style={styles.footerAction}>{action}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: Colors.warmIvory,
  },
  keyboard: {
    flex: 1,
  },
  topBar: {
    height: 60,
    paddingHorizontal: Spacing.pageMargin,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.surfaceCard,
    borderWidth: 1,
    borderColor: 'rgba(210, 196, 190, 0.6)',
  },
  topBarSpacer: {
    width: 40,
    height: 40,
  },
  wordmark: {
    fontFamily: Fonts.serif,
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '600',
    letterSpacing: 0.5,
    color: Colors.darkEspresso,
  },
  scroll: {
    flexGrow: 1,
    paddingHorizontal: Spacing.pageMargin,
    paddingTop: Spacing.xl,
    paddingBottom: Spacing.xxl,
  },
  content: {
    width: '100%',
    maxWidth: 390,
    alignSelf: 'center',
    justifyContent: 'center',
    flexGrow: 1,
  },
  heading: {
    fontFamily: Fonts.serif,
    fontSize: 28,
    lineHeight: 34,
    fontWeight: '600',
    letterSpacing: -0.25,
    color: Colors.darkEspresso,
  },
  subtitle: {
    marginTop: Spacing.xs,
    marginBottom: Spacing.xl,
    fontFamily: Fonts.sans,
    fontSize: 14,
    lineHeight: 21,
    color: Colors.onSurfaceVariant,
  },
  formCard: {
    padding: Spacing.xl,
    gap: Spacing.md,
    borderRadius: Radius.lg,
    backgroundColor: Colors.surfaceCard,
    ...Shadows.card,
  },
  field: {
    gap: Spacing.xs,
  },
  labelRow: {
    minHeight: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  label: {
    fontFamily: Fonts.sansMedium,
    fontSize: 12,
    lineHeight: 17,
    fontWeight: '500',
    color: Colors.darkEspresso,
  },
  inputShell: {
    minHeight: 50,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    borderRadius: Radius.sm,
    backgroundColor: Colors.surfaceLow,
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
  },
  input: {
    flex: 1,
    minWidth: 0,
    minHeight: 48,
    paddingVertical: 0,
    fontFamily: Fonts.sans,
    fontSize: 14,
    lineHeight: 20,
    color: Colors.darkEspresso,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.sm,
    padding: Spacing.md,
    borderRadius: Radius.sm,
    backgroundColor: Colors.dangerSoft,
    borderLeftWidth: 2,
    borderLeftColor: Colors.danger,
  },
  errorText: {
    flex: 1,
    fontFamily: Fonts.sans,
    fontSize: 12,
    lineHeight: 18,
    color: Colors.danger,
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginTop: Spacing.xs,
  },
  dividerLine: {
    flex: 1,
    height: StyleSheet.hairlineWidth,
    backgroundColor: Colors.outlineVariant,
  },
  dividerText: {
    fontFamily: Fonts.sans,
    fontSize: 12,
    lineHeight: 17,
    color: Colors.onSurfaceVariant,
  },
  providers: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  providerButton: {
    flex: 1,
    minHeight: 42,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    paddingHorizontal: Spacing.sm,
    borderRadius: Radius.pill,
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
    backgroundColor: Colors.surfaceCard,
  },
  providerText: {
    fontFamily: Fonts.sansMedium,
    fontSize: 12,
    lineHeight: 16,
    color: Colors.onSurfaceVariant,
  },
  footer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    alignItems: 'center',
    gap: Spacing.xs,
    marginTop: Spacing.xl,
  },
  footerText: {
    fontFamily: Fonts.sans,
    fontSize: 13,
    lineHeight: 18,
    color: Colors.onSurfaceVariant,
  },
  footerAction: {
    fontFamily: Fonts.sansMedium,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '600',
    color: Colors.cognacText,
  },
  pressed: {
    opacity: 0.65,
  },
});
