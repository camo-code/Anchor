import { useFonts } from 'expo-font';
import * as Haptics from 'expo-haptics';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, SafeAreaView, StyleSheet, Text, View } from 'react-native';
import { CrossIcon } from '@/components/SvgInventory';

const options = [
  'Always',
  'Often',
  'Sometimes',
  'Rarely',
  'Never',
];

export default function OnboardingFeelHurtScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ name?: string; age?: string; howAreYou?: string; struggleEmotions?: string; feelLoved?: string; feelAppreciated?: string }>();
  const [selected, setSelected] = useState<string | null>(null);
  
  const [fontsLoaded] = useFonts({
    'Cause-Thin': require('@/assets/fonts/Cause/static/Cause-Thin.ttf'),
    'Cause-Regular': require('@/assets/fonts/Cause/static/Cause-Regular.ttf'),
  });


  if (!fontsLoaded) {
    return null;
  }

  const handleNext = () => {
    if (selected) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      router.push({
        pathname: '/onboarding/classify-yourself',
        params: {
          name: params.name || '',
          age: params.age || '',
          howAreYou: params.howAreYou || '',
          struggleEmotions: params.struggleEmotions || '',
          feelLoved: params.feelLoved || '',
          feelAppreciated: params.feelAppreciated || '',
          feelHurt: selected,
        },
      });
    }
  };

  return (
    <SafeAreaView style={styles.container}>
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
            <View style={styles.progressBarContainer}>
              <View style={[styles.progressBar, { width: '87.5%' }]} />
            </View>
            <Pressable
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                router.push('/onboarding/classify-yourself');
              }}
              style={styles.skipButton}
            >
              <Text style={styles.skipButtonText}>Skip</Text>
            </Pressable>
          </View>

        {/* Content */}
        <View style={styles.content}>
          <Text style={styles.questionText}>How often do you feel hurt?</Text>
          <View style={styles.optionsContainer}>
            {options.map((option) => (
              <Pressable
                key={option}
                style={[
                  styles.optionButton,
                  selected === option && styles.optionButtonSelected,
                ]}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  setSelected(option);
                }}
              >
                <Text
                  style={[
                    styles.optionText,
                    selected === option && styles.optionTextSelected,
                  ]}
                >
                  {option}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

          {/* Next Button */}
          <View style={styles.buttonContainer}>
            <Pressable
              style={[styles.button, selected ? styles.buttonActive : styles.buttonInactive]}
              onPress={handleNext}
              disabled={!selected}
            >
              <Text style={[styles.buttonText, !selected && styles.buttonTextDisabled]}>Next</Text>
            </Pressable>
          </View>
      </View>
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
    gap: 12,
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
  progressBarContainer: {
    flex: 1,
    height: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 1,
  },
  progressBar: {
    height: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 40,
  },
  questionText: {
    color: '#FFFFFF',
    fontSize: 32,
    fontFamily: 'Cause-Thin',
    marginBottom: 32,
    lineHeight: 40,
    textAlign: 'left',
  },
  optionsContainer: {
    gap: 16,
    marginTop: 20,
  },
  optionButton: {
    backgroundColor: '#1A1A1A',
    borderRadius: 12,
    paddingVertical: 18,
    paddingHorizontal: 20,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  optionButtonSelected: {
    backgroundColor: '#FFFFFF',
    borderColor: '#FFFFFF',
  },
  optionText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontFamily: 'Cause-Thin',
    textAlign: 'center',
  },
  optionTextSelected: {
    color: '#000000',
    fontFamily: 'Cause-Thin',
  },
  buttonContainer: {
    paddingHorizontal: 20,
    paddingBottom: 20,
    paddingTop: 10,
  },
  button: {
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonActive: {
    backgroundColor: '#FFFFFF',
  },
  buttonInactive: {
    backgroundColor: '#333333',
  },
  buttonText: {
    color: '#000000',
    fontSize: 18,
    fontFamily: 'Cause-Thin',
  },
  buttonTextDisabled: {
    color: '#666666',
  },
  skipButton: {
    padding: 8,
  },
  skipButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontFamily: 'Cause-Regular',
    opacity: 0.7,
  },
});

