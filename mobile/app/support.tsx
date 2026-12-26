import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { ScreenHeader } from '../src/components/ScreenHeader';
import { Colors, Fonts, Spacing } from '../src/theme';

const FAQ_ITEMS = [
  {
    q: 'How long does shipping take?',
    a: 'Orders dispatch within 24–48 business hours. Complimentary standard shipping is included on orders over $300.',
  },
  {
    q: 'What is your return policy?',
    a: 'Unworn pieces may be returned in their original dust bag within 30 days of delivery for a full refund or exchange.',
  },
  {
    q: 'How should I care for full-grain leather?',
    a: 'Store away from direct heat, wipe gently with a dry cotton cloth, and condition twice yearly with neutral beeswax balm.',
  },
  {
    q: 'Are payments real in this app?',
    a: 'Cash on Delivery and Demo Card payment are supported for demonstration. Card numbers are never transmitted or stored.',
  },
];

export default function SupportScreen() {
  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScreenHeader title="Help & Support" uppercase />
      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        <View style={styles.card}>
          <Text style={styles.eyebrow}>CLIENT CONCIERGE</Text>
          <Text style={styles.cardTitle}>Here to assist with sizing, leather care, and orders.</Text>
          <View style={styles.rule} />
          <View style={styles.contactRow}>
            <Ionicons name="mail-outline" size={17} color={Colors.olive} />
            <Text style={styles.contactText}>concierge@veroleather.example</Text>
          </View>
          <View style={styles.contactRow}>
            <Ionicons name="call-outline" size={17} color={Colors.olive} />
            <Text style={styles.contactText}>+1 (555) 239-0184</Text>
          </View>
          <View style={styles.contactRow}>
            <Ionicons name="time-outline" size={17} color={Colors.olive} />
            <Text style={styles.contactText}>Mon – Sat · 9:00 AM – 6:00 PM</Text>
          </View>
        </View>

        <Text style={styles.sectionEyebrow}>FREQUENTLY ASKED</Text>
        <View style={styles.faqList}>
          {FAQ_ITEMS.map((item, idx) => (
            <View key={item.q} style={[styles.faqItem, idx > 0 && styles.faqBorder]}>
              <Text style={styles.faqQ}>{item.q}</Text>
              <Text style={styles.faqA}>{item.a}</Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.ivory },
  body: { padding: Spacing.lg, gap: 16, paddingBottom: 34 },
  card: { backgroundColor: Colors.white, borderWidth: 1, borderColor: Colors.stone, padding: 18, gap: 10 },
  eyebrow: { fontFamily: Fonts.sansMedium, fontSize: 10, letterSpacing: 1.4, color: Colors.olive },
  cardTitle: { fontFamily: Fonts.serif, fontSize: 21, lineHeight: 27, color: Colors.charcoal },
  rule: { height: StyleSheet.hairlineWidth, backgroundColor: Colors.stone, marginVertical: 4 },
  contactRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  contactText: { fontFamily: Fonts.sans, fontSize: 13.5, color: Colors.text },
  sectionEyebrow: { fontFamily: Fonts.sansMedium, fontSize: 10, letterSpacing: 1.4, color: Colors.textSecondary, marginTop: 4 },
  faqList: { backgroundColor: Colors.white, borderWidth: 1, borderColor: Colors.stone },
  faqItem: { padding: 18, gap: 6 },
  faqBorder: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: Colors.stone },
  faqQ: { fontFamily: Fonts.serif, fontSize: 16, color: Colors.charcoal },
  faqA: { fontFamily: Fonts.sans, fontSize: 13, lineHeight: 19, color: Colors.textSecondary },
});
