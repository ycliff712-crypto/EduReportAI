import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, TextInput, Alert, RefreshControl, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors, Spacing, BorderRadius, Typography } from '../theme';
import { useAuth } from '../context/AuthContext';
import { useAPI } from '../services/hooks';
import { getSettings, updateSchoolName, clearAllResults, deleteAllStudents } from '../services/api';
import { Settings } from '../types';

const SettingsScreen = () => {
  const { user, signOut } = useAuth();
  const { data: settings, loading, refresh } = useAPI<Settings>(() => getSettings(), []);
  const [editingSchoolName, setEditingSchoolName] = useState(false);
  const [schoolNameInput, setSchoolNameInput] = useState('');

  const handleSaveSchoolName = async () => {
    if (!schoolNameInput.trim()) {
      Alert.alert('Error', 'School name cannot be empty');
      return;
    }
    try {
      await updateSchoolName(schoolNameInput.trim());
      setEditingSchoolName(false);
      refresh();
      Alert.alert('Success', 'School name updated');
    } catch (err: any) {
      Alert.alert('Error', err.message);
    }
  };

  const handleClearResults = () => {
    Alert.alert('Clear All Results & AI Reports', 'This will permanently delete all results and AI reports. This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Clear All', style: 'destructive', onPress: async () => {
        try {
          await clearAllResults();
          refresh();
          Alert.alert('Done', 'All results and AI reports have been cleared');
        } catch (err: any) {
          Alert.alert('Error', err.message);
        }
      }},
    ]);
  };

  const handleDeleteStudents = () => {
    Alert.alert('Delete All Students', 'This will permanently delete all students and their associated results. This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete All', style: 'destructive', onPress: async () => {
        try {
          await deleteAllStudents();
          refresh();
          Alert.alert('Done', 'All students have been deleted');
        } catch (err: any) {
          Alert.alert('Error', err.message);
        }
      }},
    ]);
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView refreshControl={<RefreshControl refreshing={loading} onRefresh={refresh} />} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.title}>Settings</Text>
          <Text style={styles.subtitle}>Manage your school and account</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Account</Text>
          <View style={styles.settingsRow}>
            <View style={[styles.settingsIcon, { backgroundColor: Colors.accent + '15' }]}>
              <MaterialCommunityIcons name="account" size={20} color={Colors.accent} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.settingsLabel}>{settings?.account_name || user?.name || 'User'}</Text>
              <Text style={styles.settingsValue}>{settings?.account_email || user?.email || ''}</Text>
            </View>
            <View style={styles.roleBadge}>
              <Text style={styles.roleBadgeText}>{settings?.account_role || user?.role || 'admin'}</Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>School Profile</Text>
          {editingSchoolName ? (
            <View>
              <TextInput
                style={styles.input}
                value={schoolNameInput}
                onChangeText={setSchoolNameInput}
                placeholder="Enter school name"
                placeholderTextColor={Colors.textTertiary}
                autoFocus
              />
              <View style={styles.editButtons}>
                <TouchableOpacity style={styles.cancelBtn} onPress={() => setEditingSchoolName(false)}>
                  <Text style={styles.cancelBtnText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.saveBtn} onPress={handleSaveSchoolName}>
                  <Text style={styles.saveBtnText}>Save</Text>
                </TouchableOpacity>
              </View>
            </View>
          ) : (
            <TouchableOpacity style={styles.settingsRow} onPress={() => {
              setSchoolNameInput(settings?.school_name || '');
              setEditingSchoolName(true);
            }}>
              <View style={[styles.settingsIcon, { backgroundColor: Colors.success + '15' }]}>
                <MaterialCommunityIcons name="school" size={20} color={Colors.success} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.settingsLabel}>School Name</Text>
                <Text style={styles.settingsValue}>{settings?.school_name || 'Not set'}</Text>
              </View>
              <TouchableOpacity style={styles.setNameBtn} onPress={() => {
                setSchoolNameInput(settings?.school_name || '');
                setEditingSchoolName(true);
              }}>
                <Text style={styles.setNameBtnText}>Set Name</Text>
              </TouchableOpacity>
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Data Overview</Text>
          <View style={styles.dataGrid}>
            {[
              { label: 'Students', value: settings?.data_overview.students || 0, icon: 'account-group', color: Colors.accent },
              { label: 'Classes', value: settings?.data_overview.classes || 0, icon: 'google-classroom', color: Colors.success },
              { label: 'Subjects', value: settings?.data_overview.subjects || 0, icon: 'book', color: '#8B5CF6' },
              { label: 'Exams', value: settings?.data_overview.exams || 0, icon: 'clipboard-text', color: Colors.warning },
              { label: 'Results', value: settings?.data_overview.results || 0, icon: 'file-document', color: '#EC4899' },
              { label: 'AI Reports', value: settings?.data_overview.ai_reports || 0, icon: 'creation', color: '#06B6D4' },
            ].map(d => (
              <View key={d.label} style={styles.dataItem}>
                <View style={[styles.dataIcon, { backgroundColor: d.color + '15' }]}>
                  <MaterialCommunityIcons name={d.icon as any} size={20} color={d.color} />
                </View>
                <Text style={styles.dataValue}>{d.value}</Text>
                <Text style={styles.dataLabel}>{d.label}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.dangerHeader}>
            <MaterialCommunityIcons name="alert-circle" size={20} color={Colors.danger} />
            <Text style={[styles.sectionTitle, { color: Colors.danger, marginLeft: 8, marginBottom: 0 }]}>Danger Zone</Text>
          </View>
          <TouchableOpacity style={styles.dangerBtn} onPress={handleClearResults}>
            <MaterialCommunityIcons name="delete-sweep" size={20} color={Colors.danger} />
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={styles.dangerBtnTitle}>Clear All Results & AI Reports</Text>
              <Text style={styles.dangerBtnSub}>Permanently delete all recorded results and generated reports</Text>
            </View>
          </TouchableOpacity>
          <TouchableOpacity style={styles.dangerBtn} onPress={handleDeleteStudents}>
            <MaterialCommunityIcons name="account-remove" size={20} color={Colors.danger} />
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={styles.dangerBtnTitle}>Delete All Students</Text>
              <Text style={styles.dangerBtnSub}>Permanently delete all enrolled students and their data</Text>
            </View>
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.logoutBtn} onPress={signOut}>
          <MaterialCommunityIcons name="logout" size={20} color={Colors.danger} />
          <Text style={styles.logoutBtnText}>Sign Out</Text>
        </TouchableOpacity>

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
  settingsRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8 },
  settingsIcon: { width: 40, height: 40, borderRadius: 10, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  settingsLabel: { ...Typography.subtitle, color: Colors.textPrimary },
  settingsValue: { ...Typography.caption, color: Colors.textSecondary },
  roleBadge: { backgroundColor: Colors.accent + '15', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6 },
  roleBadgeText: { ...Typography.caption, color: Colors.accent, fontWeight: '600', textTransform: 'capitalize' },
  setNameBtn: { backgroundColor: Colors.accent, paddingHorizontal: 14, paddingVertical: 8, borderRadius: BorderRadius.md },
  setNameBtnText: { ...Typography.caption, color: Colors.white, fontWeight: '600' },
  input: { backgroundColor: Colors.surfaceVariant, borderRadius: BorderRadius.md, paddingHorizontal: 14, paddingVertical: 12, ...Typography.body, color: Colors.textPrimary, borderWidth: 1, borderColor: Colors.border },
  editButtons: { flexDirection: 'row', justifyContent: 'flex-end', gap: 10, marginTop: 10 },
  cancelBtn: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: BorderRadius.md, borderWidth: 1, borderColor: Colors.border },
  cancelBtnText: { ...Typography.button, color: Colors.textSecondary, fontSize: 13 },
  saveBtn: { backgroundColor: Colors.accent, paddingHorizontal: 16, paddingVertical: 10, borderRadius: BorderRadius.md },
  saveBtnText: { ...Typography.button, color: Colors.white, fontSize: 13 },
  dataGrid: { flexDirection: 'row', flexWrap: 'wrap' },
  dataItem: { width: '33%', alignItems: 'center', marginBottom: 16 },
  dataIcon: { width: 40, height: 40, borderRadius: 10, justifyContent: 'center', alignItems: 'center', marginBottom: 6 },
  dataValue: { ...Typography.h3, color: Colors.textPrimary },
  dataLabel: { ...Typography.caption, color: Colors.textSecondary },
  dangerHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  dangerBtn: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: Colors.borderLight },
  dangerBtnTitle: { ...Typography.subtitle, color: Colors.danger, fontSize: 14 },
  dangerBtnSub: { ...Typography.caption, color: Colors.textTertiary, marginTop: 2 },
  logoutBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.white, borderRadius: BorderRadius.lg, marginHorizontal: Spacing.base, marginBottom: 12, paddingVertical: 14, borderWidth: 1, borderColor: Colors.dangerLight },
  logoutBtnText: { ...Typography.button, color: Colors.danger, marginLeft: 8 },
});

export default SettingsScreen;
