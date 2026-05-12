import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, TextInput, Alert, RefreshControl, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors, Spacing, BorderRadius, Typography } from '../theme';
import { useAPI } from '../services/hooks';
import { getExams, getStudents, getSubjects, getResults, createResult, deleteResult } from '../services/api';
import { Exam, Student, Subject, Result } from '../types';

const GRADING_SCALE = [
  { grade: 'A1', range: '75-100', color: '#10B981' },
  { grade: 'B2', range: '70-74', color: '#3B82F6' },
  { grade: 'B3', range: '65-69', color: '#6366F1' },
  { grade: 'C4', range: '60-64', color: '#8B5CF6' },
  { grade: 'C5', range: '55-59', color: '#F59E0B' },
  { grade: 'C6', range: '50-54', color: '#F97316' },
  { grade: 'D7', range: '45-49', color: '#EF4444' },
  { grade: 'E8', range: '40-44', color: '#DC2626' },
  { grade: 'F9', range: '0-39', color: '#991B1B' },
];

const ResultsScreen = () => {
  const [selectedExamId, setSelectedExamId] = useState('');
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [selectedSubjectId, setSelectedSubjectId] = useState('');
  const [score, setScore] = useState('');
  const [showExamPicker, setShowExamPicker] = useState(false);
  const [showStudentPicker, setShowStudentPicker] = useState(false);
  const [showSubjectPicker, setShowSubjectPicker] = useState(false);

  const { data: exams } = useAPI<Exam[]>(() => getExams(), []);
  const { data: students } = useAPI<Student[]>(() => getStudents(), []);
  const { data: subjects } = useAPI<Subject[]>(() => getSubjects(), []);
  const { data: results, loading, refresh } = useAPI<Result[]>(() => getResults(selectedExamId), [selectedExamId]);

  const selectedExam = exams?.find(e => e.id === selectedExamId);
  const selectedStudent = students?.find(s => s.id === selectedStudentId);
  const selectedSubject = subjects?.find(s => s.id === selectedSubjectId);

  const handleSubmitScore = async () => {
    if (!selectedExamId || !selectedStudentId || !selectedSubjectId || !score) {
      Alert.alert('Error', 'Select exam, student, subject, and enter a score');
      return;
    }
    const scoreNum = parseFloat(score);
    if (isNaN(scoreNum) || scoreNum < 0 || scoreNum > 100) {
      Alert.alert('Error', 'Score must be between 0 and 100');
      return;
    }
    try {
      await createResult({ student_id: selectedStudentId, exam_id: selectedExamId, subject_id: selectedSubjectId, score: scoreNum, total_marks: 100 });
      setScore('');
      setSelectedStudentId('');
      setSelectedSubjectId('');
      refresh();
      Alert.alert('Success', 'Result recorded');
    } catch (err: any) {
      Alert.alert('Error', err.message);
    }
  };

  const handleDelete = (id: string) => {
    Alert.alert('Delete Result', 'Remove this result?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => { await deleteResult(id); refresh(); } },
    ]);
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView refreshControl={<RefreshControl refreshing={loading} onRefresh={refresh} />} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.title}>Results & Grading</Text>
          <Text style={styles.subtitle}>Enter and manage student scores</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Grading Scale Reference</Text>
          <View style={styles.gradeGrid}>
            {GRADING_SCALE.map(g => (
              <View key={g.grade} style={styles.gradeItem}>
                <View style={[styles.gradeBadge, { backgroundColor: g.color + '20' }]}>
                  <Text style={[styles.gradeText, { color: g.color }]}>{g.grade}</Text>
                </View>
                <Text style={styles.gradeRange}>{g.range}%</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Enter Results</Text>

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
                  <Text style={styles.pickerText}>{e.name} - {e.class_name}</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}

          {selectedExamId && (
            <>
              <Text style={styles.inputLabel}>Select Student</Text>
              <TouchableOpacity style={styles.dropdown} onPress={() => setShowStudentPicker(!showStudentPicker)}>
                <Text style={selectedStudent ? styles.dropdownTextSelected : styles.dropdownText}>
                  {selectedStudent ? selectedStudent.name : 'Choose a student...'}
                </Text>
                <MaterialCommunityIcons name="chevron-down" size={20} color={Colors.textSecondary} />
              </TouchableOpacity>
              {showStudentPicker && (
                <View style={styles.pickerList}>
                  {students?.map(s => (
                    <TouchableOpacity key={s.id} style={styles.pickerItem} onPress={() => { setSelectedStudentId(s.id); setShowStudentPicker(false); }}>
                      <Text style={styles.pickerText}>{s.name} ({s.class_name})</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}

              <Text style={styles.inputLabel}>Select Subject</Text>
              <TouchableOpacity style={styles.dropdown} onPress={() => setShowSubjectPicker(!showSubjectPicker)}>
                <Text style={selectedSubject ? styles.dropdownTextSelected : styles.dropdownText}>
                  {selectedSubject ? selectedSubject.name : 'Choose a subject...'}
                </Text>
                <MaterialCommunityIcons name="chevron-down" size={20} color={Colors.textSecondary} />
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

              <Text style={styles.inputLabel}>Score (0-100)</Text>
              <TextInput style={styles.input} value={score} onChangeText={setScore} keyboardType="numeric" placeholder="Enter score" placeholderTextColor={Colors.textTertiary} />

              <TouchableOpacity style={styles.submitBtn} onPress={handleSubmitScore}>
                <MaterialCommunityIcons name="check" size={18} color={Colors.white} />
                <Text style={styles.submitBtnText}>Record Score</Text>
              </TouchableOpacity>
            </>
          )}
        </View>

        {selectedExamId && results && results.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Recorded Results ({results.length})</Text>
            {results.map(r => (
              <View key={r.id} style={styles.resultRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.resultName}>{r.student_name}</Text>
                  <Text style={styles.resultSub}>{r.subject_name}</Text>
                </View>
                <Text style={styles.resultScore}>{r.score}/{r.total_marks}</Text>
                <View style={[styles.resultGrade, { backgroundColor: getGradeColor(r.grade) + '20' }]}>
                  <Text style={[styles.resultGradeText, { color: getGradeColor(r.grade) }]}>{r.grade}</Text>
                </View>
                <Text style={styles.resultPct}>{r.percentage}%</Text>
                <TouchableOpacity onPress={() => handleDelete(r.id)} style={{ padding: 4 }}>
                  <MaterialCommunityIcons name="trash-can-outline" size={16} color={Colors.danger} />
                </TouchableOpacity>
              </View>
            ))}
          </View>
        )}
        <View style={{ height: 30 }} />
      </ScrollView>
    </SafeAreaView>
  );
};

function getGradeColor(grade: string): string {
  const found = GRADING_SCALE.find(g => g.grade === grade);
  return found?.color || Colors.textSecondary;
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { padding: Spacing.base },
  title: { ...Typography.h2, color: Colors.textPrimary },
  subtitle: { ...Typography.bodySmall, color: Colors.textSecondary, marginTop: 2 },
  section: { backgroundColor: Colors.white, borderRadius: BorderRadius.lg, marginHorizontal: Spacing.base, marginBottom: 12, padding: Spacing.base },
  sectionTitle: { ...Typography.h4, color: Colors.textPrimary, marginBottom: 12 },
  gradeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  gradeItem: { flexDirection: 'row', alignItems: 'center', width: '30%', marginBottom: 6 },
  gradeBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6, marginRight: 6 },
  gradeText: { ...Typography.caption, fontWeight: '700', fontSize: 12 },
  gradeRange: { ...Typography.caption, color: Colors.textSecondary, fontSize: 11 },
  inputLabel: { ...Typography.caption, color: Colors.textSecondary, fontWeight: '600', marginBottom: 6, marginTop: 12 },
  dropdown: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: Colors.surfaceVariant, borderRadius: BorderRadius.md, paddingHorizontal: 14, paddingVertical: 12, borderWidth: 1, borderColor: Colors.border },
  dropdownText: { ...Typography.body, color: Colors.textTertiary },
  dropdownTextSelected: { ...Typography.body, color: Colors.textPrimary },
  pickerList: { backgroundColor: Colors.surfaceVariant, borderRadius: BorderRadius.md, marginTop: 4, borderWidth: 1, borderColor: Colors.border, maxHeight: 200 },
  pickerItem: { paddingVertical: 12, paddingHorizontal: 14, borderBottomWidth: 1, borderBottomColor: Colors.borderLight },
  pickerText: { ...Typography.body, color: Colors.textPrimary },
  input: { backgroundColor: Colors.surfaceVariant, borderRadius: BorderRadius.md, paddingHorizontal: 14, paddingVertical: 12, ...Typography.body, color: Colors.textPrimary, borderWidth: 1, borderColor: Colors.border },
  submitBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.accent, borderRadius: BorderRadius.md, paddingVertical: 14, marginTop: 16 },
  submitBtnText: { ...Typography.button, color: Colors.white, marginLeft: 6 },
  resultRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: Colors.borderLight },
  resultName: { ...Typography.subtitle, color: Colors.textPrimary, fontSize: 13 },
  resultSub: { ...Typography.caption, color: Colors.textSecondary },
  resultScore: { ...Typography.subtitle, color: Colors.textPrimary, marginHorizontal: 8, fontSize: 13 },
  resultGrade: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6, marginHorizontal: 4 },
  resultGradeText: { ...Typography.caption, fontWeight: '700', fontSize: 11 },
  resultPct: { ...Typography.caption, color: Colors.textSecondary, marginHorizontal: 4, width: 40, textAlign: 'right' },
});

export default ResultsScreen;
