import React, { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { ProductCard } from '../../src/components/ProductCard';
import { useFloatingTabBarOffset } from '../../src/components/FloatingTabBar';
import { SearchField } from '../../src/components/Editorial';
import { EmptyState } from '../../src/components/ScreenHeader';
import { useStore } from '../../src/context/StoreContext';
import { Colors, Fonts, Radius, Spacing } from '../../src/theme';

export default function DiscoverScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const { products, filters, setFilters, resetFilters } = useStore();
  const tabBarOffset = useFloatingTabBarOffset();
  const horizontalPad = width < 360 ? Spacing.lg : Spacing.pageMargin;
  const gridGap = width < 360 ? Spacing.md : Spacing.lg;
  const cardWidth = Math.floor((width - horizontalPad * 2 - gridGap) / 2);

  const filtered = useMemo(() => {
    const query = filters.search.trim().toLowerCase();
    const min = filters.minPrice === '' ? null : Number(filters.minPrice);
    const max = filters.maxPrice === '' ? null : Number(filters.maxPrice);
    const result = products.filter((product) => {
      if (query && !`${product.name} ${product.description} ${product.category} ${product.material}`.toLowerCase().includes(query)) return false;
      if (filters.gender !== 'all' && product.gender !== filters.gender) return false;
      if (filters.category !== 'all' && product.category !== filters.category) return false;
      if (filters.size !== 'all' && !product.sizes.includes(filters.size)) return false;
      if (filters.color !== 'all' && !product.colors.includes(filters.color)) return false;
      if (min !== null && Number.isFinite(min) && product.price < min) return false;
      if (max !== null && Number.isFinite(max) && product.price > max) return false;
      return true;
    });

    if (filters.sortBy === 'price-asc') result.sort((a, b) => a.price - b.price);
    else if (filters.sortBy === 'price-desc') result.sort((a, b) => b.price - a.price);
    else if (filters.sortBy === 'newest') result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    else result.sort((a, b) => Number(b.featured) - Number(a.featured));
    return result;
  }, [products, filters]);

  const hasFilters = filters.gender !== 'all' || filters.category !== 'all' || filters.size !== 'all'
    || filters.color !== 'all' || filters.minPrice !== '' || filters.maxPrice !== '' || Boolean(filters.search);

  const openFilters = () => router.push('/filters');
  const categoryLabel = filters.category === 'all' ? 'Category' : filters.category.replace('Leather ', '');
  const sizeLabel = filters.size === 'all' ? 'Size' : `Size ${filters.size}`;
  const colorLabel = filters.color === 'all' ? 'Color' : filters.color;
  const priceLabel = filters.minPrice || filters.maxPrice
    ? `${filters.minPrice || '0'}–${filters.maxPrice || '∞'}`
    : 'Price';

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={[styles.header, { paddingHorizontal: horizontalPad }]}>
        <Text style={styles.title}>Discover</Text>
        <Text style={styles.count}>{filtered.length} Pieces</Text>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: tabBarOffset }}
      >
        <Pressable
          onPress={() => router.push('/search')}
          style={[styles.searchWrap, { marginHorizontal: horizontalPad }]}
          accessibilityRole="search"
          accessibilityLabel="Search leather goods"
        >
          <SearchField placeholder="Search by piece, leather, or color..." editable={false} />
        </Pressable>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={[styles.filtersRow, { paddingHorizontal: horizontalPad }]}
        >
          <FilterChip label="All" active={!hasFilters} onPress={resetFilters} />
          <FilterChip label={categoryLabel} active={filters.category !== 'all'} onPress={openFilters} hasChevron />
          <FilterChip label={sizeLabel} active={filters.size !== 'all'} onPress={openFilters} hasChevron />
          <FilterChip label={colorLabel} active={filters.color !== 'all'} onPress={openFilters} hasChevron />
          <FilterChip label={priceLabel} active={Boolean(filters.minPrice || filters.maxPrice)} onPress={openFilters} hasChevron />
        </ScrollView>

        {filtered.length === 0 ? (
          <View style={{ minHeight: 320 }}>
            <EmptyState
              icon="search-outline"
              title="No matching pieces"
              description="Adjust your filters or explore the full leather collection."
              actionTitle="Clear Filters"
              onAction={resetFilters}
            />
          </View>
        ) : (
          <View style={[styles.grid, { paddingHorizontal: horizontalPad, columnGap: gridGap }]}>
            {filtered.map((product) => (
              <ProductCard key={product.id} product={product} width={cardWidth} showRating />
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function FilterChip({
  label,
  active = false,
  onPress,
  hasChevron = false,
}: {
  label: string;
  active?: boolean;
  onPress: () => void;
  hasChevron?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      style={({ pressed }) => [styles.filterChip, active ? styles.filterChipActive : styles.filterChipIdle, pressed && styles.chipPressed]}
    >
      <Text style={[styles.filterText, active ? styles.filterTextActive : styles.filterTextIdle]} numberOfLines={1}>{label}</Text>
      {hasChevron ? <Ionicons name="chevron-down" size={13} color={active ? Colors.white : Colors.darkEspresso} /> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: Colors.warmIvory,
  },
  header: {
    minHeight: 58,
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
  count: {
    fontFamily: Fonts.sans,
    fontSize: 12,
    lineHeight: 17,
    color: Colors.onSurfaceVariant,
  },
  searchWrap: {
    marginTop: Spacing.sm,
  },
  filtersRow: {
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.xl,
    gap: Spacing.sm,
  },
  filterChip: {
    minHeight: 34,
    maxWidth: 150,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
    paddingHorizontal: Spacing.md,
    borderRadius: Radius.pill,
    borderWidth: 1,
  },
  filterChipActive: {
    backgroundColor: Colors.darkEspresso,
    borderColor: Colors.darkEspresso,
  },
  filterChipIdle: {
    backgroundColor: Colors.surfaceCard,
    borderColor: Colors.outlineVariant,
  },
  chipPressed: {
    opacity: 0.75,
  },
  filterText: {
    fontFamily: Fonts.sansMedium,
    fontSize: 12,
    lineHeight: 16,
  },
  filterTextActive: {
    color: Colors.white,
  },
  filterTextIdle: {
    color: Colors.darkEspresso,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: Spacing.lg,
  },
});
