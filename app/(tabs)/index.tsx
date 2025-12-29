import ParallaxScrollView from '@/components/parallax-scroll-view';
import { MorphingCircle } from '@/components/MorphingCircle';
import { PlusIcon, VideoIcon, MessageIcon } from '@/components/SvgInventory';
import { useFocusEffect } from '@react-navigation/native';
import { useFonts } from 'expo-font';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useCallback, useEffect, useRef } from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

export default function HomeScreen() {
  const { height, width } = useWindowDimensions();
  const router = useRouter();
  const [fontsLoaded] = useFonts({
    'Cause-Thin': require('@/assets/fonts/Cause/static/Cause-Thin.ttf'),
    'Cause-Regular': require('@/assets/fonts/Cause/static/Cause-Regular.ttf'),
  });
  const counter = 0; // You can replace this with useState if you need it to be dynamic
  const plusScale = useSharedValue(1);
  const videoScale = useSharedValue(0);
  const messageScale = useSharedValue(0);
  const plusRotation = useSharedValue(0);
  const videoRotation = useSharedValue(0);
  const messageRotation = useSharedValue(0);
  const inactivityTimerRef = useRef<NodeJS.Timeout | null>(null);
  const hasNavigatedRef = useRef(false);
  
  // Reset inactivity timer function - disabled for now
  const resetInactivityTimer = () => {
    if (inactivityTimerRef.current) {
      clearTimeout(inactivityTimerRef.current);
    }
    // 30 second timeout removed
  };

  // Handle user interaction
  const handleInteraction = () => {
    hasNavigatedRef.current = false;
    resetInactivityTimer();
  };

  useEffect(() => {
    // Start with plus visible, others hidden
    plusScale.value = 1;
    videoScale.value = 0;
    messageScale.value = 0;
    plusRotation.value = 0;
    videoRotation.value = 0;
    messageRotation.value = 0;
    
    // Pulse animation removed - using morphing orb instead
    
    let timeoutIds: ReturnType<typeof setTimeout>[] = [];
    
    const clearAllTimeouts = () => {
      timeoutIds.forEach(id => clearTimeout(id));
      timeoutIds = [];
    };
    
    // Smooth easing function for relaxing animation
    const smoothEasing = Easing.bezier(0.4, 0.0, 0.2, 1); // Material Design standard easing
    
    // Create mellow, relaxing animation cycle: Plus (long) -> Video (short) -> Plus (long) -> Message (short) -> Plus (long) -> repeat
    const animateCycle = () => {
      clearAllTimeouts();
      
      // Step 1: Plus shows for 3 seconds (already visible)
      
      // Step 2: After 3 seconds, transition to Video (plus zooms out with gentle rotation)
      timeoutIds.push(setTimeout(() => {
        plusScale.value = withTiming(0, { duration: 800, easing: smoothEasing });
        plusRotation.value = withTiming(180, { duration: 800, easing: smoothEasing }); // Gentle 180 degree rotation
        videoScale.value = withTiming(1, { duration: 800, easing: smoothEasing });
        videoRotation.value = withTiming(0, { duration: 800, easing: smoothEasing });
      }, 3000));
      
      // Step 3: After 1.2 seconds of video, transition back to Plus
      timeoutIds.push(setTimeout(() => {
        videoScale.value = withTiming(0, { duration: 800, easing: smoothEasing });
        videoRotation.value = withTiming(180, { duration: 800, easing: smoothEasing });
        plusScale.value = withTiming(1, { duration: 800, easing: smoothEasing });
        plusRotation.value = withTiming(0, { duration: 800, easing: smoothEasing });
      }, 4200));
      
      // Step 4: After 3 seconds of plus, transition to Message
      timeoutIds.push(setTimeout(() => {
        plusScale.value = withTiming(0, { duration: 800, easing: smoothEasing });
        plusRotation.value = withTiming(180, { duration: 800, easing: smoothEasing });
        messageScale.value = withTiming(1, { duration: 800, easing: smoothEasing });
        messageRotation.value = withTiming(0, { duration: 800, easing: smoothEasing });
      }, 7200));
      
      // Step 5: After 1.2 seconds of message, transition back to Plus
      timeoutIds.push(setTimeout(() => {
        messageScale.value = withTiming(0, { duration: 800, easing: smoothEasing });
        messageRotation.value = withTiming(180, { duration: 800, easing: smoothEasing });
        plusScale.value = withTiming(1, { duration: 800, easing: smoothEasing });
        plusRotation.value = withTiming(0, { duration: 800, easing: smoothEasing });
      }, 8400));
      
      // Step 6: Repeat the cycle after total duration
      timeoutIds.push(setTimeout(() => {
        animateCycle();
      }, 8800));
    };
    
    // Start the animation cycle
    animateCycle();
    
    // Start inactivity timer
    resetInactivityTimer();
    
    return () => {
      clearAllTimeouts();
      if (inactivityTimerRef.current) {
        clearTimeout(inactivityTimerRef.current);
      }
    };
  }, []);

  // Reset timer when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      hasNavigatedRef.current = false;
      resetInactivityTimer();
      
      return () => {
        if (inactivityTimerRef.current) {
          clearTimeout(inactivityTimerRef.current);
        }
      };
    }, [])
  );
  
  const plusAnimatedStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { scale: plusScale.value },
        { rotate: `${plusRotation.value}deg` }
      ],
      opacity: plusScale.value,
    };
  });
  
  const videoAnimatedStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { scale: videoScale.value },
        { rotate: `${videoRotation.value}deg` }
      ],
      opacity: videoScale.value,
    };
  });
  
  const messageAnimatedStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { scale: messageScale.value },
        { rotate: `${messageRotation.value}deg` }
      ],
      opacity: messageScale.value,
    };
  });
  
  
  // Wait for fonts to load before rendering
  if (!fontsLoaded) {
    return null;
  }
  
  return (
    <View 
      style={styles.wrapper}
      onTouchStart={handleInteraction}
      onTouchMove={handleInteraction}
    >
      {/* Radial blur effect at top right */}
      <View style={[styles.radialBlurContainer, { width, height }]} pointerEvents="none">
        <LinearGradient
          colors={['rgba(210, 180, 140, 0.4)', 'rgba(210, 180, 140, 0.2)', 'rgba(210, 180, 140, 0)', 'transparent']}
          start={{ x: 1, y: 0 }}
          end={{ x: 0, y: 1 }}
          style={styles.radialGradient1}
        />
        <LinearGradient
          colors={['rgba(193, 154, 107, 0.3)', 'rgba(193, 154, 107, 0.15)', 'rgba(193, 154, 107, 0)', 'transparent']}
          start={{ x: 1, y: 0 }}
          end={{ x: 0.5, y: 0.5 }}
          style={styles.radialGradient2}
        />
        <LinearGradient
          colors={['rgba(210, 180, 140, 0.25)', 'rgba(210, 180, 140, 0.1)', 'transparent']}
          start={{ x: 1, y: 0 }}
          end={{ x: 0.3, y: 0.3 }}
          style={styles.radialGradient3}
        />
      </View>
      {/* Radial blur effect at bottom right */}
      <View style={[styles.radialBlurContainerBottomRight, { width, height }]} pointerEvents="none">
        <LinearGradient
          colors={['rgba(210, 180, 140, 0.4)', 'rgba(210, 180, 140, 0.2)', 'rgba(210, 180, 140, 0)', 'transparent']}
          start={{ x: 1, y: 1 }}
          end={{ x: 0, y: 0 }}
          style={styles.radialGradientBottomRight1}
        />
        <LinearGradient
          colors={['rgba(193, 154, 107, 0.3)', 'rgba(193, 154, 107, 0.15)', 'rgba(193, 154, 107, 0)', 'transparent']}
          start={{ x: 1, y: 1 }}
          end={{ x: 0.5, y: 0.5 }}
          style={styles.radialGradientBottomRight2}
        />
        <LinearGradient
          colors={['rgba(210, 180, 140, 0.25)', 'rgba(210, 180, 140, 0.1)', 'transparent']}
          start={{ x: 1, y: 1 }}
          end={{ x: 0.3, y: 0.7 }}
          style={styles.radialGradientBottomRight3}
        />
      </View>
      {/* Radial blur effect at bottom left */}
      <View style={[styles.radialBlurContainerBottomLeft, { width, height }]} pointerEvents="none">
        <LinearGradient
          colors={['rgba(210, 180, 140, 0.4)', 'rgba(210, 180, 140, 0.2)', 'rgba(210, 180, 140, 0)', 'transparent']}
          start={{ x: 0, y: 1 }}
          end={{ x: 1, y: 0 }}
          style={styles.radialGradientBottomLeft1}
        />
        <LinearGradient
          colors={['rgba(193, 154, 107, 0.3)', 'rgba(193, 154, 107, 0.15)', 'rgba(193, 154, 107, 0)', 'transparent']}
          start={{ x: 0, y: 1 }}
          end={{ x: 0.5, y: 0.5 }}
          style={styles.radialGradientBottomLeft2}
        />
        <LinearGradient
          colors={['rgba(210, 180, 140, 0.25)', 'rgba(210, 180, 140, 0.1)', 'transparent']}
          start={{ x: 0, y: 1 }}
          end={{ x: 0.7, y: 0.7 }}
          style={styles.radialGradientBottomLeft3}
        />
      </View>
      <View style={styles.topRightContainer}>
        <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
          <Path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M12.963 2.286a.75.75 0 0 0-1.071-.136 9.742 9.742 0 0 0-3.539 6.176 7.547 7.547 0 0 1-1.705-1.715.75.75 0 0 0-1.152-.082A9 9 0 1 0 15.68 4.534a7.46 7.46 0 0 1-2.717-2.248ZM15.75 14.25a3.75 3.75 0 1 1-7.313-1.172c.628.465 1.35.81 2.133 1a5.99 5.99 0 0 1 1.925-3.546 3.75 3.75 0 0 1 3.255 3.718Z"
            fill="#FFFFFF"
          />
        </Svg>
        <Text style={styles.counterText}>{counter}</Text>
      </View>
      <View style={styles.profileCircle}>
        {/* Profile placeholder - you can add an Image component here */}
      </View>
      <View style={styles.headerTextContainer}>
        <Text style={styles.headerText}>Express your emotions and Talk to someone about them.</Text>
      </View>
      <ParallaxScrollView
        headerBackgroundColor={{ light: '#000000', dark: '#000000' }}
        contentBackgroundColor={{ light: '#000000', dark: '#000000' }}
        scrollViewBackgroundColor="#000000"
        headerImage={<View />}
        onScroll={handleInteraction}
        onTouchStart={handleInteraction}
      >
        <View style={styles.container} />
      </ParallaxScrollView>
      <Pressable 
        style={[styles.pulseContainer, { top: height / 2 - 30 - 100 }]}
        onPress={() => {
          handleInteraction();
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          router.push('/orbs-page');
        }}
      >
        <View style={styles.orbWrapper}>
          <MorphingCircle width={140} height={140} colors={['#FFFFFF', '#F5F5F5']} />
        </View>
        <View style={styles.iconWrapper}>
          <Animated.View style={[styles.iconContainer, plusAnimatedStyle]}>
            <PlusIcon size={32} color="#000000" />
          </Animated.View>
          <Animated.View style={[styles.iconContainer, videoAnimatedStyle, styles.iconAbsolute]}>
            <VideoIcon size={32} color="#000000" />
          </Animated.View>
          <Animated.View style={[styles.iconContainer, messageAnimatedStyle, styles.iconAbsolute]}>
            <MessageIcon size={32} color="#000000" />
          </Animated.View>
        </View>
      </Pressable>
      <View style={[styles.talkContainer, { top: height / 2 + 50 }]}>
        <Text style={styles.talkText} numberOfLines={1}>Talk Now</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    backgroundColor: '#000000',
  },
  container: {
    flex: 1,
    height: 200,
  },
  pulseContainer: {
    position: 'absolute',
    left: '50%',
    marginLeft: -100,
    justifyContent: 'center',
    alignItems: 'center',
    width: 200,
    height: 200,
    zIndex: 1000,
  },
  orbWrapper: {
    width: 140,
    height: 140,
    position: 'absolute',
    zIndex: 1001,
  },
  iconWrapper: {
    width: 140,
    height: 140,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'absolute',
    zIndex: 1002,
  },
  iconContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconAbsolute: {
    position: 'absolute',
  },
  topRightContainer: {
    position: 'absolute',
    top: 70,
    right: 20,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 8,
    height: 36,
    zIndex: 2000,
  },
  counterText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  profileCircle: {
    position: 'absolute',
    left: 20,
    top: 70,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    zIndex: 2000,
  },
  headerTextContainer: {
    position: 'absolute',
    top: 150,
    left: 20,
    right: 20,
    zIndex: 2000,
  },
  headerText: {
    color: '#FFFFFF',
    fontSize: 26,
    fontFamily: 'Cause-Thin',
    textAlign: 'center',
    lineHeight: 34,
    letterSpacing: 1,
  },
  talkContainer: {
    position: 'absolute',
    left: '50%',
    marginLeft: -40,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 2000,
    width: 80,
  },
  talkText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontFamily: 'Cause-Regular',
  },
  radialBlurContainer: {
    position: 'absolute',
    top: 0,
    right: 0,
    zIndex: 1,
    overflow: 'hidden',
  },
  radialGradient1: {
    position: 'absolute',
    top: -200,
    right: -200,
    width: 600,
    height: 600,
    borderRadius: 300,
    opacity: 0.6,
  },
  radialGradient2: {
    position: 'absolute',
    top: -150,
    right: -150,
    width: 500,
    height: 500,
    borderRadius: 250,
    opacity: 0.5,
  },
  radialGradient3: {
    position: 'absolute',
    top: -100,
    right: -100,
    width: 400,
    height: 400,
    borderRadius: 200,
    opacity: 0.4,
  },
  radialBlurContainerBottomRight: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    zIndex: 1,
    overflow: 'hidden',
  },
  radialGradientBottomRight1: {
    position: 'absolute',
    bottom: -80,
    right: -80,
    width: 250,
    height: 250,
    borderRadius: 125,
    opacity: 0.4,
  },
  radialGradientBottomRight2: {
    position: 'absolute',
    bottom: -60,
    right: -60,
    width: 200,
    height: 200,
    borderRadius: 100,
    opacity: 0.3,
  },
  radialGradientBottomRight3: {
    position: 'absolute',
    bottom: -40,
    right: -40,
    width: 160,
    height: 160,
    borderRadius: 80,
    opacity: 0.25,
  },
  radialBlurContainerBottomLeft: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    zIndex: 1,
    overflow: 'hidden',
  },
  radialGradientBottomLeft1: {
    position: 'absolute',
    bottom: -120,
    left: -120,
    width: 350,
    height: 350,
    borderRadius: 175,
    opacity: 0.5,
  },
  radialGradientBottomLeft2: {
    position: 'absolute',
    bottom: -90,
    left: -90,
    width: 280,
    height: 280,
    borderRadius: 140,
    opacity: 0.4,
  },
  radialGradientBottomLeft3: {
    position: 'absolute',
    bottom: -60,
    left: -60,
    width: 220,
    height: 220,
    borderRadius: 110,
    opacity: 0.3,
  },
});
