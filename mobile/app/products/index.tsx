import React, { useMemo } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { ProductCard } from '../../src/components/ProductCard';
import { EmptyState, ScreenHeader } from '../../src/components/ScreenHeader';
import { useStore } from '../../src/context/StoreContext';
import { Colors, Fonts, Spacing } from '../../src/theme';

export default function ProductListingScreen() {
  const router = useRouter();
  const { products, filters, setFilters, resetFilters } = useStore();

  const filtered = useMemo(() => {
    const q = filters.search.trim().toLowerCase();
    const min = filters.minPrice !== '' ? Number(filters.minPrice) : null;
    const max = filters.maxPrice !== '' ? Number(filters.maxPrice) : null;

    const list = products.filter((p) => {
      if (q && !`${p.name} ${p.description} ${p.category} ${p.material}`.toLowerCase().includes(q)) return false;
      if (filters.gender !== 'all' && p.gender !== filters.gender) return false;
      if (filters.category !== 'all' && p.category !== filters.category) return false;
      if (filters.size !== 'all' && !p.sizes.includes(filters.size)) return false;
      if (filters.color !== 'all' && !p.colors.includes(filters.color)) return false;
      if (min !== null && Number.isFinite(min) && p.price < min) return false;
      if (max !== null && Number.isFinite(max) && p.price > max) return false;
      return true;
    });

    if (filters.sortBy === 'price-asc') list.sort((a, b) => a.price - b.price);
    else if (filters.sortBy === 'price-desc') list.sort((a, b) => b.price - a.price);
    else if (filters.sortBy === 'newest') list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    else list.sort((a, b) => Number(b.featured) - Number(a.featured));

    return list;
  }, [products, filters]);

  const activeCount = [
    filters.gender !== 'all',
    filters.category !== 'all',
    filters.size !== 'all',
    filters.color !== 'all',
    filters.minPrice !== '',
    filters.maxPrice !== '',
  ].filter(Boolean).length;

  const title =
    filters.category !== 'all'
      ? filters.category
      : filters.gender === 'men'
        ? "Men's Leather"
        : filters.gender === 'women'
          ? "Women's Leather"
          : 'Collection';

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScreenHeader title={title} rightIcon="search-outline" onRightPress={() => router.push('/search')} />

      <View style={styles.utilityBar}>
        <Pressable
          onPress={() => router.push('/filters')}
          style={({ pressed }) => [styles.filterBtn, pressed && { opacity: 0.6 }]}
        >
          <Ionicons name="options-outline" size={16} color={Colors.charcoal} />
          <Text style={styles.filterBtnText}>
            Filters{activeCount > 0 ? ` (${activeCount})` : ''}
          </Text>
        </Pressable>

        <View style={styles.divider} />

        <Text style={styles.countText}>
          {filtered.length} piece{filtered.length === 1 ? '' : 's'}
        </Text>
      </View>

      {activeCount > 0 || filters.search ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.activeRow}>
          {filters.search ? (
            <Pressable onPress={() => setFilters((p) => ({ ...p, search: '' }))} style={styles.activeChip}>
              <Text style={styles.activeChipText}>"{filters.search}"</Text>
              <Ionicons name="close" size={12} color={Colors.white} />
            </Pressable>
          ) : null}
          {filters.gender !== 'all' ? (
            <Pressable onPress={() => setFilters((p) => ({ ...p, gender: 'all' }))} style={styles.activeChip}>
              <Text style={styles.activeChipText}>{filters.gender === 'men' ? 'Men' : 'Women'}</Text>
              <Ionicons name="close" size={12} color={Colors.white} />
            </Pressable>
          ) : null}
          {filters.category !== 'all' ? (
            <Pressable onPress={() => setFilters((p) => ({ ...p, category: 'all' }))} style={styles.activeChip}>
              <Text style={styles.activeChipText}>{filters.category.replace('Leather ', '')}</Text>
              <Ionicons name="close" size={12} color={Colors.white} />
            </Pressable>
          ) : null}
          {filters.size !== 'all' ? (
            <Pressable onPress={() => setFilters((p) => ({ ...p, size: 'all' }))} style={styles.activeChip}>
              <Text style={styles.activeChipText}>Size {filters.size}</Text>
              <Ionicons name="close" size={12} color={Colors.white} />
            </Pressable>
          ) : null}
          {filters.color !== 'all' ? (
            <Pressable onPress={() => setFilters((p) => ({ ...p, color: 'all' }))} style={styles.activeChip}>
              <Text style={styles.activeChipText}>{filters.color}</Text>
              <Ionicons name="close" size={12} color={Colors.white} />
            </Pressable>
          ) : null}
          <Pressable onPress={resetFilters} hitSlop={8} style={styles.clearLink}>
            <Text style={styles.clearLinkText}>Clear all</Text>
          </Pressable>
        </ScrollView>
      ) : null}

      {filtered.length === 0 ? (
        <EmptyState
          icon="search-outline"
          title="No matching pieces"
          description="Adjust your filters or explore the full leather collection."
          actionTitle="Clear Filters"
          onAction={resetFilters}
        />
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => item.id}
          numColumns={2}
          showsVerticalScrollIndicator={false}
          columnWrapperStyle={{ justifyContent: 'space-between' }}
          contentContainerStyle={{ paddingHorizontal: Spacing.lg, paddingTop: Spacing.lg, paddingBottom: 34 }}
          renderItem={({ item }) => <ProductCard product={item} width="48.2%" />}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.ivory },
  utilityBar: {
    height: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    backgroundColor: Colors.white,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.stone,
  },
  filterBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 6 },
  filterBtnText: { fontFamily: Fonts.sansMedium, fontSize: 12, color: Colors.charcoal, letterSpacing: 0.3 },
  divider: { width: StyleSheet.hairlineWidth, height: 18, backgroundColor: Colors.stone },
  countText: { fontFamily: Fonts.sans, fontSize: 12, color: Colors.textSecondary },
  activeRow: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: 10,
    gap: 8,
    alignItems: 'center',
    backgroundColor: Colors.creamSoft,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.stone,
  },
  activeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: Colors.charcoal,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  activeChipText: { fontFamily: Fonts.sansMedium, fontSize: 11, color: Colors.white },
  clearLink: { paddingHorizontal: 6, paddingVertical: 6 },
  clearLinkText: {
    fontFamily: Fonts.sansMedium,
    fontSize: 11,
    color: Colors.cognac,
    textDecorationLine: 'underline',
  },
});
