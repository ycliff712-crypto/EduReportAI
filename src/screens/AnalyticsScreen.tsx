import React from 'react';
import { View, Text, ScrollView, StyleSheet, RefreshControl, ActivityIndicator, Dimensions } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors } from '../theme';
import { useAPI } from '../services/hooks';
import { getAnalytics, getDashboard } from '../services/api';
import { AnalyticsData, DashboardData } from '../types';
import AppHeader from '../components/AppHeader';
import ExportMenu from '../components/ExportMenu';

const { width } = Dimensions.get('window');
const BAR_COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899', '#06B6D4', '#F97316'];

const AnalyticsScreen = () => {
  const { data, loading, refresh } = useAPI<AnalyticsData>(() => getAnalytics(), []);
  const { data: dashboard } = useAPI<DashboardData>(() => getDashboard(), []);

  if (loading && !data) {
    return (
      <View style={styles.container}>
        <AppHeader />
        <ActivityIndicator size="large" color={Colors.accent} style={{ marginTop: 100 }} />
      </View>
    );
  }

  const d = data || { subject_performance: [], class_performance: [], grade_frequency: {}, top_performers: [], at_risk_students: [], subject_rankings: [] };
  const db = dashboard || { total_students: 0, average_score: 0, pass_rate: 0, total_results: 0, male_count: 0, female_count: 0, total_classes: 0, students_by_class: [], recent_exams: [] };
  const maxSubjAvg = Math.max(...d.subject_performance.map(s => s.average), 1);
  const maxClassAvg = Math.max(...d.class_performance.map(c => c.average), 1);
  const gradeEntries = Object.entries(d.grade_frequency).sort();
  const maxGradeCount = Math.max(...Object.values(d.grade_frequency).map(Number), 1);

  return (
    <View style={styles.container}>
      <AppHeader onRefresh={refresh} />
      <ScrollView refreshControl={<RefreshControl refreshing={loading} onRefresh={refresh} />} showsVerticalScrollIndicator={false}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, marginTop: 16 }}>
          <Text style={styles.pageTitle}>Analytics</Text>
          <ExportMenu resource="results" />
        </View>

        <View style={styles.statsRow}>
          <View style={[styles.statCard, { borderTopColor: Colors.accent }]}>
            <MaterialCommunityIcons name="account-group" size={20} color={Colors.accent} />
            <Text style={styles.statValue}>{db.total_students}</Text>
            <Text style={styles.statLabel}>Students</Text>
          </View>
          <View style={[styles.statCard, { borderTopColor: Colors.success }]}>
            <MaterialCommunityIcons name="trending-up" size={20} color={Colors.success} />
            <Text style={styles.statValue}>{db.average_score.toFixed(0)}%</Text>
            <Text style={styles.statLabel}>Avg Score</Text>
          </View>
          <View style={[styles.statCard, { borderTopColor: Colors.warning }]}>
            <MaterialCommunityIcons name="check-decagram" size={20} color={Colors.warning} />
            <Text style={styles.statValue}>{db.pass_rate.toFixed(0)}%</Text>
            <Text style={styles.statLabel}>Pass Rate</Text>
          </View>
          <View style={[styles.statCard, { borderTopColor: '#8B5CF6' }]}>
            <MaterialCommunityIcons name="file-document" size={20} color="#8B5CF6" />
            <Text style={styles.statValue}>{db.total_results}</Text>
            <Text style={styles.statLabel}>Results</Text>
          </View>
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
                <Text style={styles.barValue}>{s.average.toFixed(1)}%</Text>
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
                <Text style={styles.barValue}>{c.average.toFixed(1)}%</Text>
              </View>
            ))}
          </View>
        )}

        {gradeEntries.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Grade Distribution</Text>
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
                <View style={[styles.rankBadge, idx === 0 && { backgroundColor: '#FEF3C7' }, idx === 1 && { backgroundColor: '#E5E7EB' }, idx === 2 && { backgroundColor: '#FED7AA' }]}>
                  <Text style={[styles.rankText, idx === 0 && { color: '#F59E0B' }, idx === 1 && { color: '#6B7280' }, idx === 2 && { color: '#EA580C' }]}>#{idx + 1}</Text>
                </View>
                <View style={{ flex: 1, marginLeft: 10 }}>
                  <Text style={styles.performerName}>{p.name}</Text>
                  <Text style={styles.performerClass}>{p.class_name}</Text>
                </View>
                <View style={styles.avgBadge}>
                  <Text style={styles.avgText}>{p.average.toFixed(1)}%</Text>
                </View>
              </View>
            ))}
          </View>
        )}

        {d.at_risk_students.length > 0 && (
          <View style={styles.section}>
            <View style={styles.atRiskHeader}>
              <MaterialCommunityIcons name="alert-circle" size={18} color={Colors.danger} />
              <Text style={[styles.sectionTitle, { color: Colors.danger, marginLeft: 8, marginBottom: 0 }]}>At-Risk Students</Text>
            </View>
            {d.at_risk_students.map(s => (
              <View key={s.name} style={styles.atRiskRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.performerName}>{s.name}</Text>
                  <Text style={styles.performerClass}>{s.class_name}</Text>
                </View>
                <View style={styles.atRiskBadge}>
                  <Text style={styles.atRiskBadgeText}>{s.average.toFixed(1)}%</Text>
                </View>
              </View>
            ))}
          </View>
        )}

        {d.subject_rankings.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Subject Rankings</Text>
            <View style={styles.rankingHeader}>
              <Text style={[styles.rankingCell, { width: 30, fontWeight: '600' }]}>#</Text>
              <Text style={[styles.rankingCell, { flex: 2, fontWeight: '600' }]}>Subject</Text>
              <Text style={[styles.rankingCell, { flex: 1, fontWeight: '600' }]}>Avg</Text>
              <Text style={[styles.rankingCell, { flex: 1.5, fontWeight: '600' }]}>Level</Text>
            </View>
            {d.subject_rankings.map(sr => (
              <View key={sr.subject} style={styles.rankingRow}>
                <Text style={[styles.rankingCell, { width: 30, fontWeight: '600' }]}>{sr.rank}</Text>
                <Text style={[styles.rankingCell, { flex: 2 }]} numberOfLines={1}>{sr.subject}</Text>
                <Text style={[styles.rankingCell, { flex: 1, fontWeight: '600' }]}>{sr.average.toFixed(1)}%</Text>
                <View style={{ flex: 1.5 }}>
                  <View style={[styles.perfBadge, { backgroundColor: getPerformanceColor(sr.performance) + '15' }]}>
                    <Text style={[styles.perfBadgeText, { color: getPerformanceColor(sr.performance) }]}>{sr.performance}</Text>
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
    </View>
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

const cardW = (width - 52) / 4;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F1F5F9' },
  pageTitle: { fontSize: 20, fontWeight: '700', color: Colors.textPrimary },
  statsRow: { flexDirection: 'row', paddingHorizontal: 8, marginBottom: 4, justifyContent: 'space-between' },
  statCard: { width: cardW, backgroundColor: Colors.white, borderRadius: 10, padding: 10, alignItems: 'center', borderTopWidth: 3, elevation: 1, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 3 },
  statValue: { fontSize: 18, fontWeight: '800', color: Colors.textPrimary, marginTop: 4 },
  statLabel: { fontSize: 10, color: Colors.textSecondary, marginTop: 2 },
  section: { backgroundColor: Colors.white, borderRadius: 12, marginHorizontal: 12, marginBottom: 12, padding: 16, elevation: 1, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 3 },
  sectionTitle: { fontSize: 15, fontWeight: '700', color: Colors.textPrimary, marginBottom: 12 },
  barRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  barLabel: { fontSize: 11, color: Colors.textSecondary, width: 80 },
  barTrack: { flex: 1, height: 10, backgroundColor: '#E2E8F0', borderRadius: 5, marginHorizontal: 8 },
  barFill: { height: 10, borderRadius: 5 },
  barValue: { fontSize: 12, color: Colors.textPrimary, fontWeight: '600', width: 42, textAlign: 'right' },
  chartContainer: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-around', paddingTop: 10 },
  chartBar: { alignItems: 'center' },
  chartBarValue: { fontSize: 10, color: Colors.textSecondary, marginBottom: 4 },
  chartBarFill: { width: 28, borderRadius: 4 },
  chartBarLabel: { fontSize: 10, color: Colors.textSecondary, marginTop: 4, fontWeight: '600' },
  performerRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
  rankBadge: { width: 32, height: 32, borderRadius: 8, backgroundColor: Colors.accent + '15', justifyContent: 'center', alignItems: 'center' },
  rankText: { fontSize: 12, color: Colors.accent, fontWeight: '700' },
  performerName: { fontSize: 14, fontWeight: '600', color: Colors.textPrimary },
  performerClass: { fontSize: 11, color: Colors.textTertiary },
  avgBadge: { backgroundColor: '#D1FAE5', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  avgText: { fontSize: 12, fontWeight: '600', color: Colors.success },
  atRiskHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  atRiskRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#FEE2E2' },
  atRiskBadge: { backgroundColor: '#FEE2E2', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  atRiskBadgeText: { fontSize: 12, fontWeight: '600', color: Colors.danger },
  rankingHeader: { flexDirection: 'row', backgroundColor: '#F8FAFC', borderRadius: 8, padding: 8, marginBottom: 4 },
  rankingRow: { flexDirection: 'row', paddingVertical: 8, paddingHorizontal: 8, borderBottomWidth: 1, borderBottomColor: '#F1F5F9', alignItems: 'center' },
  rankingCell: { fontSize: 12, color: Colors.textPrimary },
  perfBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6, alignSelf: 'flex-start' },
  perfBadgeText: { fontSize: 11, fontWeight: '600' },
  emptySection: { alignItems: 'center', paddingVertical: 60 },
  emptyTitle: { fontSize: 16, fontWeight: '600', color: Colors.textSecondary, marginTop: 12 },
  emptyText: { fontSize: 13, color: Colors.textTertiary, marginTop: 4 },
});

export default AnalyticsScreen;
