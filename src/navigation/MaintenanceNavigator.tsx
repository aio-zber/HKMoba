import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Text } from 'react-native';
import { MaintenanceTabParamList, MaintenanceStackParamList } from './types';
import MaintenanceDashboardScreen from '@/screens/maintenance/MaintenanceDashboardScreen';
import MaintenanceHistoryScreen from '@/screens/maintenance/MaintenanceHistoryScreen';
import MaintenanceTaskDetailScreen from '@/screens/maintenance/MaintenanceTaskDetailScreen';
import { Colors } from '@/constants/colors';
import { FontSize } from '@/constants/typography';

const Tab = createBottomTabNavigator<MaintenanceTabParamList>();
const Stack = createNativeStackNavigator<MaintenanceStackParamList>();

function TabIcon({ name, focused }: { name: string; focused: boolean }) {
  const icons: Record<string, string> = {
    MaintenanceTasks: '🔧',
    MaintenanceHistory: '◷',
  };
  return (
    <Text style={{ fontSize: 16, opacity: focused ? 1 : 0.4 }}>
      {icons[name] ?? '●'}
    </Text>
  );
}

function MaintenanceTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: { backgroundColor: Colors.primary, borderTopColor: Colors.primaryLight },
        tabBarActiveTintColor: Colors.accent,
        tabBarInactiveTintColor: Colors.textMuted,
        tabBarLabelStyle: { fontSize: FontSize.xs, fontWeight: '500' },
      }}>
      <Tab.Screen
        name="MaintenanceTasks"
        component={MaintenanceDashboardScreen}
        options={{
          tabBarLabel: 'My Tasks',
          tabBarIcon: ({ focused }) => <TabIcon name="MaintenanceTasks" focused={focused} />,
        }}
      />
      <Tab.Screen
        name="MaintenanceHistory"
        component={MaintenanceHistoryScreen}
        options={{
          tabBarLabel: 'History',
          tabBarIcon: ({ focused }) => <TabIcon name="MaintenanceHistory" focused={focused} />,
        }}
      />
    </Tab.Navigator>
  );
}

export default function MaintenanceNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="MaintenanceTabs" component={MaintenanceTabs} />
      <Stack.Screen name="MaintenanceTaskDetail" component={MaintenanceTaskDetailScreen} />
    </Stack.Navigator>
  );
}
