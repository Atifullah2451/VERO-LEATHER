import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Button } from '../../src/components/Button';
import { useStore } from '../../src/context/StoreContext';
import { Colors, Fonts, Spacing } from '../../src/theme';
import { formatCurrency } from '../../src/utils/format';

export default function OrderSuccessScreen() {
  const router = useRouter();
  const { lastOrder } = useStore();

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <View style={styles.container}>
        <View style={styles.iconRing}>
          <Ionicons name="checkmark" size={28} color={Colors.white} />
        </View>
        <Text style={styles.eyebrow}>ORDER CONFIRMED</Text>
        <Text style={styles.title}>Thank you for your order</Text>
        <Text style={styles.subtitle}>
          Your receipt has been saved to your account. Track delivery progress anytime under Orders.
        </Text>

        {lastOrder ? (
          <View style={styles.receipt}>
            <Row label="ORDER NUMBER" value={lastOrder.orderNumber} />
            <Row label="REFERENCE" value={lastOrder.transactionRef} />
            <Row label="PAYMENT" value={lastOrder.paymentMethod === 'cod' ? 'Cash on Delivery' : 'Demo Card'} />
            <Row label="STATUS" value={lastOrder.status} highlight />
            <View style={styles.rule} />
            <Row label="TOTAL" value={formatCurrency(lastOrder.total)} bold />
          </View>
        ) : null}

        <View style={{ width: '100%', gap: 10 }}>
          <Button title="View Orders" onPress={() => router.replace('/orders')} />
          <Button title="Continue Shopping" variant="outline" onPress={() => router.replace('/(tabs)')} />
        </View>
      </View>
    </SafeAreaView>
  );
}

function Row({ label, value, bold, highlight }: { label: string; value: string; bold?: boolean; highlight?: boolean }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text
        style={[
          styles.rowVal,
          highlight && { color: Colors.olive, fontWeight: '600' },
          bold && { fontWeight: '700', fontSize: 16 },
        ]}
      >
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.ivory },
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: Spacing.xxl },
  iconRing: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: Colors.charcoal,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  eyebrow: { fontFamily: Fonts.sansMedium, fontSize: 10, letterSpacing: 1.6, color: Colors.olive },
  title: { fontFamily: Fonts.serif, fontSize: 28, color: Colors.charcoal, marginTop: 8, textAlign: 'center' },
  subtitle: {
    fontFamily: Fonts.sans,
    fontSize: 13.5,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    marginTop: 8,
    marginBottom: 26,
  },
  receipt: {
    width: '100%',
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.stone,
    padding: 18,
    gap: 11,
    marginBottom: 26,
  },
  rule: { height: StyleSheet.hairlineWidth, backgroundColor: Colors.stone, marginVertical: 2 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  rowLabel: { fontFamily: Fonts.sansMedium, fontSize: 10, letterSpacing: 1.1, color: Colors.textSecondary },
  rowVal: { fontFamily: Fonts.sansMedium, fontSize: 13, color: Colors.charcoal },
});
