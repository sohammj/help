
import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, commonStyles, buttonStyles, gradients } from '../../../styles/commonStyles';
import { useAppStore } from '../../../store/useAppStore';

export default function ChallengeResultScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const { challenges, attempts, user } = useAppStore();
  const [animationValue] = useState(new Animated.Value(0));
  const [scaleValue] = useState(new Animated.Value(0.8));

  const challenge = challenges.find(c => c.id === id);
  const userAttempts = attempts.filter(a => a.userId === user?.id && a.challengeId === id);
  const latestAttempt = userAttempts[userAttempts.length - 1];

  const isExcellent = latestAttempt && latestAttempt.confidence > 0.9 && !latestAttempt.cheatSuspect;

  const startAnimations = useCallback(() => {
    Animated.parallel([
      Animated.timing(animationValue, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      }),
      Animated.spring(scaleValue, {
        toValue: 1,
        tension: 50,
        friction: 8,
        useNativeDriver: true,
      }),
    ]).start();
  }, [animationValue, scaleValue]);

  useEffect(() => {
    startAnimations();
  }, [startAnimations]);

  const getBenchmarkText = () => {
    if (!latestAttempt || !challenge) return '';

    const result = latestAttempt.resultNumber;
    const age = user?.age || 16;
    const gender = user?.gender || 'M';

    switch (challenge.kind) {
      case 'vertical_jump':
        if (result >= 50) return `Excellent for ${age}yo ${gender}`;
        if (result >= 40) return `Above Average for ${age}yo ${gender}`;
        if (result >= 30) return `Average for ${age}yo ${gender}`;
        return `Below Average for ${age}yo ${gender}`;

      case 'situps':
        if (result >= 50) return `Excellent for ${age}yo ${gender}`;
        if (result >= 40) return `Above Average for ${age}yo ${gender}`;
        if (result >= 30) return `Average for ${age}yo ${gender}`;
        return `Below Average for ${age}yo ${gender}`;

      case 'shuttle_run':
        if (result <= 9) return `Excellent for ${age}yo ${gender}`;
        if (result <= 11) return `Above Average for ${age}yo ${gender}`;
        if (result <= 13) return `Average for ${age}yo ${gender}`;
        return `Below Average for ${age}yo ${gender}`;

      case 'endurance_run':
        if (result >= 3.5) return `Excellent for ${age}yo ${gender}`;
        if (result >= 2.5) return `Above Average for ${age}yo ${gender}`;
        if (result >= 2) return `Average for ${age}yo ${gender}`;
        return `Below Average for ${age}yo ${gender}`;

      default:
        return 'Good effort!';
    }
  };

  const getMetricName = () => {
    switch (challenge?.kind) {
      case 'vertical_jump':
        return 'Jump Height';
      case 'situps':
        return 'Repetitions';
      case 'shuttle_run':
        return 'Time';
      case 'endurance_run':
        return 'Distance';
      default:
        return 'Score';
    }
  };

  const getFormScoreColor = (score: number) => {
    if (score >= 90) return colors.success;
    if (score >= 70) return colors.warning;
    return colors.danger;
  };

  const handleRetry = () => {
    router.push(`/challenge/record/${id}`);
  };

  const handleSaveAndContinue = () => {
    router.push('/(tabs)/home');
  };

  if (!challenge || !latestAttempt) {
    return (
      <SafeAreaView style={commonStyles.safeArea}>
        <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
          <Text style={styles.errorText}>No results found</Text>
          <TouchableOpacity
            style={buttonStyles.secondary}
            onPress={() => router.push('/(tabs)/home')}
          >
            <Text style={buttonStyles.secondaryText}>Go Home</Text>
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
        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>Challenge Complete!</Text>
            <Text style={styles.challengeName}>{challenge.title}</Text>
          </View>

          {/* Result Card */}
          <Animated.View
            style={[
              styles.resultCard,
              { transform: [{ scale: scaleValue }] }
            ]}
          >
            <LinearGradient
              colors={isExcellent ? gradients.success : gradients.card}
              style={styles.resultGradient}
            >
              <View style={styles.resultHeader}>
                <Text style={styles.metricName}>{getMetricName()}</Text>
                <Text style={styles.resultValue}>
                  {latestAttempt.resultNumber} {latestAttempt.unit}
                </Text>
                <Text style={styles.benchmarkText}>
                  {getBenchmarkText()}
                </Text>
              </View>

              {/* Confidence Bar */}
              <View style={styles.confidenceSection}>
                <Text style={styles.confidenceLabel}>Analysis Confidence</Text>
                <View style={styles.confidenceBar}>
                  <View
                    style={[
                      styles.confidenceFill,
                      {
                        width: `${latestAttempt.confidence * 100}%`,
                        backgroundColor: getFormScoreColor(latestAttempt.confidence * 100)
                      }
                    ]}
                  />
                </View>
                <Text style={styles.confidenceText}>
                  {Math.round(latestAttempt.confidence * 100)}% confident
                </Text>
              </View>

              {/* Analysis Data */}
              {latestAttempt.analysisData && (
                <View style={styles.analysisSection}>
                  <Text style={styles.analysisTitle}>AI Analysis</Text>

                  <View style={styles.analysisRow}>
                    <Text style={styles.analysisLabel}>Form Score:</Text>
                    <Text style={[
                      styles.analysisValue,
                      { color: getFormScoreColor(latestAttempt.analysisData.form) }
                    ]}>
                      {latestAttempt.analysisData.form}%
                    </Text>
                  </View>

                  {latestAttempt.analysisData.reps && (
                    <View style={styles.analysisRow}>
                      <Text style={styles.analysisLabel}>Reps Detected:</Text>
                      <Text style={styles.analysisValue}>
                        {latestAttempt.analysisData.reps}
                      </Text>
                    </View>
                  )}

                  {/* ⬇️ Add shuttle run metrics here */}
                  {latestAttempt.analysisData?.average_speed && (
                    <View style={styles.analysisRow}>
                      <Text style={styles.analysisLabel}>Avg Speed:</Text>
                      <Text style={styles.analysisValue}>
                        {latestAttempt.analysisData.average_speed.toFixed(2)} m/s
                      </Text>
                    </View>
                  )}

                  {latestAttempt.analysisData?.run_count && (
                    <View style={styles.analysisRow}>
                      <Text style={styles.analysisLabel}>Runs Completed:</Text>
                      <Text style={styles.analysisValue}>
                        {latestAttempt.analysisData.run_count}
                      </Text>
                    </View>
                  )}

                  {latestAttempt.analysisData?.speed_trend && (
                    <View style={styles.analysisRow}>
                      <Text style={styles.analysisLabel}>Trend:</Text>
                      <Text style={styles.analysisValue}>
                        {latestAttempt.analysisData.speed_trend}
                      </Text>
                    </View>
                  )}
                  {/* ⬆️ Add shuttle run metrics here */}

                  {latestAttempt.analysisData.suggestions.length > 0 && (
                    <View style={styles.suggestionsSection}>
                      <Text style={styles.suggestionsTitle}>Suggestions:</Text>
                      {latestAttempt.analysisData.suggestions.map((suggestion, index) => (
                        <Text key={index} style={styles.suggestionText}>
                          • {suggestion}
                        </Text>
                      ))}
                    </View>
                  )}
                </View>
              )}


              {/* Cheat Detection */}
              <View style={styles.validationSection}>
                <View style={[
                  styles.validationBadge,
                  {
                    backgroundColor: latestAttempt.cheatSuspect ? colors.warning : colors.success
                  }
                ]}>
                  <Text style={styles.validationIcon}>
                    {latestAttempt.cheatSuspect ? '⚠️' : '✅'}
                  </Text>
                  <Text style={styles.validationText}>
                    {latestAttempt.cheatSuspect ? 'Needs Review' : 'Valid Attempt'}
                  </Text>
                </View>
              </View>
            </LinearGradient>
          </Animated.View>

          {/* Confetti Effect for Excellent Results */}
          {isExcellent && (
            <View style={styles.confettiContainer}>
              <Text style={styles.confetti}>🎉</Text>
              <Text style={styles.confetti}>🎊</Text>
              <Text style={styles.confetti}>🏆</Text>
            </View>
          )}
        </ScrollView>

        {/* Action Buttons */}
        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={[buttonStyles.secondary, { flex: 1, marginRight: 8 }]}
            onPress={handleRetry}
          >
            <Text style={buttonStyles.secondaryText}>Retry Challenge</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[buttonStyles.primary, { flex: 1, marginLeft: 8 }]}
            onPress={handleSaveAndContinue}
          >
            <LinearGradient
              colors={gradients.primary}
              style={buttonStyles.gradient}
            >
              <Text style={buttonStyles.primaryText}>Save & Continue</Text>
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
  content: {
    flex: 1,
    paddingHorizontal: 24,
  },
  header: {
    alignItems: 'center',
    paddingVertical: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 8,
  },
  challengeName: {
    fontSize: 18,
    color: colors.textLight,
  },
  resultCard: {
    marginVertical: 20,
    borderRadius: 20,
    overflow: 'hidden',
    ...commonStyles.shadow,
  },
  resultGradient: {
    padding: 24,
  },
  resultHeader: {
    alignItems: 'center',
    marginBottom: 24,
  },
  metricName: {
    fontSize: 16,
    color: colors.textLight,
    marginBottom: 8,
  },
  resultValue: {
    fontSize: 48,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 8,
  },
  benchmarkText: {
    fontSize: 16,
    color: colors.text,
    fontWeight: '600',
  },
  confidenceSection: {
    marginBottom: 20,
  },
  confidenceLabel: {
    fontSize: 14,
    color: colors.textLight,
    marginBottom: 8,
  },
  confidenceBar: {
    height: 8,
    backgroundColor: colors.backgroundAlt,
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 8,
  },
  confidenceFill: {
    height: '100%',
    borderRadius: 4,
  },
  confidenceText: {
    fontSize: 14,
    color: colors.text,
    textAlign: 'center',
  },
  analysisSection: {
    marginBottom: 20,
    padding: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 12,
  },
  analysisTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 12,
  },
  analysisRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  analysisLabel: {
    fontSize: 14,
    color: colors.textLight,
  },
  analysisValue: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
  },
  suggestionsSection: {
    marginTop: 12,
  },
  suggestionsTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 8,
  },
  suggestionText: {
    fontSize: 14,
    color: colors.textLight,
    marginBottom: 4,
    lineHeight: 20,
  },
  validationSection: {
    alignItems: 'center',
  },
  validationBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  validationIcon: {
    fontSize: 16,
    marginRight: 8,
  },
  validationText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.white,
  },
  confettiContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 100,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    pointerEvents: 'none',
  },
  confetti: {
    fontSize: 32,
    opacity: 0.8,
  },
  buttonContainer: {
    flexDirection: 'row',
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
