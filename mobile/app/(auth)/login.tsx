import React, { useState } from 'react';
import { Pressable, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Button } from '../../src/components/Button';
import { AuthDivider, AuthError, AuthFooter, AuthInput, AuthProviders, AuthShell } from '../../src/components/AuthExperience';
import { useStore } from '../../src/context/StoreContext';
import { getFriendlyErrorMessage } from '../../src/firebase/config';
import { Colors, Fonts } from '../../src/theme';
import { isValidEmail } from '../../src/utils/validation';

export default function LoginScreen() {
  const router = useRouter();
  const { login } = useStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (loading) return;
    setError(null);
    if (!isValidEmail(email)) return setError('Please enter a valid email address.');
    if (!password) return setError('Please enter your password.');
    setLoading(true);
    try {
      await login(email.trim(), password);
      router.replace('/(tabs)');
    } catch (e) {
      setError(getFriendlyErrorMessage(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      backRoute="/onboarding"
      heading="Welcome Back"
      subtitle="Sign in to view your orders, saved pieces, and bag."
      footer={
        <AuthFooter
          prompt="New to VERO LEATHER?"
          action="Create Account"
          onPress={() => router.push('/(auth)/signup')}
        />
      }
    >
      <AuthError message={error} />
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
        labelRight={
          <Pressable onPress={() => router.push('/(auth)/forgot-password')} hitSlop={8} accessibilityRole="button">
            <Text style={styles.forgotText}>Forgot password?</Text>
          </Pressable>
        }
        value={password}
        onChangeText={setPassword}
        placeholder="Enter your password"
        secureTextEntry={!showPassword}
        returnKeyType="done"
        onSubmitEditing={handleLogin}
        right={
          <Pressable
            onPress={() => setShowPassword((value) => !value)}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel={showPassword ? 'Hide password' : 'Show password'}
          >
            <Ionicons name={showPassword ? 'eye-off-outline' : 'eye-outline'} size={18} color={Colors.onSurfaceVariant} />
          </Pressable>
        }
      />
      <Button title="Sign In" onPress={handleLogin} loading={loading} />
      <AuthDivider />
      <AuthProviders />
    </AuthShell>
  );
}

const styles = {
  forgotText: {
    fontFamily: Fonts.sansMedium,
    fontSize: 11,
    lineHeight: 15,
    color: Colors.cognacText,
  },
};
