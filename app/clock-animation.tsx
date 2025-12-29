import React, { useEffect } from "react";
import { Dimensions, StyleSheet, View, Text, Pressable } from "react-native";
import { Canvas, Rect, SweepGradient, vec } from "@shopify/react-native-skia";
import {
  Easing,
  useDerivedValue,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import { useRouter } from "expo-router";
import { useFonts } from 'expo-font';

const { width, height } = Dimensions.get("window");

export default function ClockAnimationScreen() {
  const router = useRouter();
  const rotation = useSharedValue(0);

  const [fontsLoaded] = useFonts({
    'Cause-Thin': require('@/assets/fonts/Cause/static/Cause-Thin.ttf'),
  });

  const centerX = width / 2;
  const centerY = height / 2;
  const centerVec = vec(centerX, centerY);

  const handlePress = () => {
    router.push('/(tabs)');
  };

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

  if (!fontsLoaded) {
    return null;
  }

  return (
    <View style={styles.container}>
      <Canvas style={styles.container} pointerEvents="none">
        <Rect x={0} y={0} width={width} height={height}>
          <SweepGradient
            origin={centerVec}
            c={centerVec}
            colors={["white", "grey", "#222222", "black"]}
            start={0}
            end={360}
            transform={animatedRotation}
          />
        </Rect>
      </Canvas>
      <Text style={styles.dayText} pointerEvents="none">LIFE.</Text>
      <Pressable 
        style={StyleSheet.absoluteFill} 
        onPress={handlePress}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  dayText: {
    position: "absolute",
    top: 70,
    fontFamily: "Cause-Thin",
    letterSpacing: 8,
    fontSize: 90,
    color: "black",
    alignSelf: "center",
  },
});

