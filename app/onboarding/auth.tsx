
import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, commonStyles, buttonStyles, gradients } from '../../styles/commonStyles';
import { useAppStore } from '../../store/useAppStore';
import { User } from '../../types';

export default function AuthScreen() {
  const router = useRouter();
  const { setUser, setAuthenticated, config } = useAppStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleDemoLogin = async () => {
    if (email !== 'demo@athlete.app' || password !== 'demo123') {
      Alert.alert('Demo Login', 'Please use:\nEmail: demo@athlete.app\nPassword: demo123');
      return;
    }

    setLoading(true);
    
    // Simulate login delay
    setTimeout(() => {
      const demoUser: User = {
        id: 'demo_user',
        name: 'Demo Athlete',
        age: 20,
        gender: 'M',
        state: 'Maharashtra',
        district: 'Mumbai Suburban',
        isGuest: false,
        createdAt: new Date().toISOString(),
      };

      setUser(demoUser);
      setAuthenticated(true);
      setLoading(false);
      router.replace('/(tabs)/home');
    }, 1000);
  };

  const handleGuestLogin = () => {
    const guestUser: User = {
      id: 'guest_user',
      name: 'Soham',
      age: 16,
      gender: 'M',
      state: 'Maharashtra',
      district: 'Mumbai Suburban',
      isGuest: true,
      createdAt: new Date().toISOString(),
    };

    setUser(guestUser);
    setAuthenticated(true);
    router.replace('/(tabs)/home');
  };

  return (
    <SafeAreaView style={commonStyles.safeArea}>
      <View style={styles.container}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>

        <View style={styles.content}>
          <View style={styles.card}>
            <Text style={styles.title}>Login</Text>
            <Text style={styles.subtitle}>
              Enter your credentials to continue
            </Text>

            <TextInput
              style={commonStyles.input}
              placeholder="Email"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
            />

            <TextInput
              style={commonStyles.input}
              placeholder="Password"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              autoComplete="password"
            />

            <TouchableOpacity
              style={styles.loginButton}
              onPress={handleDemoLogin}
              disabled={loading}
            >
              <LinearGradient
                colors={gradients.secondary}
                style={styles.gradientButton}
              >
                <Text style={buttonStyles.primaryText}>
                  {loading ? 'Logging in...' : 'Login (Demo)'}
                </Text>
              </LinearGradient>
            </TouchableOpacity>

            {config.authMode !== 'real' && (
              <TouchableOpacity
                style={[buttonStyles.secondary, styles.guestButton]}
                onPress={handleGuestLogin}
              >
                <Text style={buttonStyles.secondaryText}>Continue as Guest</Text>
              </TouchableOpacity>
            )}

            <View style={styles.demoInfo}>
              <Text style={styles.demoInfoText}>Demo Credentials:</Text>
              <Text style={styles.demoCredentials}>Email: demo@athlete.app</Text>
              <Text style={styles.demoCredentials}>Password: demo123</Text>
            </View>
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
  backButton: {
    paddingHorizontal: 24,
    paddingVertical: 16,
  },
  backText: {
    fontSize: 16,
    color: colors.secondary,
    fontWeight: '600',
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    justifyContent: 'center',
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: 20,
    padding: 32,
    ...commonStyles.shadow,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.text,
    textAlign: 'center',
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 16,
    color: colors.textLight,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 32,
  },
  loginButton: {
    borderRadius: 12,
    overflow: 'hidden',
    marginTop: 8,
  },
  gradientButton: {
    paddingVertical: 18,
    paddingHorizontal: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  guestButton: {
    marginTop: 16,
  },
  demoInfo: {
    marginTop: 24,
    padding: 16,
    backgroundColor: colors.backgroundAlt,
    borderRadius: 12,
  },
  demoInfoText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 8,
  },
  demoCredentials: {
    fontSize: 12,
    color: colors.textLight,
    fontFamily: 'monospace',
  },
});
