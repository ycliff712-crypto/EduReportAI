import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, TextInput, Modal, Alert, RefreshControl, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors, Spacing, BorderRadius, Typography } from '../theme';
import { useAPI } from '../services/hooks';
import { getExams, createExam, deleteExam } from '../services/api';
import { Exam } from '../types';

const ExamsScreen = () => {
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name: '', term: '1st Term', academic_year: '2025/2026', class_name: '' });
  const { data: exams, loading, refresh } = useAPI<Exam[]>(() => getExams(), []);

  const handleCreate = async () => {
    if (!form.name || !form.class_name) {
      Alert.alert('Error', 'Name and Class are required');
      return;
    }
    try {
      await createExam(form);
      setShowModal(false);
      setForm({ name: '', term: '1st Term', academic_year: '2025/2026', class_name: '' });
      refresh();
    } catch (err: any) {
      Alert.alert('Error', err.message);
    }
  };

  const handleDelete = (id: string, name: string) => {
    Alert.alert('Delete Exam', `Remove "${name}" and all its results?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => { await deleteExam(id); refresh(); } },
    ]);
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView refreshControl={<RefreshControl refreshing={loading} onRefresh={refresh} />} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>Exams</Text>
            <Text style={styles.subtitle}>Manage exam periods</Text>
          </View>
          <TouchableOpacity style={styles.addBtn} onPress={() => setShowModal(true)}>
            <MaterialCommunityIcons name="plus" size={18} color={Colors.white} />
            <Text style={styles.addBtnText}>Create Exam</Text>
          </TouchableOpacity>
        </View>

        {loading && !exams ? (
          <ActivityIndicator size="large" color={Colors.accent} style={{ marginTop: 40 }} />
        ) : exams && exams.length > 0 ? (
          exams.map((e) => (
            <View key={e.id} style={styles.card}>
              <View style={styles.cardTop}>
                <View style={styles.cardIcon}>
                  <MaterialCommunityIcons name="clipboard-text" size={24} color={Colors.accent} />
                </View>
                <TouchableOpacity onPress={() => handleDelete(e.id, e.name)}>
                  <MaterialCommunityIcons name="trash-can-outline" size={18} color={Colors.danger} />
                </TouchableOpacity>
              </View>
              <Text style={styles.cardName}>{e.name}</Text>
              <View style={styles.badgesRow}>
                <View style={[styles.badge, { backgroundColor: Colors.accent + '15' }]}>
                  <Text style={[styles.badgeText, { color: Colors.accent }]}>{e.term}</Text>
                </View>
                <View style={[styles.badge, { backgroundColor: Colors.success + '15' }]}>
                  <Text style={[styles.badgeText, { color: Colors.success }]}>{e.academic_year}</Text>
                </View>
                <View style={[styles.badge, { backgroundColor: '#8B5CF620' }]}>
                  <Text style={[styles.badgeText, { color: '#8B5CF6' }]}>{e.class_name}</Text>
                </View>
              </View>
            </View>
          ))
        ) : (
          <Text style={styles.emptyText}>No exams created yet</Text>
        )}
        <View style={{ height: 30 }} />
      </ScrollView>

      <Modal visible={showModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Create Exam</Text>
              <TouchableOpacity onPress={() => setShowModal(false)}>
                <MaterialCommunityIcons name="close" size={24} color={Colors.textSecondary} />
              </TouchableOpacity>
            </View>
            <Text style={styles.inputLabel}>Exam Name *</Text>
            <TextInput style={styles.input} value={form.name} onChangeText={(v) => setForm({ ...form, name: v })} placeholder="e.g. 1st Semester Exams" placeholderTextColor={Colors.textTertiary} />
            <Text style={styles.inputLabel}>Term</Text>
            <View style={styles.termRow}>
              {['1st Term', '2nd Term', '3rd Term'].map(t => (
                <TouchableOpacity key={t} style={[styles.termOption, form.term === t && styles.termSelected]} onPress={() => setForm({ ...form, term: t })}>
                  <Text style={[styles.termOptionText, form.term === t && styles.termSelectedText]}>{t}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <Text style={styles.inputLabel}>Academic Year</Text>
            <TextInput style={styles.input} value={form.academic_year} onChangeText={(v) => setForm({ ...form, academic_year: v })} placeholder="e.g. 2025/2026" placeholderTextColor={Colors.textTertiary} />
            <Text style={styles.inputLabel}>Class *</Text>
            <TextInput style={styles.input} value={form.class_name} onChangeText={(v) => setForm({ ...form, class_name: v })} placeholder="e.g. JSS 1A" placeholderTextColor={Colors.textTertiary} />
            <TouchableOpacity style={styles.submitBtn} onPress={handleCreate}>
              <Text style={styles.submitBtnText}>Create Exam</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { padding: Spacing.base, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  title: { ...Typography.h2, color: Colors.textPrimary },
  subtitle: { ...Typography.bodySmall, color: Colors.textSecondary, marginTop: 2 },
  addBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.accent, paddingHorizontal: 14, paddingVertical: 10, borderRadius: BorderRadius.md },
  addBtnText: { ...Typography.button, color: Colors.white, fontSize: 13, marginLeft: 4 },
  card: { backgroundColor: Colors.white, borderRadius: BorderRadius.lg, padding: 16, marginHorizontal: Spacing.base, marginBottom: 12 },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  cardIcon: { width: 44, height: 44, borderRadius: 12, backgroundColor: Colors.accent + '15', justifyContent: 'center', alignItems: 'center' },
  cardName: { ...Typography.h4, color: Colors.textPrimary, marginBottom: 8 },
  badgesRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6 },
  badgeText: { ...Typography.caption, fontWeight: '600', fontSize: 11 },
  emptyText: { ...Typography.body, color: Colors.textTertiary, textAlign: 'center', paddingVertical: 60 },
  modalOverlay: { flex: 1, backgroundColor: Colors.overlay, justifyContent: 'flex-end' },
  modalContent: { backgroundColor: Colors.white, borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  modalTitle: { ...Typography.h3, color: Colors.textPrimary },
  inputLabel: { ...Typography.caption, color: Colors.textSecondary, fontWeight: '600', marginBottom: 6, marginTop: 12 },
  input: { backgroundColor: Colors.surfaceVariant, borderRadius: BorderRadius.md, paddingHorizontal: 14, paddingVertical: 12, ...Typography.body, color: Colors.textPrimary, borderWidth: 1, borderColor: Colors.border },
  termRow: { flexDirection: 'row', gap: 8 },
  termOption: { flex: 1, paddingVertical: 10, borderRadius: BorderRadius.md, borderWidth: 1, borderColor: Colors.border, alignItems: 'center' },
  termSelected: { backgroundColor: Colors.accent, borderColor: Colors.accent },
  termOptionText: { ...Typography.caption, color: Colors.textSecondary, fontWeight: '600' },
  termSelectedText: { color: Colors.white },
  submitBtn: { backgroundColor: Colors.accent, borderRadius: BorderRadius.md, paddingVertical: 14, alignItems: 'center', marginTop: 24, marginBottom: 10 },
  submitBtnText: { ...Typography.button, color: Colors.white },
});

export default ExamsScreen;
