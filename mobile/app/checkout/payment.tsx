import React, { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Button } from '../../src/components/Button';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { useStore } from '../../src/context/StoreContext';
import { getFriendlyErrorMessage } from '../../src/firebase/config';
import { Colors, Fonts, Spacing } from '../../src/theme';
import type { PaymentMethod } from '../../src/types';
import { formatCurrency } from '../../src/utils/format';
import { calculateOrderTotals, validateDemoCardFields } from '../../src/utils/validation';

export default function DemoPaymentScreen() {
  const router = useRouter();
  const { cart, checkoutAddress, placeOrder } = useStore();
  const [method, setMethod] = useState<PaymentMethod>('cod');
  const [holder, setHolder] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const totals = calculateOrderTotals(cart);

  const handlePlaceOrder = async () => {
    if (method === 'demo_card') {
      const err = validateDemoCardFields(holder, cardNumber, expiry, cvv);
      if (err) {
        Alert.alert('Demo Card Validation', err);
        return;
      }
    }
    setSubmitting(true);
    try {
      await placeOrder(method);
      setCardNumber('');
      setCvv('');
      router.replace('/checkout/success');
    } catch (e) {
      Alert.alert('Order Failed', getFriendlyErrorMessage(e));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScreenHeader title="Payment" uppercase />
      <View style={styles.stepper}>
        <Text style={styles.step}>01  ADDRESS</Text>
        <View style={styles.stepRule} />
        <Text style={[styles.step, styles.stepActive]}>02  PAYMENT</Text>
        <View style={styles.stepRule} />
        <Text style={styles.step}>03  DONE</Text>
      </View>

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <Text style={styles.heading}>Select payment</Text>
          <Text style={styles.notice}>
            Prices and stock are re-verified securely before order creation. No real money is charged and no card details are stored.
          </Text>

          <Pressable onPress={() => setMethod('cod')} style={[styles.opt, method === 'cod' && styles.optActive]}>
            <Ionicons
              name={method === 'cod' ? 'radio-button-on' : 'radio-button-off'}
              size={19}
              color={method === 'cod' ? Colors.cognac : Colors.textMuted}
            />
            <View style={{ flex: 1 }}>
              <Text style={styles.optTitle}>Cash on Delivery</Text>
              <Text style={styles.optDesc}>Pay upon arrival at your delivery address.</Text>
            </View>
            <Ionicons name="cash-outline" size={20} color={Colors.olive} />
          </Pressable>

          <Pressable onPress={() => setMethod('demo_card')} style={[styles.opt, method === 'demo_card' && styles.optActive]}>
            <Ionicons
              name={method === 'demo_card' ? 'radio-button-on' : 'radio-button-off'}
              size={19}
              color={method === 'demo_card' ? Colors.cognac : Colors.textMuted}
            />
            <View style={{ flex: 1 }}>
              <Text style={styles.optTitle}>Demo Card (Simulated)</Text>
              <Text style={styles.optDesc}>Use test card values only — never stored.</Text>
            </View>
            <Ionicons name="card-outline" size={20} color={Colors.olive} />
          </Pressable>

          {method === 'demo_card' ? (
            <View style={styles.cardBox}>
              <View style={styles.warnRow}>
                <Ionicons name="lock-closed-outline" size={14} color={Colors.cognac} />
                <Text style={styles.cardWarn}>DEMO FIELDS ONLY — DO NOT ENTER REAL CARD DATA</Text>
              </View>
              <Text style={styles.label}>CARDHOLDER NAME</Text>
              <TextInput value={holder} onChangeText={setHolder} placeholder="Alex Mercer (Test)" placeholderTextColor={Colors.textMuted} style={styles.input} />
              <Text style={styles.label}>TEST CARD NUMBER</Text>
              <TextInput value={cardNumber} onChangeText={setCardNumber} keyboardType="numeric" maxLength={19} placeholder="4242 4242 4242 4242" placeholderTextColor={Colors.textMuted} style={styles.input} />
              <View style={styles.row}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.label}>EXPIRY (MM/YY)</Text>
                  <TextInput value={expiry} onChangeText={setExpiry} maxLength={5} placeholder="12/28" placeholderTextColor={Colors.textMuted} style={styles.input} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.label}>TEST CVV</Text>
                  <TextInput value={cvv} onChangeText={setCvv} secureTextEntry keyboardType="numeric" maxLength={4} placeholder="123" placeholderTextColor={Colors.textMuted} style={styles.input} />
                </View>
              </View>
            </View>
          ) : null}

          {checkoutAddress ? (
            <View style={styles.shipBox}>
              <Text style={styles.shipEyebrow}>DELIVERING TO</Text>
              <Text style={styles.shipName}>{checkoutAddress.fullName}</Text>
              <Text style={styles.shipLine}>
                {checkoutAddress.street}, {checkoutAddress.city}, {checkoutAddress.postalCode}
              </Text>
            </View>
          ) : null}

          <View style={styles.totalCard}>
            <Text style={styles.totalLabel}>Amount Due</Text>
            <Text style={styles.totalValue}>{formatCurrency(totals.total)}</Text>
          </View>

          <Button
            title={`Place Order · ${formatCurrency(totals.total)}`}
            onPress={handlePlaceOrder}
            loading={submitting}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.ivory },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    backgroundColor: Colors.creamSoft,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.stone,
    gap: 10,
  },
  step: { fontFamily: Fonts.sansMedium, fontSize: 10, letterSpacing: 1.1, color: Colors.textMuted },
  stepActive: { color: Colors.charcoal, fontWeight: '600' },
  stepRule: { width: 18, height: StyleSheet.hairlineWidth, backgroundColor: Colors.stone },
  body: { padding: Spacing.lg, paddingBottom: 34, gap: 12 },
  heading: { fontFamily: Fonts.serif, fontSize: 24, color: Colors.charcoal },
  notice: { fontFamily: Fonts.sans, fontSize: 12.5, color: Colors.textSecondary, lineHeight: 18, marginBottom: 4 },
  opt: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
    padding: 15,
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.stone,
  },
  optActive: { borderColor: Colors.charcoal, backgroundColor: Colors.creamSoft },
  optTitle: { fontFamily: Fonts.serif, fontSize: 16, color: Colors.charcoal },
  optDesc: { fontFamily: Fonts.sans, fontSize: 12, color: Colors.textSecondary, marginTop: 2 },
  cardBox: { backgroundColor: Colors.white, borderWidth: 1, borderColor: Colors.stone, padding: 16 },
  warnRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8 },
  cardWarn: { fontFamily: Fonts.sansMedium, fontSize: 9.5, letterSpacing: 0.9, color: Colors.cognac },
  label: {
    fontFamily: Fonts.sansMedium,
    fontSize: 10,
    letterSpacing: 1.2,
    color: Colors.textSecondary,
    marginTop: 12,
    marginBottom: 6,
  },
  input: {
    minHeight: 46,
    borderWidth: 1,
    borderColor: Colors.stone,
    backgroundColor: Colors.ivory,
    paddingHorizontal: 13,
    fontFamily: Fonts.sans,
    fontSize: 14,
    color: Colors.text,
  },
  row: { flexDirection: 'row', gap: 12 },
  shipBox: { backgroundColor: Colors.creamSoft, borderWidth: 1, borderColor: Colors.stone, padding: 14, marginTop: 4 },
  shipEyebrow: { fontFamily: Fonts.sansMedium, fontSize: 9.5, letterSpacing: 1.2, color: Colors.olive, marginBottom: 4 },
  shipName: { fontFamily: Fonts.serif, fontSize: 15, color: Colors.charcoal },
  shipLine: { fontFamily: Fonts.sans, fontSize: 12, color: Colors.textSecondary, marginTop: 2 },
  totalCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.stone,
    padding: 16,
    marginTop: 4,
    marginBottom: 6,
  },
  totalLabel: { fontFamily: Fonts.serif, fontSize: 18, color: Colors.charcoal },
  totalValue: { fontFamily: Fonts.sansMedium, fontSize: 18, fontWeight: '700', color: Colors.charcoal },
});
