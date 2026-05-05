import React from 'react';
import { View, StyleSheet, Platform } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors, Typography, BorderRadius } from '../theme';
import { useAuth } from '../context/AuthContext';

import {
  AuthScreen,
  DashboardScreen,
  StudentsScreen,
  SubjectsScreen,
  ExamsScreen,
  ResultsScreen,
  AIReportsScreen,
  AnalyticsScreen,
  SettingsScreen,
  MoreScreen,
} from '../screens';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

const MoreStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="MoreHome" component={MoreScreen} />
    <Stack.Screen name="Subjects" component={SubjectsScreen} />
    <Stack.Screen name="Results" component={ResultsScreen} />
    <Stack.Screen name="Analytics" component={AnalyticsScreen} />
    <Stack.Screen name="Settings" component={SettingsScreen} />
  </Stack.Navigator>
);

const MainTabs = () => (
  <Tab.Navigator
    screenOptions={({ route }) => ({
      headerShown: false,
      tabBarIcon: ({ focused, color, size }) => {
        let iconName: keyof typeof MaterialCommunityIcons.glyphMap;
        switch (route.name) {
          case 'Dashboard':
            iconName = focused ? 'view-dashboard' : 'view-dashboard-outline';
            break;
          case 'Students':
            iconName = focused ? 'account-group' : 'account-group-outline';
            break;
          case 'Exams':
            iconName = focused ? 'clipboard-text' : 'clipboard-text-outline';
            break;
          case 'Reports':
            iconName = focused ? 'file-chart' : 'file-chart-outline';
            break;
          case 'More':
            iconName = focused ? 'dots-horizontal-circle' : 'dots-horizontal-circle-outline';
            break;
          default:
            iconName = 'circle';
        }
        return (
          <View style={focused ? styles.activeIconContainer : undefined}>
            <MaterialCommunityIcons name={iconName} size={focused ? 24 : 22} color={color} />
          </View>
        );
      },
      tabBarActiveTintColor: Colors.accent,
      tabBarInactiveTintColor: Colors.textTertiary,
      tabBarLabelStyle: {
        ...Typography.caption,
        fontSize: 11,
        fontWeight: '600',
        marginTop: -2,
      },
      tabBarStyle: {
        backgroundColor: Colors.white,
        borderTopWidth: 0,
        elevation: 20,
        shadowColor: Colors.shadowDark,
        shadowOffset: { width: 0, height: -4 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
        height: Platform.OS === 'ios' ? 88 : 64,
        paddingBottom: Platform.OS === 'ios' ? 28 : 8,
        paddingTop: 8,
      },
    })}
  >
    <Tab.Screen name="Dashboard" component={DashboardScreen} />
    <Tab.Screen name="Students" component={StudentsScreen} />
    <Tab.Screen name="Exams" component={ExamsScreen} />
    <Tab.Screen name="Reports" component={AIReportsScreen} />
    <Tab.Screen name="More" component={MoreStack} />
  </Tab.Navigator>
);

const AppNavigator: React.FC = () => {
  const { isAuthenticated } = useAuth();

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!isAuthenticated ? (
          <Stack.Screen name="Auth" component={AuthScreen} />
        ) : (
          <Stack.Screen name="Main" component={MainTabs} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

const styles = StyleSheet.create({
  activeIconContainer: {
    backgroundColor: Colors.accent + '12',
    borderRadius: 12,
    padding: 4,
    paddingHorizontal: 12,
  },
});

export default AppNavigator;
