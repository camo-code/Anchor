import { MorphingCircle } from '@/components/MorphingCircle';
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useFonts } from 'expo-font';
import { useRouter } from 'expo-router';
import Svg, { Path } from 'react-native-svg';
import * as Haptics from 'expo-haptics';

// Cross icon component
const CrossIcon = ({ size = 24, color = '#FFFFFF' }: { size?: number; color?: string }) => {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        d="M23.854,23.146c.195,.195,.195,.512,0,.707-.098,.098-.226,.146-.354,.146s-.256-.049-.354-.146L12,12.707,.854,23.854c-.098,.098-.226,.146-.354,.146s-.256-.049-.354-.146c-.195-.195-.195-.512,0-.707L11.293,12,.146,.854C-.049,.658-.049,.342,.146,.146S.658-.049,.854,.146L12,11.293,23.146,.146c.195-.195,.512-.195,.707,0s.195,.512,0,.707L12.707,12l11.146,11.146Z"
        fill={color}
      />
    </Svg>
  );
};

// Search icon component
const SearchIcon = ({ size = 24, color = '#FFFFFF' }: { size?: number; color?: string }) => {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        d="M22.853,22.131l-4.958-4.941c1.363-1.573,2.075-3.811,2.129-6.707-.105-6.067-3.482-9.43-9.515-9.469C4.398,1.053,1,4.553,1,10.483c0,6.049,3.313,9.45,9.515,9.487,2.871-.017,5.098-.711,6.674-2.074l4.959,4.943c.306,.275,.609,.097,.707,0,.194-.196,.194-.512-.002-.707Zm-12.338-3.161c-5.622-.033-8.407-2.807-8.515-8.478,.104-5.669,2.89-8.442,8.509-8.478,5.553,.036,8.418,2.891,8.515,8.468-.104,5.678-2.89,8.454-8.509,8.487Z"
        fill={color}
      />
    </Svg>
  );
};

export default function OrbsPage() {
  const { width, height } = useWindowDimensions();
  const router = useRouter();
  const [fontsLoaded] = useFonts({
    'Cause-Thin': require('@/assets/fonts/Cause/static/Cause-Thin.ttf'),
    'Cause-Bold': require('@/assets/fonts/Cause/static/Cause-Bold.ttf'),
  });
  
  const orbSize = Math.min(width, height) * 0.6; // 60% of screen size
  
  // Position orbs much closer to center - using center-based positioning
  const centerX = width / 2;
  const centerY = height / 2;
  const offset = Math.min(width, height) * 0.22; // Balanced offset to prevent touching without too much spacing
  
  // Color gradients for each orb - vibrant colors
  const coralColors: [string, string] = ['#FF6B9D', '#FF1744']; // Top left - vibrant coral/pink
  const indigoColors: [string, string] = ['#6C5CE7', '#4834D4']; // Top right - vibrant indigo
  const purpleColors: [string, string] = ['#9333EA', '#7C3AED']; // Bottom left - vibrant purple
  const orangeColors: [string, string] = ['#FFA726', '#FF6F00']; // Bottom right - vibrant orange
  
  if (!fontsLoaded) {
    return null;
  }
  
  return (
    <View style={styles.container}>
      {/* Header with icons */}
      <View style={styles.header}>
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
        <Pressable 
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            router.push('/select-emotion-app');
          }}
          style={styles.iconButton}
        >
          <View style={styles.iconCircle}>
            <SearchIcon size={20} color="#FFFFFF" />
          </View>
        </Pressable>
      </View>
      
      <Text style={styles.headerText}>
        Tap the color that best describes the way you feel right now.
      </Text>
      {/* Top Left Orb - Coral (Yellow) */}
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
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          router.push('/select-emotion-app?color=yellow');
        }}
      >
        <MorphingCircle width={orbSize} height={orbSize} colors={coralColors} />
        <Text style={styles.orbText}>Joy &{'\n'}Energy</Text>
      </Pressable>
      
      {/* Top Right Orb - Indigo (Green) */}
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
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          router.push('/select-emotion-app?color=green');
        }}
      >
        <MorphingCircle width={orbSize} height={orbSize} colors={indigoColors} />
        <Text style={styles.orbText}>Peace &{'\n'}Ease</Text>
      </Pressable>
      
      {/* Bottom Left Orb - Purple (Blue) */}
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
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          router.push('/select-emotion-app?color=blue');
        }}
      >
        <MorphingCircle width={orbSize} height={orbSize} colors={purpleColors} />
        <Text style={styles.orbText}>Sadness &{'\n'}Emptiness</Text>
      </Pressable>
      
      {/* Bottom Right Orb - Orange (Red) */}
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
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          router.push('/select-emotion-app?color=red');
        }}
      >
        <MorphingCircle width={orbSize} height={orbSize} colors={orangeColors} />
        <Text style={styles.orbText}>Anxiety &{'\n'}Stress</Text>
      </Pressable>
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
    position: 'absolute',
    top: 120,
    left: 20,
    right: 20,
    color: '#FFFFFF',
    fontSize: 24,
    textAlign: 'center',
    fontFamily: 'Cause-Thin',
    zIndex: 1000,
  },
  orbContainer: {
    position: 'absolute',
    overflow: 'visible',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 500,
  },
  orbText: {
    position: 'absolute',
    color: '#000000',
    fontSize: 18,
    textAlign: 'center',
    fontFamily: 'Cause-Bold',
    zIndex: 600,
    width: '100%',
  },
});

