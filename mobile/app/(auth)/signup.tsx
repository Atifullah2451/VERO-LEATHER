import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Button } from '../../src/components/Button';
import { AuthDivider, AuthError, AuthFooter, AuthInput, AuthProviders, AuthShell } from '../../src/components/AuthExperience';
import { useStore } from '../../src/context/StoreContext';
import { getFriendlyErrorMessage } from '../../src/firebase/config';
import { Colors, Fonts, Radius, Spacing } from '../../src/theme';
import { validateSignup } from '../../src/utils/validation';

export default function SignupScreen() {
  const router = useRouter();
  const { signup } = useStore();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [accepted, setAccepted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSignup = async () => {
    if (loading) return;
    setError(null);
    const validationError = validateSignup(fullName, email, password, confirmPassword);
    if (validationError) return setError(validationError);
    if (!accepted) return setError('Please accept the Terms and Privacy Policy to continue.');
    setLoading(true);
    try {
      await signup(fullName.trim(), email.trim(), password);
      router.replace('/(tabs)');
    } catch (e) {
      setError(getFriendlyErrorMessage(e));
    } finally {
      setLoading(false);
    }
  };

  const passwordToggle = (
    <Pressable
      onPress={() => setShowPassword((value) => !value)}
      hitSlop={10}
      accessibilityRole="button"
      accessibilityLabel={showPassword ? 'Hide password' : 'Show password'}
    >
      <Ionicons name={showPassword ? 'eye-off-outline' : 'eye-outline'} size={18} color={Colors.onSurfaceVariant} />
    </Pressable>
  );

  return (
    <AuthShell
      backRoute="/(auth)/login"
      heading="Create Account"
      subtitle="Join VERO LEATHER for saved pieces, easy checkout, and order updates."
      footer={
        <AuthFooter
          prompt="Already have an account?"
          action="Sign In"
          onPress={() => router.replace('/(auth)/login')}
        />
      }
    >
      <AuthError message={error} />
      <AuthInput
        label="Full name"
        value={fullName}
        onChangeText={setFullName}
        placeholder="Your full name"
        autoCapitalize="words"
        autoComplete="name"
        returnKeyType="next"
      />
      <AuthInput
        label="Email address"
        value={email}
        onChangeText={setEmail}
        placeholder="name@example.com"
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
        returnKeyType="next"
      />
      <AuthInput
        label="Password"
        value={password}
        onChangeText={setPassword}
        placeholder="8+ characters, uppercase and number"
        secureTextEntry={!showPassword}
        returnKeyType="next"
        right={passwordToggle}
      />
      <AuthInput
        label="Confirm password"
        value={confirmPassword}
        onChangeText={setConfirmPassword}
        placeholder="Re-enter your password"
        secureTextEntry={!showPassword}
        returnKeyType="done"
        onSubmitEditing={handleSignup}
        right={passwordToggle}
      />
      <Pressable
        onPress={() => setAccepted((value) => !value)}
        style={styles.termsRow}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: accepted }}
      >
        <View style={[styles.checkbox, accepted && styles.checkboxActive]}>
          {accepted ? <Ionicons name="checkmark" size={13} color={Colors.white} /> : null}
        </View>
        <Text style={styles.termsText}>
          I agree to the Terms of Use and{' '}
          <Text onPress={() => router.push('/privacy')} style={styles.termsLink}>
            Privacy Policy
          </Text>
          .
        </Text>
      </Pressable>
      <Button title="Create Account" onPress={handleSignup} loading={loading} />
      <AuthDivider />
      <AuthProviders />
    </AuthShell>
  );
}

const styles = {
  termsRow: {
    flexDirection: 'row' as const,
    alignItems: 'flex-start' as const,
    gap: Spacing.sm,
    marginTop: Spacing.xs,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: Radius.xs,
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
    backgroundColor: Colors.surfaceLow,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  },
  checkboxActive: {
    backgroundColor: Colors.darkEspresso,
    borderColor: Colors.darkEspresso,
  },
  termsText: {
    flex: 1,
    fontFamily: Fonts.sans,
    fontSize: 12,
    lineHeight: 18,
    color: Colors.onSurfaceVariant,
  },
  termsLink: {
    color: Colors.cognacText,
    textDecorationLine: 'underline' as const,
    fontFamily: Fonts.sansMedium,
  },
};
