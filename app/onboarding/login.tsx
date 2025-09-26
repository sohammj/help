
import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, commonStyles, buttonStyles, gradients } from '../../styles/commonStyles';

export default function LoginScreen() {
  const router = useRouter();
  const [phoneEmail, setPhoneEmail] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState('');
  const [countdown, setCountdown] = useState(0);

  const handleSendOTP = () => {
    if (!phoneEmail.trim()) {
      Alert.alert('Error', 'Please enter your phone number or email');
      return;
    }
    
    console.log('Sending OTP to:', phoneEmail);
    setOtpSent(true);
    setCountdown(60);
    
    // Start countdown
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const handleVerifyOTP = () => {
    if (!otp.trim()) {
      Alert.alert('Error', 'Please enter the OTP');
      return;
    }
    
    console.log('Verifying OTP:', otp);
    // Simulate OTP verification and login
    router.replace('/home');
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
            <Text style={styles.title}>
              {otpSent ? 'Verify OTP' : 'Login'}
            </Text>
            <Text style={styles.subtitle}>
              {otpSent 
                ? `Enter the OTP sent to ${phoneEmail}`
                : 'Enter your registered phone number or email'
              }
            </Text>

            {!otpSent ? (
              <>
                <TextInput
                  style={commonStyles.input}
                  placeholder="Phone number or email"
                  value={phoneEmail}
                  onChangeText={setPhoneEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                />

                <TouchableOpacity
                  style={styles.continueButton}
                  onPress={handleSendOTP}
                >
                  <LinearGradient
                    colors={gradients.secondary}
                    style={styles.gradientButton}
                  >
                    <Text style={buttonStyles.primaryText}>Send OTP</Text>
                  </LinearGradient>
                </TouchableOpacity>
              </>
            ) : (
              <>
                <TextInput
                  style={commonStyles.input}
                  placeholder="Enter 6-digit OTP"
                  value={otp}
                  onChangeText={setOtp}
                  keyboardType="numeric"
                  maxLength={6}
                />

                <TouchableOpacity
                  style={styles.continueButton}
                  onPress={handleVerifyOTP}
                >
                  <LinearGradient
                    colors={gradients.secondary}
                    style={styles.gradientButton}
                  >
                    <Text style={buttonStyles.primaryText}>Login</Text>
                  </LinearGradient>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.resendButton}
                  onPress={handleSendOTP}
                  disabled={countdown > 0}
                >
                  <Text style={[
                    styles.resendText,
                    countdown > 0 && styles.resendTextDisabled
                  ]}>
                    {countdown > 0 ? `Resend OTP in ${countdown}s` : 'Resend OTP'}
                  </Text>
                </TouchableOpacity>
              </>
            )}

            <TouchableOpacity
              style={styles.signUpLink}
              onPress={() => router.push('/onboarding/signup')}
            >
              <Text style={styles.signUpText}>
                Don&apos;t have an account? <Text style={styles.signUpTextBold}>Sign Up</Text>
              </Text>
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
  continueButton: {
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
  resendButton: {
    marginTop: 16,
    alignItems: 'center',
  },
  resendText: {
    fontSize: 16,
    color: colors.secondary,
    fontWeight: '600',
  },
  resendTextDisabled: {
    color: colors.textLight,
  },
  signUpLink: {
    marginTop: 24,
    alignItems: 'center',
  },
  signUpText: {
    fontSize: 16,
    color: colors.textLight,
  },
  signUpTextBold: {
    color: colors.secondary,
    fontWeight: '600',
  },
});
