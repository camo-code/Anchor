import { MorphingCircle } from '@/components/MorphingCircle';
import { useFonts } from 'expo-font';
import * as Haptics from 'expo-haptics';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Keyboard, Pressable, SafeAreaView, StyleSheet, Text, TextInput, TouchableWithoutFeedback, useWindowDimensions, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import AsyncStorage from '@react-native-async-storage/async-storage';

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

export default function AddEmotionScreen() {
  const router = useRouter();
  const { width, height } = useWindowDimensions();
  const params = useLocalSearchParams<{ emotionName?: string }>();
  const [emotionName, setEmotionName] = useState(params.emotionName || '');
  const [emotionDescription, setEmotionDescription] = useState('');
  const [selectedColor, setSelectedColor] = useState<FeelingColor | null>(null);
  
  // Animation for Add Emotion button
  const addButtonOpacity = useSharedValue(0);
  
  const [fontsLoaded] = useFonts({
    'Cause-Thin': require('@/assets/fonts/Cause/static/Cause-Thin.ttf'),
  });

  const orbSize = Math.min(width, height) * 0.6; // Same size as orbs-page
  const centerX = width / 2;
  const centerY = height * 0.6; // Position lower to avoid covering label
  const offset = Math.min(width, height) * 0.22; // Same offset as orbs-page

  // Color gradients for each orb
  const whiteColors: [string, string] = ['#FFFFFF', '#F5F5F5'];
  const coralColors: [string, string] = ['#FF6B9D', '#FF1744']; // Yellow
  const indigoColors: [string, string] = ['#6C5CE7', '#4834D4']; // Green
  const purpleColors: [string, string] = ['#9333EA', '#7C3AED']; // Blue
  const orangeColors: [string, string] = ['#FFA726', '#FF6F00']; // Red

  // Get color info for text color
  const getColorInfo = (color: FeelingColor | null) => {
    if (!color) return '#FFFFFF';
    switch (color) {
      case 'yellow':
        return '#FF6B6B';
      case 'green':
        return '#6C5CE7';
      case 'blue':
        return '#9B59B6';
      case 'red':
        return '#FF8C42';
    }
  };

  // Animate Add Emotion button based on conditions
  useEffect(() => {
    const shouldShow = emotionName.trim() !== '' && selectedColor !== null;
    addButtonOpacity.value = withTiming(shouldShow ? 1 : 0, {
      duration: 300,
      easing: Easing.inOut(Easing.ease),
    });
  }, [emotionName, selectedColor]);

  // Animated style for Add Emotion button
  const addButtonAnimatedStyle = useAnimatedStyle(() => {
    const opacity = addButtonOpacity.value;
    return {
      opacity,
      transform: [{ translateY: withTiming(opacity === 0 ? 20 : 0, { duration: 300 }) }],
    };
  });

  if (!fontsLoaded) {
    return null;
  }

  return (
    <SafeAreaView style={styles.container}>
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <View style={styles.touchableContainer}>
          {/* Header */}
          <View style={styles.header}>
        <Pressable
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
            router.back();
          }}
          style={styles.iconButton}
        >
          <View style={styles.iconCircle}>
            <CrossIcon size={18} color="#FFFFFF" />
          </View>
        </Pressable>
        <Text style={styles.headerTitle}>Add new emotion</Text>
        <View style={styles.closeButtonPlaceholder} />
      </View>

      {/* Form */}
      <View style={styles.formContainer}>
        <View style={styles.inputContainer}>
          <Text style={styles.inputLabel}>Name</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter emotion name"
            placeholderTextColor="#666"
            value={emotionName}
            onChangeText={setEmotionName}
            autoCapitalize="words"
          />
        </View>

        <View style={styles.inputContainer}>
          <Text style={styles.inputLabel}>Description</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter emotion description (optional)"
            placeholderTextColor="#666"
            value={emotionDescription}
            onChangeText={setEmotionDescription}
          />
        </View>

        <View style={styles.inputContainer}>
          <Text style={styles.inputLabel}>Select quadrant</Text>
        </View>
      </View>

      {/* Morphing Circles */}
      <View style={styles.orbsContainer}>
        {/* Top Left Orb - Yellow (High Energy Unpleasant) */}
        <Pressable
          style={[
            styles.orbContainer,
            {
              width: orbSize,
              height: orbSize,
              top: centerY - orbSize / 2 - offset,
              left: centerX - orbSize / 2 - offset
            }
          ]}
          onPress={() => {
            Keyboard.dismiss();
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            setSelectedColor(selectedColor === 'yellow' ? null : 'yellow');
          }}
          hitSlop={{ top: 20, bottom: 20, left: 20, right: 20 }}
        >
          <MorphingCircle 
            width={orbSize} 
            height={orbSize} 
            colors={selectedColor === 'yellow' ? coralColors : whiteColors} 
          />
          <Text style={[
            styles.orbText, 
            selectedColor === 'yellow' ? styles.orbTextSelected : { color: getColorInfo('yellow') }
          ]}>
            High Energy{'\n'}Unpleasant
          </Text>
        </Pressable>

        {/* Top Right Orb - Green (High Energy Pleasant) */}
        <Pressable
          style={[
            styles.orbContainer,
            {
              width: orbSize,
              height: orbSize,
              top: centerY - orbSize / 2 - offset,
              left: centerX - orbSize / 2 + offset
            }
          ]}
          onPress={() => {
            Keyboard.dismiss();
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            setSelectedColor(selectedColor === 'green' ? null : 'green');
          }}
          hitSlop={{ top: 20, bottom: 20, left: 20, right: 20 }}
        >
          <MorphingCircle 
            width={orbSize} 
            height={orbSize} 
            colors={selectedColor === 'green' ? indigoColors : whiteColors} 
          />
          <Text style={[
            styles.orbText, 
            selectedColor === 'green' ? styles.orbTextSelected : { color: getColorInfo('green') }
          ]}>
            High Energy{'\n'}Pleasant
          </Text>
        </Pressable>

        {/* Bottom Left Orb - Blue (Low Energy Unpleasant) */}
        <Pressable
          style={[
            styles.orbContainer,
            {
              width: orbSize,
              height: orbSize,
              top: centerY - orbSize / 2 + offset,
              left: centerX - orbSize / 2 - offset
            }
          ]}
          onPress={() => {
            Keyboard.dismiss();
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            setSelectedColor(selectedColor === 'blue' ? null : 'blue');
          }}
          hitSlop={{ top: 20, bottom: 20, left: 20, right: 20 }}
        >
          <MorphingCircle 
            width={orbSize} 
            height={orbSize} 
            colors={selectedColor === 'blue' ? purpleColors : whiteColors} 
          />
          <Text style={[
            styles.orbText, 
            selectedColor === 'blue' ? styles.orbTextSelected : { color: getColorInfo('blue') }
          ]}>
            Low Energy{'\n'}Unpleasant
          </Text>
        </Pressable>

        {/* Bottom Right Orb - Red (Low Energy Pleasant) */}
        <Pressable
          style={[
            styles.orbContainer,
            {
              width: orbSize,
              height: orbSize,
              top: centerY - orbSize / 2 + offset,
              left: centerX - orbSize / 2 + offset
            }
          ]}
          onPress={() => {
            Keyboard.dismiss();
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            setSelectedColor(selectedColor === 'red' ? null : 'red');
          }}
          hitSlop={{ top: 20, bottom: 20, left: 20, right: 20 }}
        >
          <MorphingCircle 
            width={orbSize} 
            height={orbSize} 
            colors={selectedColor === 'red' ? orangeColors : whiteColors} 
          />
          <Text style={[
            styles.orbText, 
            selectedColor === 'red' ? styles.orbTextSelected : { color: getColorInfo('red') }
          ]}>
            Low Energy{'\n'}Pleasant
          </Text>
        </Pressable>
      </View>

      {/* Add Emotion Button - appears when name and quadrant are selected */}
      <Animated.View 
        style={[styles.addButtonContainer, addButtonAnimatedStyle]}
        pointerEvents={emotionName.trim() !== '' && selectedColor !== null ? 'auto' : 'none'}
      >
        <Pressable
          style={styles.addButton}
          onPress={async () => {
            if (!emotionName.trim() || !selectedColor) return;
            
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            
            // Create the new emotion object
            const newEmotion = {
              name: emotionName.trim(),
              description: emotionDescription.trim() || '',
              color: selectedColor,
            };
            
            try {
              // Load existing custom emotions
              const existingEmotionsJson = await AsyncStorage.getItem('customEmotions');
              const existingEmotions = existingEmotionsJson ? JSON.parse(existingEmotionsJson) : [];
              
              // Check if emotion already exists (by name and color)
              const exists = existingEmotions.some(
                (e: typeof newEmotion) => e.name === newEmotion.name && e.color === newEmotion.color
              );
              
              if (!exists) {
                // Add the new emotion
                const updatedEmotions = [...existingEmotions, newEmotion];
                await AsyncStorage.setItem('customEmotions', JSON.stringify(updatedEmotions));
              }
              
              // Navigate back to the emotions page with the selected color and search text
              const encodedName = encodeURIComponent(emotionName.trim());
              router.push(`/select-emotion-app?color=${selectedColor}&search=${encodedName}`);
            } catch (error) {
              console.error('Error saving emotion:', error);
              // Still navigate back even if save fails, with search text
              const encodedName = encodeURIComponent(emotionName.trim());
              router.push(`/select-emotion-app?color=${selectedColor}&search=${encodedName}`);
            }
          }}
        >
          <Text style={styles.addButtonText}>Add emotion</Text>
        </Pressable>
      </Animated.View>
        </View>
      </TouchableWithoutFeedback>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  touchableContainer: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 20,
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
  closeButtonPlaceholder: {
    width: 40,
    height: 40,
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 24,
    fontFamily: 'Cause-Thin',
    textAlign: 'center',
  },
  formContainer: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
    zIndex: 1,
    position: 'relative',
  },
  inputContainer: {
    marginBottom: 24,
  },
  inputLabel: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  input: {
    backgroundColor: '#1A1A1A',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    color: '#FFFFFF',
    fontSize: 16,
    fontFamily: 'Cause-Thin',
    borderWidth: 1,
    borderColor: 'transparent',
  },
  orbsContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 5,
    pointerEvents: 'box-none',
  },
  orbContainer: {
    position: 'absolute',
    overflow: 'visible',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 6,
  },
  orbText: {
    position: 'absolute',
    color: '#000000',
    fontSize: 18,
    textAlign: 'center',
    fontFamily: 'Cause-Thin',
    zIndex: 2,
    width: '100%',
  },
  orbTextSelected: {
    color: '#000000',
  },
  addButtonContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 20,
    paddingBottom: 20,
    paddingTop: 10,
    backgroundColor: '#000000',
    zIndex: 1000,
  },
  addButton: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 16,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addButtonText: {
    color: '#000000',
    fontSize: 16,
    fontWeight: '600',
  },
});

