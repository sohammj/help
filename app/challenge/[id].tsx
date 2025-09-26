
import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Animated } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, commonStyles, buttonStyles, gradients } from '../../styles/commonStyles';
import { useAppStore } from '../../store/useAppStore';

export default function ChallengeInstructionScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const { challenges } = useAppStore();
  const [animationValue] = useState(new Animated.Value(0));

  const challenge = challenges.find(c => c.id === id);

  const startAnimation = useCallback(() => {
    Animated.timing(animationValue, {
      toValue: 1,
      duration: 800,
      useNativeDriver: true,
    }).start();
  }, [animationValue]);

  useEffect(() => {
    startAnimation();
  }, [startAnimation]);

  const getInstructions = () => {
    switch (challenge?.kind) {
      case 'vertical_jump':
        return [
          'Stand with feet shoulder-width apart',
          'Bend your knees and swing your arms back',
          'Jump as high as possible, reaching upward',
          'Land softly on both feet',
          'Record your highest jump measurement',
        ];
      case 'situps':
        return [
          'Lie on your back with knees bent',
          'Place hands behind your head or crossed on chest',
          'Lift your upper body toward your knees',
          'Lower back down with control',
          'Complete as many reps as possible in 60 seconds',
        ];
      case 'shuttle_run':
        return [
          'Set up two markers 10 meters apart',
          'Start at one marker in a ready position',
          'Sprint to the other marker and back',
          'Touch each marker with your hand',
          'Complete the course as fast as possible',
        ];
      case 'endurance_run':
        return [
          'Choose a safe running route',
          'Start at a comfortable pace',
          'Maintain steady breathing throughout',
          'Track your distance and time',
          'Run for 20 minutes continuously',
        ];
      default:
        return ['Follow the on-screen instructions'];
    }
  };

  const getSafetyTip = () => {
    switch (challenge?.kind) {
      case 'vertical_jump':
        return 'Ensure you have adequate ceiling height and a safe landing area';
      case 'situps':
        return 'Stop if you feel any back pain and maintain proper form';
      case 'shuttle_run':
        return 'Perform on a non-slip surface with proper athletic shoes';
      case 'endurance_run':
        return 'Stay hydrated and run in a safe, well-lit area';
      default:
        return 'Perform in a safe area with proper equipment';
    }
  };

  if (!challenge) {
    return (
      <SafeAreaView style={commonStyles.safeArea}>
        <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
          <Text style={styles.errorText}>Challenge not found</Text>
          <TouchableOpacity
            style={buttonStyles.secondary}
            onPress={() => router.back()}
          >
            <Text style={buttonStyles.secondaryText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={commonStyles.safeArea}>
      <Animated.View 
        style={[
          styles.container,
          { opacity: animationValue }
        ]}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <Text style={styles.backButtonText}>← Back</Text>
          </TouchableOpacity>
          <Text style={styles.title}>{challenge.title}</Text>
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {/* Animation Placeholder */}
          <View style={styles.animationContainer}>
            <LinearGradient
              colors={gradients.card}
              style={styles.animationPlaceholder}
            >
              <Text style={styles.challengeIcon}>{challenge.icon}</Text>
              <Text style={styles.animationText}>
                Watch the demonstration
              </Text>
            </LinearGradient>
          </View>

          {/* Instructions */}
          <View style={styles.instructionsSection}>
            <Text style={styles.sectionTitle}>Instructions</Text>
            {getInstructions().map((instruction, index) => (
              <View key={index} style={styles.instructionItem}>
                <View style={styles.instructionNumber}>
                  <Text style={styles.instructionNumberText}>{index + 1}</Text>
                </View>
                <Text style={styles.instructionText}>{instruction}</Text>
              </View>
            ))}
          </View>

          {/* Safety Tip */}
          <View style={styles.safetySection}>
            <Text style={styles.safetyTitle}>⚠️ Safety Tip</Text>
            <Text style={styles.safetyText}>{getSafetyTip()}</Text>
          </View>
        </ScrollView>

        {/* Start Button */}
        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={buttonStyles.primary}
            onPress={() => router.push(`/challenge/record/${challenge.id}`)}
          >
            <LinearGradient
              colors={gradients.primary}
              style={buttonStyles.gradient}
            >
              <Text style={buttonStyles.primaryText}>Start Challenge</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </Animated.View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  backButton: {
    marginRight: 16,
  },
  backButtonText: {
    fontSize: 16,
    color: colors.secondary,
    fontWeight: '600',
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.text,
    flex: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
  },
  animationContainer: {
    marginVertical: 24,
  },
  animationPlaceholder: {
    height: 200,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    ...commonStyles.shadow,
  },
  challengeIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  animationText: {
    fontSize: 16,
    color: colors.text,
    fontWeight: '600',
  },
  instructionsSection: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 16,
  },
  instructionItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  instructionNumber: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.secondary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  instructionNumberText: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.white,
  },
  instructionText: {
    fontSize: 16,
    color: colors.text,
    flex: 1,
    lineHeight: 24,
  },
  safetySection: {
    backgroundColor: colors.backgroundAlt,
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
    borderLeftWidth: 4,
    borderLeftColor: colors.warning,
  },
  safetyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.warning,
    marginBottom: 8,
  },
  safetyText: {
    fontSize: 14,
    color: colors.text,
    fontStyle: 'italic',
    lineHeight: 20,
  },
  buttonContainer: {
    paddingHorizontal: 24,
    paddingVertical: 20,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  errorText: {
    fontSize: 18,
    color: colors.text,
    marginBottom: 20,
    textAlign: 'center',
  },
});
