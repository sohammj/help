
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, commonStyles, buttonStyles, gradients } from '../../styles/commonStyles';

export default function WelcomeScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={commonStyles.safeArea}>
      <View style={styles.container}>
        <View style={styles.content}>
          <View style={styles.illustrationContainer}>
            <View style={styles.athleteIllustration}>
              <Text style={styles.athleteEmoji}>🏃‍♂️</Text>
            </View>
          </View>

          <Text style={styles.title}>Welcome to SAI Fitness</Text>
          <Text style={styles.subtitle}>
            Join thousands of athletes in discovering your true potential
          </Text>

          <View style={styles.buttonContainer}>
            <TouchableOpacity
              style={styles.signUpButton}
              onPress={() => router.push('/onboarding/signup')}
            >
              <LinearGradient
                colors={gradients.secondary}
                style={styles.gradientButton}
              >
                <Text style={buttonStyles.primaryText}>Sign Up</Text>
              </LinearGradient>
            </TouchableOpacity>

            <TouchableOpacity
              style={[buttonStyles.secondary, styles.loginButton]}
              onPress={() => router.push('/onboarding/auth')}
            >
              <Text style={buttonStyles.secondaryText}>Login</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  illustrationContainer: {
    marginBottom: 60,
  },
  athleteIllustration: {
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: colors.backgroundAlt,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 4,
    borderColor: colors.primary,
  },
  athleteEmoji: {
    fontSize: 100,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    color: colors.text,
    textAlign: 'center',
    marginBottom: 16,
  },
  subtitle: {
    fontSize: 18,
    color: colors.textLight,
    textAlign: 'center',
    lineHeight: 26,
    marginBottom: 60,
    paddingHorizontal: 20,
  },
  buttonContainer: {
    width: '100%',
    gap: 16,
  },
  signUpButton: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  gradientButton: {
    paddingVertical: 18,
    paddingHorizontal: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loginButton: {
    marginTop: 8,
  },
});
