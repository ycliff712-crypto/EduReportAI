import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, TextInput, Modal, Alert, RefreshControl, ActivityIndicator } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors, Spacing, BorderRadius, Typography } from '../theme';
import { useAPI } from '../services/hooks';
import { getStudents, createStudent, deleteStudent } from '../services/api';
import { Student } from '../types';
import AppHeader from '../components/AppHeader';
import ExportMenu from '../components/ExportMenu';

const StudentsScreen = () => {
  const [search, setSearch] = useState('');
  const [classFilter, setClassFilter] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [showClassPicker, setShowClassPicker] = useState(false);
  const [form, setForm] = useState({ name: '', student_id: '', class_name: '', gender: 'Male', guardian_name: '' });

  const { data: students, loading, refresh } = useAPI<Student[]>(() => getStudents(search, classFilter), [search, classFilter]);

  const allClasses = students ? [...new Set(students.map(s => s.class_name))].sort() : [];
  const total = students?.length || 0;
  const maleCount = students?.filter(s => s.gender.toLowerCase() === 'male').length || 0;
  const femaleCount = students?.filter(s => s.gender.toLowerCase() === 'female').length || 0;
  const classCount = allClasses.length;

  const handleCreate = async () => {
    if (!form.name || !form.student_id || !form.class_name) {
      Alert.alert('Error', 'Name, Student ID, and Class are required');
      return;
    }
    try {
      await createStudent(form);
      setShowModal(false);
      setForm({ name: '', student_id: '', class_name: '', gender: 'Male', guardian_name: '' });
      refresh();
    } catch (err: any) {
      Alert.alert('Error', err.message);
    }
  };

  const handleDelete = (id: string, name: string) => {
    Alert.alert('Delete Student', `Remove ${name}?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => { await deleteStudent(id); refresh(); } },
    ]);
  };

  return (
    <View style={styles.container}>
      <AppHeader onRefresh={refresh} />
      <ScrollView refreshControl={<RefreshControl refreshing={loading} onRefresh={refresh} />} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>Students</Text>
          </View>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <ExportMenu resource="students" />
            <TouchableOpacity style={styles.addBtn} onPress={() => setShowModal(true)}>
              <MaterialCommunityIcons name="plus" size={18} color={Colors.white} />
              <Text style={styles.addBtnText}>Enroll Student</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.statsRow}>
          <View style={[styles.statCard, { borderLeftColor: Colors.accent }]}>
            <Text style={styles.statLabel}>Total</Text>
            <Text style={[styles.statValue, { color: Colors.accent }]}>{total}</Text>
          </View>
          <View style={[styles.statCard, { borderLeftColor: Colors.info }]}>
            <Text style={styles.statLabel}>Male</Text>
            <Text style={[styles.statValue, { color: Colors.info }]}>{maleCount}</Text>
          </View>
          <View style={[styles.statCard, { borderLeftColor: '#EC4899' }]}>
            <Text style={styles.statLabel}>Female</Text>
            <Text style={[styles.statValue, { color: '#EC4899' }]}>{femaleCount}</Text>
          </View>
          <View style={[styles.statCard, { borderLeftColor: Colors.success }]}>
            <Text style={styles.statLabel}>Classes</Text>
            <Text style={[styles.statValue, { color: Colors.success }]}>{classCount}</Text>
          </View>
        </View>

        <View style={styles.filterRow}>
          <View style={styles.searchBox}>
            <MaterialCommunityIcons name="magnify" size={20} color={Colors.textTertiary} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search by name or ID..."
              placeholderTextColor={Colors.textTertiary}
              value={search}
              onChangeText={setSearch}
            />
          </View>
          <TouchableOpacity style={styles.classDropdown} onPress={() => setShowClassPicker(!showClassPicker)}>
            <MaterialCommunityIcons name="filter-variant" size={18} color={Colors.textSecondary} />
            <Text style={styles.classDropdownText}>{classFilter || 'All Classes'}</Text>
            <MaterialCommunityIcons name="chevron-down" size={18} color={Colors.textSecondary} />
          </TouchableOpacity>
        </View>

        {showClassPicker && (
          <View style={styles.pickerList}>
            <TouchableOpacity style={styles.pickerItem} onPress={() => { setClassFilter(''); setShowClassPicker(false); }}>
              <Text style={styles.pickerText}>All Classes</Text>
            </TouchableOpacity>
            {allClasses.map(c => (
              <TouchableOpacity key={c} style={styles.pickerItem} onPress={() => { setClassFilter(c); setShowClassPicker(false); }}>
                <Text style={styles.pickerText}>{c}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        <View style={styles.tableCard}>
          <View style={styles.tableHeader}>
            <Text style={[styles.tableHeaderText, { flex: 2 }]}>Student</Text>
            <Text style={[styles.tableHeaderText, { flex: 2 }]}>ID</Text>
            <Text style={[styles.tableHeaderText, { flex: 1 }]}>Class</Text>
            <Text style={[styles.tableHeaderText, { flex: 1 }]}>Gender</Text>
            <Text style={[styles.tableHeaderText, { flex: 1.5 }]}>Guardian</Text>
            <Text style={[styles.tableHeaderText, { width: 36 }]}></Text>
          </View>
          {loading && !students ? (
            <ActivityIndicator size="small" color={Colors.accent} style={{ padding: 20 }} />
          ) : students && students.length > 0 ? (
            students.map((s) => (
              <View key={s.id} style={styles.tableRow}>
                <View style={{ flex: 2, flexDirection: 'row', alignItems: 'center' }}>
                  <View style={[styles.avatar, { backgroundColor: s.gender.toLowerCase() === 'female' ? '#EC4899' : Colors.accent }]}>
                    <Text style={styles.avatarText}>{s.name.charAt(0)}</Text>
                  </View>
                  <Text style={styles.studentName} numberOfLines={1}>{s.name}</Text>
                </View>
                <Text style={[styles.cellText, { flex: 2 }]} numberOfLines={1}>{s.student_id}</Text>
                <View style={{ flex: 1 }}>
                  <View style={styles.classBadge}>
                    <Text style={styles.classBadgeText}>{s.class_name}</Text>
                  </View>
                </View>
                <View style={{ flex: 1 }}>
                  <View style={[styles.genderBadge, { backgroundColor: s.gender.toLowerCase() === 'female' ? '#EC489920' : Colors.accent + '20' }]}>
                    <Text style={[styles.genderBadgeText, { color: s.gender.toLowerCase() === 'female' ? '#EC4899' : Colors.accent }]}>{s.gender}</Text>
                  </View>
                </View>
                <Text style={[styles.cellText, { flex: 1.5 }]} numberOfLines={1}>{s.guardian_name}</Text>
                <TouchableOpacity style={{ width: 36, alignItems: 'center' }} onPress={() => handleDelete(s.id, s.name)}>
                  <MaterialCommunityIcons name="trash-can-outline" size={18} color={Colors.danger} />
                </TouchableOpacity>
              </View>
            ))
          ) : (
            <Text style={styles.emptyText}>No students found</Text>
          )}
          <Text style={styles.showingText}>Showing {students?.length || 0} of {total} students</Text>
        </View>
        <View style={{ height: 30 }} />
      </ScrollView>

      <Modal visible={showModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Enroll Student</Text>
              <TouchableOpacity onPress={() => setShowModal(false)}>
                <MaterialCommunityIcons name="close" size={24} color={Colors.textSecondary} />
              </TouchableOpacity>
            </View>
            <ScrollView>
              <Text style={styles.inputLabel}>Full Name *</Text>
              <TextInput style={styles.input} value={form.name} onChangeText={(v) => setForm({ ...form, name: v })} placeholder="e.g. John Doe" placeholderTextColor={Colors.textTertiary} />
              <Text style={styles.inputLabel}>Student ID *</Text>
              <TextInput style={styles.input} value={form.student_id} onChangeText={(v) => setForm({ ...form, student_id: v })} placeholder="e.g. bscit/cr/01/24/0009" placeholderTextColor={Colors.textTertiary} />
              <Text style={styles.inputLabel}>Class *</Text>
              <TextInput style={styles.input} value={form.class_name} onChangeText={(v) => setForm({ ...form, class_name: v })} placeholder="e.g. JSS 1A" placeholderTextColor={Colors.textTertiary} />
              <Text style={styles.inputLabel}>Gender *</Text>
              <View style={styles.genderRow}>
                {['Male', 'Female'].map(g => (
                  <TouchableOpacity key={g} style={[styles.genderOption, form.gender === g && styles.genderSelected]} onPress={() => setForm({ ...form, gender: g })}>
                    <Text style={[styles.genderOptionText, form.gender === g && styles.genderSelectedText]}>{g}</Text>
                  </TouchableOpacity>
                ))}
              </View>
              <Text style={styles.inputLabel}>Guardian Name</Text>
              <TextInput style={styles.input} value={form.guardian_name} onChangeText={(v) => setForm({ ...form, guardian_name: v })} placeholder="Parent/Guardian name" placeholderTextColor={Colors.textTertiary} />
              <TouchableOpacity style={styles.submitBtn} onPress={handleCreate}>
                <Text style={styles.submitBtnText}>Enroll Student</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { padding: Spacing.base, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  title: { ...Typography.h2, color: Colors.textPrimary },
  subtitle: { ...Typography.bodySmall, color: Colors.textSecondary, marginTop: 2 },
  addBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.accent, paddingHorizontal: 14, paddingVertical: 10, borderRadius: BorderRadius.md },
  addBtnText: { ...Typography.button, color: Colors.white, fontSize: 13, marginLeft: 4 },
  statsRow: { flexDirection: 'row', paddingHorizontal: Spacing.base, marginBottom: 12 },
  statCard: { flex: 1, backgroundColor: Colors.white, borderRadius: BorderRadius.md, padding: 12, marginRight: 8, borderLeftWidth: 3 },
  statLabel: { ...Typography.caption, color: Colors.textSecondary },
  statValue: { ...Typography.h3, marginTop: 4 },
  filterRow: { flexDirection: 'row', paddingHorizontal: Spacing.base, marginBottom: 12 },
  searchBox: { flex: 1, flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.white, borderRadius: BorderRadius.md, paddingHorizontal: 12, marginRight: 8, borderWidth: 1, borderColor: Colors.border },
  searchInput: { flex: 1, ...Typography.body, color: Colors.textPrimary, paddingVertical: 10, marginLeft: 8 },
  classDropdown: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.white, borderRadius: BorderRadius.md, paddingHorizontal: 12, paddingVertical: 10, borderWidth: 1, borderColor: Colors.border },
  classDropdownText: { ...Typography.bodySmall, color: Colors.textSecondary, marginHorizontal: 6 },
  pickerList: { backgroundColor: Colors.white, marginHorizontal: Spacing.base, borderRadius: BorderRadius.md, marginBottom: 12, borderWidth: 1, borderColor: Colors.border },
  pickerItem: { paddingVertical: 12, paddingHorizontal: 16, borderBottomWidth: 1, borderBottomColor: Colors.borderLight },
  pickerText: { ...Typography.body, color: Colors.textPrimary },
  tableCard: { backgroundColor: Colors.white, borderRadius: BorderRadius.lg, marginHorizontal: Spacing.base, padding: Spacing.base },
  tableHeader: { flexDirection: 'row', paddingBottom: 10, borderBottomWidth: 1, borderBottomColor: Colors.border },
  tableHeaderText: { ...Typography.caption, color: Colors.textSecondary, fontWeight: '600' },
  tableRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: Colors.borderLight },
  avatar: { width: 28, height: 28, borderRadius: 14, justifyContent: 'center', alignItems: 'center', marginRight: 6 },
  avatarText: { ...Typography.caption, color: Colors.white, fontWeight: '700' },
  studentName: { ...Typography.bodySmall, color: Colors.textPrimary, fontWeight: '500', flex: 1 },
  cellText: { ...Typography.caption, color: Colors.textSecondary },
  classBadge: { backgroundColor: Colors.accent + '15', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6, alignSelf: 'flex-start' },
  classBadgeText: { ...Typography.caption, color: Colors.accent, fontWeight: '600', fontSize: 10 },
  genderBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6, alignSelf: 'flex-start' },
  genderBadgeText: { ...Typography.caption, fontWeight: '600', fontSize: 10 },
  showingText: { ...Typography.caption, color: Colors.textTertiary, marginTop: 12, textAlign: 'center' },
  emptyText: { ...Typography.body, color: Colors.textTertiary, textAlign: 'center', paddingVertical: 30 },
  modalOverlay: { flex: 1, backgroundColor: Colors.overlay, justifyContent: 'flex-end' },
  modalContent: { backgroundColor: Colors.white, borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20, maxHeight: '80%' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  modalTitle: { ...Typography.h3, color: Colors.textPrimary },
  inputLabel: { ...Typography.caption, color: Colors.textSecondary, fontWeight: '600', marginBottom: 6, marginTop: 12 },
  input: { backgroundColor: Colors.surfaceVariant, borderRadius: BorderRadius.md, paddingHorizontal: 14, paddingVertical: 12, ...Typography.body, color: Colors.textPrimary, borderWidth: 1, borderColor: Colors.border },
  genderRow: { flexDirection: 'row', gap: 10 },
  genderOption: { flex: 1, paddingVertical: 12, borderRadius: BorderRadius.md, borderWidth: 1, borderColor: Colors.border, alignItems: 'center' },
  genderSelected: { backgroundColor: Colors.accent, borderColor: Colors.accent },
  genderOptionText: { ...Typography.subtitle, color: Colors.textSecondary },
  genderSelectedText: { color: Colors.white },
  submitBtn: { backgroundColor: Colors.accent, borderRadius: BorderRadius.md, paddingVertical: 14, alignItems: 'center', marginTop: 24, marginBottom: 10 },
  submitBtnText: { ...Typography.button, color: Colors.white },
});

export default StudentsScreen;
