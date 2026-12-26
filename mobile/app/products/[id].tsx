import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Button } from '../../src/components/Button';
import { ProductCard } from '../../src/components/ProductCard';
import { EmptyState } from '../../src/components/ScreenHeader';
import { resolveImageSource } from '../../src/constants/images';
import { useStore } from '../../src/context/StoreContext';
import { getFriendlyErrorMessage } from '../../src/firebase/config';
import { Colors, Fonts, Radius, Shadows, Spacing } from '../../src/theme';
import { formatCurrency, getColorHex } from '../../src/utils/format';

export default function ProductDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { products, addToCart, isWishlisted, toggleWishlist } = useStore();

  const product = products.find((item) => item.id === id);
  const [selectedSize, setSelectedSize] = useState(product?.sizes[0] || '');
  const [selectedColor, setSelectedColor] = useState(product?.colors[0] || '');
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    setSelectedSize(product?.sizes[0] || '');
    setSelectedColor(product?.colors[0] || '');
    setQuantity(1);
  }, [product?.id, product?.colors[0]]);

  const related = useMemo(() => {
    if (!product) return [];
    return products
      .filter((item) => item.id !== product.id && (item.category === product.category || item.gender === product.gender))
      .slice(0, 4);
  }, [product, products]);

  if (!product) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <View style={styles.header}>
          <Pressable onPress={() => router.back()} style={styles.headerCircle} accessibilityLabel="Go back">
            <Ionicons name="arrow-back" size={20} color={Colors.darkEspresso} />
          </Pressable>
          <Text style={styles.wordmark}>VERO LEATHER</Text>
          <View style={styles.headerCircle} />
        </View>
        <EmptyState
          icon="alert-circle-outline"
          title="Piece not found"
          description="This item may no longer be available in our collection."
          actionTitle="Discover Collection"
          onAction={() => router.replace('/products')}
        />
      </SafeAreaView>
    );
  }

  const saved = isWishlisted(product.id);
  const maxQty = Math.max(1, Math.min(20, product.stock));
  const contentWidth = Math.max(0, width - Spacing.pageMargin * 2);

  const handleAdd = async () => {
    if (adding) return;
    if (!selectedSize || !selectedColor) {
      Alert.alert('Select Options', 'Please choose both size and leather tone.');
      return;
    }
    if (product.stock < 1) {
      Alert.alert('Out of Stock', `${product.name} is currently out of stock.`);
      return;
    }
    if (quantity < 1 || quantity > maxQty) {
      Alert.alert('Stock Limit', `Only ${maxQty} unit(s) can be added.`);
      return;
    }
    setAdding(true);
    try {
      await addToCart(product, selectedSize, selectedColor, quantity);
      Alert.alert('Added to Bag', `${product.name} (${selectedSize}, ${selectedColor}) is now in your bag.`, [
        { text: 'Keep Browsing', style: 'cancel' },
        { text: 'View Bag', onPress: () => router.push('/(tabs)/cart') },
      ]);
    } catch (error) {
      Alert.alert('Could Not Add to Bag', getFriendlyErrorMessage(error));
    } finally {
      setAdding(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Pressable
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)'))}
          style={({ pressed }) => [styles.headerCircle, pressed && styles.pressed]}
          accessibilityRole="button"
          accessibilityLabel="Back to Home"
        >
          <Ionicons name="arrow-back" size={20} color={Colors.darkEspresso} />
        </Pressable>
        <Text style={styles.wordmark}>VERO LEATHER</Text>
        <Pressable
          onPress={() => toggleWishlist(product.id)}
          style={({ pressed }) => [styles.headerCircle, pressed && styles.pressed]}
          accessibilityRole="button"
          accessibilityLabel={saved ? 'Remove from wishlist' : 'Save to wishlist'}
          accessibilityState={{ selected: saved }}
        >
          <Ionicons name={saved ? 'heart' : 'heart-outline'} size={20} color={saved ? Colors.cognacText : Colors.darkEspresso} />
        </Pressable>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: 112 + insets.bottom }]}
      >
        <View style={[styles.galleryCard, { width: contentWidth }]}>
          <Image
            source={resolveImageSource(product.images, selectedColor)}
            style={styles.galleryImage}
            resizeMode="cover"
            accessibilityLabel={`${product.name} in ${selectedColor}. Photo coming soon.`}
          />
        </View>

        <View style={styles.body}>
          <View style={styles.metaRow}>
            <View style={styles.handcraftedPill}>
              <Text style={styles.handcraftedText}>Handcrafted</Text>
            </View>
            <View style={styles.rating}>
              <Ionicons name="star" size={14} color={Colors.cognacText} />
              <Text style={styles.ratingValue}>4.9</Text>
              <Text style={styles.reviewCount}>(128 reviews)</Text>
            </View>
          </View>

          <Text style={styles.productName}>{product.name}</Text>
          <Text style={styles.price}>{formatCurrency(product.price)}</Text>

          <View style={styles.optionSection}>
            <View style={styles.optionHeading}>
              <Text style={styles.optionLabel}>Color</Text>
              <Text style={styles.optionValue}>{selectedColor}</Text>
            </View>
            <View style={styles.swatches}>
              {product.colors.map((color) => {
                const active = selectedColor === color;
                return (
                  <Pressable
                    key={color}
                    onPress={() => setSelectedColor(color)}
                    accessibilityRole="button"
                    accessibilityLabel={color}
                    accessibilityState={{ selected: active }}
                    style={[styles.swatchOuter, active && styles.swatchOuterActive]}
                  >
                    <View style={[styles.swatch, { backgroundColor: getColorHex(color) }]} />
                  </Pressable>
                );
              })}
            </View>
          </View>

          <View style={styles.optionSection}>
            <View style={styles.optionHeading}>
              <Text style={styles.optionLabel}>Size</Text>
              <Text style={styles.optionValue}>True to size</Text>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.sizes}>
              {product.sizes.map((size) => {
                const active = selectedSize === size;
                return (
                  <Pressable
                    key={size}
                    onPress={() => setSelectedSize(size)}
                    accessibilityRole="button"
                    accessibilityLabel={`Size ${size}`}
                    accessibilityState={{ selected: active }}
                    style={[styles.sizeButton, active && styles.sizeButtonActive]}
                  >
                    <Text style={[styles.sizeText, active && styles.sizeTextActive]}>{size}</Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>

          <View style={styles.quantityRow}>
            <Text style={styles.optionLabel}>Quantity</Text>
            <View style={styles.quantityStepper}>
              <Pressable
                onPress={() => setQuantity((current) => Math.max(1, current - 1))}
                disabled={quantity <= 1}
                accessibilityRole="button"
                accessibilityLabel="Decrease quantity"
                style={styles.stepperButton}
              >
                <Ionicons name="remove" size={16} color={Colors.darkEspresso} />
              </Pressable>
              <Text style={styles.quantityValue}>{quantity}</Text>
              <Pressable
                onPress={() => setQuantity((current) => Math.min(maxQty, current + 1))}
                disabled={quantity >= maxQty}
                accessibilityRole="button"
                accessibilityLabel="Increase quantity"
                style={styles.stepperButton}
              >
                <Ionicons name="add" size={16} color={Colors.darkEspresso} />
              </Pressable>
            </View>
          </View>

          <View style={styles.careCard}>
            <Text style={styles.careTitle}>Leather &amp; Care</Text>
            <View style={styles.careLine}>
              <Ionicons name="sparkles-outline" size={16} color={Colors.cognacText} />
              <Text style={styles.careText}>{product.material}, finished for lasting wear.</Text>
            </View>
            <View style={styles.careLine}>
              <Ionicons name="leaf-outline" size={16} color={Colors.cognacText} />
              <Text style={styles.careText}>Wipe with a soft damp cloth and condition every six months.</Text>
            </View>
          </View>

          <Text style={styles.description}>{product.description}</Text>
        </View>

        {related.length > 0 ? (
          <View style={styles.relatedSection}>
            <Text style={styles.relatedTitle}>You May Also Like</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.relatedList}>
              {related.map((item) => (
                <View key={item.id} style={styles.relatedCard}>
                  <ProductCard product={item} width="100%" compact />
                </View>
              ))}
            </ScrollView>
          </View>
        ) : null}
      </ScrollView>

      <View style={[styles.stickyBar, { paddingBottom: Math.max(insets.bottom, Spacing.md) }]}>
        <View style={styles.stickyTotal}>
          <Text style={styles.totalLabel}>Total</Text>
          <Text style={styles.totalPrice}>{formatCurrency(product.price * quantity)}</Text>
        </View>
        <Button
          title={product.stock < 1 ? 'Out of Stock' : 'Add to Bag'}
          onPress={handleAdd}
          disabled={product.stock < 1}
          loading={adding}
          style={styles.addButton}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: Colors.warmIvory,
  },
  header: {
    minHeight: 62,
    paddingHorizontal: Spacing.pageMargin,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerCircle: {
    width: 40,
    height: 40,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.surfaceCard,
    borderWidth: 1,
    borderColor: 'rgba(210, 196, 190, 0.6)',
  },
  pressed: {
    opacity: 0.72,
  },
  wordmark: {
    fontFamily: Fonts.serif,
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '600',
    letterSpacing: 0.5,
    color: Colors.darkEspresso,
  },
  scrollContent: {
    gap: Spacing.md,
    paddingTop: Spacing.xs,
  },
  galleryCard: {
    aspectRatio: 1,
    padding: Spacing.sm,
    borderRadius: Radius.lg,
    backgroundColor: Colors.surfaceCard,
    overflow: 'hidden',
    alignSelf: 'center',
    ...Shadows.soft,
  },
  galleryImage: {
    width: '100%',
    height: '100%',
    borderRadius: Radius.md,
    backgroundColor: Colors.surfaceLow,
  },
  thumbnails: {
    paddingHorizontal: Spacing.pageMargin,
    gap: Spacing.md,
  },
  thumbnail: {
    width: 88,
    height: 82,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
    padding: 2,
    overflow: 'hidden',
    backgroundColor: Colors.surfaceCard,
  },
  thumbnailActive: {
    borderWidth: 2,
    borderColor: Colors.darkEspresso,
  },
  thumbnailImage: {
    width: '100%',
    height: '100%',
    borderRadius: Radius.sm,
  },
  body: {
    paddingHorizontal: Spacing.pageMargin,
    paddingTop: Spacing.sm,
    gap: Spacing.sm,
  },
  metaRow: {
    minHeight: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  handcraftedPill: {
    backgroundColor: Colors.oliveTint,
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.md,
    paddingVertical: 3,
  },
  handcraftedText: {
    fontFamily: Fonts.sansMedium,
    fontSize: 12,
    lineHeight: 16,
    color: Colors.darkEspresso,
  },
  rating: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  ratingValue: {
    fontFamily: Fonts.sansMedium,
    fontSize: 12,
    color: Colors.darkEspresso,
  },
  reviewCount: {
    fontFamily: Fonts.sans,
    fontSize: 12,
    color: Colors.onSurfaceVariant,
  },
  productName: {
    fontFamily: Fonts.serif,
    fontSize: 25,
    lineHeight: 31,
    fontWeight: '600',
    color: Colors.darkEspresso,
  },
  price: {
    fontFamily: Fonts.sansMedium,
    fontSize: 16,
    lineHeight: 21,
    fontWeight: '600',
    color: Colors.cognacText,
  },
  optionSection: {
    marginTop: Spacing.md,
    gap: Spacing.sm,
  },
  optionHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  optionLabel: {
    fontFamily: Fonts.sansMedium,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '500',
    color: Colors.darkEspresso,
  },
  optionValue: {
    fontFamily: Fonts.sans,
    fontSize: 12,
    lineHeight: 17,
    color: Colors.onSurfaceVariant,
  },
  swatches: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  swatchOuter: {
    width: 40,
    height: 40,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'transparent',
  },
  swatchOuterActive: {
    borderWidth: 2,
    borderColor: Colors.darkEspresso,
  },
  swatch: {
    width: 30,
    height: 30,
    borderRadius: Radius.pill,
    borderWidth: 1,
    borderColor: 'rgba(43, 29, 22, 0.12)',
  },
  sizes: {
    gap: Spacing.sm,
    paddingRight: Spacing.pageMargin,
  },
  sizeButton: {
    minWidth: 54,
    height: 42,
    paddingHorizontal: Spacing.md,
    borderRadius: Radius.pill,
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
    backgroundColor: Colors.surfaceCard,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sizeButtonActive: {
    backgroundColor: Colors.darkEspresso,
    borderColor: Colors.darkEspresso,
  },
  sizeText: {
    fontFamily: Fonts.sansMedium,
    fontSize: 12,
    lineHeight: 16,
    color: Colors.darkEspresso,
  },
  sizeTextActive: {
    color: Colors.white,
  },
  quantityRow: {
    marginTop: Spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  quantityStepper: {
    height: 36,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingHorizontal: Spacing.sm,
    borderRadius: Radius.pill,
    backgroundColor: Colors.surfaceLow,
  },
  stepperButton: {
    width: 28,
    height: 28,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quantityValue: {
    minWidth: 16,
    textAlign: 'center',
    fontFamily: Fonts.sansMedium,
    fontSize: 13,
    color: Colors.darkEspresso,
  },
  careCard: {
    marginTop: Spacing.md,
    gap: Spacing.sm,
    padding: Spacing.lg,
    borderRadius: Radius.lg,
    backgroundColor: Colors.surfaceCard,
    ...Shadows.soft,
  },
  careTitle: {
    fontFamily: Fonts.serif,
    fontSize: 20,
    lineHeight: 26,
    fontWeight: '600',
    color: Colors.darkEspresso,
  },
  careLine: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.sm,
  },
  careText: {
    flex: 1,
    fontFamily: Fonts.sans,
    fontSize: 13,
    lineHeight: 19,
    color: Colors.onSurfaceVariant,
  },
  description: {
    marginTop: Spacing.sm,
    fontFamily: Fonts.sans,
    fontSize: 13,
    lineHeight: 20,
    color: Colors.onSurfaceVariant,
  },
  relatedSection: {
    marginTop: Spacing.xl,
    gap: Spacing.md,
  },
  relatedTitle: {
    paddingHorizontal: Spacing.pageMargin,
    fontFamily: Fonts.serif,
    fontSize: 20,
    lineHeight: 26,
    fontWeight: '600',
    color: Colors.darkEspresso,
  },
  relatedList: {
    paddingHorizontal: Spacing.pageMargin,
    gap: Spacing.md,
    paddingBottom: Spacing.xs,
  },
  relatedCard: {
    width: 162,
  },
  stickyBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.lg,
    paddingHorizontal: Spacing.pageMargin,
    paddingTop: Spacing.md,
    backgroundColor: Colors.surfaceCard,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Colors.outlineVariant,
  },
  stickyTotal: {
    minWidth: 76,
    gap: 2,
  },
  totalLabel: {
    fontFamily: Fonts.sans,
    fontSize: 12,
    lineHeight: 16,
    color: Colors.onSurfaceVariant,
  },
  totalPrice: {
    fontFamily: Fonts.sansMedium,
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '600',
    color: Colors.darkEspresso,
  },
  addButton: {
    flex: 1,
  },
});
