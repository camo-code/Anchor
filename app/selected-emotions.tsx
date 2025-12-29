import { BackArrowIcon, CrossIcon, StarryNightIcon } from '@/components/SvgInventory';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFonts } from 'expo-font';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SquircleView } from 'react-native-figma-squircle';
import Svg, { Circle, Defs, Stop, LinearGradient as SvgLinearGradient } from 'react-native-svg';

type FeelingColor = 'yellow' | 'green' | 'blue' | 'red';

interface Feeling {
  name: string;
  description: string;
  color: FeelingColor;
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

export default function SelectedEmotionsScreen() {
  const router = useRouter();
  const [selectedEmotions, setSelectedEmotions] = useState<Feeling[]>([]);
  const [fontsLoaded] = useFonts({
    'Cause-Thin': require('@/assets/fonts/Cause/static/Cause-Thin.ttf'),
    'Cause-Regular': require('@/assets/fonts/Cause/static/Cause-Regular.ttf'),
    'Cause-Bold': require('@/assets/fonts/Cause/static/Cause-Bold.ttf'),
  });

  useEffect(() => {
    const loadSelectedEmotions = async () => {
      try {
        const stored = await AsyncStorage.getItem('selectedEmotions');
        if (stored) {
          setSelectedEmotions(JSON.parse(stored));
        }
      } catch (error) {
        console.error('Error loading selected emotions:', error);
      }
    };
    loadSelectedEmotions();
  }, []);


  const handleDeselectEmotion = async (emotionToRemove: Feeling) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const updatedEmotions = selectedEmotions.filter(
      (emotion) => !(emotion.name === emotionToRemove.name && emotion.color === emotionToRemove.color)
    );
    setSelectedEmotions(updatedEmotions);
    
    try {
      await AsyncStorage.setItem('selectedEmotions', JSON.stringify(updatedEmotions));
    } catch (error) {
      console.error('Error saving selected emotions:', error);
    }
  };

  if (!fontsLoaded) {
    return null;
  }

  const renderEmotion = ({ item }: { item: Feeling }) => {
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
        <Pressable
          onPress={() => handleDeselectEmotion(item)}
          style={styles.deselectButton}
        >
          <View style={styles.deselectButtonCircle}>
            <CrossIcon size={14} color="#FFFFFF" />
          </View>
        </Pressable>
        <View style={styles.emotionHeader}>
          <Svg width={40} height={40} viewBox="0 0 24 24">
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
  };

  return (
    <View style={styles.container}>
      {/* Header with back arrow and X icon */}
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
        <Pressable 
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
            router.push('/(tabs)');
          }} 
          style={styles.iconButton}
        >
          <View style={styles.iconCircle}>
            <CrossIcon size={18} color="#FFFFFF" />
          </View>
        </Pressable>
      </View>
      
      {/* Title */}
      <View style={styles.headerTextContainer}>
        <Text style={styles.headerText}>
          Are you ready to connect?
        </Text>
        <Text style={styles.subText}>
          Connect with others experiencing{'\n'}similar feelings as you.
        </Text>
        {/* Bottom Gradient Blur */}
        <LinearGradient
          colors={['#000000', 'rgba(0, 0, 0, 0.3)', 'rgba(0, 0, 0, 0.15)', 'rgba(0, 0, 0, 0.05)', 'rgba(0, 0, 0, 0)']}
          locations={[0, 0.2, 0.5, 0.8, 1]}
          style={styles.headerGradient}
          pointerEvents="none"
        />
      </View>

      {/* Emotions List */}
      {selectedEmotions.length > 0 ? (
        <FlatList
          data={selectedEmotions}
          renderItem={renderEmotion}
          keyExtractor={(item, index) => `${item.name}-${item.color}-${index}`}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      ) : (
        <View style={styles.emptyContainer}>
          <StarryNightIcon size={120} />
          <Text style={styles.emptyText}>No emotions selected</Text>
        </View>
      )}

      {/* Connect Button */}
      <View style={styles.connectButtonContainer}>
          {/* Top Gradient Blur */}
          <LinearGradient
            colors={['rgba(0, 0, 0, 0)', 'rgba(0, 0, 0, 0.05)', 'rgba(0, 0, 0, 0.15)', 'rgba(0, 0, 0, 0.3)', '#000000']}
            locations={[0, 0.2, 0.5, 0.8, 1]}
            style={styles.buttonContainerGradient}
            pointerEvents="none"
          />
          <View style={styles.buttonContent}>
          <Pressable
            style={[styles.connectButton, selectedEmotions.length === 0 && styles.connectButtonDisabled]}
            onPress={() => {
              if (selectedEmotions.length > 0) {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                router.push('/connecting');
              }
            }}
            disabled={selectedEmotions.length === 0}
          >
          <Text style={[styles.connectButtonText, selectedEmotions.length === 0 && styles.connectButtonTextDisabled]}>Connect</Text>
        </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  header: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 10,
    zIndex: 2000,
    backgroundColor: '#000000',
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
  headerTextContainer: {
    position: 'absolute',
    top: 120,
    left: 0,
    right: 0,
    zIndex: 1000,
    backgroundColor: '#000000',
    paddingTop: 10,
    paddingBottom: 0,
  },
  headerText: {
    marginHorizontal: 20,
    color: '#FFFFFF',
    fontSize: 32,
    textAlign: 'center',
    fontFamily: 'Cause-Thin',
    marginBottom: 8,
  },
  subText: {
    marginHorizontal: 20,
    color: '#999999',
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 0,
    fontFamily: 'Cause-Regular',
  },
  headerGradient: {
    position: 'absolute',
    bottom: -60,
    left: 0,
    right: 0,
    height: 60,
    zIndex: 1,
  },
  buttonContainerGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 30,
  },
  listContent: {
    paddingTop: 250,
    paddingHorizontal: 20,
    paddingBottom: 100,
  },
  emotionCard: {
    padding: 16,
    marginBottom: 12,
  },
  emotionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  emotionTextContainer: {
    flex: 1,
  },
  deselectButton: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  deselectButtonCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#333333',
    justifyContent: 'center',
    alignItems: 'center',
  },
  emotionName: {
    fontSize: 20,
    marginBottom: 4,
    fontFamily: 'Cause-Bold',
  },
  emotionDescription: {
    fontSize: 14,
    color: '#999999',
    fontFamily: 'Cause-Thin',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 0,
  },
  emptyText: {
    fontSize: 16,
    color: '#666666',
    fontFamily: 'Cause-Thin',
    marginTop: 20,
  },
  connectButtonContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    zIndex: 1000,
  },
  buttonContainerGradient: {
    position: 'absolute',
    top: -60,
    left: 0,
    right: 0,
    height: 60,
    zIndex: 1,
  },
  buttonContent: {
    paddingHorizontal: 20,
    paddingBottom: 20,
    paddingTop: 10,
    backgroundColor: '#000000',
  },
  connectButton: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 16,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  connectButtonDisabled: {
    backgroundColor: '#333333',
    opacity: 0.5,
  },
  connectButtonText: {
    color: '#000000',
    fontSize: 16,
    fontWeight: '600',
  },
  connectButtonTextDisabled: {
    color: '#999999',
  },
});

