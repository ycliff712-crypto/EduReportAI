import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors, Typography, Spacing, BorderRadius } from '../theme';

interface StatsCardProps {
  title: string;
  value: string | number;
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
  color: string;
  gradient?: readonly [string, string, ...string[]];
  suffix?: string;
  trend?: { value: number; positive: boolean };
}

const StatsCard: React.FC<StatsCardProps> = ({ title, value, icon, color, gradient, suffix, trend }) => {
  if (gradient) {
    return (
      <LinearGradient colors={gradient} style={styles.cardGradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
        <View style={styles.iconContainerWhite}>
          <MaterialCommunityIcons name={icon} size={22} color={gradient[0]} />
        </View>
        <Text style={styles.valueWhite}>
          {value}{suffix && <Text style={styles.suffixWhite}>{suffix}</Text>}
        </Text>
        <Text style={styles.titleWhite}>{title}</Text>
        {trend && (
          <View style={styles.trendContainer}>
            <MaterialCommunityIcons
              name={trend.positive ? 'trending-up' : 'trending-down'}
              size={14}
              color={Colors.white}
            />
            <Text style={styles.trendTextWhite}>{trend.value}%</Text>
          </View>
        )}
      </LinearGradient>
    );
  }

  return (
    <View style={styles.card}>
      <View style={[styles.iconContainer, { backgroundColor: color + '15' }]}>
        <MaterialCommunityIcons name={icon} size={22} color={color} />
      </View>
      <Text style={styles.value}>
        {value}{suffix && <Text style={styles.suffix}>{suffix}</Text>}
      </Text>
      <Text style={styles.title}>{title}</Text>
      {trend && (
        <View style={styles.trendContainer}>
          <MaterialCommunityIcons
            name={trend.positive ? 'trending-up' : 'trending-down'}
            size={14}
            color={trend.positive ? Colors.success : Colors.danger}
          />
          <Text style={[styles.trendText, { color: trend.positive ? Colors.success : Colors.danger }]}>
            {trend.value}%
          </Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.lg,
    padding: Spacing.base,
    marginHorizontal: Spacing.xs,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 3,
  },
  cardGradient: {
    flex: 1,
    borderRadius: BorderRadius.lg,
    padding: Spacing.base,
    marginHorizontal: Spacing.xs,
    shadowColor: Colors.shadowDark,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 12,
    elevation: 5,
  },
  iconContainer: {
    width: 42,
    height: 42,
    borderRadius: BorderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  iconContainerWhite: {
    width: 42,
    height: 42,
    borderRadius: BorderRadius.md,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  value: {
    ...Typography.h3,
    color: Colors.textPrimary,
    marginBottom: 2,
  },
  valueWhite: {
    ...Typography.h3,
    color: Colors.white,
    marginBottom: 2,
  },
  suffix: {
    ...Typography.bodySmall,
    color: Colors.textSecondary,
  },
  suffixWhite: {
    ...Typography.bodySmall,
    color: 'rgba(255,255,255,0.8)',
  },
  title: {
    ...Typography.caption,
    color: Colors.textSecondary,
  },
  titleWhite: {
    ...Typography.caption,
    color: 'rgba(255,255,255,0.85)',
  },
  trendContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: Spacing.xs,
  },
  trendText: {
    ...Typography.caption,
    marginLeft: 2,
    fontWeight: '600',
  },
  trendTextWhite: {
    ...Typography.caption,
    marginLeft: 2,
    fontWeight: '600',
    color: Colors.white,
  },
});

export default StatsCard;
