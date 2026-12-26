import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { resolveImageSource } from '../constants/images';
import { useStore } from '../context/StoreContext';
import { Colors, Fonts, Radius, Shadows, Spacing } from '../theme';
import type { Product } from '../types';
import { formatCurrency } from '../utils/format';

interface ProductCardProps {
  product: Product;
  width?: number | `${number}%`;
  compact?: boolean;
  showRating?: boolean;
}

function getDisplayRating(productId: string): string {
  const hash = productId.split('').reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
  const ratings = ['4.7', '4.8', '4.9'];
  return ratings[hash % ratings.length];
}

export function ProductCard({
  product,
  width = '47.8%',
  compact = false,
  showRating = true,
}: ProductCardProps) {
  const router = useRouter();
  const { isWishlisted, toggleWishlist } = useStore();
  const saved = isWishlisted(product.id);

  return (
    <Pressable
      onPress={() => router.push(`/products/${product.id}`)}
      style={({ pressed }) => [
        styles.card,
        { width },
        pressed && { opacity: 0.94, transform: [{ scale: 0.985 }] },
      ]}
    >
      <View style={styles.imageWrap}>
        <Image
          source={resolveImageSource(product.images, product.colors[0])}
          style={styles.image}
          resizeMode="cover"
        />

        {product.newArrival ? (
          <View style={styles.newPill}>
            <Text style={styles.newPillText}>New</Text>
          </View>
        ) : null}

        <Pressable
          onPress={(e) => {
            e.stopPropagation();
            toggleWishlist(product.id);
          }}
          hitSlop={8}
          style={({ pressed }) => [styles.heartBtn, pressed && { opacity: 0.65 }]}
          accessibilityLabel={saved ? 'Remove from wishlist' : 'Add to wishlist'}
        >
          <Ionicons
            name={saved ? 'heart' : 'heart-outline'}
            size={16}
            color={saved ? Colors.cognacText : Colors.darkEspresso}
          />
        </Pressable>
      </View>

      <View style={styles.meta}>
        <Text style={styles.name} numberOfLines={compact ? 1 : 2}>
          {product.name}
        </Text>
        <View style={styles.bottomRow}>
          <Text style={styles.price}>{formatCurrency(product.price)}</Text>
          {showRating && !compact ? (
            <Text style={styles.rating}>{getDisplayRating(product.id)}</Text>
          ) : null}
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: Radius.lg,
    backgroundColor: Colors.surfaceCard,
    padding: Spacing.md,
    gap: Spacing.sm,
    ...Shadows.card,
  },
  imageWrap: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: Radius.md,
    backgroundColor: Colors.surfaceLow,
    overflow: 'hidden',
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  newPill: {
    position: 'absolute',
    top: 8,
    left: 8,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: Radius.pill,
    backgroundColor: Colors.oliveTint,
  },
  newPillText: {
    fontFamily: Fonts.sansMedium,
    fontSize: 11,
    lineHeight: 14,
    fontWeight: '500',
    color: Colors.oliveTintText,
  },
  heartBtn: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: 'rgba(254, 252, 250, 0.9)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  meta: {
    flex: 1,
    justifyContent: 'space-between',
    gap: Spacing.xs,
  },
  name: {
    fontFamily: Fonts.sansMedium,
    fontSize: 14,
    lineHeight: 19,
    fontWeight: '600',
    color: Colors.darkEspresso,
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 4,
  },
  price: {
    fontFamily: Fonts.sansMedium,
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '500',
    color: Colors.cognacText,
  },
  rating: {
    fontFamily: Fonts.sansMedium,
    fontSize: 11.5,
    lineHeight: 14,
    fontWeight: '500',
    color: Colors.onSurfaceVariant,
  },
});
