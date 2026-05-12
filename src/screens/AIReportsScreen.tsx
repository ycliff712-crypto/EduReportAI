import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Alert, RefreshControl, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors, Spacing, BorderRadius, Typography } from '../theme';
import { useAPI } from '../services/hooks';
import { getExams, getReports, generateReport, deleteReport } from '../services/api';
import { Exam, AIReport } from '../types';

const AIReportsScreen = () => {
  const [selectedExamId, setSelectedExamId] = useState('');
  const [showExamPicker, setShowExamPicker] = useState(false);
  const [generating, setGenerating] = useState(false);

  const { data: exams } = useAPI<Exam[]>(() => getExams(), []);
  const { data: reports, loading, refresh } = useAPI<AIReport[]>(() => getReports(), []);

  const selectedExam = exams?.find(e => e.id === selectedExamId);

  const handleGenerate = async () => {
    if (!selectedExamId) {
      Alert.alert('Error', 'Please select an exam first');
      return;
    }
    setGenerating(true);
    try {
      await generateReport(selectedExamId);
      refresh();
      Alert.alert('Success', 'AI Report generated successfully');
    } catch (err: any) {
      Alert.alert('Error', err.message);
    } finally {
      setGenerating(false);
    }
  };

  const handleDelete = (id: string) => {
    Alert.alert('Delete Report', 'Remove this AI report?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => { await deleteReport(id); refresh(); } },
    ]);
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView refreshControl={<RefreshControl refreshing={loading} onRefresh={refresh} />} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.title}>AI Report Generation</Text>
          <Text style={styles.subtitle}>Generate intelligent performance reports</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Generate New Report</Text>
          <Text style={styles.inputLabel}>Select Exam</Text>
          <TouchableOpacity style={styles.dropdown} onPress={() => setShowExamPicker(!showExamPicker)}>
            <Text style={selectedExam ? styles.dropdownTextSelected : styles.dropdownText}>
              {selectedExam ? `${selectedExam.name} - ${selectedExam.class_name}` : 'Choose an exam...'}
            </Text>
            <MaterialCommunityIcons name="chevron-down" size={20} color={Colors.textSecondary} />
          </TouchableOpacity>
          {showExamPicker && (
            <View style={styles.pickerList}>
              {exams?.map(e => (
                <TouchableOpacity key={e.id} style={styles.pickerItem} onPress={() => { setSelectedExamId(e.id); setShowExamPicker(false); }}>
                  <Text style={styles.pickerText}>{e.name} - {e.class_name} ({e.academic_year})</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
          <TouchableOpacity style={[styles.generateBtn, generating && { opacity: 0.6 }]} onPress={handleGenerate} disabled={generating}>
            {generating ? (
              <ActivityIndicator size="small" color={Colors.white} />
            ) : (
              <MaterialCommunityIcons name="creation" size={18} color={Colors.white} />
            )}
            <Text style={styles.generateBtnText}>{generating ? 'Generating...' : 'Generate AI Report'}</Text>
          </TouchableOpacity>
        </View>

        {reports && reports.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Generated Reports ({reports.length})</Text>
            {reports.map(r => (
              <View key={r.id} style={styles.reportCard}>
                <View style={styles.reportHeader}>
                  <View style={styles.reportIcon}>
                    <MaterialCommunityIcons name="file-chart" size={20} color={Colors.accent} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.reportTitle}>{r.title}</Text>
                    <Text style={styles.reportDate}>{new Date(r.generated_at).toLocaleDateString()}</Text>
                  </View>
                  <TouchableOpacity onPress={() => handleDelete(r.id)}>
                    <MaterialCommunityIcons name="trash-can-outline" size={18} color={Colors.danger} />
                  </TouchableOpacity>
                </View>
                <Text style={styles.reportSummary}>{r.summary}</Text>

                {r.strengths.length > 0 && (
                  <View style={styles.insightSection}>
                    <View style={styles.insightHeader}>
                      <MaterialCommunityIcons name="check-circle" size={16} color={Colors.success} />
                      <Text style={[styles.insightTitle, { color: Colors.success }]}>Strengths</Text>
                    </View>
                    {r.strengths.map((s, i) => <Text key={i} style={styles.insightItem}>• {s}</Text>)}
                  </View>
                )}

                {r.weaknesses.length > 0 && (
                  <View style={styles.insightSection}>
                    <View style={styles.insightHeader}>
                      <MaterialCommunityIcons name="alert-circle" size={16} color={Colors.danger} />
                      <Text style={[styles.insightTitle, { color: Colors.danger }]}>Weaknesses</Text>
                    </View>
                    {r.weaknesses.map((w, i) => <Text key={i} style={styles.insightItem}>• {w}</Text>)}
                  </View>
                )}

                {r.predictions.length > 0 && (
                  <View style={styles.insightSection}>
                    <View style={styles.insightHeader}>
                      <MaterialCommunityIcons name="crystal-ball" size={16} color={Colors.info} />
                      <Text style={[styles.insightTitle, { color: Colors.info }]}>Predictions</Text>
                    </View>
                    {r.predictions.map((p, i) => <Text key={i} style={styles.insightItem}>• {p}</Text>)}
                  </View>
                )}

                {r.recommendations.length > 0 && (
                  <View style={styles.insightSection}>
                    <View style={styles.insightHeader}>
                      <MaterialCommunityIcons name="lightbulb" size={16} color={Colors.warning} />
                      <Text style={[styles.insightTitle, { color: Colors.warning }]}>Recommendations</Text>
                    </View>
                    {r.recommendations.map((rec, i) => <Text key={i} style={styles.insightItem}>• {rec}</Text>)}
                  </View>
                )}
              </View>
            ))}
          </View>
        )}

        {reports && reports.length === 0 && (
          <View style={styles.emptySection}>
            <MaterialCommunityIcons name="file-chart-outline" size={48} color={Colors.textTertiary} />
            <Text style={styles.emptyTitle}>No Reports Yet</Text>
            <Text style={styles.emptyText}>Select an exam above and generate your first AI report</Text>
          </View>
        )}
        <View style={{ height: 30 }} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { padding: Spacing.base },
  title: { ...Typography.h2, color: Colors.textPrimary },
  subtitle: { ...Typography.bodySmall, color: Colors.textSecondary, marginTop: 2 },
  section: { backgroundColor: Colors.white, borderRadius: BorderRadius.lg, marginHorizontal: Spacing.base, marginBottom: 12, padding: Spacing.base },
  sectionTitle: { ...Typography.h4, color: Colors.textPrimary, marginBottom: 12 },
  inputLabel: { ...Typography.caption, color: Colors.textSecondary, fontWeight: '600', marginBottom: 6 },
  dropdown: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: Colors.surfaceVariant, borderRadius: BorderRadius.md, paddingHorizontal: 14, paddingVertical: 12, borderWidth: 1, borderColor: Colors.border },
  dropdownText: { ...Typography.body, color: Colors.textTertiary },
  dropdownTextSelected: { ...Typography.body, color: Colors.textPrimary },
  pickerList: { backgroundColor: Colors.surfaceVariant, borderRadius: BorderRadius.md, marginTop: 4, borderWidth: 1, borderColor: Colors.border },
  pickerItem: { paddingVertical: 12, paddingHorizontal: 14, borderBottomWidth: 1, borderBottomColor: Colors.borderLight },
  pickerText: { ...Typography.body, color: Colors.textPrimary },
  generateBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.accent, borderRadius: BorderRadius.md, paddingVertical: 14, marginTop: 16 },
  generateBtnText: { ...Typography.button, color: Colors.white, marginLeft: 8 },
  reportCard: { backgroundColor: Colors.surfaceVariant, borderRadius: BorderRadius.md, padding: 14, marginBottom: 12 },
  reportHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  reportIcon: { width: 36, height: 36, borderRadius: 10, backgroundColor: Colors.accent + '15', justifyContent: 'center', alignItems: 'center', marginRight: 10 },
  reportTitle: { ...Typography.subtitle, color: Colors.textPrimary, fontSize: 13 },
  reportDate: { ...Typography.caption, color: Colors.textTertiary },
  reportSummary: { ...Typography.bodySmall, color: Colors.textSecondary, marginBottom: 12, lineHeight: 20 },
  insightSection: { marginBottom: 10 },
  insightHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 4 },
  insightTitle: { ...Typography.caption, fontWeight: '700', marginLeft: 6 },
  insightItem: { ...Typography.caption, color: Colors.textSecondary, marginLeft: 22, lineHeight: 18 },
  emptySection: { alignItems: 'center', paddingVertical: 60 },
  emptyTitle: { ...Typography.h4, color: Colors.textSecondary, marginTop: 12 },
  emptyText: { ...Typography.bodySmall, color: Colors.textTertiary, marginTop: 4, textAlign: 'center' },
});

export default AIReportsScreen;
