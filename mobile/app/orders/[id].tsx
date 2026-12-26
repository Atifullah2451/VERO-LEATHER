import React, { useState } from 'react';
import { Alert, Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Button } from '../../src/components/Button';
import { EmptyState, ScreenHeader } from '../../src/components/ScreenHeader';
import { resolveImageSource } from '../../src/constants/images';
import { useStore } from '../../src/context/StoreContext';
import { getFriendlyErrorMessage } from '../../src/firebase/config';
import { Colors, Fonts, Spacing } from '../../src/theme';
import { formatCurrency, formatDate } from '../../src/utils/format';

const TIMELINE = ['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered'] as const;

export default function OrderDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { orders, cancelOrder } = useStore();
  const [cancelling, setCancelling] = useState(false);

  const order = orders.find((o) => o.id === id);

  if (!order) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <ScreenHeader title="Order Details" uppercase />
        <EmptyState
          icon="alert-circle-outline"
          title="Order not found"
          description="Return to Orders to browse your history."
          actionTitle="Orders"
          onAction={() => router.replace('/orders')}
        />
      </SafeAreaView>
    );
  }

  const activeIdx = TIMELINE.indexOf(order.status as (typeof TIMELINE)[number]);

  const handleCancel = () => {
    Alert.alert('Cancel Order', `Cancel pending order ${order.orderNumber}?`, [
      { text: 'Keep Order', style: 'cancel' },
      {
        text: 'Cancel Order',
        style: 'destructive',
        onPress: async () => {
          setCancelling(true);
          try {
            await cancelOrder(order.id);
          } catch (e) {
            Alert.alert('Error', getFriendlyErrorMessage(e));
          } finally {
            setCancelling(false);
          }
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScreenHeader title={order.orderNumber} uppercase />
      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        <View style={styles.box}>
          <Text style={styles.eyebrow}>FULFILLMENT STATUS</Text>
          <Text style={styles.status}>{order.status}</Text>
          <Text style={styles.meta}>Placed {formatDate(order.createdAt)} · Ref {order.transactionRef}</Text>

          {order.status !== 'Cancelled' ? (
            <View style={styles.timeline}>
              {TIMELINE.map((stage, i) => {
                const done = i <= activeIdx;
                return (
                  <View key={stage} style={styles.stageCol}>
                    <View style={[styles.stageDot, done && styles.stageDotDone]} />
                    <Text style={[styles.stageLabel, done && styles.stageLabelDone]} numberOfLines={1}>
                      {stage}
                    </Text>
                  </View>
                );
              })}
            </View>
          ) : null}
        </View>

        <View style={styles.box}>
          <Text style={styles.eyebrow}>ITEMS ({order.items.length})</Text>
          {order.items.map((item, idx) => (
            <View key={`${item.productId}-${idx}`} style={[styles.itemRow, idx > 0 && styles.itemBorder]}>
              <Image source={resolveImageSource(item.productImage, item.color)} style={styles.img} resizeMode="cover" />
              <View style={{ flex: 1 }}>
                <Text style={styles.itemName}>{item.productName}</Text>
                <Text style={styles.meta}>Qty {item.quantity} · Size {item.size} · {item.color}</Text>
              </View>
              <Text style={styles.itemTotal}>{formatCurrency(item.lineTotal)}</Text>
            </View>
          ))}
        </View>

        <View style={styles.box}>
          <Text style={styles.eyebrow}>DELIVERY ADDRESS</Text>
          <Text style={styles.addrName}>{order.shippingAddress.fullName}</Text>
          <Text style={styles.meta}>
            {order.shippingAddress.street}, {order.shippingAddress.city}, {order.shippingAddress.postalCode}
          </Text>
          <Text style={styles.meta}>{order.shippingAddress.country} · {order.shippingAddress.phone}</Text>
        </View>

        <View style={styles.box}>
          <Text style={styles.eyebrow}>PAYMENT SUMMARY</Text>
          <View style={styles.sumRow}>
            <Text style={styles.meta}>Method</Text>
            <Text style={styles.sumVal}>{order.paymentMethod === 'cod' ? 'Cash on Delivery' : 'Demo Card'}</Text>
          </View>
          <View style={styles.sumRow}>
            <Text style={styles.meta}>Subtotal</Text>
            <Text style={styles.sumVal}>{formatCurrency(order.subtotal)}</Text>
          </View>
          <View style={styles.sumRow}>
            <Text style={styles.meta}>Shipping</Text>
            <Text style={[styles.sumVal, order.shippingFee === 0 && { color: Colors.olive }]}>
              {order.shippingFee === 0 ? 'Complimentary' : formatCurrency(order.shippingFee)}
            </Text>
          </View>
          <View style={[styles.sumRow, styles.totalRow]}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalVal}>{formatCurrency(order.total)}</Text>
          </View>
        </View>

        {order.status === 'Pending' ? (
          <Button title="Cancel Pending Order" variant="danger" loading={cancelling} onPress={handleCancel} />
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.ivory },
  body: { padding: Spacing.lg, gap: 14, paddingBottom: 34 },
  box: { backgroundColor: Colors.white, borderWidth: 1, borderColor: Colors.stone, padding: 16, gap: 6 },
  eyebrow: { fontFamily: Fonts.sansMedium, fontSize: 9.5, letterSpacing: 1.3, color: Colors.olive, marginBottom: 2 },
  status: { fontFamily: Fonts.serif, fontSize: 22, color: Colors.charcoal },
  meta: { fontFamily: Fonts.sans, fontSize: 12.5, color: Colors.textSecondary },
  timeline: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Colors.stone,
  },
  stageCol: { alignItems: 'center', flex: 1, gap: 6 },
  stageDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.stone },
  stageDotDone: { backgroundColor: Colors.charcoal },
  stageLabel: { fontFamily: Fonts.sans, fontSize: 9, color: Colors.textMuted },
  stageLabelDone: { color: Colors.charcoal, fontWeight: '600' },
  itemRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10 },
  itemBorder: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: Colors.stone },
  img: { width: 52, height: 64, backgroundColor: Colors.surfaceMuted },
  itemName: { fontFamily: Fonts.serif, fontSize: 15, color: Colors.charcoal },
  itemTotal: { fontFamily: Fonts.sansMedium, fontSize: 13, fontWeight: '600', color: Colors.text },
  addrName: { fontFamily: Fonts.serif, fontSize: 16, color: Colors.charcoal },
  sumRow: { flexDirection: 'row', justifyContent: 'space-between', paddingTop: 2 },
  sumVal: { fontFamily: Fonts.sansMedium, fontSize: 12.5, color: Colors.charcoal },
  totalRow: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Colors.stone,
    paddingTop: 10,
    marginTop: 4,
  },
  totalLabel: { fontFamily: Fonts.serif, fontSize: 17, color: Colors.charcoal },
  totalVal: { fontFamily: Fonts.sansMedium, fontSize: 16, fontWeight: '700', color: Colors.charcoal },
});
