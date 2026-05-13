import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useDrawer } from '../context/DrawerContext';
import { useAuth } from '../context/AuthContext';
import { Colors, Typography } from '../theme';

interface AppHeaderProps {
  onRefresh?: () => void;
}

const AppHeader: React.FC<AppHeaderProps> = ({ onRefresh }) => {
  const { open } = useDrawer();
  const { user } = useAuth();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
      <View style={styles.top}>
        <View style={styles.schoolRow}>
          <MaterialCommunityIcons name="check-decagram" size={18} color={Colors.accent} />
          <Text style={styles.schoolName}>{user?.school || 'Smart School'}</Text>
        </View>
        {onRefresh && (
          <TouchableOpacity onPress={onRefresh}>
            <MaterialCommunityIcons name="refresh" size={22} color={Colors.textSecondary} />
          </TouchableOpacity>
        )}
      </View>
      <View style={styles.bottom}>
        <TouchableOpacity onPress={open} style={styles.hamburger}>
          <MaterialCommunityIcons name="menu" size={24} color={Colors.textPrimary} />
        </TouchableOpacity>
        <View style={styles.logoRow}>
          <MaterialCommunityIcons name="creation" size={22} color={Colors.accent} />
          <Text style={styles.logoText}>EduReport AI</Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    backgroundColor: Colors.white,
    paddingHorizontal: 16,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  top: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  schoolRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  schoolName: {
    fontSize: 13,
    color: Colors.textSecondary,
    fontWeight: '500',
    marginLeft: 6,
  },
  bottom: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  hamburger: {
    marginRight: 12,
    padding: 2,
  },
  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logoText: {
    fontSize: 17,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginLeft: 8,
  },
});

export default AppHeader;
