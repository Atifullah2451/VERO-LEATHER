import React, { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Button } from '../../src/components/Button';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { useStore } from '../../src/context/StoreContext';
import { getFriendlyErrorMessage } from '../../src/firebase/config';
import { Colors, Fonts, Spacing } from '../../src/theme';
import type { Address } from '../../src/types';
import { validateAddress } from '../../src/utils/validation';

export default function AddressesScreen() {
  const { addresses, saveAddress, deleteAddress } = useStore();
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | undefined>(undefined);
  const [label, setLabel] = useState('Home');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [street, setStreet] = useState('');
  const [city, setCity] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [country, setCountry] = useState('United States');
  const [isDefault, setIsDefault] = useState(false);
  const [saving, setSaving] = useState(false);

  const resetForm = () => {
    setEditingId(undefined);
    setLabel('Home');
    setFullName('');
    setPhone('');
    setStreet('');
    setCity('');
    setPostalCode('');
    setCountry('United States');
    setIsDefault(false);
  };

  const startEdit = (addr: Address) => {
    setEditingId(addr.id);
    setLabel(addr.label);
    setFullName(addr.fullName);
    setPhone(addr.phone);
    setStreet(addr.street);
    setCity(addr.city);
    setPostalCode(addr.postalCode);
    setCountry(addr.country);
    setIsDefault(addr.isDefault);
    setShowForm(true);
  };

  const handleSave = async () => {
    const err = validateAddress({ label, fullName, phone, street, city, postalCode, country });
    if (err) {
      Alert.alert('Validation', err);
      return;
    }
    setSaving(true);
    try {
      await saveAddress({ label, fullName, phone, street, city, postalCode, country, isDefault }, editingId);
      setShowForm(false);
      resetForm();
    } catch (e) {
      Alert.alert('Error', getFriendlyErrorMessage(e));
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = (addr: Address) => {
    Alert.alert('Delete Address', `Remove "${addr.label}" address?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteAddress(addr.id) },
    ]);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScreenHeader
        title="Addresses"
        uppercase
        rightIcon={showForm ? 'close' : 'add'}
        onRightPress={() => {
          if (showForm) resetForm();
          setShowForm((v) => !v);
        }}
      />

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          {showForm ? (
            <View style={styles.form}>
              <Text style={styles.formTitle}>{editingId ? 'Edit Address' : 'New Address'}</Text>
              <Text style={styles.label}>LABEL</Text>
              <TextInput value={label} onChangeText={setLabel} placeholder="Home, Office" placeholderTextColor={Colors.textMuted} style={styles.input} />
              <Text style={styles.label}>FULL NAME</Text>
              <TextInput value={fullName} onChangeText={setFullName} placeholder="Recipient Name" placeholderTextColor={Colors.textMuted} style={styles.input} />
              <Text style={styles.label}>PHONE</Text>
              <TextInput value={phone} onChangeText={setPhone} placeholder="+1 555 000 0000" keyboardType="phone-pad" placeholderTextColor={Colors.textMuted} style={styles.input} />
              <Text style={styles.label}>STREET ADDRESS</Text>
              <TextInput value={street} onChangeText={setStreet} placeholder="128 Mercer Street" placeholderTextColor={Colors.textMuted} style={styles.input} />
              <View style={{ flexDirection: 'row', gap: 12 }}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.label}>CITY</Text>
                  <TextInput value={city} onChangeText={setCity} placeholder="New York" placeholderTextColor={Colors.textMuted} style={styles.input} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.label}>POSTAL CODE</Text>
                  <TextInput value={postalCode} onChangeText={setPostalCode} placeholder="10012" placeholderTextColor={Colors.textMuted} style={styles.input} />
                </View>
              </View>
              <Text style={styles.label}>COUNTRY</Text>
              <TextInput value={country} onChangeText={setCountry} placeholder="United States" placeholderTextColor={Colors.textMuted} style={styles.input} />
              <View style={styles.switchRow}>
                <Text style={styles.switchLabel}>Set as default delivery address</Text>
                <Switch value={isDefault} onValueChange={setIsDefault} trackColor={{ true: Colors.olive, false: Colors.stone }} />
              </View>
              <Button title={editingId ? 'Update Address' : 'Save Address'} onPress={handleSave} loading={saving} style={{ marginTop: 10 }} />
            </View>
          ) : null}

          {addresses.length === 0 && !showForm ? (
            <View style={styles.emptyBox}>
              <View style={styles.emptyIcon}>
                <Ionicons name="location-outline" size={24} color={Colors.olive} />
              </View>
              <Text style={styles.emptyTitle}>No saved addresses</Text>
              <Text style={styles.emptyText}>Tap + in the top right to save your first delivery address.</Text>
            </View>
          ) : (
            addresses.map((addr) => (
              <View key={addr.id} style={styles.card}>
                <Text style={styles.addrLabel}>
                  {addr.label.toUpperCase()}
                  {addr.isDefault ? '  ·  DEFAULT' : ''}
                </Text>
                <Text style={styles.addrName}>{addr.fullName}</Text>
                <Text style={styles.addrMeta}>{addr.street}, {addr.city}, {addr.postalCode}</Text>
                <Text style={styles.addrMeta}>{addr.country} · {addr.phone}</Text>

                <View style={styles.actions}>
                  <Pressable onPress={() => startEdit(addr)} hitSlop={8}>
                    <Text style={styles.editText}>EDIT</Text>
                  </Pressable>
                  <Pressable onPress={() => confirmDelete(addr)} hitSlop={8}>
                    <Text style={styles.deleteText}>DELETE</Text>
                  </Pressable>
                </View>
              </View>
            ))
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.ivory },
  body: { padding: Spacing.lg, gap: 12, paddingBottom: 34 },
  form: { backgroundColor: Colors.white, borderWidth: 1, borderColor: Colors.stone, padding: 18, marginBottom: 6 },
  formTitle: { fontFamily: Fonts.serif, fontSize: 20, color: Colors.charcoal, marginBottom: 4 },
  label: { fontFamily: Fonts.sansMedium, fontSize: 10, letterSpacing: 1.2, color: Colors.textSecondary, marginTop: 14, marginBottom: 6 },
  input: {
    height: 46,
    borderWidth: 1,
    borderColor: Colors.stone,
    backgroundColor: Colors.ivory,
    paddingHorizontal: 12,
    fontFamily: Fonts.sans,
    fontSize: 14,
    color: Colors.text,
  },
  switchRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 18, marginBottom: 6 },
  switchLabel: { fontFamily: Fonts.sans, fontSize: 13, color: Colors.text },
  emptyBox: { alignItems: 'center', paddingVertical: 64, paddingHorizontal: 24, gap: 10 },
  emptyIcon: { width: 52, height: 52, borderRadius: 26, backgroundColor: Colors.oliveSoft, alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  emptyTitle: { fontFamily: Fonts.serif, fontSize: 20, color: Colors.charcoal },
  emptyText: { fontFamily: Fonts.sans, fontSize: 13, color: Colors.textSecondary, textAlign: 'center' },
  card: { backgroundColor: Colors.white, borderWidth: 1, borderColor: Colors.stone, padding: 16, gap: 3 },
  addrLabel: { fontFamily: Fonts.sansMedium, fontSize: 10, letterSpacing: 1.2, color: Colors.olive, marginBottom: 2 },
  addrName: { fontFamily: Fonts.serif, fontSize: 17, color: Colors.charcoal },
  addrMeta: { fontFamily: Fonts.sans, fontSize: 12.5, color: Colors.textSecondary },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Colors.stone,
    paddingTop: 12,
    marginTop: 12,
  },
  editText: { fontFamily: Fonts.sansMedium, fontSize: 10.5, letterSpacing: 1.2, color: Colors.charcoal },
  deleteText: { fontFamily: Fonts.sansMedium, fontSize: 10.5, letterSpacing: 1.2, color: Colors.danger },
});
