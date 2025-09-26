
import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Animated } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { colors, commonStyles } from '../../styles/commonStyles';
import { useAppStore } from '../../store/useAppStore';

export default function BadgesScreen() {
  const router = useRouter();
  const { badges, challenges } = useAppStore();
  const [newBadgeAnim] = useState(new Animated.Value(0));

  const animateNewBadge = useCallback(() => {
    Animated.sequence([
      Animated.timing(newBadgeAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
      Animated.timing(newBadgeAnim, {
        toValue: 0.8,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(newBadgeAnim, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start();
  }, [newBadgeAnim]);

  useEffect(() => {
    animateNewBadge();
  }, [animateNewBadge]);

  const getBadgeIcon = (tier: string) => {
    switch (tier) {
      case 'gold':
        return '🥇';
      case 'silver':
        return '🥈';
      case 'bronze':
        return '🥉';
      default:
        return '🏅';
    }
  };

  const getBadgeColor = (tier: string, unlocked: boolean) => {
    if (!unlocked) return colors.backgroundAlt;
    
    switch (tier) {
      case 'gold':
        return '#FFD700';
      case 'silver':
        return '#C0C0C0';
      case 'bronze':
        return '#CD7F32';
      default:
        return colors.secondary;
    }
  };

  const getChallengeTitle = (challengeId: string) => {
    const challenge = challenges.find(c => c.id === challengeId);
    return challenge?.title || 'Unknown Challenge';
  };

  // Group badges by challenge
  const badgesByChallenge = challenges.map(challenge => ({
    challenge,
    badges: badges.filter(b => b.challengeId === challenge.id),
  }));

  return (
    <SafeAreaView style={commonStyles.safeArea}>
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Badges</Text>
          <Text style={styles.subtitle}>
            Earn badges by completing challenges with excellence
          </Text>
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {badgesByChallenge.map(({ challenge, badges: challengeBadges }) => (
            <View key={challenge.id} style={styles.challengeSection}>
              <View style={styles.challengeHeader}>
                <Text style={styles.challengeIcon}>{challenge.icon}</Text>
                <Text style={styles.challengeTitle}>
                  {getChallengeTitle(challenge.id)}
                </Text>
              </View>

              <View style={styles.badgeRow}>
                {challengeBadges.map((badge) => {
                  const isUnlocked = !!badge.earnedAt;
                  return (
                    <Animated.View
                      key={badge.id}
                      style={[
                        styles.badgeContainer,
                        isUnlocked && { transform: [{ scale: newBadgeAnim }] },
                      ]}
                    >
                      <TouchableOpacity
                        style={[
                          styles.badge,
                          {
                            backgroundColor: getBadgeColor(badge.tier, isUnlocked),
                            opacity: isUnlocked ? 1 : 0.3,
                          },
                        ]}
                        disabled={!isUnlocked}
                      >
                        <Text style={styles.badgeIcon}>
                          {getBadgeIcon(badge.tier)}
                        </Text>
                        {isUnlocked && (
                          <View style={styles.glowEffect} />
                        )}
                      </TouchableOpacity>
                      
                      <Text style={[
                        styles.badgeLabel,
                        { color: isUnlocked ? colors.text : colors.textLight }
                      ]}>
                        {badge.tier.charAt(0).toUpperCase() + badge.tier.slice(1)}
                      </Text>
                      
                      {isUnlocked && badge.earnedAt && (
                        <Text style={styles.earnedDate}>
                          {new Date(badge.earnedAt).toLocaleDateString()}
                        </Text>
                      )}
                    </Animated.View>
                  );
                })}
              </View>
            </View>
          ))}

          <View style={styles.footer}>
            <Text style={styles.footerText}>
              Complete challenges to unlock more badges!
            </Text>
          </View>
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
  content: {
    flex: 1,
    paddingHorizontal: 24,
  },
  challengeSection: {
    marginBottom: 32,
  },
  challengeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  challengeIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  challengeTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
  },
  badgeRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    gap: 16,
  },
  badgeContainer: {
    alignItems: 'center',
    flex: 1,
  },
  badge: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
    position: 'relative',
    ...commonStyles.shadow,
  },
  badgeIcon: {
    fontSize: 32,
  },
  glowEffect: {
    position: 'absolute',
    top: -4,
    left: -4,
    right: -4,
    bottom: -4,
    borderRadius: 44,
    borderWidth: 2,
    borderColor: colors.secondary,
    opacity: 0.6,
  },
  badgeLabel: {
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 4,
  },
  earnedDate: {
    fontSize: 12,
    color: colors.textLight,
    textAlign: 'center',
  },
  footer: {
    paddingVertical: 20,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 16,
    color: colors.textLight,
    textAlign: 'center',
    fontStyle: 'italic',
  },
});
