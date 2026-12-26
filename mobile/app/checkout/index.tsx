import React, { useEffect, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Button } from '../../src/components/Button';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { useStore } from '../../src/context/StoreContext';
import { Colors, Fonts, Spacing } from '../../src/theme';
import { formatCurrency } from '../../src/utils/format';
import { calculateOrderTotals, validateAddress } from '../../src/utils/validation';

export default function CheckoutScreen() {
  const router = useRouter();
  const { user, profile, addresses, cart, saveAddress, setCheckoutAddress, checkoutNotes, setCheckoutNotes } = useStore();
  const [selectedId, setSelectedId] = useState<string>('new');
  const [label, setLabel] = useState('Home');
  const [fullName, setFullName] = useState(profile?.displayName || '');
  const [phone, setPhone] = useState(profile?.phone || '');
  const [street, setStreet] = useState('');
  const [city, setCity] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [country, setCountry] = useState('United States');

  useEffect(() => {
    if (!user) router.replace('/(auth)/login');
    else if (addresses.length > 0 && selectedId === 'new') {
      setSelectedId((addresses.find((a) => a.isDefault) || addresses[0]).id);
    }
  }, [user, addresses, selectedId, router]);

  const totals = calculateOrderTotals(cart);

  const handleNext = async () => {
    let resolved = { label, fullName, phone, street, city, postalCode, country };
    if (selectedId !== 'new') {
      const found = addresses.find((a) => a.id === selectedId);
      if (found) {
        resolved = {
          label: found.label,
          fullName: found.fullName,
          phone: found.phone,
          street: found.street,
          city: found.city,
          postalCode: found.postalCode,
          country: found.country,
        };
      }
    }
    const err = validateAddress(resolved);
    if (err) {
      Alert.alert('Delivery Address', err);
      return;
    }
    if (selectedId === 'new') {
      await saveAddress({ ...resolved, isDefault: addresses.length === 0 }).catch(() => {});
    }
    setCheckoutAddress(resolved);
    router.push('/checkout/payment');
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScreenHeader title="Checkout" uppercase />
      <View style={styles.stepper}>
        <Text style={[styles.step, styles.stepActive]}>01  ADDRESS</Text>
        <View style={styles.stepRule} />
        <Text style={styles.step}>02  PAYMENT</Text>
        <View style={styles.stepRule} />
        <Text style={styles.step}>03  DONE</Text>
      </View>

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <Text style={styles.heading}>Delivery address</Text>

          {addresses.map((addr) => {
            const active = selectedId === addr.id;
            return (
              <Pressable key={addr.id} onPress={() => setSelectedId(addr.id)} style={[styles.addrCard, active && styles.addrActive]}>
                <Ionicons
                  name={active ? 'radio-button-on' : 'radio-button-off'}
                  size={18}
                  color={active ? Colors.cognac : Colors.textMuted}
                />
                <View style={{ flex: 1 }}>
                  <Text style={styles.addrTitle}>
                    {addr.label}{addr.isDefault ? '  ·  Default' : ''}
                  </Text>
                  <Text style={styles.addrName}>{addr.fullName}</Text>
                  <Text style={styles.addrText}>{addr.street}, {addr.city}, {addr.postalCode}</Text>
                  <Text style={styles.addrText}>{addr.country} · {addr.phone}</Text>
                </View>
              </Pressable>
            );
          })}

          {addresses.length > 0 ? (
            <Pressable onPress={() => setSelectedId('new')} style={[styles.addrCard, selectedId === 'new' && styles.addrActive]}>
              <Ionicons
                name={selectedId === 'new' ? 'radio-button-on' : 'radio-button-off'}
                size={18}
                color={selectedId === 'new' ? Colors.cognac : Colors.textMuted}
              />
              <Text style={styles.addrName}>Use a new delivery address</Text>
            </Pressable>
          ) : null}

          {selectedId === 'new' ? (
            <View style={styles.form}>
              <Text style={styles.label}>LABEL</Text>
              <TextInput value={label} onChangeText={setLabel} style={styles.input} placeholder="Home or Office" placeholderTextColor={Colors.textMuted} />
              <Text style={styles.label}>RECIPIENT FULL NAME</Text>
              <TextInput value={fullName} onChangeText={setFullName} style={styles.input} placeholder="Full Name" placeholderTextColor={Colors.textMuted} />
              <Text style={styles.label}>PHONE NUMBER</Text>
              <TextInput value={phone} onChangeText={setPhone} keyboardType="phone-pad" style={styles.input} placeholder="+1 555 000 0000" placeholderTextColor={Colors.textMuted} />
              <Text style={styles.label}>STREET ADDRESS</Text>
              <TextInput value={street} onChangeText={setStreet} style={styles.input} placeholder="128 Mercer Street, Suite 4B" placeholderTextColor={Colors.textMuted} />
              <View style={styles.row}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.label}>CITY</Text>
                  <TextInput value={city} onChangeText={setCity} style={styles.input} placeholder="New York" placeholderTextColor={Colors.textMuted} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.label}>POSTAL CODE</Text>
                  <TextInput value={postalCode} onChangeText={setPostalCode} style={styles.input} placeholder="10012" placeholderTextColor={Colors.textMuted} />
                </View>
              </View>
              <Text style={styles.label}>COUNTRY</Text>
              <TextInput value={country} onChangeText={setCountry} style={styles.input} placeholder="United States" placeholderTextColor={Colors.textMuted} />
            </View>
          ) : null}

          <Text style={[styles.label, { marginTop: 22 }]}>DELIVERY NOTES (OPTIONAL)</Text>
          <TextInput
            value={checkoutNotes}
            onChangeText={setCheckoutNotes}
            multiline
            style={[styles.input, { minHeight: 68, textAlignVertical: 'top', paddingTop: 12 }]}
            placeholder="Buzzer code or delivery preference..."
            placeholderTextColor={Colors.textMuted}
          />

          <View style={styles.summary}>
            <View style={styles.sumRow}>
              <Text style={styles.sumLabel}>Subtotal</Text>
              <Text style={styles.sumVal}>{formatCurrency(totals.subtotal)}</Text>
            </View>
            <View style={styles.sumRow}>
              <Text style={styles.sumLabel}>Shipping</Text>
              <Text style={[styles.sumVal, totals.shippingFee === 0 && { color: Colors.olive }]}>
                {totals.shippingFee === 0 ? 'Complimentary' : formatCurrency(totals.shippingFee)}
              </Text>
            </View>
            <View style={[styles.sumRow, styles.sumTotalRow]}>
              <Text style={styles.sumTotalLabel}>Total</Text>
              <Text style={styles.sumTotalVal}>{formatCurrency(totals.total)}</Text>
            </View>
          </View>

          <Button title="Continue to Payment" onPress={handleNext} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.ivory },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    backgroundColor: Colors.creamSoft,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.stone,
    gap: 10,
  },
  step: { fontFamily: Fonts.sansMedium, fontSize: 10, letterSpacing: 1.1, color: Colors.textMuted },
  stepActive: { color: Colors.charcoal, fontWeight: '600' },
  stepRule: { width: 18, height: StyleSheet.hairlineWidth, backgroundColor: Colors.stone },
  body: { padding: Spacing.lg, paddingBottom: 34 },
  heading: { fontFamily: Fonts.serif, fontSize: 24, color: Colors.charcoal, marginBottom: Spacing.md },
  addrCard: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'flex-start',
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.stone,
    padding: 15,
    marginBottom: 10,
  },
  addrActive: { borderColor: Colors.charcoal, backgroundColor: Colors.creamSoft },
  addrTitle: {
    fontFamily: Fonts.sansMedium,
    fontSize: 10,
    letterSpacing: 1.1,
    textTransform: 'uppercase',
    color: Colors.olive,
    marginBottom: 3,
  },
  addrName: { fontFamily: Fonts.serif, fontSize: 16, color: Colors.charcoal },
  addrText: { fontFamily: Fonts.sans, fontSize: 12.5, color: Colors.textSecondary, marginTop: 2 },
  form: { marginTop: 6 },
  label: {
    fontFamily: Fonts.sansMedium,
    fontSize: 10,
    letterSpacing: 1.2,
    color: Colors.textSecondary,
    marginTop: 16,
    marginBottom: 6,
  },
  input: {
    minHeight: 46,
    borderWidth: 1,
    borderColor: Colors.stone,
    backgroundColor: Colors.white,
    paddingHorizontal: 13,
    fontFamily: Fonts.sans,
    fontSize: 14,
    color: Colors.text,
  },
  row: { flexDirection: 'row', gap: 12 },
  summary: {
    marginTop: 22,
    marginBottom: 18,
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.stone,
    padding: 16,
    gap: 7,
  },
  sumRow: { flexDirection: 'row', justifyContent: 'space-between' },
  sumLabel: { fontFamily: Fonts.sans, fontSize: 13, color: Colors.textSecondary },
  sumVal: { fontFamily: Fonts.sansMedium, fontSize: 13, color: Colors.text },
  sumTotalRow: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Colors.stone,
    paddingTop: 10,
    marginTop: 4,
  },
  sumTotalLabel: { fontFamily: Fonts.serif, fontSize: 17, color: Colors.charcoal },
  sumTotalVal: { fontFamily: Fonts.sansMedium, fontSize: 16, fontWeight: '700', color: Colors.charcoal },
});
