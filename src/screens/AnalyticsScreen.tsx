import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors, Typography, Spacing, BorderRadius, Gradients } from '../theme';
import { SectionHeader, ProgressBar } from '../components';
import { performanceData, gradeDistribution, dashboardStats } from '../utils/mockData';

const { width } = Dimensions.get('window');

const AnalyticsScreen: React.FC = () => {
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Analytics</Text>
        <TouchableOpacity style={styles.periodButton}>
          <Text style={styles.periodText}>This Term</Text>
          <MaterialCommunityIcons name="chevron-down" size={18} color={Colors.accent} />
        </TouchableOpacity>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Key Metrics Row */}
        <View style={styles.metricsRow}>
          <LinearGradient colors={Gradients.accent} style={styles.metricCard} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
            <MaterialCommunityIcons name="chart-arc" size={24} color="rgba(255,255,255,0.6)" />
            <Text style={styles.metricValue}>{dashboardStats.averageScore}%</Text>
            <Text style={styles.metricLabel}>Avg Score</Text>
          </LinearGradient>
          <LinearGradient colors={Gradients.success} style={styles.metricCard} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
            <MaterialCommunityIcons name="trophy" size={24} color="rgba(255,255,255,0.6)" />
            <Text style={styles.metricValue}>{dashboardStats.passRate}%</Text>
            <Text style={styles.metricLabel}>Pass Rate</Text>
          </LinearGradient>
          <LinearGradient colors={Gradients.warning} style={styles.metricCard} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
            <MaterialCommunityIcons name="calendar-check" size={24} color="rgba(255,255,255,0.6)" />
            <Text style={styles.metricValue}>{dashboardStats.attendanceRate}%</Text>
            <Text style={styles.metricLabel}>Attendance</Text>
          </LinearGradient>
        </View>

        {/* Subject Performance Chart */}
        <SectionHeader title="Subject Performance" actionLabel="Details" onAction={() => {}} />
        <View style={styles.chartCard}>
          <View style={styles.barChart}>
            {performanceData.map((item, index) => (
              <View key={index} style={styles.barItem}>
                <Text style={styles.barValue}>{item.value}%</Text>
                <View style={styles.barTrack}>
                  <LinearGradient
                    colors={[item.color, item.color + 'CC']}
                    style={[styles.barFill, { height: `${item.value}%` }]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 0, y: 1 }}
                  />
                </View>
                <Text style={styles.barLabel}>{item.label}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Grade Distribution */}
        <SectionHeader title="Grade Distribution" />
        <View style={styles.gradeCard}>
          {gradeDistribution.map((grade, index) => (
            <View key={index} style={styles.gradeItem}>
              <View style={styles.gradeLeft}>
                <View style={[styles.gradeDot, { backgroundColor: grade.color }]} />
                <Text style={styles.gradeLabel}>{grade.label}</Text>
              </View>
              <View style={styles.gradeMiddle}>
                <View style={styles.gradeBarTrack}>
                  <View
                    style={[
                      styles.gradeBarFill,
                      {
                        width: `${(grade.value / Math.max(...gradeDistribution.map(g => g.value))) * 100}%`,
                        backgroundColor: grade.color,
                      },
                    ]}
                  />
                </View>
              </View>
              <Text style={styles.gradeCount}>{grade.value}%</Text>
            </View>
          ))}
        </View>

        {/* Attendance Trend */}
        <SectionHeader title="Attendance Trend" />
        <View style={styles.attendanceCard}>
          {['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].map((day, index) => {
            const values = [92, 96, 94, 91, 88];
            return (
              <View key={index} style={styles.attendanceItem}>
                <Text style={styles.attendanceValue}>{values[index]}%</Text>
                <View style={styles.attendanceBarTrack}>
                  <LinearGradient
                    colors={values[index] >= 93 ? Gradients.success : Gradients.warning}
                    style={[styles.attendanceBarFill, { height: `${values[index]}%` }]}
                    start={{ x: 0, y: 1 }}
                    end={{ x: 0, y: 0 }}
                  />
                </View>
                <Text style={styles.attendanceDay}>{day}</Text>
              </View>
            );
          })}
        </View>

        {/* Top Performers */}
        <SectionHeader title="Top Performers" actionLabel="View All" onAction={() => {}} />
        <View style={styles.performersCard}>
          {[
            { name: 'Chioma Okafor', score: 94, rank: 1 },
            { name: 'Blessing Eze', score: 91, rank: 2 },
            { name: 'Adebayo Johnson', score: 88, rank: 3 },
            { name: 'Fatima Abdullahi', score: 86, rank: 4 },
            { name: 'Grace Nwosu', score: 82, rank: 5 },
          ].map((student, index) => (
            <View key={index} style={[styles.performerItem, index < 4 && styles.performerBorder]}>
              <View style={[styles.rankBadge, index < 3 && { backgroundColor: ['#FEF3C7', '#F1F5F9', '#FED7AA'][index] }]}>
                <Text style={[styles.rankText, index < 3 && { color: ['#D97706', '#64748B', '#C2410C'][index] }]}>
                  {student.rank}
                </Text>
              </View>
              <Text style={styles.performerName}>{student.name}</Text>
              <View style={styles.performerScore}>
                <Text style={styles.performerScoreText}>{student.score}%</Text>
                <MaterialCommunityIcons name="chevron-right" size={16} color={Colors.textTertiary} />
              </View>
            </View>
          ))}
        </View>

        {/* Summary Stats */}
        <SectionHeader title="Summary Statistics" />
        <View style={styles.summaryGrid}>
          {[
            { icon: 'account-group', label: 'Total Students', value: '1,247', color: '#3B82F6' },
            { icon: 'book-multiple', label: 'Total Subjects', value: '18', color: '#10B981' },
            { icon: 'clipboard-text', label: 'Exams Conducted', value: '42', color: '#8B5CF6' },
            { icon: 'file-chart', label: 'Reports Generated', value: '156', color: '#F59E0B' },
          ].map((stat, index) => (
            <View key={index} style={styles.summaryItem}>
              <View style={[styles.summaryIcon, { backgroundColor: stat.color + '15' }]}>
                <MaterialCommunityIcons
                  name={stat.icon as keyof typeof MaterialCommunityIcons.glyphMap}
                  size={22}
                  color={stat.color}
                />
              </View>
              <Text style={styles.summaryValue}>{stat.value}</Text>
              <Text style={styles.summaryLabel}>{stat.label}</Text>
            </View>
          ))}
        </View>

        <View style={{ height: Spacing.xxl }} />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.base,
    paddingTop: 56,
    paddingBottom: Spacing.base,
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  title: {
    ...Typography.h2,
    color: Colors.textPrimary,
  },
  periodButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  periodText: {
    ...Typography.bodySmall,
    color: Colors.accent,
    fontWeight: '600',
    marginRight: 2,
  },
  scrollContent: {
    paddingTop: Spacing.base,
  },
  metricsRow: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.base,
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  metricCard: {
    flex: 1,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    alignItems: 'center',
  },
  metricValue: {
    ...Typography.h3,
    color: Colors.white,
    marginTop: Spacing.sm,
  },
  metricLabel: {
    ...Typography.caption,
    color: 'rgba(255,255,255,0.75)',
    marginTop: 2,
  },
  chartCard: {
    backgroundColor: Colors.white,
    marginHorizontal: Spacing.base,
    borderRadius: BorderRadius.lg,
    padding: Spacing.base,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 3,
  },
  barChart: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'flex-end',
    height: 180,
    paddingTop: Spacing.lg,
  },
  barItem: {
    alignItems: 'center',
    flex: 1,
  },
  barValue: {
    ...Typography.caption,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  barTrack: {
    width: 32,
    height: 120,
    backgroundColor: Colors.borderLight,
    borderRadius: BorderRadius.sm,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  barFill: {
    width: '100%',
    borderRadius: BorderRadius.sm,
  },
  barLabel: {
    ...Typography.caption,
    color: Colors.textTertiary,
    marginTop: Spacing.xs,
    fontSize: 10,
  },
  gradeCard: {
    backgroundColor: Colors.white,
    marginHorizontal: Spacing.base,
    borderRadius: BorderRadius.lg,
    padding: Spacing.base,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 3,
  },
  gradeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  gradeLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    width: 50,
  },
  gradeDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: Spacing.sm,
  },
  gradeLabel: {
    ...Typography.bodySmall,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  gradeMiddle: {
    flex: 1,
    marginHorizontal: Spacing.md,
  },
  gradeBarTrack: {
    height: 8,
    backgroundColor: Colors.borderLight,
    borderRadius: 4,
    overflow: 'hidden',
  },
  gradeBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  gradeCount: {
    ...Typography.bodySmall,
    fontWeight: '700',
    color: Colors.textPrimary,
    width: 35,
    textAlign: 'right',
  },
  attendanceCard: {
    backgroundColor: Colors.white,
    marginHorizontal: Spacing.base,
    borderRadius: BorderRadius.lg,
    padding: Spacing.base,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'flex-end',
    height: 200,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 3,
  },
  attendanceItem: {
    alignItems: 'center',
    flex: 1,
  },
  attendanceValue: {
    ...Typography.caption,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  attendanceBarTrack: {
    width: 28,
    height: 110,
    backgroundColor: Colors.borderLight,
    borderRadius: BorderRadius.sm,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  attendanceBarFill: {
    width: '100%',
    borderRadius: BorderRadius.sm,
  },
  attendanceDay: {
    ...Typography.caption,
    color: Colors.textTertiary,
    marginTop: Spacing.xs,
  },
  performersCard: {
    backgroundColor: Colors.white,
    marginHorizontal: Spacing.base,
    borderRadius: BorderRadius.lg,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 3,
  },
  performerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.base,
  },
  performerBorder: {
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  rankBadge: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: Colors.surfaceVariant,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.md,
  },
  rankText: {
    ...Typography.bodySmall,
    fontWeight: '700',
    color: Colors.textTertiary,
  },
  performerName: {
    ...Typography.body,
    color: Colors.textPrimary,
    flex: 1,
  },
  performerScore: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  performerScoreText: {
    ...Typography.subtitle,
    color: Colors.success,
    fontWeight: '700',
    marginRight: 4,
  },
  summaryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: Spacing.base,
    gap: Spacing.sm,
  },
  summaryItem: {
    width: (width - Spacing.base * 2 - Spacing.sm) / 2,
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.lg,
    padding: Spacing.base,
    alignItems: 'center',
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 3,
  },
  summaryIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  summaryValue: {
    ...Typography.h3,
    color: Colors.textPrimary,
  },
  summaryLabel: {
    ...Typography.caption,
    color: Colors.textTertiary,
    marginTop: 2,
    textAlign: 'center',
  },
});

export default AnalyticsScreen;
