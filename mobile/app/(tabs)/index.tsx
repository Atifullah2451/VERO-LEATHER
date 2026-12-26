import React, { useMemo, useState } from 'react';
import {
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
import { useFloatingTabBarOffset } from '../../src/components/FloatingTabBar';
import { ProductCard } from '../../src/components/ProductCard';
import { LOCAL_IMAGES } from '../../src/constants/images';
import { useStore } from '../../src/context/StoreContext';
import { Colors, Fonts, Radius, Shadows, Spacing } from '../../src/theme';
import type { CategoryName } from '../../src/types';

type HomeChip = {
  id: 'all' | 'shoes' | 'jackets' | 'wallets' | 'belts' | 'bags';
  label: string;
  category?: CategoryName;
};

const HOME_CHIPS: HomeChip[] = [
  { id: 'all', label: 'All' },
  { id: 'shoes', label: 'Shoes', category: 'Leather Shoes' },
  { id: 'jackets', label: 'Jackets', category: 'Leather Jackets' },
  { id: 'wallets', label: 'Wallets', category: 'Leather Wallets' },
  { id: 'belts', label: 'Belts', category: 'Leather Belts' },
  { id: 'bags', label: 'Bags', category: 'Leather Bags' },
];

export default function HomeScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const { products, setFilters, resetFilters } = useStore();
  const tabBarOffset = useFloatingTabBarOffset();
  const [activeChip, setActiveChip] = useState<HomeChip['id']>('all');

  const horizontalPad = width < 360 ? Spacing.lg : Spacing.pageMargin;
  const gridGap = width < 360 ? Spacing.md : Spacing.lg;
  const cardWidth = Math.floor((width - horizontalPad * 2 - gridGap) / 2);

  const selectedCategory = HOME_CHIPS.find((c) => c.id === activeChip)?.category;

  const newArrivals = useMemo(() => {
    const filtered = selectedCategory
      ? products.filter((p) => p.category === selectedCategory)
      : products.filter((p) => p.newArrival);
    return (filtered.length > 0 ? filtered : products).slice(0, 4);
  }, [products, selectedCategory]);

  const bestSellers = useMemo(
    () => products.filter((p) => p.featured).slice(0, 5),
    [products]
  );

  const openProducts = (category?: CategoryName, sortBy?: 'featured' | 'newest') => {
    resetFilters();
    setFilters((prev) => ({
      ...prev,
      ...(category ? { category } : {}),
      ...(sortBy ? { sortBy } : {}),
    }));
    router.push('/products');
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {/* Header */}
      <View style={[styles.header, { paddingHorizontal: horizontalPad }]}>
        <Text style={styles.wordmark}>VERO LEATHER</Text>
        <Pressable
          onPress={() => router.push('/filters')}
          style={({ pressed }) => [styles.filterCircle, pressed && { opacity: 0.72 }]}
          accessibilityRole="button"
          accessibilityLabel="Browse filters"
          hitSlop={6}
        >
          <Ionicons name="options-outline" size={20} color={Colors.darkEspresso} />
        </Pressable>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: tabBarOffset },
        ]}
      >
        {/* Search Bar */}
        <View style={{ paddingHorizontal: horizontalPad }}>
          <Pressable
            onPress={() => router.push('/search')}
            style={({ pressed }) => [styles.searchBar, pressed && { opacity: 0.88 }]}
            accessibilityRole="search"
            accessibilityLabel="Search leather shoes, jackets"
          >
            <Ionicons name="search-outline" size={19} color={Colors.onSurfaceVariant} />
            <Text style={styles.searchPlaceholder} numberOfLines={1}>
              Search leather shoes, jackets...
            </Text>
          </Pressable>
        </View>

        {/* Hero Banner */}
        <View style={{ paddingHorizontal: horizontalPad }}>
          <View style={styles.heroCard}>
            <Image
              source={LOCAL_IMAGES.hero}
              style={StyleSheet.absoluteFill}
              resizeMode="cover"
            />
            <View style={styles.heroShadeTop} />
            <View style={styles.heroShadeBottom} />
            <View style={styles.heroContent}>
              <View style={styles.heroPill}>
                <Text style={styles.heroPillText}>Atelier Collection</Text>
              </View>
              <Text style={styles.heroTitle}>Crafted to Last</Text>
              <Text style={styles.heroBody}>
                Full-grain vegetable-tanned leather goods made for decades of wear.
              </Text>
              <Pressable
                onPress={() => openProducts(undefined, 'newest')}
                style={({ pressed }) => [
                  styles.heroButton,
                  pressed && { backgroundColor: Colors.espressoTint },
                ]}
              >
                <Text style={styles.heroButtonText}>Shop Now</Text>
              </Pressable>
            </View>
          </View>
        </View>

        {/* Category Chips */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={[styles.chipsRow, { paddingHorizontal: horizontalPad }]}
        >
          {HOME_CHIPS.map((chip) => {
            const active = activeChip === chip.id;
            return (
              <Pressable
                key={chip.id}
                onPress={() => setActiveChip(chip.id)}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                style={({ pressed }) => [
                  styles.chip,
                  active ? styles.chipActive : styles.chipInactive,
                  pressed && { opacity: 0.8 },
                ]}
              >
                <Text style={[styles.chipText, active ? styles.chipTextActive : styles.chipTextInactive]}>
                  {chip.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* New Arrivals 2-Column Grid */}
        <View style={[styles.section, { paddingHorizontal: horizontalPad }]}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>New Arrivals</Text>
            <Pressable
              onPress={() => openProducts(selectedCategory, 'newest')}
              hitSlop={8}
            >
              <Text style={styles.sectionLink}>View All</Text>
            </Pressable>
          </View>

          <View style={[styles.grid, { gap: gridGap }]}>
            {newArrivals.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                width={cardWidth}
                showRating
              />
            ))}
          </View>
        </View>

        {/* Best Sellers Horizontal Carousel */}
        <View style={styles.section}>
          <View style={[styles.sectionHeader, { paddingHorizontal: horizontalPad }]}>
            <Text style={styles.sectionTitle}>Best Sellers</Text>
            <Pressable
              onPress={() => openProducts(undefined, 'featured')}
              hitSlop={8}
            >
              <Text style={styles.sectionLink}>Explore</Text>
            </Pressable>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={[styles.carouselContent, { paddingHorizontal: horizontalPad }]}
          >
            {bestSellers.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                width={172}
                compact
                showRating={false}
              />
            ))}
          </ScrollView>
        </View>
      </ScrollView>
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
  wordmark: {
    fontFamily: Fonts.serif,
    fontSize: 20,
    lineHeight: 26,
    fontWeight: '600',
    letterSpacing: 0.8,
    color: Colors.darkEspresso,
  },
  filterCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.surfaceCard,
    borderWidth: 1,
    borderColor: 'rgba(210, 196, 190, 0.6)',
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadows.soft,
  },
  scrollContent: {
    gap: Spacing.section,
    paddingTop: Spacing.xs,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    width: '100%',
    paddingHorizontal: Spacing.lg,
    paddingVertical: 13,
    borderRadius: Radius.pill,
    backgroundColor: Colors.surfaceCard,
    borderWidth: 1,
    borderColor: 'rgba(210, 196, 190, 0.6)',
    ...Shadows.soft,
  },
  searchPlaceholder: {
    flex: 1,
    fontFamily: Fonts.sans,
    fontSize: 14,
    lineHeight: 20,
    color: Colors.onSurfaceVariant,
  },
  heroCard: {
    borderRadius: Radius.lg,
    overflow: 'hidden',
    minHeight: 232,
    backgroundColor: Colors.darkEspresso,
    justifyContent: 'flex-end',
    ...Shadows.card,
  },
  heroShadeTop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(43, 29, 22, 0.24)',
  },
  heroShadeBottom: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: '72%',
    backgroundColor: 'rgba(43, 29, 22, 0.56)',
  },
  heroContent: {
    padding: Spacing.xl,
    alignItems: 'flex-start',
    gap: Spacing.sm,
  },
  heroPill: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 4,
    borderRadius: Radius.pill,
    backgroundColor: Colors.oliveTint,
  },
  heroPillText: {
    fontFamily: Fonts.sansMedium,
    fontSize: 12,
    lineHeight: 14,
    fontWeight: '500',
    color: Colors.oliveTintText,
  },
  heroTitle: {
    fontFamily: Fonts.serif,
    fontSize: 28,
    lineHeight: 34,
    fontWeight: '600',
    letterSpacing: -0.25,
    color: Colors.white,
  },
  heroBody: {
    fontFamily: Fonts.sans,
    fontSize: 12.5,
    lineHeight: 18,
    color: Colors.white,
    opacity: 0.94,
    maxWidth: 290,
  },
  heroButton: {
    marginTop: Spacing.xs,
    paddingHorizontal: Spacing.xxl,
    paddingVertical: 11,
    borderRadius: Radius.pill,
    backgroundColor: Colors.surfaceCard,
  },
  heroButtonText: {
    fontFamily: Fonts.sansMedium,
    fontSize: 14,
    lineHeight: 18,
    fontWeight: '600',
    color: Colors.darkEspresso,
  },
  chipsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingVertical: 2,
  },
  chip: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: 9,
    borderRadius: Radius.pill,
  },
  chipActive: {
    backgroundColor: Colors.darkEspresso,
    borderWidth: 1,
    borderColor: Colors.darkEspresso,
  },
  chipInactive: {
    backgroundColor: Colors.surfaceCard,
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
  },
  chipText: {
    fontFamily: Fonts.sansMedium,
    fontSize: 12.5,
    lineHeight: 16,
    fontWeight: '500',
  },
  chipTextActive: {
    color: Colors.white,
  },
  chipTextInactive: {
    color: Colors.darkEspresso,
  },
  section: {
    gap: Spacing.lg,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    fontFamily: Fonts.serif,
    fontSize: 20,
    lineHeight: 26,
    fontWeight: '600',
    color: Colors.darkEspresso,
  },
  sectionLink: {
    fontFamily: Fonts.sansMedium,
    fontSize: 12.5,
    lineHeight: 16,
    fontWeight: '500',
    color: Colors.cognacText,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  carouselContent: {
    gap: Spacing.lg,
    paddingBottom: Spacing.xs,
  },
});
