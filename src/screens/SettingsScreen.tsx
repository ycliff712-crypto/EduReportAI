import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, TextInput, Alert, RefreshControl, Linking } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors } from '../theme';
import { useAuth } from '../context/AuthContext';
import { useAPI } from '../services/hooks';
import { getSettings, updateSchoolName, clearAllResults, deleteAllStudents } from '../services/api';
import { Settings } from '../types';
import AppHeader from '../components/AppHeader';

const APP_VERSION = '1.0.0';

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
    <View style={styles.container}>
      <AppHeader onRefresh={refresh} />
      <ScrollView refreshControl={<RefreshControl refreshing={loading} onRefresh={refresh} />} showsVerticalScrollIndicator={false}>
        <Text style={styles.pageTitle}>Settings</Text>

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
          <Text style={styles.sectionTitle}>About</Text>
          <View style={styles.aboutRow}>
            <View style={[styles.settingsIcon, { backgroundColor: '#8B5CF615' }]}>
              <MaterialCommunityIcons name="information" size={20} color="#8B5CF6" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.settingsLabel}>App Version</Text>
              <Text style={styles.settingsValue}>{APP_VERSION}</Text>
            </View>
          </View>
          <View style={styles.aboutRow}>
            <View style={[styles.settingsIcon, { backgroundColor: Colors.accent + '15' }]}>
              <MaterialCommunityIcons name="code-tags" size={20} color={Colors.accent} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.settingsLabel}>Developed by</Text>
              <Text style={styles.settingsValue}>Spycotech</Text>
            </View>
          </View>
          <View style={styles.aboutRow}>
            <View style={[styles.settingsIcon, { backgroundColor: Colors.success + '15' }]}>
              <MaterialCommunityIcons name="account-star" size={20} color={Colors.success} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.settingsLabel}>Developer</Text>
              <Text style={styles.settingsValue}>Benjamin Larweh</Text>
            </View>
          </View>
          <View style={styles.aboutDivider} />
          <Text style={styles.aboutDescription}>
            EduReport AI is an intelligent school management and reporting system that leverages AI to provide comprehensive student performance analysis, automated report generation, and actionable insights for educators.
          </Text>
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

        <View style={styles.footer}>
          <Text style={styles.footerText}>EduReport AI v{APP_VERSION}</Text>
          <Text style={styles.footerText}>Developed by Spycotech - Benjamin Larweh</Text>
        </View>

        <View style={{ height: 30 }} />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F1F5F9' },
  pageTitle: { fontSize: 20, fontWeight: '700', color: Colors.textPrimary, paddingHorizontal: 16, paddingTop: 14, paddingBottom: 8 },
  section: { backgroundColor: Colors.white, borderRadius: 12, marginHorizontal: 12, marginBottom: 12, padding: 16, elevation: 1, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 3 },
  sectionTitle: { fontSize: 15, fontWeight: '700', color: Colors.textPrimary, marginBottom: 12 },
  settingsRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8 },
  settingsIcon: { width: 40, height: 40, borderRadius: 10, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  settingsLabel: { fontSize: 14, fontWeight: '600', color: Colors.textPrimary },
  settingsValue: { fontSize: 12, color: Colors.textSecondary, marginTop: 1 },
  roleBadge: { backgroundColor: Colors.accent + '15', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6 },
  roleBadgeText: { fontSize: 11, color: Colors.accent, fontWeight: '600', textTransform: 'capitalize' },
  setNameBtn: { backgroundColor: Colors.accent, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 8 },
  setNameBtnText: { fontSize: 12, color: Colors.white, fontWeight: '600' },
  input: { backgroundColor: '#F8FAFC', borderRadius: 8, paddingHorizontal: 14, paddingVertical: 12, fontSize: 14, color: Colors.textPrimary, borderWidth: 1, borderColor: '#E2E8F0' },
  editButtons: { flexDirection: 'row', justifyContent: 'flex-end', gap: 10, marginTop: 10 },
  cancelBtn: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 8, borderWidth: 1, borderColor: '#E2E8F0' },
  cancelBtnText: { fontSize: 13, color: Colors.textSecondary, fontWeight: '500' },
  saveBtn: { backgroundColor: Colors.accent, paddingHorizontal: 16, paddingVertical: 10, borderRadius: 8 },
  saveBtnText: { fontSize: 13, color: Colors.white, fontWeight: '600' },
  dataGrid: { flexDirection: 'row', flexWrap: 'wrap' },
  dataItem: { width: '33%', alignItems: 'center', marginBottom: 16 },
  dataIcon: { width: 40, height: 40, borderRadius: 10, justifyContent: 'center', alignItems: 'center', marginBottom: 6 },
  dataValue: { fontSize: 20, fontWeight: '800', color: Colors.textPrimary },
  dataLabel: { fontSize: 11, color: Colors.textSecondary },
  aboutRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
  aboutDivider: { height: 1, backgroundColor: '#E2E8F0', marginVertical: 12 },
  aboutDescription: { fontSize: 13, color: Colors.textSecondary, lineHeight: 19 },
  dangerHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  dangerBtn: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: '#FEE2E2' },
  dangerBtnTitle: { fontSize: 14, fontWeight: '600', color: Colors.danger },
  dangerBtnSub: { fontSize: 11, color: Colors.textTertiary, marginTop: 2 },
  logoutBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.white, borderRadius: 12, marginHorizontal: 12, marginBottom: 12, paddingVertical: 14, borderWidth: 1, borderColor: '#FEE2E2' },
  logoutBtnText: { fontSize: 14, fontWeight: '600', color: Colors.danger, marginLeft: 8 },
  footer: { alignItems: 'center', paddingVertical: 16 },
  footerText: { fontSize: 11, color: Colors.textTertiary, lineHeight: 18 },
});

export default SettingsScreen;
