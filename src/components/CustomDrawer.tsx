import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated, Dimensions, TouchableWithoutFeedback, Platform } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useDrawer } from '../context/DrawerContext';
import { useAuth } from '../context/AuthContext';
import { Colors, Typography } from '../theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const DRAWER_WIDTH = 280;

interface CustomDrawerProps {
  currentRoute: string;
  onNavigate: (route: string) => void;
}

const MENU_ITEMS: { icon: string; label: string; route: string }[] = [
  { icon: 'view-dashboard', label: 'Dashboard', route: 'Dashboard' },
  { icon: 'account-group', label: 'Students', route: 'Students' },
  { icon: 'book-multiple', label: 'Subjects', route: 'Subjects' },
  { icon: 'clipboard-text', label: 'Exams', route: 'Exams' },
  { icon: 'file-document', label: 'Results', route: 'Results' },
  { icon: 'file-chart', label: 'AI Reports', route: 'Reports' },
  { icon: 'chart-bar', label: 'Analytics', route: 'Analytics' },
  { icon: 'cog', label: 'Settings', route: 'Settings' },
];

const CustomDrawer: React.FC<CustomDrawerProps> = ({ currentRoute, onNavigate }) => {
  const { isOpen, close } = useDrawer();
  const { user, signOut } = useAuth();
  const insets = useSafeAreaInsets();
  const translateX = React.useRef(new Animated.Value(-DRAWER_WIDTH)).current;

  React.useEffect(() => {
    Animated.timing(translateX, {
      toValue: isOpen ? 0 : -DRAWER_WIDTH,
      duration: 250,
      useNativeDriver: true,
    }).start();
  }, [isOpen, translateX]);

  if (!isOpen) return null;

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
      <TouchableWithoutFeedback onPress={close}>
        <Animated.View style={[styles.overlay, { opacity: translateX.interpolate({ inputRange: [-DRAWER_WIDTH, 0], outputRange: [0, 1] }) }]} />
      </TouchableWithoutFeedback>
      <Animated.View style={[styles.drawer, { transform: [{ translateX }], paddingTop: insets.top }]}>
        <View style={styles.drawerHeader}>
          <View style={styles.logoContainer}>
            <View style={styles.logoCircle}>
              <MaterialCommunityIcons name="creation" size={20} color={Colors.white} />
            </View>
            <View style={{ marginLeft: 12 }}>
              <Text style={styles.logoTitle}>EduReport AI</Text>
              <Text style={styles.logoSubtitle}>School Intelligence</Text>
            </View>
          </View>
          <TouchableOpacity onPress={close} style={styles.closeBtn}>
            <MaterialCommunityIcons name="close" size={22} color="#94A3B8" />
          </TouchableOpacity>
        </View>

        <Text style={styles.menuLabel}>MENU</Text>

        <View style={styles.menuList}>
          {MENU_ITEMS.map(item => {
            const isActive = currentRoute === item.route;
            return (
              <TouchableOpacity
                key={item.route}
                style={[styles.menuItem, isActive && styles.menuItemActive]}
                onPress={() => { onNavigate(item.route); close(); }}
              >
                <MaterialCommunityIcons
                  name={item.icon as keyof typeof MaterialCommunityIcons.glyphMap}
                  size={20}
                  color={isActive ? Colors.white : '#94A3B8'}
                />
                <Text style={[styles.menuItemText, isActive && styles.menuItemTextActive]}>
                  {item.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={[styles.userSection, { paddingBottom: Math.max(insets.bottom, 16) }]}>
          <View style={styles.userAvatar}>
            <Text style={styles.userAvatarText}>{(user?.name || 'U')[0].toUpperCase()}</Text>
          </View>
          <View style={{ flex: 1, marginLeft: 10 }}>
            <Text style={styles.userName}>{user?.name || 'User'}</Text>
            <Text style={styles.userEmail}>{user?.email || ''}</Text>
          </View>
          <TouchableOpacity onPress={() => { signOut(); close(); }}>
            <MaterialCommunityIcons name="logout" size={20} color="#94A3B8" />
          </TouchableOpacity>
        </View>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  drawer: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: DRAWER_WIDTH,
    backgroundColor: '#1E293B',
    zIndex: 10,
  },
  drawerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#334155',
  },
  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logoCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#EF4444',
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoTitle: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: '700',
  },
  logoSubtitle: {
    color: '#94A3B8',
    fontSize: 11,
  },
  closeBtn: {
    padding: 4,
  },
  menuLabel: {
    color: '#64748B',
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 8,
  },
  menuList: {
    flex: 1,
    paddingHorizontal: 12,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 8,
    marginBottom: 2,
  },
  menuItemActive: {
    backgroundColor: '#EF4444',
  },
  menuItemText: {
    color: '#CBD5E1',
    fontSize: 14,
    fontWeight: '500',
    marginLeft: 12,
  },
  menuItemTextActive: {
    color: Colors.white,
    fontWeight: '600',
  },
  userSection: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#334155',
  },
  userAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#EF4444',
    justifyContent: 'center',
    alignItems: 'center',
  },
  userAvatarText: {
    color: Colors.white,
    fontSize: 14,
    fontWeight: '700',
  },
  userName: {
    color: Colors.white,
    fontSize: 13,
    fontWeight: '600',
  },
  userEmail: {
    color: '#94A3B8',
    fontSize: 11,
  },
});

export default CustomDrawer;
