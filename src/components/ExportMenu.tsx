import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Modal, StyleSheet, ActivityIndicator } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors } from '../theme';
import { exportData } from '../utils/export';

type ExportResource = 'students' | 'results' | 'reports';

interface ExportMenuProps {
  resource: ExportResource;
  queryParams?: Record<string, string>;
}

const FORMATS = [
  { key: 'pdf' as const, label: 'PDF Document', icon: 'file-pdf-box', color: '#EF4444' },
  { key: 'docx' as const, label: 'Word Document', icon: 'file-word-box', color: '#2563EB' },
  { key: 'csv' as const, label: 'CSV Spreadsheet', icon: 'file-delimited', color: '#10B981' },
];

const ExportMenu: React.FC<ExportMenuProps> = ({ resource, queryParams = {} }) => {
  const [visible, setVisible] = useState(false);
  const [loading, setLoading] = useState<string | null>(null);

  const handleExport = async (format: 'pdf' | 'csv' | 'docx') => {
    setLoading(format);
    await exportData(resource, format, queryParams);
    setLoading(null);
    setVisible(false);
  };

  return (
    <>
      <TouchableOpacity style={styles.exportBtn} onPress={() => setVisible(true)}>
        <MaterialCommunityIcons name="download" size={18} color={Colors.white} />
        <Text style={styles.exportBtnText}>Export</Text>
      </TouchableOpacity>

      <Modal transparent visible={visible} animationType="fade" onRequestClose={() => setVisible(false)}>
        <TouchableOpacity style={styles.overlay} activeOpacity={1} onPress={() => setVisible(false)}>
          <View style={styles.menu}>
            <Text style={styles.menuTitle}>Export {resource.charAt(0).toUpperCase() + resource.slice(1)}</Text>
            <Text style={styles.menuSub}>Choose a format</Text>
            {FORMATS.map(f => (
              <TouchableOpacity
                key={f.key}
                style={styles.formatRow}
                onPress={() => handleExport(f.key)}
                disabled={loading !== null}
              >
                <MaterialCommunityIcons name={f.icon as any} size={28} color={f.color} />
                <Text style={styles.formatLabel}>{f.label}</Text>
                {loading === f.key ? (
                  <ActivityIndicator size="small" color={Colors.accent} />
                ) : (
                  <MaterialCommunityIcons name="chevron-right" size={20} color={Colors.textSecondary} />
                )}
              </TouchableOpacity>
            ))}
            <TouchableOpacity style={styles.cancelBtn} onPress={() => setVisible(false)}>
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  exportBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.accent,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    gap: 6,
  },
  exportBtnText: {
    color: Colors.white,
    fontSize: 13,
    fontWeight: '600',
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  menu: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 24,
    width: '85%',
    maxWidth: 340,
  },
  menuTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: 4,
  },
  menuSub: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginBottom: 16,
  },
  formatRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    gap: 12,
  },
  formatLabel: {
    flex: 1,
    fontSize: 15,
    color: Colors.textPrimary,
    fontWeight: '500',
  },
  cancelBtn: {
    marginTop: 16,
    alignItems: 'center',
    paddingVertical: 10,
  },
  cancelText: {
    fontSize: 15,
    color: Colors.textSecondary,
    fontWeight: '600',
  },
});

export default ExportMenu;
