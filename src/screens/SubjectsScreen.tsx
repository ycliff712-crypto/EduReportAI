import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, TextInput, Modal, Alert, RefreshControl, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors, Spacing, BorderRadius, Typography } from '../theme';
import { useAPI } from '../services/hooks';
import { getSubjects, createSubject, deleteSubject } from '../services/api';
import { Subject } from '../types';

const SUBJECT_ICONS: Record<string, string> = {
  'Mathematics': 'calculator-variant',
  'English': 'alphabetical',
  'Science': 'flask',
  'Physics': 'atom',
  'Chemistry': 'flask-round-bottom',
  'Biology': 'leaf',
  'History': 'book-open-page-variant',
  'Geography': 'earth',
  'Computer': 'laptop',
  'Art': 'palette',
};

const SUBJECT_COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899', '#06B6D4', '#F97316'];

const SubjectsScreen = () => {
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name: '', code: '', subject_type: 'Core' });
  const { data: subjects, loading, refresh } = useAPI<Subject[]>(() => getSubjects(), []);

  const handleCreate = async () => {
    if (!form.name || !form.code) {
      Alert.alert('Error', 'Name and Code are required');
      return;
    }
    try {
      await createSubject(form);
      setShowModal(false);
      setForm({ name: '', code: '', subject_type: 'Core' });
      refresh();
    } catch (err: any) {
      Alert.alert('Error', err.message);
    }
  };

  const handleDelete = (id: string, name: string) => {
    Alert.alert('Delete Subject', `Remove ${name}?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => { await deleteSubject(id); refresh(); } },
    ]);
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView refreshControl={<RefreshControl refreshing={loading} onRefresh={refresh} />} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>Subjects</Text>
            <Text style={styles.subtitle}>Manage all subjects</Text>
          </View>
          <TouchableOpacity style={styles.addBtn} onPress={() => setShowModal(true)}>
            <MaterialCommunityIcons name="plus" size={18} color={Colors.white} />
            <Text style={styles.addBtnText}>Add Subject</Text>
          </TouchableOpacity>
        </View>

        {loading && !subjects ? (
          <ActivityIndicator size="large" color={Colors.accent} style={{ marginTop: 40 }} />
        ) : subjects && subjects.length > 0 ? (
          <View style={styles.grid}>
            {subjects.map((s, idx) => {
              const color = SUBJECT_COLORS[idx % SUBJECT_COLORS.length];
              const iconName = Object.entries(SUBJECT_ICONS).find(([k]) => s.name.toLowerCase().includes(k.toLowerCase()))?.[1] || 'book';
              return (
                <View key={s.id} style={styles.card}>
                  <View style={styles.cardTop}>
                    <View style={[styles.iconCircle, { backgroundColor: color + '20' }]}>
                      <MaterialCommunityIcons name={iconName as any} size={24} color={color} />
                    </View>
                    <TouchableOpacity onPress={() => handleDelete(s.id, s.name)}>
                      <MaterialCommunityIcons name="trash-can-outline" size={18} color={Colors.danger} />
                    </TouchableOpacity>
                  </View>
                  <Text style={styles.cardName}>{s.name}</Text>
                  <Text style={styles.cardCode}>{s.code}</Text>
                  <View style={[styles.typeBadge, { backgroundColor: s.subject_type === 'Core' ? Colors.accent + '15' : Colors.success + '15' }]}>
                    <Text style={[styles.typeBadgeText, { color: s.subject_type === 'Core' ? Colors.accent : Colors.success }]}>{s.subject_type}</Text>
                  </View>
                </View>
              );
            })}
          </View>
        ) : (
          <Text style={styles.emptyText}>No subjects added yet</Text>
        )}
        <View style={{ height: 30 }} />
      </ScrollView>

      <Modal visible={showModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add Subject</Text>
              <TouchableOpacity onPress={() => setShowModal(false)}>
                <MaterialCommunityIcons name="close" size={24} color={Colors.textSecondary} />
              </TouchableOpacity>
            </View>
            <Text style={styles.inputLabel}>Subject Name *</Text>
            <TextInput style={styles.input} value={form.name} onChangeText={(v) => setForm({ ...form, name: v })} placeholder="e.g. Mathematics" placeholderTextColor={Colors.textTertiary} />
            <Text style={styles.inputLabel}>Subject Code *</Text>
            <TextInput style={styles.input} value={form.code} onChangeText={(v) => setForm({ ...form, code: v })} placeholder="e.g. MATH101" placeholderTextColor={Colors.textTertiary} />
            <Text style={styles.inputLabel}>Type *</Text>
            <View style={styles.typeRow}>
              {['Core', 'Elective'].map(t => (
                <TouchableOpacity key={t} style={[styles.typeOption, form.subject_type === t && styles.typeSelected]} onPress={() => setForm({ ...form, subject_type: t })}>
                  <Text style={[styles.typeOptionText, form.subject_type === t && styles.typeSelectedText]}>{t}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <TouchableOpacity style={styles.submitBtn} onPress={handleCreate}>
              <Text style={styles.submitBtnText}>Add Subject</Text>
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
  grid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: Spacing.base },
  card: { width: '47%', backgroundColor: Colors.white, borderRadius: BorderRadius.lg, padding: 16, marginBottom: 12, marginRight: '6%' },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  iconCircle: { width: 44, height: 44, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  cardName: { ...Typography.subtitle, color: Colors.textPrimary, fontWeight: '600' },
  cardCode: { ...Typography.caption, color: Colors.textSecondary, marginTop: 2 },
  typeBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6, alignSelf: 'flex-start', marginTop: 8 },
  typeBadgeText: { ...Typography.caption, fontWeight: '600', fontSize: 11 },
  emptyText: { ...Typography.body, color: Colors.textTertiary, textAlign: 'center', paddingVertical: 60 },
  modalOverlay: { flex: 1, backgroundColor: Colors.overlay, justifyContent: 'flex-end' },
  modalContent: { backgroundColor: Colors.white, borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  modalTitle: { ...Typography.h3, color: Colors.textPrimary },
  inputLabel: { ...Typography.caption, color: Colors.textSecondary, fontWeight: '600', marginBottom: 6, marginTop: 12 },
  input: { backgroundColor: Colors.surfaceVariant, borderRadius: BorderRadius.md, paddingHorizontal: 14, paddingVertical: 12, ...Typography.body, color: Colors.textPrimary, borderWidth: 1, borderColor: Colors.border },
  typeRow: { flexDirection: 'row', gap: 10 },
  typeOption: { flex: 1, paddingVertical: 12, borderRadius: BorderRadius.md, borderWidth: 1, borderColor: Colors.border, alignItems: 'center' },
  typeSelected: { backgroundColor: Colors.accent, borderColor: Colors.accent },
  typeOptionText: { ...Typography.subtitle, color: Colors.textSecondary },
  typeSelectedText: { color: Colors.white },
  submitBtn: { backgroundColor: Colors.accent, borderRadius: BorderRadius.md, paddingVertical: 14, alignItems: 'center', marginTop: 24, marginBottom: 10 },
  submitBtnText: { ...Typography.button, color: Colors.white },
});

export default SubjectsScreen;
