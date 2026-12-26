import React, { useMemo } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { ProductCard } from '../src/components/ProductCard';
import { EmptyState, ScreenHeader } from '../src/components/ScreenHeader';
import { useStore } from '../src/context/StoreContext';
import { Colors, Fonts, Spacing } from '../src/theme';

const TRENDING = ['Jacket', 'Chelsea', 'Tote', 'Wallet', 'Belt', 'Suede'];

export default function SearchScreen() {
  const router = useRouter();
  const { products, filters, setFilters } = useStore();

  const matches = useMemo(() => {
    const q = filters.search.trim().toLowerCase();
    if (!q) return [];
    return products.filter((p) =>
      `${p.name} ${p.description} ${p.category} ${p.material} ${p.colors.join(' ')}`.toLowerCase().includes(q)
    );
  }, [products, filters.search]);

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScreenHeader
        title="Search"
        uppercase
        rightIcon="options-outline"
        onRightPress={() => router.push('/filters')}
      />

      <View style={styles.searchWrap}>
        <Ionicons name="search-outline" size={18} color={Colors.textSecondary} />
        <TextInput
          value={filters.search}
          onChangeText={(search) => setFilters((p) => ({ ...p, search }))}
          placeholder="Search leather goods..."
          placeholderTextColor={Colors.textMuted}
          autoFocus
          returnKeyType="search"
          style={styles.input}
        />
        {filters.search ? (
          <Pressable onPress={() => setFilters((p) => ({ ...p, search: '' }))} hitSlop={8}>
            <Ionicons name="close-circle" size={18} color={Colors.textMuted} />
          </Pressable>
        ) : null}
      </View>

      {!filters.search.trim() ? (
        <View style={styles.trendingWrap}>
          <Text style={styles.eyebrow}>Popular Searches</Text>
          <View style={styles.chipWrap}>
            {TRENDING.map((term) => (
              <Pressable
                key={term}
                onPress={() => setFilters((p) => ({ ...p, search: term }))}
                style={({ pressed }) => [styles.chip, pressed && { opacity: 0.7 }]}
              >
                <Text style={styles.chipText}>{term}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      ) : matches.length === 0 ? (
        <EmptyState
          icon="search-outline"
          title="No matches found"
          description={`Nothing matched "${filters.search}". Try searching for jacket, boot, bag, belt, or wallet.`}
          actionTitle="Clear Search"
          onAction={() => setFilters((p) => ({ ...p, search: '' }))}
        />
      ) : (
        <FlatList
          data={matches}
          keyExtractor={(item) => item.id}
          numColumns={2}
          keyboardShouldPersistTaps="handled"
          columnWrapperStyle={{ justifyContent: 'space-between' }}
          ListHeaderComponent={
            <Text style={styles.resultCount}>
              {matches.length} result{matches.length === 1 ? '' : 's'} for "{filters.search}"
            </Text>
          }
          contentContainerStyle={{ paddingHorizontal: Spacing.lg, paddingBottom: 32 }}
          renderItem={({ item }) => <ProductCard product={item} width="48.2%" />}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.ivory },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    margin: Spacing.lg,
    paddingHorizontal: 14,
    height: 48,
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.charcoal,
  },
  input: {
    flex: 1,
    fontFamily: Fonts.sans,
    fontSize: 14.5,
    color: Colors.text,
  },
  trendingWrap: { paddingHorizontal: Spacing.lg, paddingTop: Spacing.sm },
  eyebrow: {
    fontFamily: Fonts.sansMedium,
    fontSize: 10,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: Colors.olive,
    marginBottom: 12,
  },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    borderWidth: 1,
    borderColor: Colors.stone,
    backgroundColor: Colors.white,
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  chipText: { fontFamily: Fonts.sansMedium, fontSize: 12, color: Colors.charcoal },
  resultCount: {
    fontFamily: Fonts.sans,
    fontSize: 12,
    color: Colors.textSecondary,
    marginBottom: Spacing.md,
  },
});
