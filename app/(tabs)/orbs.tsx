import { MorphingCircle } from '@/components/MorphingCircle';
import { StyleSheet, View, useWindowDimensions } from 'react-native';

export default function OrbsScreen() {
  const { width, height } = useWindowDimensions();
  const orbSize = Math.min(width, height) * 0.35; // Responsive size, about 35% of screen
  
  return (
    <View style={styles.container}>
      {/* Top Left Orb */}
      <View style={[
        styles.orbContainer, 
        { 
          width: orbSize, 
          height: orbSize,
          top: height * 0.15, 
          left: width * 0.1 
        }
      ]}>
        <MorphingCircle width={orbSize} height={orbSize} />
      </View>
      
      {/* Top Right Orb */}
      <View style={[
        styles.orbContainer, 
        { 
          width: orbSize, 
          height: orbSize,
          top: height * 0.15, 
          right: width * 0.1 
        }
      ]}>
        <MorphingCircle width={orbSize} height={orbSize} />
      </View>
      
      {/* Bottom Left Orb */}
      <View style={[
        styles.orbContainer, 
        { 
          width: orbSize, 
          height: orbSize,
          bottom: height * 0.15, 
          left: width * 0.1 
        }
      ]}>
        <MorphingCircle width={orbSize} height={orbSize} />
      </View>
      
      {/* Bottom Right Orb */}
      <View style={[
        styles.orbContainer, 
        { 
          width: orbSize, 
          height: orbSize,
          bottom: height * 0.15, 
          right: width * 0.1 
        }
      ]}>
        <MorphingCircle width={orbSize} height={orbSize} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  orbContainer: {
    position: 'absolute',
    overflow: 'hidden',
  },
});

