import React from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, RefreshControl, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors, Spacing, BorderRadius, Typography } from '../theme';
import { useAuth } from '../context/AuthContext';
import { useAPI } from '../services/hooks';
import { getDashboard } from '../services/api';
import { DashboardData } from '../types';

const DashboardScreen = ({ navigation }: any) => {
  const { user } = useAuth();
  const { data, loading, refresh } = useAPI<DashboardData>(() => getDashboard(), []);

  if (loading && !data) {
    return (
      <SafeAreaView style={styles.container}>
        <ActivityIndicator size="large" color={Colors.accent} style={{ marginTop: 100 }} />
      </SafeAreaView>
    );
  }

  const d = data || { total_students: 0, male_count: 0, female_count: 0, total_classes: 0, average_score: 0, pass_rate: 0, total_results: 0, students_by_class: [], recent_exams: [] };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView refreshControl={<RefreshControl refreshing={loading} onRefresh={refresh} />} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View>
            <Text style={styles.schoolName}>{user?.school || 'Smart School'}</Text>
            <Text style={styles.title}>School Dashboard</Text>
            <Text style={styles.subtitle}>AI-powered intelligence for your school</Text>
          </View>
          <TouchableOpacity style={styles.generateBtn} onPress={() => navigation.navigate('Reports')}>
            <MaterialCommunityIcons name="creation" size={16} color={Colors.white} />
            <Text style={styles.generateBtnText}>Generate AI Reports</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.statsGrid}>
          <View style={[styles.statCard, { borderBottomColor: Colors.accent }]}>
            <View style={styles.statHeader}>
              <Text style={styles.statLabel}>Total Students</Text>
              <View style={[styles.statIcon, { backgroundColor: Colors.accent + '20' }]}>
                <MaterialCommunityIcons name="account-group" size={20} color={Colors.accent} />
              </View>
            </View>
            <Text style={styles.statValue}>{d.total_students}</Text>
            <Text style={styles.statSub}>{d.male_count} male · {d.female_count} female</Text>
          </View>
          <View style={[styles.statCard, { borderBottomColor: Colors.success }]}>
            <View style={styles.statHeader}>
              <Text style={styles.statLabel}>Average Score</Text>
              <View style={[styles.statIcon, { backgroundColor: Colors.success + '20' }]}>
                <MaterialCommunityIcons name="trending-up" size={20} color={Colors.success} />
              </View>
            </View>
            <Text style={styles.statValue}>{d.average_score}%</Text>
            <Text style={styles.statSub}>Across all subjects</Text>
          </View>
          <View style={[styles.statCard, { borderBottomColor: Colors.warning }]}>
            <View style={styles.statHeader}>
              <Text style={styles.statLabel}>Pass Rate</Text>
              <View style={[styles.statIcon, { backgroundColor: Colors.warning + '20' }]}>
                <MaterialCommunityIcons name="check-decagram" size={20} color={Colors.warning} />
              </View>
            </View>
            <Text style={styles.statValue}>{d.pass_rate}%</Text>
            <Text style={styles.statSub}>Students scoring ≥50%</Text>
          </View>
          <View style={[styles.statCard, { borderBottomColor: '#8B5CF6' }]}>
            <View style={styles.statHeader}>
              <Text style={styles.statLabel}>Results Recorded</Text>
              <View style={[styles.statIcon, { backgroundColor: '#8B5CF620' }]}>
                <MaterialCommunityIcons name="file-document" size={20} color="#8B5CF6" />
              </View>
            </View>
            <Text style={styles.statValue}>{d.total_results}</Text>
            <Text style={styles.statSub}>Total entries</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          {[
            { icon: 'account-plus' as const, title: 'Add Student', sub: 'Enroll a new student', tab: 'Students' },
            { icon: 'book-plus' as const, title: 'Add Subject', sub: 'Create a new subject', screen: 'Subjects' },
            { icon: 'clipboard-plus' as const, title: 'Create Exam', sub: 'Set up exam period', tab: 'Exams' },
            { icon: 'file-edit' as const, title: 'Enter Results', sub: 'Record scores', screen: 'Results' },
            { icon: 'chart-line' as const, title: 'View Analytics', sub: 'Performance insights', screen: 'Analytics' },
          ].map((item) => (
            <TouchableOpacity key={item.title} style={styles.quickAction} onPress={() => {
              if (item.tab) navigation.navigate(item.tab);
              else navigation.navigate('More', { screen: item.screen });
            }}>
              <View style={[styles.quickActionIcon, { backgroundColor: Colors.accent + '15' }]}>
                <MaterialCommunityIcons name={item.icon} size={22} color={Colors.accent} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.quickActionTitle}>{item.title}</Text>
                <Text style={styles.quickActionSub}>{item.sub}</Text>
              </View>
              <MaterialCommunityIcons name="chevron-right" size={22} color={Colors.textTertiary} />
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Students by Class</Text>
          {d.students_by_class.length === 0 ? (
            <Text style={styles.emptyText}>No students enrolled yet</Text>
          ) : (
            d.students_by_class.map((c) => (
              <View key={c.class_name} style={styles.classRow}>
                <Text style={styles.className}>{c.class_name}</Text>
                <View style={{ flex: 1, marginHorizontal: 12 }}>
                  <View style={styles.progressBar}>
                    <View style={[styles.progressFill, { width: `${Math.min(100, (c.count / d.total_students) * 100)}%` }]} />
                  </View>
                </View>
                <Text style={styles.classCount}>{c.count} students</Text>
              </View>
            ))
          )}
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent Exams</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Exams')}>
              <Text style={styles.viewAll}>View all →</Text>
            </TouchableOpacity>
          </View>
          {d.recent_exams.length === 0 ? (
            <Text style={styles.emptyText}>No exams created yet</Text>
          ) : (
            d.recent_exams.map((e) => (
              <View key={e.id} style={styles.examRow}>
                <Text style={styles.examName}>{e.name}</Text>
                <Text style={styles.examSub}>{e.class_name} · {e.academic_year}</Text>
              </View>
            ))
          )}
        </View>

        <TouchableOpacity style={styles.aiCard} onPress={() => navigation.navigate('Reports')}>
          <View style={styles.aiCardInner}>
            <MaterialCommunityIcons name="creation" size={28} color={Colors.accent} />
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={styles.aiCardTitle}>AI Report Intelligence</Text>
              <Text style={styles.aiCardSub}>Generate comprehensive AI-powered insights from your exam results</Text>
            </View>
            <TouchableOpacity style={styles.aiCardBtn} onPress={() => navigation.navigate('Reports')}>
              <Text style={styles.aiCardBtnText}>Generate Reports</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>

        <View style={{ height: 30 }} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { padding: Spacing.base, paddingTop: Spacing.lg },
  schoolName: { ...Typography.caption, color: Colors.textTertiary, marginBottom: 2 },
  title: { ...Typography.h2, color: Colors.textPrimary },
  subtitle: { ...Typography.bodySmall, color: Colors.textSecondary, marginTop: 2 },
  generateBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.accent, paddingHorizontal: 14, paddingVertical: 8, borderRadius: BorderRadius.md, marginTop: 12, alignSelf: 'flex-start' },
  generateBtnText: { ...Typography.caption, color: Colors.white, fontWeight: '600', marginLeft: 6 },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: Spacing.base },
  statCard: { width: '48%', backgroundColor: Colors.white, borderRadius: BorderRadius.lg, padding: 14, marginBottom: 10, marginRight: '4%', borderBottomWidth: 3 },
  statHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  statLabel: { ...Typography.caption, color: Colors.textSecondary },
  statIcon: { width: 36, height: 36, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  statValue: { ...Typography.h2, color: Colors.textPrimary },
  statSub: { ...Typography.caption, color: Colors.textTertiary, marginTop: 2 },
  section: { backgroundColor: Colors.white, borderRadius: BorderRadius.lg, margin: Spacing.base, marginTop: 0, padding: Spacing.base },
  sectionTitle: { ...Typography.h4, color: Colors.textPrimary, marginBottom: 12 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  viewAll: { ...Typography.bodySmall, color: Colors.accent, fontWeight: '600' },
  quickAction: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: Colors.borderLight },
  quickActionIcon: { width: 40, height: 40, borderRadius: 10, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  quickActionTitle: { ...Typography.subtitle, color: Colors.textPrimary },
  quickActionSub: { ...Typography.caption, color: Colors.textSecondary },
  classRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10 },
  className: { ...Typography.subtitle, color: Colors.textPrimary, width: 60 },
  classCount: { ...Typography.bodySmall, color: Colors.textSecondary },
  progressBar: { height: 8, backgroundColor: Colors.borderLight, borderRadius: 4 },
  progressFill: { height: 8, backgroundColor: Colors.accent, borderRadius: 4 },
  examRow: { paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: Colors.borderLight },
  examName: { ...Typography.subtitle, color: Colors.textPrimary },
  examSub: { ...Typography.caption, color: Colors.textSecondary, marginTop: 2 },
  emptyText: { ...Typography.body, color: Colors.textTertiary, textAlign: 'center', paddingVertical: 20 },
  aiCard: { backgroundColor: Colors.white, borderRadius: BorderRadius.lg, margin: Spacing.base, marginTop: 0, padding: Spacing.base, borderWidth: 1, borderColor: Colors.accent + '30' },
  aiCardInner: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap' },
  aiCardTitle: { ...Typography.h4, color: Colors.textPrimary },
  aiCardSub: { ...Typography.caption, color: Colors.textSecondary, marginTop: 2 },
  aiCardBtn: { backgroundColor: Colors.accent, paddingHorizontal: 16, paddingVertical: 8, borderRadius: BorderRadius.md, marginTop: 10 },
  aiCardBtnText: { ...Typography.caption, color: Colors.white, fontWeight: '600' },
});

export default DashboardScreen;
