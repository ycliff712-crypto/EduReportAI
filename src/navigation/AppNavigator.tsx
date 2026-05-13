import React, { useState, useCallback, useRef } from 'react';
import { View, StyleSheet } from 'react-native';
import { NavigationContainer, NavigationContainerRef } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { useAuth } from '../context/AuthContext';
import { DrawerProvider } from '../context/DrawerContext';
import CustomDrawer from '../components/CustomDrawer';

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
} from '../screens';

const Stack = createStackNavigator();

const MainApp = () => {
  const [currentRoute, setCurrentRoute] = useState('Dashboard');
  const navRef = useRef<NavigationContainerRef<any>>(null);

  const handleNavigate = useCallback((route: string) => {
    if (navRef.current) {
      navRef.current.navigate(route);
    }
  }, []);

  return (
    <DrawerProvider>
      <View style={styles.container}>
        <Stack.Navigator
          screenOptions={{ headerShown: false, animationEnabled: false }}
        >
          <Stack.Screen name="Dashboard" component={DashboardScreen} />
          <Stack.Screen name="Students" component={StudentsScreen} />
          <Stack.Screen name="Subjects" component={SubjectsScreen} />
          <Stack.Screen name="Exams" component={ExamsScreen} />
          <Stack.Screen name="Results" component={ResultsScreen} />
          <Stack.Screen name="Reports" component={AIReportsScreen} />
          <Stack.Screen name="Analytics" component={AnalyticsScreen} />
          <Stack.Screen name="Settings" component={SettingsScreen} />
        </Stack.Navigator>
        <CustomDrawer currentRoute={currentRoute} onNavigate={handleNavigate} />
      </View>
    </DrawerProvider>
  );
};

const AppNavigator: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const navRef = useRef<NavigationContainerRef<any>>(null);
  const [currentRoute, setCurrentRoute] = useState('Dashboard');

  if (!isAuthenticated) {
    return (
      <NavigationContainer>
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          <Stack.Screen name="Auth" component={AuthScreen} />
        </Stack.Navigator>
      </NavigationContainer>
    );
  }

  const handleNavigate = (route: string) => {
    navRef.current?.navigate(route);
    setCurrentRoute(route);
  };

  return (
    <DrawerProvider>
      <View style={styles.container}>
        <NavigationContainer ref={navRef} onStateChange={(state) => {
          if (state) {
            const route = state.routes[state.index];
            setCurrentRoute(route.name);
          }
        }}>
          <Stack.Navigator screenOptions={{ headerShown: false, animationEnabled: false }}>
            <Stack.Screen name="Dashboard" component={DashboardScreen} />
            <Stack.Screen name="Students" component={StudentsScreen} />
            <Stack.Screen name="Subjects" component={SubjectsScreen} />
            <Stack.Screen name="Exams" component={ExamsScreen} />
            <Stack.Screen name="Results" component={ResultsScreen} />
            <Stack.Screen name="Reports" component={AIReportsScreen} />
            <Stack.Screen name="Analytics" component={AnalyticsScreen} />
            <Stack.Screen name="Settings" component={SettingsScreen} />
          </Stack.Navigator>
        </NavigationContainer>
        <CustomDrawer currentRoute={currentRoute} onNavigate={handleNavigate} />
      </View>
    </DrawerProvider>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});

export default AppNavigator;
