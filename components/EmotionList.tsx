import { useMemo, memo } from 'react';
import { StyleSheet, View, Text, ScrollView } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useFonts } from 'expo-font';
import { Feeling, FeelingColor, getFeelingsByColor, feelingsData } from '@/data/feelingsData';

// Pre-compute color info objects (much faster than function calls)
const COLOR_INFO: Record<FeelingColor, { start: string; end: string }> = {
  yellow: { start: '#FF8787', end: '#E74C3C' },
  green: { start: '#7F8CFF', end: '#5F4B8B' },
  blue: { start: '#A569BD', end: '#8E44AD' },
  red: { start: '#FFB347', end: '#FF7F50' },
};

// Optimized circle icon using LinearGradient instead of SVG (much faster)
const FeelingIcon = memo(({ gradientColors }: { gradientColors: { start: string; end: string } }) => {
  return (
    <LinearGradient
      colors={[gradientColors.start, gradientColors.end]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.iconGradient}
    />
  );
}, (prevProps, nextProps) => {
  return prevProps.gradientColors.start === nextProps.gradientColors.start &&
         prevProps.gradientColors.end === nextProps.gradientColors.end;
});

FeelingIcon.displayName = 'FeelingIcon';

interface EmotionListProps {
  color: FeelingColor | null;
  searchText?: string;
}

// Pre-sort all emotions alphabetically once (outside component for performance)
const allFeelingsSorted = [...feelingsData].sort((a, b) => a.name.localeCompare(b.name));

// Memoized feeling item component for better performance
const FeelingItem = memo(({ feeling }: { feeling: Feeling }) => {
  // Use pre-computed color info (no function call overhead)
  const gradientColors = COLOR_INFO[feeling.color];
  
  return (
    <View style={styles.feelingItem}>
      <View style={styles.iconContainer}>
        <FeelingIcon gradientColors={gradientColors} />
      </View>
      <View style={styles.textContainer}>
        <Text style={styles.feelingName}>{feeling.name}</Text>
        <Text style={styles.feelingDescription}>{feeling.description}</Text>
      </View>
    </View>
  );
}, (prevProps, nextProps) => {
  // Only re-render if the feeling data actually changed
  return prevProps.feeling.name === nextProps.feeling.name &&
         prevProps.feeling.description === nextProps.feeling.description &&
         prevProps.feeling.color === nextProps.feeling.color;
});

FeelingItem.displayName = 'FeelingItem';

export default function EmotionList({ color, searchText = '' }: EmotionListProps) {
  // Load fonts but don't block rendering
  useFonts({
    'Cause-Thin': require('@/assets/fonts/Cause/static/Cause-Thin.ttf'),
  });

  const feelings = useMemo(() => {
    let allFeelings: Feeling[];
    
    if (color === null) {
      // Show all emotions, sorted alphabetically (pre-sorted)
      allFeelings = allFeelingsSorted;
    } else {
      // Show only emotions of the selected color
      allFeelings = getFeelingsByColor(color);
    }
    
    // Apply search filter if provided (optimize by pre-lowering search text)
    if (searchText === '') return allFeelings;
    const lowerSearch = searchText.toLowerCase();
    return allFeelings.filter(feeling =>
      feeling.name.toLowerCase().includes(lowerSearch) ||
      feeling.description.toLowerCase().includes(lowerSearch)
    );
  }, [color, searchText]);

  // Don't block rendering - fonts will load asynchronously
  return (
    <View style={styles.scrollContainer}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        removeClippedSubviews={true}
      >
        {feelings.map((feeling) => (
          <FeelingItem key={`${feeling.name}-${feeling.color}`} feeling={feeling} />
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  scrollContainer: {
    flex: 1,
    position: 'relative',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 120,
  },
  feelingItem: {
    flexDirection: 'row',
    marginBottom: 20,
    alignItems: 'center',
  },
  iconContainer: {
    width: 56,
    height: 56,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    borderRadius: 28,
    overflow: 'hidden',
  },
  iconGradient: {
    width: 56,
    height: 56,
    borderRadius: 28,
  },
  textContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 56,
  },
  feelingName: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
    fontFamily: 'Cause-Thin',
    flex: 1,
    flexShrink: 1,
    marginRight: 20,
    minWidth: 0,
  },
  feelingDescription: {
    color: '#999',
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'left',
    flexShrink: 0,
    width: 160,
  },
});

