import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Alert, Platform } from 'react-native';

const API_URL = 'https://edureport-ai-api.fly.dev';

type ExportFormat = 'pdf' | 'csv' | 'docx';
type ExportResource = 'students' | 'results' | 'reports';

const MIME: Record<ExportFormat, string> = {
  pdf: 'application/pdf',
  csv: 'text/csv',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
};

const EXT: Record<ExportFormat, string> = {
  pdf: '.pdf',
  csv: '.csv',
  docx: '.docx',
};

export async function exportData(
  resource: ExportResource,
  format: ExportFormat,
  queryParams: Record<string, string> = {},
): Promise<void> {
  try {
    const token = await AsyncStorage.getItem('token');
    if (!token) {
      Alert.alert('Error', 'Please log in to export data.');
      return;
    }

    const params = new URLSearchParams(queryParams).toString();
    const url = `${API_URL}/api/export/${resource}/${format}${params ? '?' + params : ''}`;

    if (Platform.OS === 'web') {
      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error('Export failed');
      const blob = await res.blob();
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `${resource}${EXT[format]}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(a.href);
      return;
    }

    const filename = `${resource}_${Date.now()}${EXT[format]}`;
    const fileUri = `${FileSystem.documentDirectory}${filename}`;

    const result = await FileSystem.downloadAsync(url, fileUri, {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (result.status !== 200) {
      Alert.alert('Error', 'Failed to download file. Please try again.');
      return;
    }

    const canShare = await Sharing.isAvailableAsync();
    if (canShare) {
      await Sharing.shareAsync(result.uri, {
        mimeType: MIME[format],
        dialogTitle: `Export ${resource}`,
      });
    } else {
      Alert.alert('Success', `File saved to ${result.uri}`);
    }
  } catch (error: any) {
    Alert.alert('Export Error', error.message || 'Something went wrong.');
  }
}
