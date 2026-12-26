import React, { useRef, useState } from 'react';
import { Animated, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useRouter } from 'expo-router';
import { Button } from '../src/components/Button';
import { LOCAL_IMAGES } from '../src/constants/images';
import { useStore } from '../src/context/StoreContext';
import { Colors, Fonts, Spacing } from '../src/theme';

const SLIDES = [
  {
    key: 'hero' as const,
    step: '01',
    eyebrow: 'Full-Grain Craft',
    title: 'Tailored leather built to age with you.',
    body: 'Structured outerwear, Goodyear-welted footwear, and hand-stitched bags cut from vegetable-tanned hides.',
  },
  {
    key: 'bags' as const,
    step: '02',
    eyebrow: 'Quiet Restraint',
    title: 'Essential forms for men and women.',
    body: 'From weekender duffels and sculpted totes to solid brass bridle belts and slim cardholders.',
  },
  {
    key: 'atelier' as const,
    step: '03',
    eyebrow: 'Seamless Shopping',
    title: 'Synced wishlist, bag, and orders.',
    body: 'Save favorites, manage addresses, and check out cleanly across devices with Firebase sync.',
  },
];

export default function OnboardingScreen() {
  const router = useRouter();
  const { completeOnboarding } = useStore();
  const [index, setIndex] = useState(0);
  const fade = useRef(new Animated.Value(1)).current;

  const slide = SLIDES[index];
  const isLast = index === SLIDES.length - 1;

  const transitionTo = (nextIndex: number) => {
    Animated.timing(fade, { toValue: 0, duration: 140, useNativeDriver: true }).start(() => {
      setIndex(nextIndex);
      Animated.timing(fade, { toValue: 1, duration: 240, useNativeDriver: true }).start();
    });
  };

  const finish = async (dest: '/(tabs)' | '/(auth)/login') => {
    await completeOnboarding();
    router.replace(dest);
  };

  return (
    <View style={styles.root}>
      <StatusBar style="light" />
      <View style={styles.heroWrap}>
        <Animated.View style={[StyleSheet.absoluteFill, { opacity: fade }]}>
          <Image source={LOCAL_IMAGES[slide.key]} style={styles.heroImg} resizeMode="cover" />
        </Animated.View>
        <View style={styles.heroScrim}>
          <SafeAreaView edges={['top']} style={styles.topOverlay}>
            <Text style={styles.wordmark}>VERO LEATHER</Text>
            <Pressable onPress={() => finish('/(tabs)')} hitSlop={10}>
              <Text style={styles.skip}>SKIP</Text>
            </Pressable>
          </SafeAreaView>
        </View>
      </View>

      <SafeAreaView edges={['bottom']} style={styles.panel}>
        <Animated.View style={{ opacity: fade }}>
          <View style={styles.eyebrowRow}>
            <Text style={styles.step}>{slide.step} / 03</Text>
            <View style={styles.dotSep} />
            <Text style={styles.eyebrow}>{slide.eyebrow}</Text>
          </View>
          <Text style={styles.title}>{slide.title}</Text>
          <Text style={styles.body}>{slide.body}</Text>
        </Animated.View>

        <View style={styles.controls}>
          <View style={styles.progressRow}>
            {SLIDES.map((s, i) => (
              <Pressable
                key={s.key}
                onPress={() => transitionTo(i)}
                hitSlop={8}
                style={[styles.bar, i === index && styles.barActive]}
              />
            ))}
          </View>

          <View style={styles.btnStack}>
            <Button
              title={isLast ? 'Explore Collection' : 'Continue'}
              onPress={() => (isLast ? finish('/(tabs)') : transitionTo(index + 1))}
            />
            <Button
              title="Sign In"
              variant="outline"
              onPress={() => finish('/(auth)/login')}
            />
          </View>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.ivory },
  heroWrap: { flex: 1.25, backgroundColor: Colors.charcoal, position: 'relative' },
  heroImg: { width: '100%', height: '100%' },
  heroScrim: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(32, 35, 33, 0.28)',
    justifyContent: 'flex-start',
  },
  topOverlay: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  wordmark: {
    fontFamily: Fonts.serif,
    fontSize: 15,
    letterSpacing: 2.8,
    color: Colors.white,
  },
  skip: {
    fontFamily: Fonts.sansMedium,
    fontSize: 11,
    letterSpacing: 1.4,
    color: Colors.white,
    opacity: 0.9,
  },
  panel: {
    flex: 0.95,
    backgroundColor: Colors.ivory,
    paddingHorizontal: Spacing.xxl,
    paddingTop: Spacing.xxl,
    paddingBottom: Spacing.xl,
    justifyContent: 'space-between',
  },
  eyebrowRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  step: { fontFamily: Fonts.sansMedium, fontSize: 10, letterSpacing: 1.2, color: Colors.cognac },
  dotSep: { width: 16, height: 1, backgroundColor: Colors.stone, marginHorizontal: 10 },
  eyebrow: {
    fontFamily: Fonts.sansMedium,
    fontSize: 10,
    letterSpacing: 1.3,
    textTransform: 'uppercase',
    color: Colors.olive,
  },
  title: {
    fontFamily: Fonts.serif,
    fontSize: 27,
    lineHeight: 33,
    color: Colors.charcoal,
    marginBottom: 10,
  },
  body: {
    fontFamily: Fonts.sans,
    fontSize: 13.5,
    lineHeight: 20,
    color: Colors.textSecondary,
  },
  controls: { gap: Spacing.xl },
  progressRow: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  bar: { height: 2, width: 18, backgroundColor: Colors.stone },
  barActive: { width: 38, backgroundColor: Colors.charcoal },
  btnStack: { gap: 10 },
});
