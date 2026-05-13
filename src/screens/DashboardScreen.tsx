import React from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, RefreshControl, ActivityIndicator, Dimensions } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors, Spacing, BorderRadius, Typography } from '../theme';
import { useAuth } from '../context/AuthContext';
import { useAPI } from '../services/hooks';
import { getDashboard } from '../services/api';
import { DashboardData } from '../types';
import AppHeader from '../components/AppHeader';

const { width } = Dimensions.get('window');

const DashboardScreen = ({ navigation }: any) => {
  const { user } = useAuth();
  const { data, loading, refresh } = useAPI<DashboardData>(() => getDashboard(), []);

  if (loading && !data) {
    return (
      <View style={styles.container}>
        <AppHeader />
        <ActivityIndicator size="large" color={Colors.accent} style={{ marginTop: 100 }} />
      </View>
    );
  }

  const d = data || { total_students: 0, male_count: 0, female_count: 0, total_classes: 0, average_score: 0, pass_rate: 0, total_results: 0, students_by_class: [], recent_exams: [] };

  return (
    <View style={styles.container}>
      <AppHeader onRefresh={refresh} />
      <ScrollView refreshControl={<RefreshControl refreshing={loading} onRefresh={refresh} />} showsVerticalScrollIndicator={false} style={{ flex: 1 }}>
        <View style={styles.titleRow}>
          <Text style={styles.pageTitle}>School Dashboard</Text>
          <TouchableOpacity style={styles.generateBtn} onPress={() => navigation.navigate('Reports')}>
            <MaterialCommunityIcons name="creation" size={14} color={Colors.white} />
            <Text style={styles.generateBtnText}>Generate AI Reports</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.statsGrid}>
          <View style={[styles.statCard, { borderLeftColor: Colors.accent }]}>
            <View style={styles.statHeader}>
              <Text style={styles.statLabel}>Total Students</Text>
              <View style={[styles.statIcon, { backgroundColor: Colors.accent + '15' }]}>
                <MaterialCommunityIcons name="account-group" size={18} color={Colors.accent} />
              </View>
            </View>
            <Text style={styles.statValue}>{d.total_students}</Text>
            <Text style={styles.statSub}>{d.male_count} male · {d.female_count} female</Text>
          </View>
          <View style={[styles.statCard, { borderLeftColor: Colors.success }]}>
            <View style={styles.statHeader}>
              <Text style={styles.statLabel}>Average Score</Text>
              <View style={[styles.statIcon, { backgroundColor: Colors.success + '15' }]}>
                <MaterialCommunityIcons name="trending-up" size={18} color={Colors.success} />
              </View>
            </View>
            <Text style={styles.statValue}>{d.average_score.toFixed(1)}%</Text>
            <Text style={styles.statSub}>Across all subjects</Text>
          </View>
          <View style={[styles.statCard, { borderLeftColor: Colors.warning }]}>
            <View style={styles.statHeader}>
              <Text style={styles.statLabel}>Pass Rate</Text>
              <View style={[styles.statIcon, { backgroundColor: Colors.warning + '15' }]}>
                <MaterialCommunityIcons name="check-decagram" size={18} color={Colors.warning} />
              </View>
            </View>
            <Text style={styles.statValue}>{d.pass_rate.toFixed(1)}%</Text>
            <Text style={styles.statSub}>Students scoring ≥50%</Text>
          </View>
          <View style={[styles.statCard, { borderLeftColor: '#8B5CF6' }]}>
            <View style={styles.statHeader}>
              <Text style={styles.statLabel}>Results Recorded</Text>
              <View style={[styles.statIcon, { backgroundColor: '#8B5CF620' }]}>
                <MaterialCommunityIcons name="file-document" size={18} color="#8B5CF6" />
              </View>
            </View>
            <Text style={styles.statValue}>{d.total_results}</Text>
            <Text style={styles.statSub}>Total entries</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.quickGrid}>
            {[
              { icon: 'account-plus', title: 'Add Student', sub: 'Enroll new student', route: 'Students', color: Colors.accent },
              { icon: 'book-plus', title: 'Add Subject', sub: 'Create subject', route: 'Subjects', color: Colors.success },
              { icon: 'clipboard-plus', title: 'Create Exam', sub: 'Set up exam', route: 'Exams', color: Colors.warning },
              { icon: 'file-edit', title: 'Enter Results', sub: 'Record scores', route: 'Results', color: '#8B5CF6' },
              { icon: 'chart-line', title: 'View Analytics', sub: 'Performance insights', route: 'Analytics', color: '#EC4899' },
            ].map((item) => (
              <TouchableOpacity key={item.title} style={styles.quickCard} onPress={() => navigation.navigate(item.route)}>
                <View style={[styles.quickIcon, { backgroundColor: item.color + '15' }]}>
                  <MaterialCommunityIcons name={item.icon as keyof typeof MaterialCommunityIcons.glyphMap} size={22} color={item.color} />
                </View>
                <Text style={styles.quickTitle}>{item.title}</Text>
                <Text style={styles.quickSub}>{item.sub}</Text>
              </TouchableOpacity>
            ))}
          </View>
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
                    <View style={[styles.progressFill, { width: `${Math.min(100, (c.count / Math.max(d.total_students, 1)) * 100)}%` }]} />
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
                <View style={styles.examIcon}>
                  <MaterialCommunityIcons name="clipboard-text" size={18} color={Colors.accent} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.examName}>{e.name}</Text>
                  <Text style={styles.examSub}>{e.class_name} · {e.academic_year}</Text>
                </View>
              </View>
            ))
          )}
        </View>

        <TouchableOpacity style={styles.aiCard} onPress={() => navigation.navigate('Reports')}>
          <View style={styles.aiCardContent}>
            <View style={styles.aiIconCircle}>
              <MaterialCommunityIcons name="creation" size={24} color={Colors.white} />
            </View>
            <View style={{ flex: 1, marginLeft: 14 }}>
              <Text style={styles.aiCardTitle}>AI Report Intelligence</Text>
              <Text style={styles.aiCardSub}>Generate comprehensive AI-powered insights from your exam results</Text>
            </View>
          </View>
          <TouchableOpacity style={styles.aiCardBtn} onPress={() => navigation.navigate('Reports')}>
            <Text style={styles.aiCardBtnText}>Generate Reports →</Text>
          </TouchableOpacity>
        </TouchableOpacity>

        <View style={{ height: 30 }} />
      </ScrollView>
    </View>
  );
};

const cardW = (width - 48) / 2;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F1F5F9' },
  titleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingTop: 14, paddingBottom: 8 },
  pageTitle: { fontSize: 20, fontWeight: '700', color: Colors.textPrimary },
  generateBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.accent, paddingHorizontal: 12, paddingVertical: 7, borderRadius: 8 },
  generateBtnText: { color: Colors.white, fontSize: 12, fontWeight: '600', marginLeft: 5 },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 12, justifyContent: 'space-between' },
  statCard: { width: cardW, backgroundColor: Colors.white, borderRadius: 12, padding: 14, marginBottom: 10, borderLeftWidth: 4, elevation: 1, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 3 },
  statHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  statLabel: { fontSize: 11, color: Colors.textSecondary, fontWeight: '500' },
  statIcon: { width: 32, height: 32, borderRadius: 8, justifyContent: 'center', alignItems: 'center' },
  statValue: { fontSize: 24, fontWeight: '800', color: Colors.textPrimary },
  statSub: { fontSize: 11, color: Colors.textTertiary, marginTop: 2 },
  section: { backgroundColor: Colors.white, borderRadius: 12, marginHorizontal: 12, marginBottom: 12, padding: 16, elevation: 1, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 3 },
  sectionTitle: { fontSize: 15, fontWeight: '700', color: Colors.textPrimary, marginBottom: 12 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  viewAll: { fontSize: 12, color: Colors.accent, fontWeight: '600' },
  quickGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  quickCard: { width: '48%', backgroundColor: '#F8FAFC', borderRadius: 10, padding: 14, marginBottom: 10, alignItems: 'center' },
  quickIcon: { width: 44, height: 44, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginBottom: 8 },
  quickTitle: { fontSize: 13, fontWeight: '600', color: Colors.textPrimary, textAlign: 'center' },
  quickSub: { fontSize: 10, color: Colors.textSecondary, textAlign: 'center', marginTop: 2 },
  classRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8 },
  className: { fontSize: 13, fontWeight: '600', color: Colors.textPrimary, width: 55 },
  classCount: { fontSize: 12, color: Colors.textSecondary, width: 80, textAlign: 'right' },
  progressBar: { height: 8, backgroundColor: '#E2E8F0', borderRadius: 4 },
  progressFill: { height: 8, backgroundColor: Colors.accent, borderRadius: 4 },
  examRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
  examIcon: { width: 36, height: 36, borderRadius: 10, backgroundColor: Colors.accent + '15', justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  examName: { fontSize: 14, fontWeight: '600', color: Colors.textPrimary },
  examSub: { fontSize: 11, color: Colors.textSecondary, marginTop: 2 },
  emptyText: { fontSize: 13, color: Colors.textTertiary, textAlign: 'center', paddingVertical: 20 },
  aiCard: { backgroundColor: '#EFF6FF', borderRadius: 12, marginHorizontal: 12, marginBottom: 12, padding: 16, borderWidth: 1, borderColor: Colors.accent + '25' },
  aiCardContent: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  aiIconCircle: { width: 44, height: 44, borderRadius: 22, backgroundColor: Colors.accent, justifyContent: 'center', alignItems: 'center' },
  aiCardTitle: { fontSize: 15, fontWeight: '700', color: Colors.textPrimary },
  aiCardSub: { fontSize: 12, color: Colors.textSecondary, marginTop: 3, lineHeight: 17 },
  aiCardBtn: { backgroundColor: Colors.accent, paddingVertical: 10, borderRadius: 8, alignItems: 'center' },
  aiCardBtnText: { color: Colors.white, fontSize: 13, fontWeight: '600' },
});

export default DashboardScreen;
