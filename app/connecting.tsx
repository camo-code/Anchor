import { MorphingCircle } from '@/components/MorphingCircle';
import { BackArrowIcon } from '@/components/SvgInventory';
import { useFonts } from 'expo-font';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { FlatList, Pressable, SafeAreaView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { SquircleView } from 'react-native-figma-squircle';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import Svg, { Circle, Defs, Stop, LinearGradient as SvgLinearGradient } from 'react-native-svg';

type MatchStatus = 'searching' | 'found';
type FeelingColor = 'yellow' | 'green' | 'blue' | 'red';

interface Feeling {
  name: string;
  description: string;
  color: FeelingColor;
}

interface MatchedUser {
  name: string;
  age: number;
  emotions: Feeling[];
}

const getColorInfo = (color: FeelingColor) => {
  switch (color) {
    case 'yellow':
      return {
        bg: '#FF6B6B',
        text: '#FF6B6B',
        border: '#FF6B6B',
        gradient: { start: '#FF8787', end: '#E74C3C' }
      };
    case 'green':
      return {
        bg: '#6C5CE7',
        text: '#6C5CE7',
        border: '#6C5CE7',
        gradient: { start: '#7F8CFF', end: '#5F4B8B' }
      };
    case 'blue':
      return {
        bg: '#9B59B6',
        text: '#9B59B6',
        border: '#9B59B6',
        gradient: { start: '#A569BD', end: '#8E44AD' }
      };
    case 'red':
      return {
        bg: '#FF8C42',
        text: '#FF8C42',
        border: '#FF8C42',
        gradient: { start: '#FFB347', end: '#FF7F50' }
      };
  }
};

export default function ConnectingScreen() {
  const router = useRouter();
  const { width, height } = useWindowDimensions();
  const [matchStatus, setMatchStatus] = useState<MatchStatus>('searching');
  const [matchedUser, setMatchedUser] = useState<MatchedUser | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [fontsLoaded] = useFonts({
    'Cause-Thin': require('@/assets/fonts/Cause/static/Cause-Thin.ttf'),
    'Cause-Regular': require('@/assets/fonts/Cause/static/Cause-Regular.ttf'),
    'Cause-Bold': require('@/assets/fonts/Cause/static/Cause-Bold.ttf'),
  });

  // Mock matched user data - in real app, this would come from backend
  const mockMatchedUsers: MatchedUser[] = [
    {
      name: 'Alex',
      age: 24,
      emotions: [
        { name: 'Happy', description: 'feeling or showing pleasure', color: 'yellow' },
        { name: 'Grateful', description: 'appreciative of something or someone', color: 'green' },
      ]
    },
    {
      name: 'Jordan',
      age: 27,
      emotions: [
        { name: 'Calm', description: 'feeling free of stress, agitation, and worry', color: 'green' },
        { name: 'Content', description: 'feeling complete and like you are enough', color: 'green' },
      ]
    },
    {
      name: 'Sam',
      age: 22,
      emotions: [
        { name: 'Anxious', description: 'worried about uncertain outcomes', color: 'red' },
        { name: 'Stressed', description: 'mentally/emotionally overloaded', color: 'red' },
      ]
    },
    {
      name: 'Taylor',
      age: 26,
      emotions: [
        { name: 'Sad', description: 'unhappy about something', color: 'blue' },
        { name: 'Lonely', description: 'sad from disconnection', color: 'blue' },
      ]
    },
  ];

  // Pulse animation for the orb
  const orbScale = useSharedValue(1);
  const orbOpacity = useSharedValue(1);
  const matchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  
  // Fade animation for state transitions
  const searchingOpacity = useSharedValue(1);
  const matchFoundOpacity = useSharedValue(0);
  
  // Fade animation for connection status
  const connectionStatusOpacity = useSharedValue(1);

  const startSearch = () => {
    // Clear any existing timer
    if (matchTimerRef.current) {
      clearTimeout(matchTimerRef.current);
    }

    // Reset to searching state
    setMatchStatus('searching');
    setMatchedUser(null);
    setIsConnected(false);
    
    // Reset fade animations
    searchingOpacity.value = withTiming(1, { duration: 300 });
    matchFoundOpacity.value = withTiming(0, { duration: 300 });
    waitingOpacity.value = 1;
    connectedOpacity.value = 0;

    // Simulate finding a match after 3-5 seconds
    matchTimerRef.current = setTimeout(() => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      // Select a random matched user
      const randomUser = mockMatchedUsers[Math.floor(Math.random() * mockMatchedUsers.length)];
      setMatchedUser(randomUser);
      
      // Fade out searching, fade in match found
      searchingOpacity.value = withTiming(0, { duration: 300 });
      matchFoundOpacity.value = withTiming(1, { duration: 300 });
      
      setMatchStatus('found');
      matchTimerRef.current = null;
    }, Math.random() * 2000 + 3000); // Random between 3-5 seconds
  };

  useEffect(() => {
    // Start pulse animation with more movement
    orbScale.value = withRepeat(
      withTiming(1.3, {
        duration: 1500,
        easing: Easing.inOut(Easing.ease),
      }),
      -1,
      true
    );

    orbOpacity.value = withRepeat(
      withTiming(0.7, {
        duration: 1500,
        easing: Easing.inOut(Easing.ease),
      }),
      -1,
      true
    );

    // Start initial search
    startSearch();

    // For testing: constantly toggle connection status to see animation
    const toggleInterval = setInterval(() => {
      setIsConnected((prev) => {
        const newState = !prev;
        if (newState) {
          // Fade to connected
          waitingOpacity.value = withTiming(0, { duration: 300 });
          connectedOpacity.value = withTiming(1, { duration: 300 });
        } else {
          // Fade to waiting
          connectedOpacity.value = withTiming(0, { duration: 300 });
          waitingOpacity.value = withTiming(1, { duration: 300 });
        }
        return newState;
      });
    }, 3000); // Toggle every 3 seconds

    return () => {
      if (matchTimerRef.current) {
        clearTimeout(matchTimerRef.current);
      }
      clearInterval(toggleInterval);
    };
  }, []);

  const orbAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: orbScale.value }],
    opacity: orbOpacity.value,
  }));

  const searchingAnimatedStyle = useAnimatedStyle(() => ({
    opacity: searchingOpacity.value,
  }));

  const matchFoundAnimatedStyle = useAnimatedStyle(() => ({
    opacity: matchFoundOpacity.value,
  }));

  const connectionStatusAnimatedStyle = useAnimatedStyle(() => ({
    opacity: connectionStatusOpacity.value,
  }));

  const waitingOpacity = useSharedValue(1);
  const connectedOpacity = useSharedValue(0);

  const waitingAnimatedStyle = useAnimatedStyle(() => ({
    opacity: waitingOpacity.value,
  }));

  const connectedAnimatedStyle = useAnimatedStyle(() => ({
    opacity: connectedOpacity.value,
  }));

  if (!fontsLoaded) {
    return null;
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header with back arrow */}
      <View style={styles.header}>
        <Pressable 
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
            router.back();
          }} 
          style={styles.iconButton}
        >
          <View style={styles.iconCircle}>
            <BackArrowIcon size={18} color="#FFFFFF" />
          </View>
        </Pressable>
      </View>

      {matchStatus === 'searching' && (
        <Animated.View style={[styles.searchingContainer, searchingAnimatedStyle]}>
          {/* Title */}
          <Text style={styles.headerText}>
            Finding someone...
          </Text>

          {/* Sub-text */}
          <Text style={styles.subText}>
            Looking for people experiencing similar feelings
          </Text>

          {/* Animated Orb */}
          <View style={styles.orbContainer}>
            <Animated.View style={orbAnimatedStyle}>
              <MorphingCircle width={300} height={300} colors={['#FFFFFF', '#F5F5F5']} />
            </Animated.View>
          </View>
        </Animated.View>
      )}
      {matchedUser && (
        <Animated.View style={[styles.matchFoundContainer, matchFoundAnimatedStyle]}>
          {/* Match Found State */}
          <View style={styles.matchFoundContent}>
            {/* Profile Circle - Moved to top */}
            <View style={styles.profileContainer}>
              <View style={styles.profileCircleOuter}>
                <View style={styles.profileCircle}>
                  <Text style={styles.profileInitial}>{matchedUser.name.charAt(0).toUpperCase()}</Text>
                </View>
              </View>
              <Text style={styles.userNameText}>
                {matchedUser.name}, {matchedUser.age}
              </Text>
              <View style={styles.connectionStatusContainer}>
                <Animated.Text style={[styles.connectionStatus, waitingAnimatedStyle]}>
                  waiting...
                </Animated.Text>
                <Animated.Text style={[styles.connectionStatus, styles.connectionStatusConnected, connectedAnimatedStyle]}>
                  Connected
                </Animated.Text>
              </View>
            </View>

            {/* User's Emotions Label */}
            <Text style={styles.emotionsLabel}>
              {matchedUser.name} is feeling
            </Text>

            {/* Matched User's Emotions List */}
            <FlatList
              data={matchedUser.emotions}
              renderItem={({ item }) => {
                const colorInfo = getColorInfo(item.color);
                const gradientId = `gradient-${item.name}-${item.color}`;
                
                return (
                  <SquircleView 
                    squircleParams={{
                      cornerSmoothing: 1.0,
                      cornerRadius: 16,
                      fillColor: '#1A1A1A',
                    }}
                    style={styles.emotionCard}
                  >
                    <View style={styles.emotionHeader}>
                      <Svg width={48} height={48} viewBox="0 0 24 24">
                        <Defs>
                          <SvgLinearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
                            <Stop offset="0%" stopColor={colorInfo.gradient.start} stopOpacity="1" />
                            <Stop offset="100%" stopColor={colorInfo.gradient.end} stopOpacity="1" />
                          </SvgLinearGradient>
                        </Defs>
                        <Circle cx="12" cy="12" r="11" fill={`url(#${gradientId})`} />
                      </Svg>
                      <View style={styles.emotionTextContainer}>
                        <Text style={[styles.emotionName, { color: colorInfo.text }]}>{item.name}</Text>
                        <Text style={styles.emotionDescription}>{item.description}</Text>
                      </View>
                    </View>
                  </SquircleView>
                );
              }}
              keyExtractor={(item, index) => `${item.name}-${item.color}-${index}`}
              contentContainerStyle={styles.emotionsListContent}
              showsVerticalScrollIndicator={false}
            />
          </View>

          {/* Buttons */}
          <View style={styles.buttonContainer}>
            <Pressable
              style={styles.startChatButton}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                // Fade out waiting, fade in connected
                waitingOpacity.value = withTiming(0, { duration: 300 });
                connectedOpacity.value = withTiming(1, { duration: 300 });
                setIsConnected(true);
              }}
            >
              <Text style={styles.startChatButtonText}>Connect</Text>
            </Pressable>
            <Pressable
              style={styles.nextButton}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                startSearch();
              }}
            >
              <Text style={styles.nextButtonText}>Next</Text>
            </Pressable>
          </View>
        </Animated.View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  header: {
    position: 'absolute',
    top: 50,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    zIndex: 2000,
  },
  iconButton: {
    padding: 8,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerText: {
    marginTop: 140,
    marginBottom: 8,
    paddingHorizontal: 20,
    color: '#FFFFFF',
    fontSize: 28,
    textAlign: 'center',
    fontFamily: 'Cause-Thin',
    fontWeight: 'normal',
  },
  subText: {
    marginBottom: 40,
    paddingHorizontal: 20,
    color: '#999999',
    fontSize: 16,
    textAlign: 'center',
    fontFamily: 'Cause-Regular',
    fontWeight: 'normal',
  },
  searchingContainer: {
    flex: 1,
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  orbContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: -180,
  },
  matchFoundContainer: {
    flex: 1,
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  matchFoundContent: {
    flex: 1,
    paddingTop: 100,
  },
  profileContainer: {
    alignItems: 'center',
    marginTop: 0,
    marginBottom: 32,
  },
  userNameText: {
    marginTop: 20,
    color: '#FFFFFF',
    fontSize: 24,
    textAlign: 'center',
    fontFamily: 'Cause-Thin',
  },
  connectionStatusContainer: {
    marginTop: 8,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  connectionStatus: {
    position: 'absolute',
    color: '#999999',
    fontSize: 14,
    textAlign: 'center',
    fontFamily: 'Cause-Regular',
    opacity: 0,
  },
  connectionStatusConnected: {
    color: '#4CAF50',
  },
  profileCircleOuter: {
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: 'rgba(108, 92, 231, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'rgba(108, 92, 231, 0.4)',
  },
  profileCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#6C5CE7',
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileInitial: {
    color: '#FFFFFF',
    fontSize: 48,
    fontWeight: '600',
    fontFamily: 'Cause-Thin',
  },
  emotionsLabel: {
    paddingHorizontal: 20,
    marginBottom: 24,
    color: '#FFFFFF',
    fontSize: 16,
    textAlign: 'left',
    fontFamily: 'Cause-Regular',
    opacity: 0.8,
  },
  emotionsListContent: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  emotionCard: {
    padding: 20,
    marginBottom: 16,
  },
  emotionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 20,
  },
  emotionTextContainer: {
    flex: 1,
  },
  emotionName: {
    fontSize: 18,
    marginBottom: 6,
    fontFamily: 'Cause-Bold',
  },
  emotionDescription: {
    fontSize: 14,
    color: '#999999',
    fontFamily: 'Cause-Thin',
    lineHeight: 20,
  },
  buttonContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 20,
    paddingBottom: 20,
    paddingTop: 10,
    backgroundColor: '#000000',
    zIndex: 1000,
    flexDirection: 'column',
    gap: 20,
  },
  startChatButton: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    paddingVertical: 16,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  startChatButtonText: {
    color: '#000000',
    fontSize: 16,
    fontWeight: '600',
  },
  nextButton: {
    width: '100%',
    backgroundColor: '#1A1A1A',
    paddingVertical: 16,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nextButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});

