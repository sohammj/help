
import { StyleSheet, ViewStyle, TextStyle } from 'react-native';

export const colors = {
  primary: '#FF9933',      // Saffron/Orange from Indian flag
  secondary: '#138808',    // Green from Indian flag
  accent: '#000080',       // Navy blue for accents
  background: '#FFFFFF',   // White background
  backgroundAlt: '#F8F9FA', // Light grey background
  text: '#212529',         // Dark text
  textLight: '#6C757D',    // Light grey text
  white: '#FFFFFF',
  black: '#000000',
  grey: '#6C757D',
  success: '#28A745',
  warning: '#FFC107',
  danger: '#DC3545',
  card: '#FFFFFF',
  border: '#E9ECEF',
  shadow: 'rgba(0, 0, 0, 0.1)',
};

export const gradients = {
  tricolor: ['#FF9933', '#FFFFFF', '#138808'],
  primary: ['#FF9933', '#FF7F00'],
  secondary: ['#138808', '#0F6B06'],
  success: ['#28A745', '#20C997'],
  warning: ['#FFC107', '#FFB300'],
  danger: ['#DC3545', '#C82333'],
  card: ['#FFFFFF', '#F8F9FA'],
};

export const buttonStyles = StyleSheet.create({
  primary: {
    backgroundColor: colors.secondary,
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: `0px 4px 8px ${colors.shadow}`,
    elevation: 4,
  },
  secondary: {
    backgroundColor: 'transparent',
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: colors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '600',
  },
  secondaryText: {
    color: colors.secondary,
    fontSize: 16,
    fontWeight: '600',
  },
  gradient: {
    paddingVertical: 16,
    paddingHorizontal: 24,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
  },
});

export const commonStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  centerContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.text,
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 20,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 16,
  },
  text: {
    fontSize: 16,
    color: colors.text,
    lineHeight: 24,
  },
  textLight: {
    fontSize: 14,
    color: colors.textLight,
    lineHeight: 20,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 20,
    marginVertical: 8,
    boxShadow: `0px 2px 8px ${colors.shadow}`,
    elevation: 3,
    borderWidth: 1,
    borderColor: colors.border,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  spaceBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 16,
    fontSize: 16,
    backgroundColor: colors.white,
    marginBottom: 16,
  },
  inputFocused: {
    borderColor: colors.secondary,
    borderWidth: 2,
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.backgroundAlt,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarLarge: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: colors.backgroundAlt,
    justifyContent: 'center',
    alignItems: 'center',
  },
  badge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    alignSelf: 'flex-start',
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  shadow: {
    boxShadow: `0px 4px 12px ${colors.shadow}`,
    elevation: 6,
  },
});
