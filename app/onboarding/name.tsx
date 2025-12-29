import { useFonts } from 'expo-font';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Keyboard, Pressable, SafeAreaView, StyleSheet, Text, TextInput, TouchableWithoutFeedback, View } from 'react-native';
import { CrossIcon } from '@/components/SvgInventory';

export default function OnboardingNameScreen() {
  const router = useRouter();
  const [name, setName] = useState('');
  
  const [fontsLoaded] = useFonts({
    'Cause-Thin': require('@/assets/fonts/Cause/static/Cause-Thin.ttf'),
    'Cause-Regular': require('@/assets/fonts/Cause/static/Cause-Regular.ttf'),
  });


  if (!fontsLoaded) {
    return null;
  }

  const handleNext = () => {
    if (name.trim()) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      router.push({ pathname: '/onboarding/age', params: { name: name.trim() } });
    }
  };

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
            <View style={styles.progressBarContainer}>
              <View style={[styles.progressBar, { width: '12.5%' }]} />
            </View>
            <View style={styles.closeButtonPlaceholder} />
          </View>

          {/* Content */}
          <View style={styles.content}>
            <Text style={styles.questionText}>What's your name?</Text>
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.input}
                placeholder="Enter your name"
                placeholderTextColor="#666"
                value={name}
                onChangeText={setName}
                autoCapitalize="words"
                autoFocus
              />
            </View>
          </View>

          {/* Next Button */}
          <View style={styles.buttonContainer}>
            <Pressable
              style={[styles.button, name.trim() ? styles.buttonActive : styles.buttonInactive]}
              onPress={handleNext}
              disabled={!name.trim()}
            >
              <Text style={[styles.buttonText, !name.trim() && styles.buttonTextDisabled]}>Next</Text>
            </Pressable>
          </View>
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
  inputContainer: {
    marginTop: 20,
  },
  input: {
    backgroundColor: '#1A1A1A',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    color: '#FFFFFF',
    fontSize: 18,
    fontFamily: 'Cause-Thin',
    borderWidth: 1,
    borderColor: 'transparent',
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

