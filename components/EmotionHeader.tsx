import { useState, useEffect, useRef } from 'react';
import { StyleSheet, View, Text, TextInput, Pressable } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { useSharedValue, useAnimatedStyle, withTiming, cancelAnimation, Easing } from 'react-native-reanimated';
import { useRouter, usePathname } from 'expo-router';
import * as Haptics from 'expo-haptics';

type FeelingColor = 'yellow' | 'green' | 'blue' | 'red';

// Cross icon component
const CrossIcon = ({ size = 20, color = '#FFFFFF' }: { size?: number; color?: string }) => {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        d="M23.854,23.146c.195,.195,.195,.512,0,.707-.098,.098-.226,.146-.354,.146s-.256-.049-.354-.146L12,12.707,.854,23.854c-.098,.098-.226,.146-.354,.146s-.256-.049-.354-.146c-.195-.195-.195-.512,0-.707L11.293,12,.146,.854C-.049,.658-.049,.342,.146,.146S.658-.049,.854,.146L12,11.293,23.146,.146c.195-.195,.512-.195,.707,0s.195,.512,0,.707L12.707,12l11.146,11.146Z"
        fill={color}
      />
    </Svg>
  );
};

interface EmotionHeaderProps {
  searchText?: string;
  onSearchChange?: (text: string) => void;
}

export default function EmotionHeader({ searchText: externalSearchText, onSearchChange }: EmotionHeaderProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [internalSearchText, setInternalSearchText] = useState('');
  const [isSearchActive, setIsSearchActive] = useState(false);
  const isNavigatingRef = useRef(false);
  
  const searchText = externalSearchText !== undefined ? externalSearchText : internalSearchText;
  const setSearchText = onSearchChange || setInternalSearchText;
  
  // Determine current color from pathname (null if showing all)
  const currentColor: FeelingColor | null = pathname.includes('select-emotion-all') ? null :
    pathname.includes('green') ? 'green' :
    pathname.includes('yellow') ? 'yellow' :
    pathname.includes('blue') ? 'blue' :
    pathname.includes('red') ? 'red' : null;

  // Button opacity animations - sync with current pathname
  const yellowOpacity = useSharedValue(currentColor === 'yellow' ? 1 : 0);
  const greenOpacity = useSharedValue(currentColor === 'green' ? 1 : 0);
  const blueOpacity = useSharedValue(currentColor === 'blue' ? 1 : 0);
  const redOpacity = useSharedValue(currentColor === 'red' ? 1 : 0);
  
  // Update animations when pathname changes
  useEffect(() => {
    yellowOpacity.value = currentColor === 'yellow' ? 1 : 0;
    greenOpacity.value = currentColor === 'green' ? 1 : 0;
    blueOpacity.value = currentColor === 'blue' ? 1 : 0;
    redOpacity.value = currentColor === 'red' ? 1 : 0;
  }, [currentColor]);
  
  // Search icon rotation
  const iconRotation = useSharedValue(0);

  const handleColorChange = (color: FeelingColor) => {
    // Prevent rapid navigation conflicts
    if (isNavigatingRef.current) {
      return;
    }
    
    // Light haptic feedback
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    
    // Mark as navigating
    isNavigatingRef.current = true;
    
    // Cancel any ongoing animations for immediate response
    cancelAnimation(yellowOpacity);
    cancelAnimation(greenOpacity);
    cancelAnimation(blueOpacity);
    cancelAnimation(redOpacity);
    
    // Navigate immediately (don't wait for animations)
    if (currentColor === color) {
      // Navigate to all emotions page
      router.push('/select-emotion-all');
    } else {
      // Navigate to the color page
      router.push(`/select-emotion-${color}`);
    }
    
    // Update animations after navigation (non-blocking)
    yellowOpacity.value = withTiming(color === 'yellow' ? 1 : 0, {
      duration: 300,
      easing: Easing.out(Easing.cubic),
    });
    greenOpacity.value = withTiming(color === 'green' ? 1 : 0, {
      duration: 300,
      easing: Easing.out(Easing.cubic),
    });
    blueOpacity.value = withTiming(color === 'blue' ? 1 : 0, {
      duration: 300,
      easing: Easing.out(Easing.cubic),
    });
    redOpacity.value = withTiming(color === 'red' ? 1 : 0, {
      duration: 300,
      easing: Easing.out(Easing.cubic),
    });
    
    // Reset navigation flag after a short delay
    setTimeout(() => {
      isNavigatingRef.current = false;
    }, 100);
  };

  const handleSearchFocus = () => {
    setIsSearchActive(true);
    iconRotation.value = withTiming(45, {
      duration: 300,
      easing: Easing.out(Easing.cubic),
    });
  };

  const handleSearchBlur = () => {
    setIsSearchActive(false);
    iconRotation.value = withTiming(0, {
      duration: 300,
      easing: Easing.out(Easing.cubic),
    });
  };

  const handleCloseSearch = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    router.push('/(tabs)/');
  };

  const getColorInfo = (color: FeelingColor) => {
    switch (color) {
      case 'yellow':
        return {
          text: '#FF6B6B',
          border: '#FF6B6B',
          gradient: { start: '#FF8787', end: '#E74C3C' }
        };
      case 'green':
        return {
          text: '#6C5CE7',
          border: '#6C5CE7',
          gradient: { start: '#7F8CFF', end: '#5F4B8B' }
        };
      case 'blue':
        return {
          text: '#9B59B6',
          border: '#9B59B6',
          gradient: { start: '#A569BD', end: '#8E44AD' }
        };
      case 'red':
        return {
          text: '#FF8C42',
          border: '#FF8C42',
          gradient: { start: '#FFB347', end: '#FF7F50' }
        };
    }
  };

  const getColorDisplayName = (color: FeelingColor) => {
    switch (color) {
      case 'yellow': return 'Coral';
      case 'green': return 'Indigo';
      case 'blue': return 'Purple';
      case 'red': return 'Orange';
    }
  };

  // Animated styles
  const yellowButtonAnimatedStyle = useAnimatedStyle(() => ({
    opacity: yellowOpacity.value,
  }));
  
  const greenButtonAnimatedStyle = useAnimatedStyle(() => ({
    opacity: greenOpacity.value,
  }));
  
  const blueButtonAnimatedStyle = useAnimatedStyle(() => ({
    opacity: blueOpacity.value,
  }));
  
  const redButtonAnimatedStyle = useAnimatedStyle(() => ({
    opacity: redOpacity.value,
  }));

  const iconAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${iconRotation.value}deg` }],
  }));

  const getButtonAnimatedStyle = (color: FeelingColor) => {
    switch (color) {
      case 'yellow': return yellowButtonAnimatedStyle;
      case 'green': return greenButtonAnimatedStyle;
      case 'blue': return blueButtonAnimatedStyle;
      case 'red': return redButtonAnimatedStyle;
    }
  };

  return (
    <View style={styles.headerWrapper}>
      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <View style={styles.searchInputContainer}>
          <Pressable onPress={handleCloseSearch} style={styles.closeButton}>
            <Animated.View style={iconAnimatedStyle}>
              <CrossIcon size={20} color="#FFFFFF" />
            </Animated.View>
          </Pressable>
          <TextInput
            style={styles.searchInput}
            placeholder="Search feelings"
            placeholderTextColor="#666"
            value={searchText}
            onChangeText={setSearchText}
            onFocus={handleSearchFocus}
            onBlur={handleSearchBlur}
          />
        </View>
      </View>

      {/* Filter Buttons */}
      <View style={styles.filterContainer}>
        {(['yellow', 'green', 'blue', 'red'] as FeelingColor[]).map((color) => {
          const colorInfo = getColorInfo(color);
          const isSelected = currentColor === color;
          const ButtonContent = (
            <Text
              style={[
                styles.filterButtonText,
                isSelected && { color: '#000' },
                !isSelected && { color: colorInfo.text },
              ]}
            >
              {getColorDisplayName(color)}
            </Text>
          );
          
          return (
            <Pressable
              key={color}
              onPress={() => handleColorChange(color)}
              style={[
                styles.filterButton,
                !isSelected && { borderColor: colorInfo.border, borderWidth: 1 },
              ]}
              android_ripple={null}
              hitSlop={5}
            >
              <View style={styles.filterButtonInner}>
                <Animated.View style={[styles.filterButtonGradientOverlay, getButtonAnimatedStyle(color)]}>
                  <LinearGradient
                    colors={[colorInfo.gradient.start, colorInfo.gradient.end]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.filterButtonGradient}
                  />
                </Animated.View>
                {ButtonContent}
              </View>
            </Pressable>
          );
        })}
      </View>

      {/* Top Gradient Blur */}
      <LinearGradient
        colors={['#000000', 'rgba(0, 0, 0, 0.3)', 'rgba(0, 0, 0, 0.15)', 'rgba(0, 0, 0, 0.05)', 'rgba(0, 0, 0, 0)']}
        locations={[0, 0.2, 0.5, 0.8, 1]}
        style={styles.topGradient}
        pointerEvents="none"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  headerWrapper: {
    position: 'relative',
    zIndex: 1,
  },
  searchContainer: {
    marginHorizontal: 20,
    marginTop: 10,
    marginBottom: 16,
  },
  searchInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1A1A1A',
    borderRadius: 22,
    paddingLeft: 12,
  },
  closeButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchInput: {
    flex: 1,
    height: 44,
    paddingHorizontal: 12,
    color: '#FFFFFF',
    fontSize: 16,
  },
  filterContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginBottom: 16,
    gap: 12,
  },
  filterButton: {
    flex: 1,
    height: 36,
    borderRadius: 18,
    overflow: 'hidden',
  },
  filterButtonInner: {
    width: '100%',
    height: '100%',
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  filterButtonGradientOverlay: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    borderRadius: 18,
  },
  filterButtonGradient: {
    flex: 1,
    width: '100%',
    height: '100%',
    borderRadius: 18,
  },
  filterButtonText: {
    fontSize: 14,
    fontWeight: '600',
    position: 'relative',
    zIndex: 1,
  },
  topGradient: {
    position: 'absolute',
    bottom: -60,
    left: 0,
    right: 0,
    height: 60,
    zIndex: 100,
  },
});

