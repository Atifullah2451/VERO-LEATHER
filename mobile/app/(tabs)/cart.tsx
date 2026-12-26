import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Button } from '../../src/components/Button';
import { useFloatingTabBarOffset } from '../../src/components/FloatingTabBar';
import { EmptyState } from '../../src/components/ScreenHeader';
import { resolveImageSource } from '../../src/constants/images';
import { useStore } from '../../src/context/StoreContext';
import { getFriendlyErrorMessage } from '../../src/firebase/config';
import { Colors, Fonts, Radius, Shadows, Spacing } from '../../src/theme';
import { formatCurrency } from '../../src/utils/format';
import { calculateOrderTotals, validateCartStock } from '../../src/utils/validation';

export default function CartScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const {
    cart,
    cartCount,
    cartLoading,
    cartError,
    retryCartSync,
    products,
    user,
    updateQty,
    removeCartItem,
    clearCart,
  } = useStore();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [clearing, setClearing] = useState(false);
  const tabBarOffset = useFloatingTabBarOffset();

  const horizontalPad = width < 360 ? Spacing.lg : Spacing.pageMargin;
  const totals = calculateOrderTotals(cart);

  const getMaxQty = (productId: string) => {
    const product = products.find((p) => p.id === productId);
    return Math.max(1, Math.min(20, product ? Math.floor(product.stock) : 20));
  };

  const handleUpdateQty = async (itemId: string, nextQty: number) => {
    if (busyId || clearing) return;
    setBusyId(itemId);
    try {
      await updateQty(itemId, nextQty);
    } catch (error) {
      Alert.alert('Update Failed', getFriendlyErrorMessage(error));
    } finally {
      setBusyId(null);
    }
  };

  const handleRemoveItem = async (itemId: string) => {
    if (busyId || clearing) return;
    setBusyId(itemId);
    try {
      await removeCartItem(itemId);
    } catch (error) {
      Alert.alert('Remove Failed', getFriendlyErrorMessage(error));
    } finally {
      setBusyId(null);
    }
  };

  const handleClearBag = () => {
    if (clearing || cart.length === 0) return;
    Alert.alert('Clear Bag', 'Remove all items from your shopping bag?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Clear All',
        style: 'destructive',
        onPress: async () => {
          setClearing(true);
          try {
            await clearCart();
          } catch (error) {
            Alert.alert('Clear Failed', getFriendlyErrorMessage(error));
          } finally {
            setClearing(false);
          }
        },
      },
    ]);
  };

  const handleCheckout = () => {
    const stockErr = validateCartStock(cart, products);
    if (stockErr) {
      Alert.alert('Stock Check', stockErr);
      return;
    }
    if (!user) {
      Alert.alert('Sign In Required', 'Please sign in to proceed to checkout.', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Sign In', onPress: () => router.push('/(auth)/login') },
      ]);
      return;
    }
    router.push('/checkout');
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {/* Stitch Header */}
      <View style={[styles.header, { paddingHorizontal: horizontalPad }]}>
        <Text style={styles.heading}>Shopping Bag</Text>
        <View style={styles.headerMeta}>
          <Text style={styles.itemCount}>
            {cartCount} Item{cartCount === 1 ? '' : 's'}
          </Text>
          {cart.length > 0 ? (
            <Pressable onPress={handleClearBag} disabled={clearing} hitSlop={8}>
              <Text style={[styles.clearLink, clearing && styles.disabled]}>
                {clearing ? 'Clearing...' : 'Clear'}
              </Text>
            </Pressable>
          ) : null}
        </View>
      </View>

      {cartLoading && cart.length === 0 ? (
        <View style={[styles.loadingWrap, { paddingBottom: tabBarOffset }]}>
          <ActivityIndicator size="small" color={Colors.darkEspresso} />
          <Text style={styles.loadingText}>Loading your bag...</Text>
        </View>
      ) : cartError && cart.length === 0 ? (
        <View style={{ flex: 1, paddingBottom: tabBarOffset }}>
          <EmptyState
            icon="alert-circle-outline"
            title="Could not load bag"
            description={cartError}
            actionTitle="Try Again"
            onAction={retryCartSync}
          />
        </View>
      ) : cart.length === 0 ? (
        <View style={{ flex: 1, paddingBottom: tabBarOffset }}>
          <EmptyState
            icon="bag-outline"
            title="Your bag is empty"
            description="Explore tailored outerwear, bags, footwear, belts, and small leather goods."
            actionTitle="Discover Collection"
            onAction={() => router.push('/(tabs)/categories')}
          />
        </View>
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.content,
            { paddingHorizontal: horizontalPad, paddingBottom: tabBarOffset },
          ]}
        >
          {cartError ? (
            <View style={styles.errorBanner}>
              <Ionicons name="alert-circle-outline" size={16} color={Colors.danger} />
              <Text style={styles.errorBannerText}>{cartError}</Text>
              <Pressable onPress={retryCartSync} hitSlop={8}>
                <Text style={styles.retryLink}>Retry</Text>
              </Pressable>
            </View>
          ) : null}

          {/* Bag Item Cards */}
          <View style={styles.itemsList}>
            {cart.map((item) => {
              const maxQty = getMaxQty(item.productId);
              const productImages = products.find((product) => product.id === item.productId)?.images || item.productImage;
              const isBusy = busyId === item.id || clearing;
              const atMin = item.quantity <= 1;
              const atMax = item.quantity >= maxQty;

              return (
                <View key={item.id} style={[styles.itemCard, isBusy && styles.itemBusy]}>
                  <Pressable
                    onPress={() => router.push(`/products/${item.productId}`)}
                    style={styles.thumbWrap}
                  >
                    <Image
                      source={resolveImageSource(productImages, item.color)}
                      style={styles.thumb}
                      resizeMode="cover"
                    />
                  </Pressable>

                  <View style={styles.itemBody}>
                    <View style={styles.itemTopRow}>
                      <Pressable
                        onPress={() => router.push(`/products/${item.productId}`)}
                        style={{ flex: 1 }}
                      >
                        <Text style={styles.itemName} numberOfLines={1}>
                          {item.productName}
                        </Text>
                      </Pressable>
                      <Pressable
                        onPress={() => handleRemoveItem(item.id)}
                        disabled={isBusy}
                        hitSlop={8}
                        accessibilityLabel={`Remove ${item.productName}`}
                        style={isBusy ? styles.disabled : undefined}
                      >
                        <Ionicons name="close" size={16} color={Colors.onSurfaceVariant} />
                      </Pressable>
                    </View>

                    <Text style={styles.itemVariant} numberOfLines={1}>
                      {item.color} · {item.size}
                    </Text>

                    <View style={styles.itemBottomRow}>
                      <View>
                        <Text style={styles.itemPrice}>
                          {formatCurrency(item.unitPrice * item.quantity)}
                        </Text>
                        {item.quantity > 1 ? (
                          <Text style={styles.unitHint}>
                            {formatCurrency(item.unitPrice)} each
                          </Text>
                        ) : null}
                      </View>

                      <View style={styles.stepper}>
                        <Pressable
                          onPress={() => handleUpdateQty(item.id, item.quantity - 1)}
                          disabled={isBusy || atMin}
                          hitSlop={4}
                          accessibilityLabel="Decrease quantity"
                          style={[styles.stepBtn, (isBusy || atMin) && styles.disabled]}
                        >
                          <Ionicons name="remove" size={15} color={Colors.darkEspresso} />
                        </Pressable>
                        <Text style={styles.qtyVal}>{item.quantity}</Text>
                        <Pressable
                          onPress={() => handleUpdateQty(item.id, item.quantity + 1)}
                          disabled={isBusy || atMax}
                          hitSlop={4}
                          accessibilityLabel="Increase quantity"
                          style={[styles.stepBtn, (isBusy || atMax) && styles.disabled]}
                        >
                          <Ionicons name="add" size={15} color={Colors.darkEspresso} />
                        </Pressable>
                      </View>
                    </View>
                  </View>
                </View>
              );
            })}
          </View>

          {/* Summary Card */}
          <View style={styles.summaryCard}>
            <Text style={styles.summaryTitle}>Summary</Text>

            <View style={styles.summaryRows}>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Subtotal</Text>
                <Text style={styles.summaryValue}>{formatCurrency(totals.subtotal)}</Text>
              </View>

              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Express Delivery</Text>
                {totals.shippingFee === 0 ? (
                  <View style={styles.freePill}>
                    <Text style={styles.freePillText}>Complimentary</Text>
                  </View>
                ) : (
                  <Text style={styles.summaryValue}>{formatCurrency(totals.shippingFee)}</Text>
                )}
              </View>

              {totals.freeShippingRemaining > 0 ? (
                <Text style={styles.shippingHint}>
                  Add {formatCurrency(totals.freeShippingRemaining)} more for complimentary delivery.
                </Text>
              ) : null}

              <View style={styles.totalRow}>
                <Text style={styles.totalLabel}>Total</Text>
                <Text style={styles.totalValue}>{formatCurrency(totals.total)}</Text>
              </View>
            </View>

            <Button
              title={user ? 'Checkout' : 'Sign In to Checkout'}
              onPress={handleCheckout}
              disabled={clearing}
              style={styles.checkoutBtn}
            />

            <Pressable
              onPress={() => router.push('/(tabs)/categories')}
              disabled={clearing}
              style={styles.continueWrap}
            >
              <Text style={styles.continueText}>Continue Shopping</Text>
            </Pressable>
          </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: Colors.warmIvory,
  },
  header: {
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.warmIvory,
  },
  heading: {
    fontFamily: Fonts.serif,
    fontSize: 24,
    lineHeight: 30,
    fontWeight: '600',
    letterSpacing: -0.2,
    color: Colors.darkEspresso,
  },
  headerMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  itemCount: {
    fontFamily: Fonts.sansMedium,
    fontSize: 12,
    lineHeight: 16,
    color: Colors.onSurfaceVariant,
  },
  clearLink: {
    fontFamily: Fonts.sansMedium,
    fontSize: 12,
    lineHeight: 16,
    color: Colors.cognacText,
    textDecorationLine: 'underline',
  },
  loadingWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  loadingText: {
    fontFamily: Fonts.sans,
    fontSize: 13,
    color: Colors.onSurfaceVariant,
  },
  content: {
    gap: Spacing.xl,
    paddingTop: Spacing.xs,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    padding: Spacing.md,
    borderRadius: Radius.md,
    backgroundColor: Colors.dangerSoft,
    borderWidth: 1,
    borderColor: Colors.danger,
  },
  errorBannerText: {
    flex: 1,
    fontFamily: Fonts.sans,
    fontSize: 12,
    color: Colors.danger,
  },
  retryLink: {
    fontFamily: Fonts.sansMedium,
    fontSize: 12,
    color: Colors.darkEspresso,
    textDecorationLine: 'underline',
  },
  itemsList: {
    gap: Spacing.lg,
  },
  itemCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.lg,
    borderRadius: Radius.lg,
    backgroundColor: Colors.surfaceCard,
    padding: Spacing.lg,
    ...Shadows.card,
  },
  itemBusy: {
    opacity: 0.6,
  },
  thumbWrap: {
    width: 80,
    height: 80,
    borderRadius: Radius.md,
    backgroundColor: Colors.surfaceLow,
    overflow: 'hidden',
  },
  thumb: {
    width: '100%',
    height: '100%',
  },
  itemBody: {
    flex: 1,
    gap: 3,
  },
  itemTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  itemName: {
    fontFamily: Fonts.sansMedium,
    fontSize: 15.5,
    lineHeight: 21,
    fontWeight: '600',
    color: Colors.darkEspresso,
  },
  itemVariant: {
    fontFamily: Fonts.sans,
    fontSize: 12,
    lineHeight: 17,
    color: Colors.onSurfaceVariant,
  },
  itemBottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 6,
    gap: Spacing.sm,
  },
  itemPrice: {
    fontFamily: Fonts.sansMedium,
    fontSize: 13,
    lineHeight: 16,
    fontWeight: '600',
    color: Colors.cognacText,
  },
  unitHint: {
    fontFamily: Fonts.sans,
    fontSize: 11,
    color: Colors.textMuted,
    marginTop: 1,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    borderRadius: Radius.pill,
    backgroundColor: Colors.surfaceLow,
    paddingHorizontal: 6,
    paddingVertical: 4,
  },
  stepBtn: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyVal: {
    minWidth: 20,
    textAlign: 'center',
    fontFamily: Fonts.sansMedium,
    fontSize: 12.5,
    fontWeight: '600',
    color: Colors.darkEspresso,
  },
  disabled: {
    opacity: 0.32,
  },
  summaryCard: {
    borderRadius: Radius.lg,
    backgroundColor: Colors.surfaceCard,
    padding: Spacing.lg,
    gap: Spacing.md,
    ...Shadows.card,
  },
  summaryTitle: {
    fontFamily: Fonts.serif,
    fontSize: 20,
    lineHeight: 26,
    fontWeight: '600',
    color: Colors.darkEspresso,
  },
  summaryRows: {
    gap: Spacing.sm,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  summaryLabel: {
    fontFamily: Fonts.sans,
    fontSize: 14,
    lineHeight: 21,
    color: Colors.onSurfaceVariant,
  },
  summaryValue: {
    fontFamily: Fonts.sansMedium,
    fontSize: 14,
    lineHeight: 21,
    color: Colors.darkEspresso,
  },
  freePill: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: Radius.pill,
    backgroundColor: Colors.oliveTint,
  },
  freePillText: {
    fontFamily: Fonts.sansMedium,
    fontSize: 11.5,
    lineHeight: 14,
    fontWeight: '500',
    color: Colors.oliveTintText,
  },
  shippingHint: {
    fontFamily: Fonts.sans,
    fontSize: 12,
    lineHeight: 16,
    color: Colors.mutedOlive,
  },
  totalRow: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'rgba(210, 196, 190, 0.7)',
    paddingTop: Spacing.md,
    marginTop: Spacing.xs,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  totalLabel: {
    fontFamily: Fonts.sansMedium,
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '600',
    color: Colors.darkEspresso,
  },
  totalValue: {
    fontFamily: Fonts.sansMedium,
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '700',
    color: Colors.darkEspresso,
  },
  checkoutBtn: {
    marginTop: Spacing.xs,
  },
  continueWrap: {
    alignItems: 'center',
    paddingVertical: Spacing.xs,
  },
  continueText: {
    fontFamily: Fonts.sansMedium,
    fontSize: 12.5,
    color: Colors.onSurfaceVariant,
    textDecorationLine: 'underline',
  },
});
