import { useFonts } from 'expo-font';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { StyleSheet, Text, View, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

function MatchScreen() {
  const router = useRouter();
  
  const [fontsLoaded] = useFonts({
    'Cause-Thin': require('@/assets/fonts/Cause/static/Cause-Thin.ttf'),
  });

  if (!fontsLoaded) {
    return null;
  }

  const handleStartOnboarding = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    router.push('/onboarding');
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.content}>
        <Text style={styles.comingSoonText}>Coming soon...</Text>
        <Pressable
          style={styles.onboardingButton}
          onPress={handleStartOnboarding}
        >
          <Text style={styles.onboardingButtonText}>Start Onboarding</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

export default MatchScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 24,
  },
  comingSoonText: {
    fontSize: 18,
    color: '#FFFFFF',
    fontFamily: 'Cause-Thin',
  },
  onboardingButton: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 12,
    marginTop: 20,
  },
  onboardingButtonText: {
    color: '#000000',
    fontSize: 18,
    fontFamily: 'Cause-Thin',
  },
});
