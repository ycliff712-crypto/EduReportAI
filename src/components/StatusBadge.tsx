import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors, Typography, Spacing, BorderRadius } from '../theme';

interface StatusBadgeProps {
  status: string;
  variant?: 'success' | 'warning' | 'danger' | 'info' | 'default';
  size?: 'small' | 'medium';
}

const variantColors = {
  success: { bg: Colors.successLight, text: '#059669' },
  warning: { bg: Colors.warningLight, text: '#D97706' },
  danger: { bg: Colors.dangerLight, text: '#DC2626' },
  info: { bg: Colors.infoLight, text: '#4F46E5' },
  default: { bg: Colors.surfaceVariant, text: Colors.textSecondary },
};

const StatusBadge: React.FC<StatusBadgeProps> = ({ status, variant = 'default', size = 'small' }) => {
  const colors = variantColors[variant];

  return (
    <View style={[styles.badge, { backgroundColor: colors.bg }, size === 'medium' && styles.badgeMedium]}>
      <View style={[styles.dot, { backgroundColor: colors.text }]} />
      <Text style={[styles.text, { color: colors.text }, size === 'medium' && styles.textMedium]}>
        {status}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    borderRadius: BorderRadius.full,
  },
  badgeMedium: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: Spacing.xs,
  },
  text: {
    ...Typography.caption,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  textMedium: {
    fontSize: 13,
  },
});

export default StatusBadge;
