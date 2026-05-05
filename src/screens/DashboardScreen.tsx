import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { Colors, Typography, Spacing, BorderRadius, Gradients } from '../theme';
import { StatsCard, SectionHeader, Avatar } from '../components';
import { dashboardStats, recentActivities, performanceData } from '../utils/mockData';
import { useAuth } from '../context/AuthContext';

const { width } = Dimensions.get('window');

const DashboardScreen: React.FC = () => {
  const { user } = useAuth();

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <LinearGradient
        colors={['#0F2440', '#1B3A5C']}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <View style={styles.headerLeft}>
            <Text style={styles.greeting}>Good Morning,</Text>
            <Text style={styles.userName}>{user?.name || 'Admin'}</Text>
            <Text style={styles.schoolName}>{user?.school || 'Smart School'}</Text>
          </View>
          <TouchableOpacity style={styles.notificationBtn}>
            <MaterialCommunityIcons name="bell-outline" size={24} color={Colors.white} />
            <View style={styles.notificationBadge}>
              <Text style={styles.notificationCount}>3</Text>
            </View>
          </TouchableOpacity>
        </View>
      </LinearGradient>

      <ScrollView
        style={styles.content}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Stats Cards Row 1 */}
        <View style={styles.statsRow}>
          <StatsCard
            title="Total Students"
            value={dashboardStats.totalStudents.toLocaleString()}
            icon="account-group"
            color={Colors.accent}
            gradient={Gradients.accent}
            trend={{ value: 12, positive: true }}
          />
          <StatsCard
            title="Subjects"
            value={dashboardStats.totalSubjects}
            icon="book-multiple"
            color={Colors.success}
            trend={{ value: 3, positive: true }}
          />
        </View>

        {/* Stats Cards Row 2 */}
        <View style={styles.statsRow}>
          <StatsCard
            title="Avg Score"
            value={dashboardStats.averageScore}
            icon="chart-arc"
            color="#8B5CF6"
            suffix="%"
            trend={{ value: 5.2, positive: true }}
          />
          <StatsCard
            title="Attendance"
            value={dashboardStats.attendanceRate}
            icon="calendar-check"
            color={Colors.success}
            suffix="%"
            trend={{ value: 2.1, positive: true }}
          />
        </View>

        {/* Quick Actions */}
        <SectionHeader title="Quick Actions" />
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.quickActionsContainer}
        >
          {[
            { icon: 'account-plus', label: 'Add Student', color: '#3B82F6' },
            { icon: 'clipboard-plus', label: 'New Exam', color: '#10B981' },
            { icon: 'file-chart', label: 'Generate Report', color: '#8B5CF6' },
            { icon: 'chart-bar', label: 'View Analytics', color: '#F59E0B' },
            { icon: 'cog', label: 'Settings', color: '#6366F1' },
          ].map((action, index) => (
            <TouchableOpacity key={index} style={styles.quickAction} activeOpacity={0.7}>
              <View style={[styles.quickActionIcon, { backgroundColor: action.color + '15' }]}>
                <MaterialCommunityIcons
                  name={action.icon as keyof typeof MaterialCommunityIcons.glyphMap}
                  size={24}
                  color={action.color}
                />
              </View>
              <Text style={styles.quickActionLabel}>{action.label}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Performance Overview */}
        <SectionHeader title="Subject Performance" actionLabel="See All" onAction={() => {}} />
        <View style={styles.performanceCard}>
          {performanceData.map((item, index) => (
            <View key={index} style={styles.performanceItem}>
              <View style={styles.performanceBar}>
                <View
                  style={[
                    styles.performanceFill,
                    {
                      height: `${item.value}%`,
                      backgroundColor: item.color,
                    },
                  ]}
                />
              </View>
              <Text style={styles.performanceValue}>{item.value}%</Text>
              <Text style={styles.performanceLabel}>{item.label}</Text>
            </View>
          ))}
        </View>

        {/* Pass Rate Card */}
        <View style={styles.passRateCard}>
          <LinearGradient
            colors={Gradients.success}
            style={styles.passRateGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
          >
            <View style={styles.passRateLeft}>
              <Text style={styles.passRateLabel}>Overall Pass Rate</Text>
              <Text style={styles.passRateValue}>{dashboardStats.passRate}%</Text>
              <Text style={styles.passRateSubtext}>{dashboardStats.totalExams} exams completed</Text>
            </View>
            <View style={styles.passRateIcon}>
              <MaterialCommunityIcons name="trophy" size={48} color="rgba(255,255,255,0.3)" />
            </View>
          </LinearGradient>
        </View>

        {/* Recent Activity */}
        <SectionHeader title="Recent Activity" actionLabel="View All" onAction={() => {}} />
        <View style={styles.activityCard}>
          {recentActivities.map((activity, index) => (
            <View
              key={activity.id}
              style={[
                styles.activityItem,
                index < recentActivities.length - 1 && styles.activityItemBorder,
              ]}
            >
              <View style={styles.activityIconContainer}>
                <MaterialCommunityIcons
                  name={activity.icon as keyof typeof MaterialCommunityIcons.glyphMap}
                  size={20}
                  color={Colors.accent}
                />
              </View>
              <View style={styles.activityContent}>
                <Text style={styles.activityTitle}>{activity.title}</Text>
                <Text style={styles.activityTime}>{activity.time}</Text>
              </View>
              <MaterialCommunityIcons name="chevron-right" size={20} color={Colors.textTertiary} />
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
    paddingTop: 56,
    paddingBottom: Spacing.xl,
    paddingHorizontal: Spacing.lg,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  headerLeft: {
    flex: 1,
  },
  greeting: {
    ...Typography.bodySmall,
    color: 'rgba(255,255,255,0.7)',
    marginBottom: 2,
  },
  userName: {
    ...Typography.h2,
    color: Colors.white,
    marginBottom: 2,
  },
  schoolName: {
    ...Typography.caption,
    color: 'rgba(255,255,255,0.6)',
  },
  notificationBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.12)',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 4,
  },
  notificationBadge: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: Colors.danger,
    justifyContent: 'center',
    alignItems: 'center',
  },
  notificationCount: {
    fontSize: 10,
    fontWeight: '700',
    color: Colors.white,
  },
  content: {
    flex: 1,
    marginTop: -12,
  },
  scrollContent: {
    paddingTop: Spacing.lg,
  },
  statsRow: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.md,
    marginBottom: Spacing.md,
  },
  quickActionsContainer: {
    paddingHorizontal: Spacing.base,
    gap: Spacing.md,
  },
  quickAction: {
    alignItems: 'center',
    width: 72,
  },
  quickActionIcon: {
    width: 52,
    height: 52,
    borderRadius: BorderRadius.lg,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  quickActionLabel: {
    ...Typography.caption,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  performanceCard: {
    flexDirection: 'row',
    backgroundColor: Colors.white,
    marginHorizontal: Spacing.base,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    justifyContent: 'space-around',
    alignItems: 'flex-end',
    height: 200,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 3,
  },
  performanceItem: {
    alignItems: 'center',
    flex: 1,
  },
  performanceBar: {
    width: 28,
    height: 100,
    backgroundColor: Colors.borderLight,
    borderRadius: BorderRadius.sm,
    justifyContent: 'flex-end',
    overflow: 'hidden',
    marginBottom: Spacing.sm,
  },
  performanceFill: {
    width: '100%',
    borderRadius: BorderRadius.sm,
  },
  performanceValue: {
    ...Typography.caption,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: 2,
  },
  performanceLabel: {
    ...Typography.caption,
    color: Colors.textTertiary,
    fontSize: 10,
  },
  passRateCard: {
    marginHorizontal: Spacing.base,
    borderRadius: BorderRadius.lg,
    overflow: 'hidden',
    marginTop: Spacing.base,
    shadowColor: Colors.shadowDark,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 12,
    elevation: 5,
  },
  passRateGradient: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Spacing.lg,
  },
  passRateLeft: {
    flex: 1,
  },
  passRateLabel: {
    ...Typography.bodySmall,
    color: 'rgba(255,255,255,0.8)',
    marginBottom: 4,
  },
  passRateValue: {
    fontSize: 36,
    fontWeight: '700',
    color: Colors.white,
    marginBottom: 4,
  },
  passRateSubtext: {
    ...Typography.caption,
    color: 'rgba(255,255,255,0.7)',
  },
  passRateIcon: {
    marginLeft: Spacing.base,
  },
  activityCard: {
    backgroundColor: Colors.white,
    marginHorizontal: Spacing.base,
    borderRadius: BorderRadius.lg,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 3,
  },
  activityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.base,
  },
  activityItemBorder: {
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  activityIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: Colors.accent + '10',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.md,
  },
  activityContent: {
    flex: 1,
  },
  activityTitle: {
    ...Typography.bodySmall,
    color: Colors.textPrimary,
    fontWeight: '500',
    marginBottom: 2,
  },
  activityTime: {
    ...Typography.caption,
    color: Colors.textTertiary,
  },
});

export default DashboardScreen;
