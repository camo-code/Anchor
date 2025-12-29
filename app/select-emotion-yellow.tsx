import { useState, useEffect } from 'react';
import { StyleSheet, SafeAreaView } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withTiming, cancelAnimation, Easing } from 'react-native-reanimated';
import EmotionHeader from '@/components/EmotionHeader';
import EmotionList from '@/components/EmotionList';

export default function SelectEmotionYellowScreen() {
  const [searchText, setSearchText] = useState('');
  const opacity = useSharedValue(0);
  const translateY = useSharedValue(20);

  useEffect(() => {
    // Cancel any ongoing animations
    cancelAnimation(opacity);
    cancelAnimation(translateY);
    
    // Reset values immediately
    opacity.value = 0;
    translateY.value = 20;
    
    // Start animation immediately
    opacity.value = withTiming(1, {
      duration: 300,
      easing: Easing.out(Easing.cubic),
    });
    translateY.value = withTiming(0, {
      duration: 300,
      easing: Easing.out(Easing.cubic),
    });
    
    // Cleanup: cancel animations on unmount
    return () => {
      cancelAnimation(opacity);
      cancelAnimation(translateY);
    };
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }],
  }));

  return (
    <SafeAreaView style={styles.container}>
      <EmotionHeader searchText={searchText} onSearchChange={setSearchText} />
      <Animated.View style={[styles.content, animatedStyle]}>
        <EmotionList color="yellow" searchText={searchText} />
      </Animated.View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  content: {
    flex: 1,
  },
});

