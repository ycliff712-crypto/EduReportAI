import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors, Typography, Spacing, BorderRadius } from '../theme';
import { Avatar } from '../components';
import { useAuth } from '../context/AuthContext';

interface SettingsItem {
  icon: string;
  label: string;
  value?: string | boolean;
  action?: boolean;
  toggle?: boolean;
  onToggle?: (value: boolean) => void;
}

interface SettingsGroup {
  title: string;
  items: SettingsItem[];
}

const SettingsScreen: React.FC = () => {
  const { user, signOut } = useAuth();
  const [notifications, setNotifications] = React.useState(true);
  const [darkMode, setDarkMode] = React.useState(false);
  const [biometric, setBiometric] = React.useState(false);

  const settingsGroups: SettingsGroup[] = [
    {
      title: 'General',
      items: [
        { icon: 'school', label: 'School Profile', value: user?.school || 'Smart School', action: true },
        { icon: 'translate', label: 'Language', value: 'English', action: true },
        { icon: 'calendar-range', label: 'Academic Year', value: '2024-2025', action: true },
      ],
    },
    {
      title: 'Preferences',
      items: [
        { icon: 'bell-outline', label: 'Push Notifications', toggle: true, value: notifications, onToggle: setNotifications },
        { icon: 'theme-light-dark', label: 'Dark Mode', toggle: true, value: darkMode, onToggle: setDarkMode },
        { icon: 'fingerprint', label: 'Biometric Login', toggle: true, value: biometric, onToggle: setBiometric },
      ],
    },
    {
      title: 'Data & Reports',
      items: [
        { icon: 'database-export', label: 'Export Data', action: true },
        { icon: 'file-download-outline', label: 'Download Reports', action: true },
        { icon: 'backup-restore', label: 'Backup & Restore', action: true },
      ],
    },
    {
      title: 'Support',
      items: [
        { icon: 'help-circle-outline', label: 'Help Center', action: true },
        { icon: 'message-text-outline', label: 'Contact Support', action: true },
        { icon: 'information-outline', label: 'About', value: 'v1.0.0', action: true },
        { icon: 'shield-check-outline', label: 'Privacy Policy', action: true },
        { icon: 'file-document-outline', label: 'Terms of Service', action: true },
      ],
    },
  ];

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Settings</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* User Profile Card */}
        <TouchableOpacity style={styles.profileCard} activeOpacity={0.7}>
          <Avatar name={user?.name || 'Admin'} size={56} color={Colors.primary} />
          <View style={styles.profileInfo}>
            <Text style={styles.profileName}>{user?.name || 'Admin User'}</Text>
            <Text style={styles.profileEmail}>{user?.email || 'admin@school.edu'}</Text>
            <View style={styles.roleBadge}>
              <Text style={styles.roleText}>{user?.role || 'Administrator'}</Text>
            </View>
          </View>
          <MaterialCommunityIcons name="chevron-right" size={22} color={Colors.textTertiary} />
        </TouchableOpacity>

        {/* Settings Groups */}
        {settingsGroups.map((group, groupIndex) => (
          <View key={groupIndex}>
            <Text style={styles.groupTitle}>{group.title}</Text>
            <View style={styles.groupCard}>
              {group.items.map((item, itemIndex) => (
                <TouchableOpacity
                  key={itemIndex}
                  style={[
                    styles.settingItem,
                    itemIndex < group.items.length - 1 && styles.settingItemBorder,
                  ]}
                  activeOpacity={0.7}
                  disabled={item.toggle}
                >
                  <View style={styles.settingLeft}>
                    <View style={styles.settingIconContainer}>
                      <MaterialCommunityIcons
                        name={item.icon as keyof typeof MaterialCommunityIcons.glyphMap}
                        size={20}
                        color={Colors.accent}
                      />
                    </View>
                    <Text style={styles.settingLabel}>{item.label}</Text>
                  </View>
                  <View style={styles.settingRight}>
                    {item.toggle ? (
                      <Switch
                        value={item.value as boolean}
                        onValueChange={item.onToggle as (value: boolean) => void}
                        trackColor={{ false: Colors.border, true: Colors.accent + '50' }}
                        thumbColor={item.value ? Colors.accent : Colors.textTertiary}
                      />
                    ) : (
                      <>
                        {item.value && typeof item.value === 'string' && (
                          <Text style={styles.settingValue}>{item.value}</Text>
                        )}
                        {item.action && (
                          <MaterialCommunityIcons name="chevron-right" size={20} color={Colors.textTertiary} />
                        )}
                      </>
                    )}
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        ))}

        {/* Sign Out Button */}
        <TouchableOpacity style={styles.signOutButton} onPress={signOut} activeOpacity={0.7}>
          <MaterialCommunityIcons name="logout" size={20} color={Colors.danger} />
          <Text style={styles.signOutText}>Sign Out</Text>
        </TouchableOpacity>

        <Text style={styles.versionText}>EduReport AI v1.0.0</Text>
        <Text style={styles.copyrightText}>Built with Hercules</Text>

        <View style={{ height: Spacing.xxl }} />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    paddingHorizontal: Spacing.base,
    paddingTop: 56,
    paddingBottom: Spacing.base,
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  title: {
    ...Typography.h2,
    color: Colors.textPrimary,
  },
  scrollContent: {
    paddingTop: Spacing.base,
  },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    marginHorizontal: Spacing.base,
    borderRadius: BorderRadius.lg,
    padding: Spacing.base,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 3,
  },
  profileInfo: {
    flex: 1,
    marginLeft: Spacing.md,
  },
  profileName: {
    ...Typography.subtitle,
    color: Colors.textPrimary,
    fontWeight: '600',
  },
  profileEmail: {
    ...Typography.caption,
    color: Colors.textTertiary,
    marginTop: 2,
  },
  roleBadge: {
    backgroundColor: Colors.accent + '15',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.sm,
    marginTop: 4,
    alignSelf: 'flex-start',
  },
  roleText: {
    ...Typography.caption,
    color: Colors.accent,
    fontWeight: '600',
    fontSize: 10,
  },
  groupTitle: {
    ...Typography.overline,
    color: Colors.textTertiary,
    paddingHorizontal: Spacing.base,
    marginTop: Spacing.lg,
    marginBottom: Spacing.sm,
  },
  groupCard: {
    backgroundColor: Colors.white,
    marginHorizontal: Spacing.base,
    borderRadius: BorderRadius.lg,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 3,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.base,
  },
  settingItemBorder: {
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  settingIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: Colors.accent + '10',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.md,
  },
  settingLabel: {
    ...Typography.body,
    color: Colors.textPrimary,
  },
  settingRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  settingValue: {
    ...Typography.bodySmall,
    color: Colors.textTertiary,
    marginRight: Spacing.xs,
  },
  signOutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.dangerLight,
    marginHorizontal: Spacing.base,
    marginTop: Spacing.xl,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md,
  },
  signOutText: {
    ...Typography.button,
    color: Colors.danger,
    marginLeft: Spacing.sm,
  },
  versionText: {
    ...Typography.caption,
    color: Colors.textTertiary,
    textAlign: 'center',
    marginTop: Spacing.lg,
  },
  copyrightText: {
    ...Typography.caption,
    color: Colors.textTertiary,
    textAlign: 'center',
    marginTop: Spacing.xs,
  },
});

export default SettingsScreen;
