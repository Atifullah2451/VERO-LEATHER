import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Button } from '../../src/components/Button';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { useStore } from '../../src/context/StoreContext';
import { getFriendlyErrorMessage } from '../../src/firebase/config';
import { Colors, Fonts, Spacing } from '../../src/theme';
import { isValidEmail } from '../../src/utils/validation';

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const { forgotPassword } = useStore();
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleReset = async () => {
    setError(null);
    if (!isValidEmail(email)) {
      setError('Please enter a valid email address.');
      return;
    }
    setLoading(true);
    try {
      await forgotPassword(email);
      setSent(true);
    } catch (e) {
      setError(getFriendlyErrorMessage(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScreenHeader title="Reset Password" uppercase fallbackRoute="/(auth)/login" />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
          <Text style={styles.eyebrow}>ACCOUNT RECOVERY</Text>
          <Text style={styles.heading}>Reset your password</Text>
          <Text style={styles.subtitle}>
            Enter your account email and we will send secure recovery instructions via Firebase Authentication.
          </Text>

          {error ? (
            <View style={styles.errorBox}>
              <Ionicons name="alert-circle-outline" size={16} color={Colors.danger} />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          {sent ? (
            <View style={styles.successBox}>
              <Ionicons name="checkmark-circle-outline" size={16} color={Colors.olive} />
              <Text style={styles.successText}>
                Reset instructions have been sent if an account exists for {email.trim()}.
              </Text>
            </View>
          ) : null}

          <View style={styles.field}>
            <Text style={styles.label}>EMAIL ADDRESS</Text>
            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder="you@example.com"
              placeholderTextColor={Colors.textMuted}
              autoCapitalize="none"
              keyboardType="email-address"
              style={styles.input}
            />
          </View>

          <Button title="Send Reset Link" onPress={handleReset} loading={loading} />
          <Button
            title="Back to Sign In"
            variant="outline"
            onPress={() => router.replace('/(auth)/login')}
            style={{ marginTop: 12 }}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.ivory },
  body: { padding: Spacing.xxl, paddingTop: Spacing.xxxl },
  eyebrow: { fontFamily: Fonts.sansMedium, fontSize: 10, letterSpacing: 1.4, color: Colors.olive, marginBottom: 8 },
  heading: { fontFamily: Fonts.serif, fontSize: 28, color: Colors.charcoal, marginBottom: 8 },
  subtitle: { fontFamily: Fonts.sans, fontSize: 13.5, color: Colors.textSecondary, lineHeight: 20, marginBottom: 28 },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Colors.dangerSoft,
    borderLeftWidth: 2,
    borderLeftColor: Colors.danger,
    padding: 12,
    marginBottom: 18,
  },
  errorText: { flex: 1, fontFamily: Fonts.sans, fontSize: 12.5, color: Colors.danger, lineHeight: 17 },
  successBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Colors.oliveSoft,
    borderLeftWidth: 2,
    borderLeftColor: Colors.olive,
    padding: 12,
    marginBottom: 18,
  },
  successText: { flex: 1, fontFamily: Fonts.sans, fontSize: 12.5, color: Colors.charcoal, lineHeight: 17 },
  field: { marginBottom: 24 },
  label: { fontFamily: Fonts.sansMedium, fontSize: 10, letterSpacing: 1.2, color: Colors.textSecondary, marginBottom: 6 },
  input: {
    height: 48,
    borderWidth: 1,
    borderColor: Colors.stone,
    backgroundColor: Colors.white,
    paddingHorizontal: 14,
    fontFamily: Fonts.sans,
    fontSize: 14.5,
    color: Colors.text,
  },
});
