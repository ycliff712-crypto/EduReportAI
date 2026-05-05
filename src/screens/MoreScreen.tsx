import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { Colors, Typography, Spacing, BorderRadius } from '../theme';
import { Avatar } from '../components';
import { useAuth } from '../context/AuthContext';

const MoreScreen: React.FC = () => {
  const { user, signOut } = useAuth();
  const navigation = useNavigation<any>();

  const menuItems = [
    {
      title: 'Academic',
      items: [
        { icon: 'book-multiple', label: 'Subjects', screen: 'Subjects', color: '#10B981', description: 'Manage subjects & curriculum' },
        { icon: 'file-document', label: 'Results', screen: 'Results', color: '#8B5CF6', description: 'View exam results & grades' },
        { icon: 'chart-bar', label: 'Analytics', screen: 'Analytics', color: '#F59E0B', description: 'Performance insights & trends' },
      ],
    },
    {
      title: 'Management',
      items: [
        { icon: 'cog', label: 'Settings', screen: 'Settings', color: '#6366F1', description: 'App preferences & configuration' },
      ],
    },
  ];

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>More</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Profile Card */}
        <TouchableOpacity style={styles.profileCard} activeOpacity={0.7}>
          <Avatar name={user?.name || 'Admin'} size={52} color={Colors.primary} />
          <View style={styles.profileInfo}>
            <Text style={styles.profileName}>{user?.name || 'Admin User'}</Text>
            <Text style={styles.profileRole}>{user?.role || 'Administrator'}</Text>
          </View>
          <View style={styles.profileBadge}>
            <MaterialCommunityIcons name="shield-check" size={20} color={Colors.success} />
          </View>
        </TouchableOpacity>

        {/* Menu Groups */}
        {menuItems.map((group, groupIndex) => (
          <View key={groupIndex}>
            <Text style={styles.groupTitle}>{group.title}</Text>
            <View style={styles.menuCard}>
              {group.items.map((item, itemIndex) => (
                <TouchableOpacity
                  key={itemIndex}
                  style={[
                    styles.menuItem,
                    itemIndex < group.items.length - 1 && styles.menuItemBorder,
                  ]}
                  activeOpacity={0.7}
                  onPress={() => navigation.navigate(item.screen)}
                >
                  <View style={[styles.menuIconContainer, { backgroundColor: item.color + '15' }]}>
                    <MaterialCommunityIcons
                      name={item.icon as keyof typeof MaterialCommunityIcons.glyphMap}
                      size={22}
                      color={item.color}
                    />
                  </View>
                  <View style={styles.menuContent}>
                    <Text style={styles.menuLabel}>{item.label}</Text>
                    <Text style={styles.menuDescription}>{item.description}</Text>
                  </View>
                  <MaterialCommunityIcons name="chevron-right" size={22} color={Colors.textTertiary} />
                </TouchableOpacity>
              ))}
            </View>
          </View>
        ))}

        {/* Sign Out */}
        <TouchableOpacity style={styles.signOutButton} onPress={signOut} activeOpacity={0.7}>
          <MaterialCommunityIcons name="logout" size={20} color={Colors.danger} />
          <Text style={styles.signOutText}>Sign Out</Text>
        </TouchableOpacity>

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
  profileRole: {
    ...Typography.caption,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  profileBadge: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: Colors.successLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  groupTitle: {
    ...Typography.overline,
    color: Colors.textTertiary,
    paddingHorizontal: Spacing.base,
    marginTop: Spacing.lg,
    marginBottom: Spacing.sm,
  },
  menuCard: {
    backgroundColor: Colors.white,
    marginHorizontal: Spacing.base,
    borderRadius: BorderRadius.lg,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 3,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.base,
  },
  menuItemBorder: {
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  menuIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.md,
  },
  menuContent: {
    flex: 1,
  },
  menuLabel: {
    ...Typography.subtitle,
    color: Colors.textPrimary,
    fontWeight: '600',
  },
  menuDescription: {
    ...Typography.caption,
    color: Colors.textTertiary,
    marginTop: 2,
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
});

export default MoreScreen;
