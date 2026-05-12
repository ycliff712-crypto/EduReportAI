import React from 'react';
import { View, Text, ScrollView, StyleSheet, RefreshControl, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors, Spacing, BorderRadius, Typography } from '../theme';
import { useAPI } from '../services/hooks';
import { getAnalytics } from '../services/api';
import { AnalyticsData } from '../types';

const BAR_COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899', '#06B6D4', '#F97316'];

const AnalyticsScreen = () => {
  const { data, loading, refresh } = useAPI<AnalyticsData>(() => getAnalytics(), []);

  if (loading && !data) {
    return (
      <SafeAreaView style={styles.container}>
        <ActivityIndicator size="large" color={Colors.accent} style={{ marginTop: 100 }} />
      </SafeAreaView>
    );
  }

  const d = data || { subject_performance: [], class_performance: [], grade_frequency: {}, top_performers: [], at_risk_students: [], subject_rankings: [] };
  const maxSubjAvg = Math.max(...d.subject_performance.map(s => s.average), 1);
  const maxClassAvg = Math.max(...d.class_performance.map(c => c.average), 1);
  const gradeEntries = Object.entries(d.grade_frequency).sort();
  const maxGradeCount = Math.max(...Object.values(d.grade_frequency), 1);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView refreshControl={<RefreshControl refreshing={loading} onRefresh={refresh} />} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.title}>Analytics</Text>
          <Text style={styles.subtitle}>Performance insights and statistics</Text>
        </View>

        {d.subject_performance.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Subject Performance</Text>
            {d.subject_performance.map((s, idx) => (
              <View key={s.subject} style={styles.barRow}>
                <Text style={styles.barLabel} numberOfLines={1}>{s.subject}</Text>
                <View style={styles.barTrack}>
                  <View style={[styles.barFill, { width: `${(s.average / maxSubjAvg) * 100}%`, backgroundColor: BAR_COLORS[idx % BAR_COLORS.length] }]} />
                </View>
                <Text style={styles.barValue}>{s.average}%</Text>
              </View>
            ))}
          </View>
        )}

        {d.class_performance.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Class Performance</Text>
            {d.class_performance.map((c, idx) => (
              <View key={c.class_name} style={styles.barRow}>
                <Text style={styles.barLabel}>{c.class_name}</Text>
                <View style={styles.barTrack}>
                  <View style={[styles.barFill, { width: `${(c.average / maxClassAvg) * 100}%`, backgroundColor: BAR_COLORS[idx % BAR_COLORS.length] }]} />
                </View>
                <Text style={styles.barValue}>{c.average}%</Text>
              </View>
            ))}
          </View>
        )}

        {gradeEntries.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Grade Frequency</Text>
            <View style={styles.chartContainer}>
              {gradeEntries.map(([grade, count], idx) => (
                <View key={grade} style={styles.chartBar}>
                  <Text style={styles.chartBarValue}>{count}</Text>
                  <View style={[styles.chartBarFill, { height: Math.max(8, (Number(count) / maxGradeCount) * 120), backgroundColor: BAR_COLORS[idx % BAR_COLORS.length] }]} />
                  <Text style={styles.chartBarLabel}>{grade}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {d.top_performers.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Top Performers</Text>
            {d.top_performers.map((p, idx) => (
              <View key={p.name} style={styles.performerRow}>
                <View style={[styles.rankBadge, idx === 0 && { backgroundColor: '#F59E0B20' }]}>
                  <Text style={[styles.rankText, idx === 0 && { color: '#F59E0B' }]}>#{idx + 1}</Text>
                </View>
                <View style={{ flex: 1, marginLeft: 10 }}>
                  <Text style={styles.performerName}>{p.name}</Text>
                  <Text style={styles.performerClass}>{p.class_name}</Text>
                </View>
                <Text style={styles.performerAvg}>{p.average}%</Text>
              </View>
            ))}
          </View>
        )}

        {d.at_risk_students.length > 0 && (
          <View style={styles.section}>
            <View style={styles.atRiskHeader}>
              <MaterialCommunityIcons name="alert-circle" size={20} color={Colors.danger} />
              <Text style={[styles.sectionTitle, { color: Colors.danger, marginLeft: 8, marginBottom: 0 }]}>At-Risk Students</Text>
            </View>
            {d.at_risk_students.map(s => (
              <View key={s.name} style={styles.atRiskRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.performerName}>{s.name}</Text>
                  <Text style={styles.performerClass}>{s.class_name}</Text>
                </View>
                <View style={styles.atRiskBadge}>
                  <Text style={styles.atRiskText}>{s.average}%</Text>
                </View>
              </View>
            ))}
          </View>
        )}

        {d.subject_rankings.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Subject Rankings</Text>
            <View style={styles.rankingHeader}>
              <Text style={[styles.rankingHeaderText, { width: 30 }]}>#</Text>
              <Text style={[styles.rankingHeaderText, { flex: 2 }]}>Subject</Text>
              <Text style={[styles.rankingHeaderText, { flex: 1 }]}>Avg</Text>
              <Text style={[styles.rankingHeaderText, { flex: 1.5 }]}>Performance</Text>
            </View>
            {d.subject_rankings.map(sr => (
              <View key={sr.subject} style={styles.rankingRow}>
                <Text style={[styles.rankingCell, { width: 30, fontWeight: '600' }]}>{sr.rank}</Text>
                <Text style={[styles.rankingCell, { flex: 2 }]}>{sr.subject}</Text>
                <Text style={[styles.rankingCell, { flex: 1, fontWeight: '600' }]}>{sr.average}%</Text>
                <View style={{ flex: 1.5 }}>
                  <View style={[styles.performanceBadge, { backgroundColor: getPerformanceColor(sr.performance) + '15' }]}>
                    <Text style={[styles.performanceBadgeText, { color: getPerformanceColor(sr.performance) }]}>{sr.performance}</Text>
                  </View>
                </View>
              </View>
            ))}
          </View>
        )}

        {d.subject_performance.length === 0 && d.top_performers.length === 0 && (
          <View style={styles.emptySection}>
            <MaterialCommunityIcons name="chart-bar" size={48} color={Colors.textTertiary} />
            <Text style={styles.emptyTitle}>No Analytics Data</Text>
            <Text style={styles.emptyText}>Enter exam results to see performance analytics</Text>
          </View>
        )}
        <View style={{ height: 30 }} />
      </ScrollView>
    </SafeAreaView>
  );
};

function getPerformanceColor(perf: string): string {
  switch (perf) {
    case 'Excellent': return '#10B981';
    case 'Good': return '#3B82F6';
    case 'Average': return '#F59E0B';
    default: return '#EF4444';
  }
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { padding: Spacing.base },
  title: { ...Typography.h2, color: Colors.textPrimary },
  subtitle: { ...Typography.bodySmall, color: Colors.textSecondary, marginTop: 2 },
  section: { backgroundColor: Colors.white, borderRadius: BorderRadius.lg, marginHorizontal: Spacing.base, marginBottom: 12, padding: Spacing.base },
  sectionTitle: { ...Typography.h4, color: Colors.textPrimary, marginBottom: 12 },
  barRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  barLabel: { ...Typography.caption, color: Colors.textSecondary, width: 80 },
  barTrack: { flex: 1, height: 10, backgroundColor: Colors.borderLight, borderRadius: 5, marginHorizontal: 8 },
  barFill: { height: 10, borderRadius: 5 },
  barValue: { ...Typography.caption, color: Colors.textPrimary, fontWeight: '600', width: 40, textAlign: 'right' },
  chartContainer: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-around', paddingTop: 10 },
  chartBar: { alignItems: 'center' },
  chartBarValue: { ...Typography.caption, color: Colors.textSecondary, marginBottom: 4 },
  chartBarFill: { width: 28, borderRadius: 4 },
  chartBarLabel: { ...Typography.caption, color: Colors.textSecondary, marginTop: 4, fontWeight: '600' },
  performerRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: Colors.borderLight },
  rankBadge: { width: 32, height: 32, borderRadius: 8, backgroundColor: Colors.accent + '15', justifyContent: 'center', alignItems: 'center' },
  rankText: { ...Typography.caption, color: Colors.accent, fontWeight: '700' },
  performerName: { ...Typography.subtitle, color: Colors.textPrimary, fontSize: 14 },
  performerClass: { ...Typography.caption, color: Colors.textTertiary },
  performerAvg: { ...Typography.subtitle, color: Colors.accent, fontWeight: '600' },
  atRiskHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  atRiskRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: Colors.borderLight },
  atRiskBadge: { backgroundColor: Colors.dangerLight, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6 },
  atRiskText: { ...Typography.caption, color: Colors.danger, fontWeight: '700' },
  rankingHeader: { flexDirection: 'row', paddingBottom: 8, borderBottomWidth: 1, borderBottomColor: Colors.border },
  rankingHeaderText: { ...Typography.caption, color: Colors.textSecondary, fontWeight: '600' },
  rankingRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: Colors.borderLight },
  rankingCell: { ...Typography.bodySmall, color: Colors.textPrimary },
  performanceBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6, alignSelf: 'flex-start' },
  performanceBadgeText: { ...Typography.caption, fontWeight: '600', fontSize: 11 },
  emptySection: { alignItems: 'center', paddingVertical: 60 },
  emptyTitle: { ...Typography.h4, color: Colors.textSecondary, marginTop: 12 },
  emptyText: { ...Typography.bodySmall, color: Colors.textTertiary, marginTop: 4 },
});

export default AnalyticsScreen;
