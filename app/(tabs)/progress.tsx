
import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { colors, commonStyles } from '../../styles/commonStyles';
import { useAppStore } from '../../store/useAppStore';

export default function ProgressScreen() {
  const router = useRouter();
  const { attempts, challenges, user } = useAppStore();
  const [activeFilter, setActiveFilter] = useState('all');

  const filters = [
    { id: 'all', label: 'All' },
    { id: 'vertical_jump', label: 'Jump' },
    { id: 'situps', label: 'Sit-ups' },
    { id: 'shuttle_run', label: 'Run' },
    { id: 'endurance_run', label: 'Endurance' },
  ];

  const getFilteredAttempts = () => {
    const userAttempts = attempts.filter(a => a.userId === user?.id);
    if (activeFilter === 'all') return userAttempts;
    
    return userAttempts.filter(attempt => {
      const challenge = challenges.find(c => c.id === attempt.challengeId);
      return challenge?.kind === activeFilter;
    });
  };

  const getStatusIcon = (confidence: number, cheatSuspect: boolean) => {
    if (cheatSuspect) return '⚠️';
    if (confidence >= 0.9) return '✅';
    if (confidence >= 0.7) return '🟡';
    return '🔴';
  };

  const getStatusColor = (confidence: number, cheatSuspect: boolean) => {
    if (cheatSuspect) return colors.warning;
    if (confidence >= 0.9) return colors.success;
    if (confidence >= 0.7) return colors.warning;
    return colors.danger;
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const getChallengeTitle = (challengeId: string) => {
    const challenge = challenges.find(c => c.id === challengeId);
    return challenge?.title || 'Unknown Challenge';
  };

  const filteredAttempts = getFilteredAttempts().sort(
    (a, b) => new Date(b.recordedAt).getTime() - new Date(a.recordedAt).getTime()
  );

  return (
    <SafeAreaView style={commonStyles.safeArea}>
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Progress & History</Text>
          <Text style={styles.subtitle}>
            Track your fitness journey over time
          </Text>
        </View>

        {/* Filter Tabs */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.filterContainer}
          contentContainerStyle={styles.filterContent}
        >
          {filters.map((filter) => (
            <TouchableOpacity
              key={filter.id}
              style={[
                styles.filterTab,
                activeFilter === filter.id && styles.filterTabActive
              ]}
              onPress={() => setActiveFilter(filter.id)}
            >
              <Text style={[
                styles.filterTabText,
                activeFilter === filter.id && styles.filterTabTextActive
              ]}>
                {filter.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Attempts List */}
        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {filteredAttempts.length > 0 ? (
            filteredAttempts.map((attempt) => {
              const challenge = challenges.find(c => c.id === attempt.challengeId);
              return (
                <TouchableOpacity
                  key={attempt.id}
                  style={styles.attemptCard}
                  onPress={() => router.push(`/challenge/result/${attempt.challengeId}`)}
                >
                  <View style={styles.attemptHeader}>
                    <View style={styles.attemptInfo}>
                      <Text style={styles.attemptDate}>
                        {formatDate(attempt.recordedAt)}
                      </Text>
                      <Text style={styles.attemptChallenge}>
                        {getChallengeTitle(attempt.challengeId)}
                      </Text>
                    </View>
                    
                    <View style={styles.attemptStatus}>
                      <View style={[
                        styles.statusIndicator,
                        { backgroundColor: getStatusColor(attempt.confidence, attempt.cheatSuspect) }
                      ]}>
                        <Text style={styles.statusIcon}>
                          {getStatusIcon(attempt.confidence, attempt.cheatSuspect)}
                        </Text>
                      </View>
                    </View>
                  </View>

                  <View style={styles.attemptDetails}>
                    <Text style={styles.attemptResult}>
                      {attempt.resultNumber} {attempt.unit}
                    </Text>
                    <Text style={styles.attemptConfidence}>
                      {Math.round(attempt.confidence * 100)}% confident
                    </Text>
                  </View>

                  {challenge && (
                    <View style={styles.challengeIcon}>
                      <Text style={styles.challengeEmoji}>{challenge.icon}</Text>
                    </View>
                  )}
                </TouchableOpacity>
              );
            })
          ) : (
            <View style={styles.emptyState}>
              <Text style={styles.emptyStateIcon}>📊</Text>
              <Text style={styles.emptyStateTitle}>No attempts yet</Text>
              <Text style={styles.emptyStateText}>
                Complete some challenges to see your progress here
              </Text>
            </View>
          )}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    paddingHorizontal: 24,
    paddingVertical: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: colors.textLight,
  },
  filterContainer: {
    paddingHorizontal: 24,
    marginBottom: 20,
  },
  filterContent: {
    gap: 12,
  },
  filterTab: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: colors.backgroundAlt,
    borderWidth: 1,
    borderColor: colors.border,
  },
  filterTabActive: {
    backgroundColor: colors.secondary,
    borderColor: colors.secondary,
  },
  filterTabText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
  },
  filterTabTextActive: {
    color: colors.white,
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
  },
  attemptCard: {
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    position: 'relative',
    ...commonStyles.shadow,
  },
  attemptHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  attemptInfo: {
    flex: 1,
  },
  attemptDate: {
    fontSize: 14,
    color: colors.textLight,
    marginBottom: 4,
  },
  attemptChallenge: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
  },
  attemptStatus: {
    alignItems: 'center',
  },
  statusIndicator: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  statusIcon: {
    fontSize: 16,
  },
  attemptDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  attemptResult: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.secondary,
  },
  attemptConfidence: {
    fontSize: 14,
    color: colors.textLight,
  },
  challengeIcon: {
    position: 'absolute',
    top: 16,
    right: 60,
  },
  challengeEmoji: {
    fontSize: 24,
    opacity: 0.3,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyStateIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyStateTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 8,
  },
  emptyStateText: {
    fontSize: 16,
    color: colors.textLight,
    textAlign: 'center',
    paddingHorizontal: 32,
  },
});
