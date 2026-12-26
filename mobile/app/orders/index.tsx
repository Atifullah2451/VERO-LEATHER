import React from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { EmptyState, ScreenHeader } from '../../src/components/ScreenHeader';
import { useStore } from '../../src/context/StoreContext';
import { Colors, Fonts, Spacing } from '../../src/theme';
import { formatCurrency, formatDate } from '../../src/utils/format';

export default function OrdersScreen() {
  const router = useRouter();
  const { user, orders } = useStore();

  if (!user) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <ScreenHeader title="Orders" uppercase />
        <EmptyState
          icon="lock-closed-outline"
          title="Sign in required"
          description="Sign in to view your order history and fulfillment updates."
          actionTitle="Sign In"
          onAction={() => router.replace('/(auth)/login')}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScreenHeader title="Orders" uppercase />
      {orders.length === 0 ? (
        <EmptyState
          icon="receipt-outline"
          title="No orders yet"
          description="Placed orders and receipts will appear here."
          actionTitle="Discover Collection"
          onAction={() => router.replace('/(tabs)/categories')}
        />
      ) : (
        <FlatList
          data={orders}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ padding: Spacing.lg, gap: 12, paddingBottom: 32 }}
          renderItem={({ item }) => {
            const statusColor =
              item.status === 'Delivered'
                ? Colors.olive
                : item.status === 'Cancelled'
                  ? Colors.danger
                  : Colors.cognac;
            return (
              <Pressable
                onPress={() => router.push(`/orders/${item.id}`)}
                style={({ pressed }) => [styles.card, pressed && { opacity: 0.85 }]}
              >
                <View style={styles.rowTop}>
                  <Text style={styles.num}>{item.orderNumber}</Text>
                  <Text style={[styles.status, { color: statusColor }]}>{item.status.toUpperCase()}</Text>
                </View>
                <Text style={styles.meta}>
                  {formatDate(item.createdAt)} · {item.items.length} piece{item.items.length === 1 ? '' : 's'} ·{' '}
                  {item.paymentMethod === 'cod' ? 'Cash on Delivery' : 'Demo Card'}
                </Text>
                <View style={styles.rowBottom}>
                  <Text style={styles.total}>{formatCurrency(item.total)}</Text>
                  <View style={styles.viewRow}>
                    <Text style={styles.viewText}>DETAILS</Text>
                    <Ionicons name="chevron-forward" size={14} color={Colors.charcoal} />
                  </View>
                </View>
              </Pressable>
            );
          }}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.ivory },
  card: { backgroundColor: Colors.white, borderWidth: 1, borderColor: Colors.stone, padding: 16, gap: 8 },
  rowTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  num: { fontFamily: Fonts.sansMedium, fontSize: 13.5, fontWeight: '700', letterSpacing: 0.4, color: Colors.charcoal },
  status: { fontFamily: Fonts.sansMedium, fontSize: 10, letterSpacing: 1.1 },
  meta: { fontFamily: Fonts.sans, fontSize: 12, color: Colors.textSecondary },
  rowBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 10,
    marginTop: 2,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Colors.stone,
  },
  total: { fontFamily: Fonts.serif, fontSize: 18, color: Colors.charcoal },
  viewRow: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  viewText: { fontFamily: Fonts.sansMedium, fontSize: 10, letterSpacing: 1.1, color: Colors.charcoal },
});
