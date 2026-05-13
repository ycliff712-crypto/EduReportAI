import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, TextInput, RefreshControl, ActivityIndicator, Alert, Dimensions } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors } from '../theme';
import { useAPI } from '../services/hooks';
import { getExams, getStudents, getSubjects, getResults, createResult, deleteResult } from '../services/api';
import { Exam, Student, Subject, Result } from '../types';
import AppHeader from '../components/AppHeader';
import ExportMenu from '../components/ExportMenu';

const { width } = Dimensions.get('window');

const GRADING_SCALE = [
  { grade: 'A1', range: '80-100', desc: 'Excellent' },
  { grade: 'B2', range: '70-79', desc: 'Very Good' },
  { grade: 'B3', range: '65-69', desc: 'Good' },
  { grade: 'C4', range: '60-64', desc: 'Credit' },
  { grade: 'C5', range: '55-59', desc: 'Credit' },
  { grade: 'C6', range: '50-54', desc: 'Credit' },
  { grade: 'D7', range: '40-49', desc: 'Pass' },
  { grade: 'E8', range: '30-39', desc: 'Pass' },
  { grade: 'F9', range: '0-29', desc: 'Fail' },
];

const ResultsScreen = () => {
  const { data: exams } = useAPI<Exam[]>(() => getExams(), []);
  const { data: allStudents } = useAPI<Student[]>(() => getStudents(), []);
  const { data: subjects } = useAPI<Subject[]>(() => getSubjects(), []);

  const [selectedExamId, setSelectedExamId] = useState('');
  const [selectedSubjectId, setSelectedSubjectId] = useState('');
  const [showExamPicker, setShowExamPicker] = useState(false);
  const [showSubjectPicker, setShowSubjectPicker] = useState(false);
  const [results, setResults] = useState<Result[]>([]);
  const [loadingResults, setLoadingResults] = useState(false);

  const selectedExam = exams?.find(e => e.id === selectedExamId);
  const selectedSubject = subjects?.find(s => s.id === selectedSubjectId);

  const students = selectedExam
    ? allStudents?.filter(s => s.class_name === selectedExam.class_name)
    : [];

  interface ScoreEntry {
    class_test: string;
    assignment: string;
    mid_term: string;
    exam_score: string;
  }

  const [scores, setScores] = useState<Record<string, ScoreEntry>>({});
  const [submitting, setSubmitting] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (selectedExamId && selectedSubjectId) {
      loadResults();
    }
  }, [selectedExamId, selectedSubjectId]);

  const loadResults = async () => {
    if (!selectedExamId) return;
    setLoadingResults(true);
    try {
      const res = await getResults(selectedExamId);
      setResults(res);
      const newScores: Record<string, ScoreEntry> = {};
      if (students) {
        for (const s of students) {
          const existing = res.find(r => r.student_id === s.id && r.subject_id === selectedSubjectId);
          if (existing) {
            newScores[s.id] = {
              class_test: existing.class_test.toString(),
              assignment: existing.assignment.toString(),
              mid_term: existing.mid_term.toString(),
              exam_score: existing.exam_score.toString(),
            };
          } else {
            newScores[s.id] = { class_test: '', assignment: '', mid_term: '', exam_score: '' };
          }
        }
      }
      setScores(newScores);
    } catch (e) {
      // ignore
    }
    setLoadingResults(false);
  };

  const handleSubmitScore = async (studentId: string) => {
    const entry = scores[studentId];
    if (!entry || !selectedSubjectId) return;

    const ct = parseFloat(entry.class_test) || 0;
    const as = parseFloat(entry.assignment) || 0;
    const mt = parseFloat(entry.mid_term) || 0;
    const ex = parseFloat(entry.exam_score) || 0;

    if (ct > 10 || as > 10 || mt > 30 || ex > 50) {
      Alert.alert('Error', 'Scores exceed maximum: C/Test ≤10, Assignment ≤10, Mid-Term ≤30, Exam ≤50');
      return;
    }

    setSubmitting(prev => ({ ...prev, [studentId]: true }));
    try {
      await createResult({
        student_id: studentId,
        exam_id: selectedExamId,
        subject_id: selectedSubjectId,
        class_test: ct,
        assignment: as,
        mid_term: mt,
        exam_score: ex,
      });
      await loadResults();
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Failed to save');
    }
    setSubmitting(prev => ({ ...prev, [studentId]: false }));
  };

  const getTotal = (studentId: string) => {
    const entry = scores[studentId];
    if (!entry) return 0;
    return (parseFloat(entry.class_test) || 0) + (parseFloat(entry.assignment) || 0) +
      (parseFloat(entry.mid_term) || 0) + (parseFloat(entry.exam_score) || 0);
  };

  const getGrade = (total: number) => {
    if (total >= 80) return 'A1';
    if (total >= 70) return 'B2';
    if (total >= 65) return 'B3';
    if (total >= 60) return 'C4';
    if (total >= 55) return 'C5';
    if (total >= 50) return 'C6';
    if (total >= 40) return 'D7';
    if (total >= 30) return 'E8';
    return 'F9';
  };

  const getGradeColor = (grade: string) => {
    if (grade.startsWith('A')) return '#059669';
    if (grade.startsWith('B')) return '#2563EB';
    if (grade.startsWith('C')) return '#D97706';
    if (grade.startsWith('D') || grade.startsWith('E')) return '#EA580C';
    return '#DC2626';
  };

  return (
    <View style={styles.container}>
      <AppHeader />
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, marginTop: 16 }}>
          <Text style={styles.pageTitle}>Results & Grading</Text>
          <ExportMenu resource="results" queryParams={selectedExamId ? { exam_id: selectedExamId } : {}} />
        </View>

        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <MaterialCommunityIcons name="school" size={18} color={Colors.accent} />
            <Text style={styles.cardHeaderText}>Grading Scale Reference</Text>
          </View>
          <View style={styles.gradingGrid}>
            {GRADING_SCALE.map(g => (
              <View key={g.grade} style={styles.gradingItem}>
                <View style={[styles.gradeBadge, { backgroundColor: getGradeColor(g.grade) + '15' }]}>
                  <Text style={[styles.gradeBadgeText, { color: getGradeColor(g.grade) }]}>{g.grade}</Text>
                </View>
                <Text style={styles.gradeRange}>{g.range}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <MaterialCommunityIcons name="file-edit" size={18} color={Colors.accent} />
            <Text style={styles.cardHeaderText}>Enter Scores</Text>
          </View>

          <Text style={styles.label}>Select Exam</Text>
          <TouchableOpacity style={styles.dropdown} onPress={() => { setShowExamPicker(!showExamPicker); setShowSubjectPicker(false); }}>
            <Text style={selectedExam ? styles.dropdownTextSelected : styles.dropdownText}>
              {selectedExam ? `${selectedExam.name} - ${selectedExam.class_name}` : 'Choose exam...'}
            </Text>
            <MaterialCommunityIcons name="chevron-down" size={18} color={Colors.textSecondary} />
          </TouchableOpacity>
          {showExamPicker && (
            <View style={styles.pickerList}>
              {exams?.map(e => (
                <TouchableOpacity key={e.id} style={styles.pickerItem} onPress={() => { setSelectedExamId(e.id); setShowExamPicker(false); setSelectedSubjectId(''); }}>
                  <Text style={styles.pickerText}>{e.name} - {e.class_name}</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}

          <Text style={[styles.label, { marginTop: 12 }]}>Select Subject</Text>
          <TouchableOpacity style={[styles.dropdown, !selectedExamId && { opacity: 0.5 }]} onPress={() => { if (selectedExamId) { setShowSubjectPicker(!showSubjectPicker); setShowExamPicker(false); } }}>
            <Text style={selectedSubject ? styles.dropdownTextSelected : styles.dropdownText}>
              {selectedSubject ? selectedSubject.name : (selectedExamId ? 'Choose subject...' : 'Select exam first')}
            </Text>
            <MaterialCommunityIcons name="chevron-down" size={18} color={Colors.textSecondary} />
          </TouchableOpacity>
          {showSubjectPicker && (
            <View style={styles.pickerList}>
              {subjects?.map(s => (
                <TouchableOpacity key={s.id} style={styles.pickerItem} onPress={() => { setSelectedSubjectId(s.id); setShowSubjectPicker(false); }}>
                  <Text style={styles.pickerText}>{s.name} ({s.code})</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>

        {selectedExamId && selectedSubjectId && students && students.length > 0 && (
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <MaterialCommunityIcons name="account-group" size={18} color={Colors.accent} />
              <Text style={styles.cardHeaderText}>
                {selectedExam?.class_name} - {selectedSubject?.name} ({students.length} students)
              </Text>
            </View>

            <View style={styles.scoreHeaderRow}>
              <Text style={[styles.scoreHeaderCell, { flex: 2 }]}>Student</Text>
              <Text style={styles.scoreHeaderCell}>C/Test{'\n'}/10</Text>
              <Text style={styles.scoreHeaderCell}>Assign.{'\n'}/10</Text>
              <Text style={styles.scoreHeaderCell}>Mid-T{'\n'}/30</Text>
              <Text style={styles.scoreHeaderCell}>Exam{'\n'}/50</Text>
              <Text style={styles.scoreHeaderCell}>Total</Text>
              <Text style={styles.scoreHeaderCell}>Grade</Text>
              <Text style={[styles.scoreHeaderCell, { width: 36 }]}></Text>
            </View>

            {loadingResults ? (
              <ActivityIndicator size="small" color={Colors.accent} style={{ marginVertical: 20 }} />
            ) : (
              students.map((student) => {
                const entry = scores[student.id] || { class_test: '', assignment: '', mid_term: '', exam_score: '' };
                const total = getTotal(student.id);
                const grade = total > 0 ? getGrade(total) : '-';
                const isSubmitting = submitting[student.id];

                return (
                  <View key={student.id} style={styles.scoreRow}>
                    <View style={[styles.scoreCell, { flex: 2 }]}>
                      <Text style={styles.studentName} numberOfLines={1}>{student.name}</Text>
                    </View>
                    <TextInput
                      style={styles.scoreInput}
                      value={entry.class_test}
                      onChangeText={v => setScores(prev => ({ ...prev, [student.id]: { ...prev[student.id], class_test: v } }))}
                      keyboardType="numeric"
                      placeholder="0"
                      placeholderTextColor="#CBD5E1"
                    />
                    <TextInput
                      style={styles.scoreInput}
                      value={entry.assignment}
                      onChangeText={v => setScores(prev => ({ ...prev, [student.id]: { ...prev[student.id], assignment: v } }))}
                      keyboardType="numeric"
                      placeholder="0"
                      placeholderTextColor="#CBD5E1"
                    />
                    <TextInput
                      style={styles.scoreInput}
                      value={entry.mid_term}
                      onChangeText={v => setScores(prev => ({ ...prev, [student.id]: { ...prev[student.id], mid_term: v } }))}
                      keyboardType="numeric"
                      placeholder="0"
                      placeholderTextColor="#CBD5E1"
                    />
                    <TextInput
                      style={styles.scoreInput}
                      value={entry.exam_score}
                      onChangeText={v => setScores(prev => ({ ...prev, [student.id]: { ...prev[student.id], exam_score: v } }))}
                      keyboardType="numeric"
                      placeholder="0"
                      placeholderTextColor="#CBD5E1"
                    />
                    <View style={styles.scoreCell}>
                      <Text style={styles.totalText}>{total || '-'}</Text>
                    </View>
                    <View style={styles.scoreCell}>
                      <View style={[styles.gradeChip, { backgroundColor: total > 0 ? getGradeColor(grade) + '15' : '#F1F5F9' }]}>
                        <Text style={[styles.gradeChipText, { color: total > 0 ? getGradeColor(grade) : '#94A3B8' }]}>{grade}</Text>
                      </View>
                    </View>
                    <TouchableOpacity
                      style={[styles.saveBtn, isSubmitting && { opacity: 0.5 }]}
                      onPress={() => handleSubmitScore(student.id)}
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? (
                        <ActivityIndicator size="small" color={Colors.white} />
                      ) : (
                        <MaterialCommunityIcons name="check" size={14} color={Colors.white} />
                      )}
                    </TouchableOpacity>
                  </View>
                );
              })
            )}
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
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 14 },
  cardHeaderText: { fontSize: 14, fontWeight: '700', color: Colors.textPrimary, marginLeft: 8, flex: 1 },
  label: { fontSize: 13, fontWeight: '600', color: Colors.textSecondary, marginBottom: 6 },
  dropdown: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F8FAFC', borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 8, padding: 12 },
  dropdownText: { flex: 1, fontSize: 13, color: Colors.textTertiary },
  dropdownTextSelected: { flex: 1, fontSize: 13, color: Colors.textPrimary, fontWeight: '500' },
  pickerList: { backgroundColor: '#F8FAFC', borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 8, marginTop: 4, maxHeight: 200 },
  pickerItem: { paddingVertical: 10, paddingHorizontal: 14, borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
  pickerText: { fontSize: 13, color: Colors.textPrimary },
  gradingGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  gradingItem: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F8FAFC', borderRadius: 6, paddingHorizontal: 8, paddingVertical: 4 },
  gradeBadge: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4, marginRight: 4 },
  gradeBadgeText: { fontSize: 11, fontWeight: '700' },
  gradeRange: { fontSize: 10, color: Colors.textSecondary },
  scoreHeaderRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F8FAFC', borderRadius: 8, paddingVertical: 8, paddingHorizontal: 4, marginBottom: 4 },
  scoreHeaderCell: { flex: 1, fontSize: 10, fontWeight: '600', color: Colors.textSecondary, textAlign: 'center' },
  scoreRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 6, paddingHorizontal: 4, borderBottomWidth: 1, borderBottomColor: '#F8FAFC' },
  scoreCell: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  studentName: { fontSize: 12, fontWeight: '500', color: Colors.textPrimary },
  scoreInput: { flex: 1, height: 32, borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 6, textAlign: 'center', fontSize: 12, marginHorizontal: 2, backgroundColor: '#FAFAFA', color: Colors.textPrimary },
  totalText: { fontSize: 13, fontWeight: '700', color: Colors.textPrimary },
  gradeChip: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 },
  gradeChipText: { fontSize: 11, fontWeight: '700' },
  saveBtn: { width: 28, height: 28, borderRadius: 6, backgroundColor: Colors.accent, justifyContent: 'center', alignItems: 'center', marginLeft: 2 },
});

export default ResultsScreen;
