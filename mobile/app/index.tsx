import React, { useEffect, useRef } from 'react';
import { Animated, Image, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { LOCAL_IMAGES } from '../src/constants/images';
import { useStore } from '../src/context/StoreContext';
import { Colors, Fonts } from '../src/theme';

export default function SplashScreen() {
  const router = useRouter();
  const { authReady, hasSeenOnboarding } = useStore();
  const fade = useRef(new Animated.Value(0)).current;
  const bar = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fade, { toValue: 1, duration: 600, useNativeDriver: true }),
      Animated.timing(bar, { toValue: 1, duration: 950, useNativeDriver: false }),
    ]).start();
  }, [fade, bar]);

  useEffect(() => {
    if (!authReady) return;
    const timer = setTimeout(() => {
      router.replace(hasSeenOnboarding ? '/(tabs)' : '/onboarding');
    }, 1000);
    return () => clearTimeout(timer);
  }, [authReady, hasSeenOnboarding, router]);

  const progressWidth = bar.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <Image source={LOCAL_IMAGES.hero} style={styles.bg} resizeMode="cover" />
      <View style={styles.scrim}>
        <Animated.View style={[styles.center, { opacity: fade }]}>
          <Text style={styles.brand}>VERO</Text>
          <Text style={styles.brandSub}>LEATHER</Text>
          <View style={styles.rule} />
          <Text style={styles.tagline}>Modern full-grain leather goods</Text>
        </Animated.View>

        <View style={styles.loaderWrap}>
          <View style={styles.loaderTrack}>
            <Animated.View style={[styles.loaderFill, { width: progressWidth }]} />
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.charcoal },
  bg: { ...StyleSheet.absoluteFillObject, width: '100%', height: '100%' },
  scrim: {
    flex: 1,
    backgroundColor: 'rgba(32, 35, 33, 0.74)',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 120,
    paddingBottom: 64,
    paddingHorizontal: 32,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brand: {
    fontFamily: Fonts.serif,
    fontSize: 42,
    letterSpacing: 10,
    color: Colors.white,
    paddingLeft: 10,
  },
  brandSub: {
    fontFamily: Fonts.sansMedium,
    fontSize: 13,
    letterSpacing: 8,
    color: Colors.stone,
    marginTop: 6,
    paddingLeft: 8,
  },
  rule: {
    width: 32,
    height: 1.5,
    backgroundColor: Colors.cognac,
    marginVertical: 20,
  },
  tagline: {
    fontFamily: Fonts.sans,
    fontSize: 12.5,
    letterSpacing: 0.6,
    color: Colors.ivory,
    textAlign: 'center',
    opacity: 0.9,
  },
  loaderWrap: {
    width: 112,
  },
  loaderTrack: {
    height: 1.5,
    width: '100%',
    backgroundColor: 'rgba(217, 216, 208, 0.25)',
    overflow: 'hidden',
  },
  loaderFill: {
    height: '100%',
    backgroundColor: Colors.cognac,
  },
});
