import React, { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Button } from '../src/components/Button';
import { ScreenHeader } from '../src/components/ScreenHeader';
import { ALL_COLORS, ALL_SIZES } from '../src/data/catalog';
import { useStore } from '../src/context/StoreContext';
import { Colors, Fonts, Spacing } from '../src/theme';
import { getColorHex } from '../src/utils/format';

const PRICE_PRESETS = [
  { label: 'Any', min: '', max: '' },
  { label: 'Under $200', min: '', max: '200' },
  { label: '$200 – $500', min: '200', max: '500' },
  { label: '$500+', min: '500', max: '' },
];

export default function FiltersScreen() {
  const router = useRouter();
  const { products, categories, filters, setFilters, resetFilters } = useStore();

  const matchCount = useMemo(() => {
    const q = filters.search.trim().toLowerCase();
    const min = filters.minPrice !== '' ? Number(filters.minPrice) : null;
    const max = filters.maxPrice !== '' ? Number(filters.maxPrice) : null;

    return products.filter((p) => {
      if (q && !`${p.name} ${p.description} ${p.category} ${p.material}`.toLowerCase().includes(q)) return false;
      if (filters.gender !== 'all' && p.gender !== filters.gender) return false;
      if (filters.category !== 'all' && p.category !== filters.category) return false;
      if (filters.size !== 'all' && !p.sizes.includes(filters.size)) return false;
      if (filters.color !== 'all' && !p.colors.includes(filters.color)) return false;
      if (min !== null && Number.isFinite(min) && p.price < min) return false;
      if (max !== null && Number.isFinite(max) && p.price > max) return false;
      return true;
    }).length;
  }, [products, filters]);

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScreenHeader
        title="Filters"
        uppercase
        rightLabel="Reset"
        onRightPress={resetFilters}
      />

      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        <Text style={styles.sectionLabel}>Department</Text>
        <View style={styles.wrapRow}>
          {(['all', 'men', 'women'] as const).map((g) => (
            <Pressable
              key={g}
              onPress={() => setFilters((p) => ({ ...p, gender: g }))}
              style={[styles.chip, filters.gender === g && styles.chipActive]}
            >
              <Text style={[styles.chipText, filters.gender === g && styles.chipTextActive]}>
                {g === 'all' ? 'All' : g === 'men' ? 'Men' : 'Women'}
              </Text>
            </Pressable>
          ))}
        </View>

        <Text style={styles.sectionLabel}>Category</Text>
        <View style={styles.wrapRow}>
          <Pressable
            onPress={() => setFilters((p) => ({ ...p, category: 'all' }))}
            style={[styles.chip, filters.category === 'all' && styles.chipActive]}
          >
            <Text style={[styles.chipText, filters.category === 'all' && styles.chipTextActive]}>All</Text>
          </Pressable>
          {categories.map((c) => (
            <Pressable
              key={c.id}
              onPress={() => setFilters((p) => ({ ...p, category: c.name }))}
              style={[styles.chip, filters.category === c.name && styles.chipActive]}
            >
              <Text style={[styles.chipText, filters.category === c.name && styles.chipTextActive]}>
                {c.name.replace('Leather ', '')}
              </Text>
            </Pressable>
          ))}
        </View>

        <Text style={styles.sectionLabel}>Sort By</Text>
        <View style={styles.wrapRow}>
          {([
            ['featured', 'Featured'],
            ['newest', 'Newest'],
            ['price-asc', 'Price: Low'],
            ['price-desc', 'Price: High'],
          ] as const).map(([val, label]) => (
            <Pressable
              key={val}
              onPress={() => setFilters((p) => ({ ...p, sortBy: val }))}
              style={[styles.chip, filters.sortBy === val && styles.chipActive]}
            >
              <Text style={[styles.chipText, filters.sortBy === val && styles.chipTextActive]}>{label}</Text>
            </Pressable>
          ))}
        </View>

        <Text style={styles.sectionLabel}>Price Range (USD)</Text>
        <View style={[styles.wrapRow, { marginBottom: 10 }]}>
          {PRICE_PRESETS.map((preset) => {
            const active = filters.minPrice === preset.min && filters.maxPrice === preset.max;
            return (
              <Pressable
                key={preset.label}
                onPress={() => setFilters((p) => ({ ...p, minPrice: preset.min, maxPrice: preset.max }))}
                style={[styles.chip, active && styles.chipActive]}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>{preset.label}</Text>
              </Pressable>
            );
          })}
        </View>
        <View style={styles.priceInputs}>
          <TextInput
            value={filters.minPrice}
            onChangeText={(minPrice) => setFilters((p) => ({ ...p, minPrice }))}
            placeholder="Min $"
            keyboardType="numeric"
            placeholderTextColor={Colors.textMuted}
            style={styles.input}
          />
          <Text style={styles.dash}>–</Text>
          <TextInput
            value={filters.maxPrice}
            onChangeText={(maxPrice) => setFilters((p) => ({ ...p, maxPrice }))}
            placeholder="Max $"
            keyboardType="numeric"
            placeholderTextColor={Colors.textMuted}
            style={styles.input}
          />
        </View>

        <Text style={styles.sectionLabel}>Size</Text>
        <View style={styles.wrapRow}>
          {['all', ...ALL_SIZES].map((s) => (
            <Pressable
              key={s}
              onPress={() => setFilters((p) => ({ ...p, size: s }))}
              style={[styles.sizeChip, filters.size === s && styles.chipActive]}
            >
              <Text style={[styles.chipText, filters.size === s && styles.chipTextActive]}>
                {s === 'all' ? 'All' : s}
              </Text>
            </Pressable>
          ))}
        </View>

        <Text style={styles.sectionLabel}>Leather Tone</Text>
        <View style={styles.wrapRow}>
          <Pressable
            onPress={() => setFilters((p) => ({ ...p, color: 'all' }))}
            style={[styles.chip, filters.color === 'all' && styles.chipActive]}
          >
            <Text style={[styles.chipText, filters.color === 'all' && styles.chipTextActive]}>All</Text>
          </Pressable>
          {ALL_COLORS.map((c) => {
            const active = filters.color === c;
            return (
              <Pressable
                key={c}
                onPress={() => setFilters((p) => ({ ...p, color: c }))}
                style={[styles.colorChip, active && styles.colorChipActive]}
              >
                <View style={[styles.swatch, { backgroundColor: getColorHex(c) }]} />
                <Text style={[styles.chipText, active && styles.colorChipTextActive]}>{c}</Text>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Button
          title={`Show ${matchCount} Piece${matchCount === 1 ? '' : 's'}`}
          onPress={() => router.replace('/products')}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.ivory },
  body: { padding: Spacing.lg, paddingBottom: 32 },
  sectionLabel: {
    fontFamily: Fonts.sansMedium,
    fontSize: 10,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: Colors.olive,
    marginTop: 22,
    marginBottom: 10,
  },
  wrapRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    borderWidth: 1,
    borderColor: Colors.stone,
    backgroundColor: Colors.white,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  sizeChip: {
    minWidth: 46,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.stone,
    backgroundColor: Colors.white,
    paddingHorizontal: 10,
    paddingVertical: 9,
  },
  colorChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    borderWidth: 1,
    borderColor: Colors.stone,
    backgroundColor: Colors.white,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  colorChipActive: {
    borderColor: Colors.cognac,
    backgroundColor: Colors.cognacSoft,
  },
  colorChipTextActive: {
    color: Colors.charcoal,
    fontWeight: '600',
  },
  swatch: {
    width: 11,
    height: 11,
    borderRadius: 6,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(32,35,33,0.3)',
  },
  chipActive: { backgroundColor: Colors.charcoal, borderColor: Colors.charcoal },
  chipText: { fontFamily: Fonts.sansMedium, fontSize: 12, color: Colors.charcoal },
  chipTextActive: { color: Colors.white },
  priceInputs: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  dash: { color: Colors.textSecondary, fontSize: 16 },
  input: {
    flex: 1,
    height: 44,
    borderWidth: 1,
    borderColor: Colors.stone,
    backgroundColor: Colors.white,
    paddingHorizontal: 12,
    fontFamily: Fonts.sans,
    fontSize: 14,
    color: Colors.text,
  },
  footer: {
    padding: Spacing.lg,
    backgroundColor: Colors.white,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Colors.stone,
  },
});
