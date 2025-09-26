
import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { colors, commonStyles, buttonStyles, gradients } from '../../styles/commonStyles';
import { useAppStore } from '../../store/useAppStore';

export default function ProfileScreen() {
  const router = useRouter();
  const { user, logout, challenges, attempts, badges } = useAppStore();
  const [language, setLanguage] = useState('English');

  const completedChallenges = challenges.filter(c => c.status === 'completed').length;
  const earnedBadges = badges.filter(b => b.earnedAt).length;
  const bestScore = attempts.length > 0 
    ? Math.max(...attempts.map(a => a.resultNumber))
    : 0;

  const handleEditProfile = () => {
    router.push('/onboarding/profile-setup');
  };

  const handleLanguageChange = () => {
    const languages = ['English', 'Hindi', 'Marathi'];
    const currentIndex = languages.indexOf(language);
    const nextIndex = (currentIndex + 1) % languages.length;
    setLanguage(languages[nextIndex]);
  };

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            await logout();
            router.replace('/onboarding/welcome');
          },
        },
      ]
    );
  };

  if (!user) {
    return (
      <SafeAreaView style={commonStyles.safeArea}>
        <View style={commonStyles.centerContent}>
          <Text style={commonStyles.text}>No user data available</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={commonStyles.safeArea}>
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        {/* Profile Header */}
        <LinearGradient
          colors={gradients.tricolor}
          style={styles.headerGradient}
          locations={[0, 0.5, 1]}
        >
          <View style={styles.profileHeader}>
            <View style={styles.avatarContainer}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>
                  {user.name.charAt(0).toUpperCase()}
                </Text>
              </View>
              {user.isGuest && (
                <View style={styles.guestBadge}>
                  <Text style={styles.guestBadgeText}>Guest</Text>
                </View>
              )}
            </View>
            
            <Text style={styles.userName}>{user.name}</Text>
            <Text style={styles.userDetails}>
              {user.age} years • {user.gender} • {user.state}
            </Text>
            <Text style={styles.userLocation}>
              {user.district}, {user.state}
            </Text>
          </View>
        </LinearGradient>

        {/* Stats Cards */}
        <View style={styles.statsContainer}>
          <View style={styles.statsRow}>
            <View style={styles.statCard}>
              <Text style={styles.statNumber}>{completedChallenges}</Text>
              <Text style={styles.statLabel}>Challenges Completed</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statNumber}>{earnedBadges}</Text>
              <Text style={styles.statLabel}>Badges Earned</Text>
            </View>
          </View>
          
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{bestScore}</Text>
            <Text style={styles.statLabel}>Best Score</Text>
          </View>
        </View>

        {/* Menu Options */}
        <View style={styles.menuContainer}>
          <TouchableOpacity style={styles.menuItem} onPress={handleEditProfile}>
            <View style={styles.menuIcon}>
              <Text style={styles.menuIconText}>✏️</Text>
            </View>
            <Text style={styles.menuText}>Edit Profile</Text>
            <Text style={styles.menuArrow}>›</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.menuItem} onPress={handleLanguageChange}>
            <View style={styles.menuIcon}>
              <Text style={styles.menuIconText}>🌐</Text>
            </View>
            <View style={styles.menuTextContainer}>
              <Text style={styles.menuText}>Language</Text>
              <Text style={styles.menuSubtext}>{language}</Text>
            </View>
            <Text style={styles.menuArrow}>›</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.menuItem}>
            <View style={styles.menuIcon}>
              <Text style={styles.menuIconText}>📊</Text>
            </View>
            <Text style={styles.menuText}>Performance Analytics</Text>
            <Text style={styles.menuArrow}>›</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.menuItem}>
            <View style={styles.menuIcon}>
              <Text style={styles.menuIconText}>🏆</Text>
            </View>
            <Text style={styles.menuText}>Achievements</Text>
            <Text style={styles.menuArrow}>›</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.menuItem}>
            <View style={styles.menuIcon}>
              <Text style={styles.menuIconText}>⚙️</Text>
            </View>
            <Text style={styles.menuText}>Settings</Text>
            <Text style={styles.menuArrow}>›</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.menuItem}>
            <View style={styles.menuIcon}>
              <Text style={styles.menuIconText}>❓</Text>
            </View>
            <Text style={styles.menuText}>Help & Support</Text>
            <Text style={styles.menuArrow}>›</Text>
          </TouchableOpacity>
        </View>

        {/* Logout Button */}
        <View style={styles.logoutContainer}>
          <TouchableOpacity
            style={[buttonStyles.secondary, styles.logoutButton]}
            onPress={handleLogout}
          >
            <Text style={[buttonStyles.secondaryText, styles.logoutText]}>
              Logout
            </Text>
          </TouchableOpacity>
        </View>

        {/* App Info */}
        <View style={styles.appInfo}>
          <Text style={styles.appInfoText}>
            Athlete Discovery v1.0.0
          </Text>
          <Text style={styles.appInfoText}>
            Sports Authority of India
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  headerGradient: {
    paddingTop: 40,
    paddingBottom: 60,
    marginBottom: -30,
  },
  profileHeader: {
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: 16,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: colors.white,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 4,
    borderColor: colors.white,
  },
  avatarText: {
    fontSize: 36,
    fontWeight: '700',
    color: colors.secondary,
  },
  guestBadge: {
    position: 'absolute',
    bottom: 0,
    right: -10,
    backgroundColor: colors.warning,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  guestBadgeText: {
    fontSize: 10,
    fontWeight: '600',
    color: colors.white,
  },
  userName: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.white,
    marginBottom: 8,
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  userDetails: {
    fontSize: 16,
    color: colors.white,
    opacity: 0.9,
    marginBottom: 4,
  },
  userLocation: {
    fontSize: 14,
    color: colors.white,
    opacity: 0.8,
  },
  statsContainer: {
    paddingHorizontal: 24,
    marginBottom: 32,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 16,
  },
  statCard: {
    flex: 1,
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    ...commonStyles.shadow,
  },
  statNumber: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.secondary,
    marginBottom: 8,
  },
  statLabel: {
    fontSize: 14,
    color: colors.textLight,
    textAlign: 'center',
    fontWeight: '500',
  },
  menuContainer: {
    paddingHorizontal: 24,
    marginBottom: 32,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 20,
    marginBottom: 12,
    ...commonStyles.shadow,
  },
  menuIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.backgroundAlt,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  menuIconText: {
    fontSize: 18,
  },
  menuTextContainer: {
    flex: 1,
  },
  menuText: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
  },
  menuSubtext: {
    fontSize: 14,
    color: colors.textLight,
    marginTop: 2,
  },
  menuArrow: {
    fontSize: 20,
    color: colors.textLight,
    fontWeight: '300',
  },
  logoutContainer: {
    paddingHorizontal: 24,
    marginBottom: 32,
  },
  logoutButton: {
    borderColor: colors.danger,
  },
  logoutText: {
    color: colors.danger,
  },
  appInfo: {
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingBottom: 32,
  },
  appInfoText: {
    fontSize: 12,
    color: colors.textLight,
    textAlign: 'center',
    marginBottom: 4,
  },
});
