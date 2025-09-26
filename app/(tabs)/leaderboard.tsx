
import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { colors, commonStyles } from '../../styles/commonStyles';
import { useAppStore } from '../../store/useAppStore';

export default function LeaderboardScreen() {
  const router = useRouter();
  const { user, attempts, challenges } = useAppStore();
  const [activeTab, setActiveTab] = useState('local');

  const tabs = [
    { id: 'local', label: 'Local' },
    { id: 'state', label: 'State' },
    { id: 'national', label: 'National' },
  ];

  // Mock leaderboard data
  const mockLeaderboard = [
    { id: '1', name: 'Arjun Kumar', score: 65, badge: 'gold', rank: 1, isCurrentUser: false },
    { id: '2', name: 'Priya Sharma', score: 58, badge: 'silver', rank: 2, isCurrentUser: false },
    { id: '3', name: 'Rahul Singh', score: 52, badge: 'silver', rank: 3, isCurrentUser: false },
    { id: user?.id || 'current', name: user?.name || 'You', score: 45, badge: 'bronze', rank: 4, isCurrentUser: true },
    { id: '5', name: 'Sneha Patel', score: 42, badge: 'bronze', rank: 5, isCurrentUser: false },
    { id: '6', name: 'Vikram Reddy', score: 38, badge: null, rank: 6, isCurrentUser: false },
    { id: '7', name: 'Anita Gupta', score: 35, badge: null, rank: 7, isCurrentUser: false },
    { id: '8', name: 'Karan Mehta', score: 32, badge: null, rank: 8, isCurrentUser: false },
  ];

  const getRankDisplay = (rank: number) => {
    if (rank === 1) return '🥇';
    if (rank === 2) return '🥈';
    if (rank === 3) return '🥉';
    return `#${rank}`;
  };

  const getRankStyle = (rank: number, isCurrentUser: boolean) => {
    if (isCurrentUser) {
      return [styles.leaderboardItem, styles.currentUserItem];
    }
    if (rank <= 3) {
      return [styles.leaderboardItem, styles.topThreeItem];
    }
    return styles.leaderboardItem;
  };

  const getBadgeIcon = (badge: string | null) => {
    switch (badge) {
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

  return (
    <SafeAreaView style={commonStyles.safeArea}>
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Leaderboard</Text>
          <Text style={styles.subtitle}>
            See how you rank against other athletes
          </Text>
        </View>

        {/* Tab Navigation */}
        <View style={styles.tabContainer}>
          {tabs.map((tab) => (
            <TouchableOpacity
              key={tab.id}
              style={[
                styles.tab,
                activeTab === tab.id && styles.tabActive
              ]}
              onPress={() => setActiveTab(tab.id)}
            >
              <Text style={[
                styles.tabText,
                activeTab === tab.id && styles.tabTextActive
              ]}>
                {tab.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Leaderboard List */}
        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.leaderboardHeader}>
            <Text style={styles.leaderboardTitle}>
              {activeTab === 'local' ? 'Local Rankings' : 
               activeTab === 'state' ? 'State Rankings' : 'National Rankings'}
            </Text>
          </View>

          {mockLeaderboard.map((item) => (
            <View key={item.id} style={getRankStyle(item.rank, item.isCurrentUser)}>
              <View style={styles.rankContainer}>
                <Text style={[
                  styles.rankText,
                  item.isCurrentUser && styles.currentUserText
                ]}>
                  {getRankDisplay(item.rank)}
                </Text>
              </View>
              
              <View style={styles.userInfo}>
                <View style={styles.avatar}>
                  <Text style={styles.avatarText}>
                    {item.name.charAt(0)}
                  </Text>
                </View>
                <View style={styles.userDetails}>
                  <Text style={[
                    styles.userName,
                    item.isCurrentUser && styles.currentUserText
                  ]}>
                    {item.name}
                  </Text>
                  <Text style={styles.userScore}>
                    Best Score: {item.score} points
                  </Text>
                </View>
              </View>

              <View style={styles.badgeContainer}>
                <Text style={styles.badgeIcon}>
                  {getBadgeIcon(item.badge)}
                </Text>
              </View>
            </View>
          ))}

          <View style={styles.footer}>
            <Text style={styles.footerText}>
              Rankings updated daily based on your best performances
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
  tabContainer: {
    flexDirection: 'row',
    paddingHorizontal: 24,
    marginBottom: 20,
    gap: 8,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: colors.backgroundAlt,
    alignItems: 'center',
  },
  tabActive: {
    backgroundColor: colors.secondary,
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
  },
  tabTextActive: {
    color: colors.white,
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
  },
  leaderboardHeader: {
    marginBottom: 20,
  },
  leaderboardTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: colors.text,
    textAlign: 'center',
  },
  leaderboardItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    ...commonStyles.shadow,
  },
  topThreeItem: {
    borderWidth: 2,
    borderColor: colors.primary,
  },
  currentUserItem: {
    backgroundColor: colors.secondary,
    borderWidth: 2,
    borderColor: colors.secondary,
  },
  rankContainer: {
    width: 50,
    alignItems: 'center',
  },
  rankText: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text,
  },
  currentUserText: {
    color: colors.white,
  },
  userInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 16,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.backgroundAlt,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  avatarText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
  },
  userDetails: {
    flex: 1,
  },
  userName: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 2,
  },
  userScore: {
    fontSize: 14,
    color: colors.textLight,
  },
  badgeContainer: {
    width: 40,
    alignItems: 'center',
  },
  badgeIcon: {
    fontSize: 24,
  },
  footer: {
    paddingVertical: 20,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 14,
    color: colors.textLight,
    textAlign: 'center',
    fontStyle: 'italic',
  },
});
