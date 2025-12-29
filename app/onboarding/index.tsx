import { Canvas, Rect, SweepGradient, vec } from '@shopify/react-native-skia';
import { useFonts } from 'expo-font';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { useEffect } from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { SquircleView } from 'react-native-figma-squircle';
import {
  Easing,
  useDerivedValue,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function OnboardingClockScreen() {
  const router = useRouter();
  const rotation = useSharedValue(0);
  const { width, height } = useWindowDimensions();

  const [fontsLoaded] = useFonts({
    'Cause-Thin': require('@/assets/fonts/Cause/static/Cause-Thin.ttf'),
    'Cause-Regular': require('@/assets/fonts/Cause/static/Cause-Regular.ttf'),
  });

  const centerX = width / 2;
  const centerY = height / 2;
  const centerVec = vec(centerX, centerY);

  useEffect(() => {
    rotation.value = withRepeat(
      withTiming(2, {
        duration: 4000,
        easing: Easing.linear,
      }),
      -1,
      false
    );
  }, []);

  const animatedRotation = useDerivedValue(() => {
    return [{ rotate: Math.PI * rotation.value }];
  }, [rotation]);

  const handleGetStarted = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    router.push('/onboarding/name');
  };

  if (!fontsLoaded) {
    return null;
  }

  return (
    <View style={styles.container}>
      <Canvas style={[styles.canvas, { width, height }]} pointerEvents="none">
        <Rect x={0} y={0} width={width} height={height}>
          <SweepGradient
            origin={centerVec}
            c={centerVec}
            colors={['white', 'grey', '#222222', 'black']}
            start={0}
            end={360}
            transform={animatedRotation}
          />
        </Rect>
      </Canvas>
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <Text style={styles.lifeText} pointerEvents="none">LIFE.</Text>
        <View style={styles.content}>
          <Pressable onPress={handleGetStarted}>
            <SquircleView
              squircleParams={{
                cornerSmoothing: 1.0,
                cornerRadius: 12,
                fillColor: '#FFFFFF',
              }}
              style={styles.getStartedButton}
            >
              <Text style={styles.getStartedButtonText}>Get started</Text>
            </SquircleView>
          </Pressable>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  canvas: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
  safeArea: {
    flex: 1,
  },
  lifeText: {
    position: 'absolute',
    top: 70,
    fontFamily: 'Cause-Thin',
    letterSpacing: 8,
    fontSize: 90,
    color: '#FFFFFF',
    alignSelf: 'center',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  getStartedButton: {
    paddingVertical: 16,
    paddingHorizontal: 48,
    marginTop: -60,
    alignItems: 'center',
    justifyContent: 'center',
  },
  getStartedButtonText: {
    color: '#000000',
    fontSize: 18,
    fontFamily: 'Cause-Regular',
  },
});

