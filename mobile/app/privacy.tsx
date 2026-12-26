import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ScreenHeader } from '../src/components/ScreenHeader';
import { Colors, Fonts, Spacing } from '../src/theme';

const SECTIONS = [
  {
    title: '1. Account Security',
    body: 'VERO LEATHER uses Firebase Authentication to manage client accounts. Passwords are never written to Cloud Firestore or stored in plain text.',
  },
  {
    title: '2. Data We Collect',
    body: 'We store only what is required for your shopping experience: display name, email, optional phone number, saved delivery addresses, wishlist items, shopping bag, and placed orders.',
  },
  {
    title: '3. Demo Payment Handling',
    body: 'Demo card inputs are validated strictly in device memory and are never transmitted to servers or stored inside Firestore order records.',
  },
  {
    title: '4. Access Control',
    body: 'Cloud Firestore and Storage Security Rules restrict every user to their own profile, avatar, addresses, cart, wishlist, and order history.',
  },
  {
    title: '5. Your Controls',
    body: 'You may update profile details, manage saved delivery addresses, or sign out at any time from the Profile tab.',
  },
];

export default function PrivacyScreen() {
  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScreenHeader title="Privacy Policy" uppercase />
      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        <View style={styles.card}>
          <Text style={styles.eyebrow}>LAST UPDATED · DECEMBER 2026</Text>
          <Text style={styles.intro}>
            Your privacy and account security are foundational to the VERO LEATHER mobile architecture.
          </Text>
        </View>

        <View style={styles.list}>
          {SECTIONS.map((s, idx) => (
            <View key={s.title} style={[styles.section, idx > 0 && styles.border]}>
              <Text style={styles.heading}>{s.title}</Text>
              <Text style={styles.text}>{s.body}</Text>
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
  card: { backgroundColor: Colors.white, borderWidth: 1, borderColor: Colors.stone, padding: 18, gap: 6 },
  eyebrow: { fontFamily: Fonts.sansMedium, fontSize: 10, letterSpacing: 1.3, color: Colors.olive },
  intro: { fontFamily: Fonts.sans, fontSize: 13.5, lineHeight: 20, color: Colors.text },
  list: { backgroundColor: Colors.white, borderWidth: 1, borderColor: Colors.stone },
  section: { padding: 18, gap: 6 },
  border: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: Colors.stone },
  heading: { fontFamily: Fonts.serif, fontSize: 16, color: Colors.charcoal },
  text: { fontFamily: Fonts.sans, fontSize: 13, lineHeight: 20, color: Colors.textSecondary },
});
