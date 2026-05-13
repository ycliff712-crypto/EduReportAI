import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, RefreshControl, ActivityIndicator, Alert } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors } from '../theme';
import { useAPI } from '../services/hooks';
import { getExams, getStudents, getReports, generateReport, deleteReport } from '../services/api';
import { Exam, Student, AIReport } from '../types';
import AppHeader from '../components/AppHeader';
import ExportMenu from '../components/ExportMenu';

const AIReportsScreen = () => {
  const { data: exams } = useAPI<Exam[]>(() => getExams(), []);
  const { data: students } = useAPI<Student[]>(() => getStudents(), []);
  const { data: reports, loading, refresh } = useAPI<AIReport[]>(() => getReports(), []);

  const [selectedExamId, setSelectedExamId] = useState('');
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [showExamPicker, setShowExamPicker] = useState(false);
  const [showStudentPicker, setShowStudentPicker] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [expandedReportId, setExpandedReportId] = useState<string | null>(null);

  const selectedExam = exams?.find(e => e.id === selectedExamId);
  const selectedStudent = students?.find(s => s.id === selectedStudentId);

  const filteredStudents = selectedExam
    ? students?.filter(s => s.class_name === selectedExam.class_name)
    : students;

  const handleGenerate = async () => {
    if (!selectedExamId) {
      Alert.alert('Error', 'Please select an exam');
      return;
    }
    if (!selectedStudentId) {
      Alert.alert('Error', 'Please select a student');
      return;
    }
    try {
      setGenerating(true);
      await generateReport(selectedExamId, selectedStudentId);
      refresh();
      setSelectedExamId('');
      setSelectedStudentId('');
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Failed to generate report');
    } finally {
      setGenerating(false);
    }
  };

  const handleDelete = (id: string) => {
    Alert.alert('Delete Report', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => { await deleteReport(id); refresh(); } },
    ]);
  };

  return (
    <View style={styles.container}>
      <AppHeader onRefresh={refresh} />
      <ScrollView refreshControl={<RefreshControl refreshing={loading} onRefresh={refresh} />} showsVerticalScrollIndicator={false}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, marginTop: 16 }}>
          <Text style={styles.pageTitle}>AI Reports</Text>
          <ExportMenu resource="reports" />
        </View>

        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <MaterialCommunityIcons name="creation" size={20} color={Colors.accent} />
            <Text style={styles.cardHeaderText}>Generate New Report</Text>
          </View>

          <Text style={styles.label}>Select Exam</Text>
          <TouchableOpacity style={styles.dropdown} onPress={() => { setShowExamPicker(!showExamPicker); setShowStudentPicker(false); }}>
            <MaterialCommunityIcons name="clipboard-text-outline" size={18} color={Colors.textSecondary} />
            <Text style={selectedExam ? styles.dropdownTextSelected : styles.dropdownText}>
              {selectedExam ? `${selectedExam.name} - ${selectedExam.class_name}` : 'Choose an exam...'}
            </Text>
            <MaterialCommunityIcons name="chevron-down" size={18} color={Colors.textSecondary} />
          </TouchableOpacity>
          {showExamPicker && (
            <View style={styles.pickerList}>
              {exams?.map(e => (
                <TouchableOpacity key={e.id} style={[styles.pickerItem, e.id === selectedExamId && styles.pickerItemActive]} onPress={() => { setSelectedExamId(e.id); setSelectedStudentId(''); setShowExamPicker(false); }}>
                  <Text style={[styles.pickerText, e.id === selectedExamId && styles.pickerTextActive]}>{e.name} - {e.class_name} ({e.academic_year})</Text>
                </TouchableOpacity>
              ))}
              {(!exams || exams.length === 0) && <Text style={styles.emptyPicker}>No exams available</Text>}
            </View>
          )}

          <Text style={[styles.label, { marginTop: 14 }]}>Select Student</Text>
          <TouchableOpacity style={[styles.dropdown, !selectedExamId && styles.dropdownDisabled]} onPress={() => { if (selectedExamId) { setShowStudentPicker(!showStudentPicker); setShowExamPicker(false); } }}>
            <MaterialCommunityIcons name="account-outline" size={18} color={Colors.textSecondary} />
            <Text style={selectedStudent ? styles.dropdownTextSelected : styles.dropdownText}>
              {selectedStudent ? `${selectedStudent.name} (${selectedStudent.student_id})` : (selectedExamId ? 'Choose a student...' : 'Select exam first')}
            </Text>
            <MaterialCommunityIcons name="chevron-down" size={18} color={Colors.textSecondary} />
          </TouchableOpacity>
          {showStudentPicker && (
            <View style={styles.pickerList}>
              {filteredStudents?.map(s => (
                <TouchableOpacity key={s.id} style={[styles.pickerItem, s.id === selectedStudentId && styles.pickerItemActive]} onPress={() => { setSelectedStudentId(s.id); setShowStudentPicker(false); }}>
                  <Text style={[styles.pickerText, s.id === selectedStudentId && styles.pickerTextActive]}>{s.name} ({s.student_id}) - {s.class_name}</Text>
                </TouchableOpacity>
              ))}
              {(!filteredStudents || filteredStudents.length === 0) && <Text style={styles.emptyPicker}>No students in this class</Text>}
            </View>
          )}

          <TouchableOpacity
            style={[styles.generateBtn, (!selectedExamId || !selectedStudentId || generating) && { opacity: 0.5 }]}
            onPress={handleGenerate}
            disabled={!selectedExamId || !selectedStudentId || generating}
          >
            {generating ? (
              <ActivityIndicator size="small" color={Colors.white} />
            ) : (
              <MaterialCommunityIcons name="creation" size={16} color={Colors.white} />
            )}
            <Text style={styles.generateBtnText}>{generating ? 'Generating...' : 'Generate AI Report'}</Text>
          </TouchableOpacity>
        </View>

        {reports && reports.length > 0 && (
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <MaterialCommunityIcons name="file-document-multiple" size={20} color="#8B5CF6" />
              <Text style={styles.cardHeaderText}>Generated Reports ({reports.length})</Text>
            </View>
            {reports.map(report => {
              const isExpanded = expandedReportId === report.id;
              return (
                <View key={report.id} style={styles.reportItem}>
                  <TouchableOpacity style={styles.reportHeader} onPress={() => setExpandedReportId(isExpanded ? null : report.id)}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.reportTitle}>{report.title}</Text>
                      <View style={styles.reportMeta}>
                        {report.student_name && (
                          <View style={styles.badge}>
                            <Text style={styles.badgeText}>{report.student_name}</Text>
                          </View>
                        )}
                        {report.student_class && (
                          <View style={[styles.badge, { backgroundColor: '#DBEAFE' }]}>
                            <Text style={[styles.badgeText, { color: Colors.accent }]}>{report.student_class}</Text>
                          </View>
                        )}
                        {report.student_average !== undefined && report.student_average !== null && (
                          <View style={[styles.badge, { backgroundColor: '#D1FAE5' }]}>
                            <Text style={[styles.badgeText, { color: Colors.success }]}>Avg: {report.student_average}%</Text>
                          </View>
                        )}
                      </View>
                    </View>
                    <View style={styles.reportActions}>
                      <TouchableOpacity onPress={() => handleDelete(report.id)} style={{ padding: 4 }}>
                        <MaterialCommunityIcons name="delete-outline" size={18} color={Colors.danger} />
                      </TouchableOpacity>
                      <MaterialCommunityIcons name={isExpanded ? 'chevron-up' : 'chevron-down'} size={20} color={Colors.textSecondary} />
                    </View>
                  </TouchableOpacity>

                  {isExpanded && (
                    <View style={styles.reportBody}>
                      <Text style={styles.reportSummary}>{report.summary}</Text>

                      <View style={styles.reportSection}>
                        <View style={[styles.reportSectionHeader, { backgroundColor: '#D1FAE5' }]}>
                          <MaterialCommunityIcons name="check-circle" size={16} color={Colors.success} />
                          <Text style={[styles.reportSectionTitle, { color: Colors.success }]}>Strengths</Text>
                        </View>
                        {report.strengths.map((s, i) => (
                          <View key={i} style={styles.bulletRow}>
                            <Text style={styles.bullet}>•</Text>
                            <Text style={styles.bulletText}>{s}</Text>
                          </View>
                        ))}
                      </View>

                      <View style={styles.reportSection}>
                        <View style={[styles.reportSectionHeader, { backgroundColor: '#FEE2E2' }]}>
                          <MaterialCommunityIcons name="alert-circle" size={16} color={Colors.danger} />
                          <Text style={[styles.reportSectionTitle, { color: Colors.danger }]}>Areas for Improvement</Text>
                        </View>
                        {report.weaknesses.map((w, i) => (
                          <View key={i} style={styles.bulletRow}>
                            <Text style={styles.bullet}>•</Text>
                            <Text style={styles.bulletText}>{w}</Text>
                          </View>
                        ))}
                      </View>

                      <View style={styles.reportSection}>
                        <View style={[styles.reportSectionHeader, { backgroundColor: '#DBEAFE' }]}>
                          <MaterialCommunityIcons name="crystal-ball" size={16} color={Colors.accent} />
                          <Text style={[styles.reportSectionTitle, { color: Colors.accent }]}>Predictions</Text>
                        </View>
                        {report.predictions.map((p, i) => (
                          <View key={i} style={styles.bulletRow}>
                            <Text style={styles.bullet}>•</Text>
                            <Text style={styles.bulletText}>{p}</Text>
                          </View>
                        ))}
                      </View>

                      <View style={styles.reportSection}>
                        <View style={[styles.reportSectionHeader, { backgroundColor: '#FEF3C7' }]}>
                          <MaterialCommunityIcons name="lightbulb" size={16} color={Colors.warning} />
                          <Text style={[styles.reportSectionTitle, { color: '#B45309' }]}>Recommendations</Text>
                        </View>
                        {report.recommendations.map((r, i) => (
                          <View key={i} style={styles.bulletRow}>
                            <Text style={styles.bullet}>•</Text>
                            <Text style={styles.bulletText}>{r}</Text>
                          </View>
                        ))}
                      </View>

                      {report.school_remark ? (
                        <View style={styles.remarkBox}>
                          <Text style={styles.remarkLabel}>School's Remark</Text>
                          <Text style={styles.remarkText}>{report.school_remark}</Text>
                        </View>
                      ) : null}
                    </View>
                  )}
                </View>
              );
            })}
          </View>
        )}

        <View style={{ height: 30 }} />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F1F5F9' },
  pageTitle: { fontSize: 20, fontWeight: '700', color: Colors.textPrimary },
  card: { backgroundColor: Colors.white, borderRadius: 12, marginHorizontal: 12, marginBottom: 12, padding: 16, elevation: 1, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 3 },
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  cardHeaderText: { fontSize: 15, fontWeight: '700', color: Colors.textPrimary, marginLeft: 8 },
  label: { fontSize: 13, fontWeight: '600', color: Colors.textSecondary, marginBottom: 6 },
  dropdown: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F8FAFC', borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 8, padding: 12 },
  dropdownDisabled: { opacity: 0.5 },
  dropdownText: { flex: 1, fontSize: 13, color: Colors.textTertiary, marginLeft: 8 },
  dropdownTextSelected: { flex: 1, fontSize: 13, color: Colors.textPrimary, fontWeight: '500', marginLeft: 8 },
  pickerList: { backgroundColor: '#F8FAFC', borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 8, marginTop: 4, maxHeight: 200 },
  pickerItem: { paddingVertical: 10, paddingHorizontal: 14, borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
  pickerItemActive: { backgroundColor: Colors.accent + '15' },
  pickerText: { fontSize: 13, color: Colors.textPrimary },
  pickerTextActive: { color: Colors.accent, fontWeight: '600' },
  emptyPicker: { padding: 14, textAlign: 'center', color: Colors.textTertiary, fontSize: 13 },
  generateBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.accent, borderRadius: 8, paddingVertical: 12, marginTop: 16 },
  generateBtnText: { color: Colors.white, fontSize: 14, fontWeight: '600', marginLeft: 8 },
  reportItem: { borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 10, marginBottom: 10, overflow: 'hidden' },
  reportHeader: { flexDirection: 'row', padding: 14, alignItems: 'center' },
  reportTitle: { fontSize: 14, fontWeight: '600', color: Colors.textPrimary },
  reportMeta: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 6, gap: 4 },
  badge: { backgroundColor: '#F1F5F9', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  badgeText: { fontSize: 11, fontWeight: '500', color: Colors.textSecondary },
  reportActions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  reportBody: { paddingHorizontal: 14, paddingBottom: 14, borderTopWidth: 1, borderTopColor: '#F1F5F9' },
  reportSummary: { fontSize: 13, color: Colors.textSecondary, lineHeight: 19, marginTop: 12, marginBottom: 14, fontStyle: 'italic' },
  reportSection: { marginBottom: 12 },
  reportSectionHeader: { flexDirection: 'row', alignItems: 'center', paddingVertical: 6, paddingHorizontal: 10, borderRadius: 6, marginBottom: 8 },
  reportSectionTitle: { fontSize: 13, fontWeight: '600', marginLeft: 6 },
  bulletRow: { flexDirection: 'row', paddingLeft: 8, marginBottom: 4 },
  bullet: { fontSize: 13, color: Colors.textSecondary, marginRight: 8, lineHeight: 18 },
  bulletText: { flex: 1, fontSize: 13, color: Colors.textPrimary, lineHeight: 18 },
  remarkBox: { backgroundColor: '#EFF6FF', borderRadius: 8, padding: 12, marginTop: 4, borderLeftWidth: 3, borderLeftColor: Colors.accent },
  remarkLabel: { fontSize: 12, fontWeight: '700', color: Colors.accent, marginBottom: 4 },
  remarkText: { fontSize: 13, color: Colors.textPrimary, lineHeight: 19, fontStyle: 'italic' },
});

export default AIReportsScreen;
