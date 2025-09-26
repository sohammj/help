
import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Animated } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { AnimatedCircularProgress } from 'react-native-circular-progress';
import { colors, commonStyles, gradients } from '../../styles/commonStyles';
import { useAppStore } from '../../store/useAppStore';

export default function HomeScreen() {
  const router = useRouter();
  const { user, challenges, badges, isInitialized } = useAppStore();
  const [fadeAnim] = useState(new Animated.Value(0));

  // Ensure challenges and badges are always arrays
  const safeChallenges = Array.isArray(challenges) ? challenges : [];
  const safeBadges = Array.isArray(badges) ? badges : [];

  const completedChallenges = safeChallenges.filter(c => c.status === 'completed').length;
  const totalChallenges = safeChallenges.length;
  const progressPercentage = totalChallenges > 0 ? (completedChallenges / totalChallenges) * 100 : 0;

  const startAnimation = useCallback(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 1000,
      useNativeDriver: true,
    }).start();
  }, [fadeAnim]);

  useEffect(() => {
    if (isInitialized) {
      startAnimation();
    }
  }, [isInitialized, startAnimation]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return colors.success;
      case 'in_progress':
        return colors.warning;
      default:
        return colors.textLight;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'completed':
        return 'Done';
      case 'in_progress':
        return 'In Progress';
      default:
        return 'Not Started';
    }
  };

  const getBadgeIcon = (tier: string) => {
    switch (tier) {
      case 'gold':
        return '🥇';
      case 'silver':
        return '🥈';
      case 'bronze':
        return '🥉';
      default:
        return '';
    }
  };

  const earnedBadges = safeBadges.filter(b => b.earnedAt);

  if (!isInitialized) {
    return (
      <SafeAreaView style={commonStyles.safeArea}>
        <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
          <Text style={styles.loadingText}>Loading...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={commonStyles.safeArea}>
      <Animated.View style={[styles.container, { opacity: fadeAnim }]}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.greeting}>
            <Text style={styles.greetingText}>Hi, {user?.name || 'Athlete'} 👋</Text>
          </View>
          <TouchableOpacity 
            style={styles.profileButton}
            onPress={() => router.push('/(tabs)/profile')}
          >
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>
                {user?.name?.charAt(0) || 'A'}
              </Text>
            </View>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {/* Progress Ring */}
          <View style={styles.progressSection}>
            <AnimatedCircularProgress
              size={200}
              width={12}
              fill={progressPercentage}
              tintColor={colors.secondary}
              backgroundColor={colors.backgroundAlt}
              rotation={0}
              lineCap="round"
            >
              {() => (
                <View style={styles.progressContent}>
                  <Text style={styles.progressNumber}>
                    {completedChallenges}/{totalChallenges}
                  </Text>
                  <Text style={styles.progressLabel}>Challenges</Text>
                  <Text style={styles.progressLabel}>Completed</Text>
                </View>
              )}
            </AnimatedCircularProgress>
          </View>

          {/* Challenge Cards */}
          <View style={styles.challengesSection}>
            <Text style={styles.sectionTitle}>Your Challenges</Text>
            <View style={styles.challengeGrid}>
              {safeChallenges.map((challenge) => (
                <TouchableOpacity
                  key={challenge.id}
                  style={styles.challengeCard}
                  onPress={() => router.push(`/challenge/${challenge.id}`)}
                >
                  <LinearGradient
                    colors={gradients.card}
                    style={styles.challengeGradient}
                  >
                    <Text style={styles.challengeIcon}>{challenge.icon}</Text>
                    <Text style={styles.challengeTitle}>{challenge.title}</Text>
                    <View style={[
                      styles.statusTag,
                      { backgroundColor: getStatusColor(challenge.status) }
                    ]}>
                      <Text style={styles.statusText}>
                        {getStatusText(challenge.status)}
                      </Text>
                    </View>
                  </LinearGradient>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Badges Strip */}
          {earnedBadges.length > 0 && (
            <View style={styles.badgesSection}>
              <Text style={styles.sectionTitle}>Your Badges</Text>
              <ScrollView 
                horizontal 
                showsHorizontalScrollIndicator={false}
                style={styles.badgesStrip}
                contentContainerStyle={styles.badgesContent}
              >
                {earnedBadges.map((badge) => (
                  <TouchableOpacity
                    key={badge.id}
                    style={styles.badgeItem}
                    onPress={() => router.push('/(tabs)/badges')}
                  >
                    <View style={styles.badgeGlow}>
                      <Text style={styles.badgeEmoji}>
                        {getBadgeIcon(badge.tier)}
                      </Text>
                    </View>
                  </TouchableOpacity>
                ))}
                
                <TouchableOpacity
                  style={styles.viewAllBadges}
                  onPress={() => router.push('/(tabs)/badges')}
                >
                  <Text style={styles.viewAllText}>View All</Text>
                </TouchableOpacity>
              </ScrollView>
            </View>
          )}
        </ScrollView>
      </Animated.View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  loadingText: {
    fontSize: 18,
    color: colors.text,
    fontWeight: '600',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 20,
  },
  greeting: {
    flex: 1,
  },
  greetingText: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.text,
  },
  profileButton: {
    padding: 4,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.secondary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.white,
  },
  content: {
    flex: 1,
  },
  progressSection: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  progressContent: {
    alignItems: 'center',
  },
  progressNumber: {
    fontSize: 32,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 4,
  },
  progressLabel: {
    fontSize: 14,
    color: colors.textLight,
    textAlign: 'center',
  },
  challengesSection: {
    paddingHorizontal: 24,
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 16,
  },
  challengeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
  },
  challengeCard: {
    width: '47%',
    borderRadius: 16,
    overflow: 'hidden',
    ...commonStyles.shadow,
  },
  challengeGradient: {
    padding: 20,
    alignItems: 'center',
    minHeight: 140,
    justifyContent: 'space-between',
  },
  challengeIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  challengeTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
    textAlign: 'center',
    marginBottom: 12,
    flex: 1,
  },
  statusTag: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.white,
  },
  badgesSection: {
    paddingHorizontal: 24,
    marginBottom: 32,
  },
  badgesStrip: {
    marginTop: 8,
  },
  badgesContent: {
    gap: 16,
    paddingRight: 24,
  },
  badgeItem: {
    alignItems: 'center',
  },
  badgeGlow: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.card,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: colors.secondary,
    ...commonStyles.shadow,
  },
  badgeEmoji: {
    fontSize: 24,
  },
  viewAllBadges: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.backgroundAlt,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: colors.border,
    borderStyle: 'dashed',
  },
  viewAllText: {
    fontSize: 10,
    fontWeight: '600',
    color: colors.textLight,
    textAlign: 'center',
  },
});
