import React, { useState } from 'react';
import { Alert, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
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

export default function WishlistScreen() {
  const router = useRouter();
  const { products, wishlistIds, toggleWishlist, addToCart } = useStore();
  const tabBarOffset = useFloatingTabBarOffset();
  const [movingId, setMovingId] = useState<string | null>(null);
  const items = products.filter((product) => wishlistIds.includes(product.id));

  const moveToBag = async (productId: string) => {
    if (movingId) return;
    const product = products.find((item) => item.id === productId);
    if (!product) return;
    setMovingId(productId);
    try {
      await addToCart(product, product.sizes[0] || 'One Size', product.colors[0] || 'Espresso', 1);
      await toggleWishlist(productId);
      Alert.alert('Moved to Bag', `${product.name} is now in your shopping bag.`);
    } catch (error) {
      Alert.alert('Could Not Move', getFriendlyErrorMessage(error));
    } finally {
      setMovingId(null);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Wishlist</Text>
        <View style={styles.savedPill}>
          <Text style={styles.savedText}>{items.length} Saved</Text>
        </View>
      </View>

      {items.length === 0 ? (
        <View style={{ flex: 1, paddingBottom: tabBarOffset }}>
          <EmptyState
            icon="heart-outline"
            title="Your wishlist is empty"
            description="Save pieces you love to revisit and move them to your bag anytime."
            actionTitle="Discover Collection"
            onAction={() => router.push('/(tabs)/categories')}
          />
        </View>
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[styles.list, { paddingBottom: tabBarOffset }]}
        >
          {items.map((item) => {
            const busy = movingId === item.id;
            const color = item.colors[0] || 'Espresso';
            const size = item.sizes[0] || 'One Size';
            return (
              <View key={item.id} style={styles.card}>
                <View style={styles.itemRow}>
                  <Pressable
                    onPress={() => router.push(`/products/${item.id}`)}
                    accessibilityRole="imagebutton"
                    accessibilityLabel={`View ${item.name}`}
                    style={styles.imageWrap}
                  >
                    <Image source={resolveImageSource(item.images, item.colors[0])} style={styles.image} resizeMode="cover" />
                  </Pressable>

                  <View style={styles.details}>
                    <View style={styles.nameRow}>
                      <Pressable
                        onPress={() => router.push(`/products/${item.id}`)}
                        style={styles.namePressable}
                      >
                        <Text style={styles.name} numberOfLines={2}>{item.name}</Text>
                      </Pressable>
                      <Pressable
                        onPress={() => toggleWishlist(item.id)}
                        hitSlop={8}
                        accessibilityRole="button"
                        accessibilityLabel={`Remove ${item.name} from wishlist`}
                        style={styles.heartButton}
                      >
                        <Ionicons name="heart-outline" size={20} color={Colors.cognacText} />
                      </Pressable>
                    </View>
                    <Text style={styles.variant} numberOfLines={1}>{color} · Size {size}</Text>
                    <Text style={styles.price}>{formatCurrency(item.price)}</Text>
                  </View>
                </View>

                <Button
                  title={item.stock < 1 ? 'Out of Stock' : busy ? 'Moving...' : 'Move to Bag'}
                  onPress={() => moveToBag(item.id)}
                  disabled={item.stock < 1 || busy}
                  style={styles.moveButton}
                />
              </View>
            );
          })}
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
    minHeight: 58,
    paddingHorizontal: Spacing.pageMargin,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.xs,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    fontFamily: Fonts.serif,
    fontSize: 26,
    lineHeight: 32,
    fontWeight: '600',
    letterSpacing: -0.3,
    color: Colors.darkEspresso,
  },
  savedPill: {
    borderRadius: Radius.pill,
    backgroundColor: Colors.oliveTint,
    paddingHorizontal: Spacing.md,
    paddingVertical: 5,
  },
  savedText: {
    fontFamily: Fonts.sansMedium,
    fontSize: 12,
    lineHeight: 16,
    color: Colors.darkEspresso,
  },
  list: {
    paddingHorizontal: Spacing.pageMargin,
    paddingTop: Spacing.xs,
    gap: Spacing.lg,
  },
  card: {
    padding: Spacing.lg,
    gap: Spacing.md,
    borderRadius: Radius.lg,
    backgroundColor: Colors.surfaceCard,
    ...Shadows.card,
  },
  itemRow: {
    minHeight: 80,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.lg,
  },
  imageWrap: {
    width: 80,
    height: 80,
    borderRadius: Radius.md,
    backgroundColor: Colors.surfaceLow,
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  details: {
    flex: 1,
    minWidth: 0,
    justifyContent: 'center',
    gap: 4,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  namePressable: {
    flex: 1,
    minWidth: 0,
  },
  name: {
    fontFamily: Fonts.sansMedium,
    fontSize: 14,
    lineHeight: 19,
    fontWeight: '600',
    color: Colors.darkEspresso,
  },
  heartButton: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  variant: {
    fontFamily: Fonts.sans,
    fontSize: 12,
    lineHeight: 17,
    color: Colors.onSurfaceVariant,
  },
  price: {
    fontFamily: Fonts.sansMedium,
    fontSize: 12,
    lineHeight: 16,
    color: Colors.cognacText,
  },
  moveButton: {
    minHeight: 36,
    paddingVertical: 8,
  },
});
