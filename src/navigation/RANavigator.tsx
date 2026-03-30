import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Text } from 'react-native';
import { RATabParamList, RAStackParamList } from './types';
import RADashboardScreen from '@/screens/ra/RADashboardScreen';
import TaskQueueScreen from '@/screens/ra/TaskQueueScreen';
import TaskHistoryScreen from '@/screens/ra/TaskHistoryScreen';
import ActiveTaskScreen from '@/screens/ra/ActiveTaskScreen';
import DefectReportScreen from '@/screens/ra/DefectReportScreen';
import { Colors } from '@/constants/colors';
import { FontSize } from '@/constants/typography';
import { useSelector } from 'react-redux';
import { RootState } from '@/store/rootReducer';

const Tab = createBottomTabNavigator<RATabParamList>();
const Stack = createNativeStackNavigator<RAStackParamList>();

function TabIcon({ name, focused }: { name: string; focused: boolean }) {
  const icons: Record<string, string> = {
    RADashboard: '⊞',
    TaskQueue: '≡',
    TaskHistory: '◷',
  };
  return (
    <Text style={{ fontSize: 18, opacity: focused ? 1 : 0.4, color: Colors.accent }}>
      {icons[name] ?? '●'}
    </Text>
  );
}

function RATabs() {
  const pendingCount = useSelector((state: RootState) => state.tasks.myTasks.length);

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
        name="RADashboard"
        component={RADashboardScreen}
        options={{
          tabBarLabel: 'Dashboard',
          tabBarIcon: ({ focused }) => <TabIcon name="RADashboard" focused={focused} />,
        }}
      />
      <Tab.Screen
        name="TaskQueue"
        component={TaskQueueScreen}
        options={{
          tabBarLabel: 'My Queue',
          tabBarBadge: pendingCount > 0 ? pendingCount : undefined,
          tabBarIcon: ({ focused }) => <TabIcon name="TaskQueue" focused={focused} />,
        }}
      />
      <Tab.Screen
        name="TaskHistory"
        component={TaskHistoryScreen}
        options={{
          tabBarLabel: 'History',
          tabBarIcon: ({ focused }) => <TabIcon name="TaskHistory" focused={focused} />,
        }}
      />
    </Tab.Navigator>
  );
}

export default function RANavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="RATabs" component={RATabs} />
      <Stack.Screen name="ActiveTask" component={ActiveTaskScreen} />
      <Stack.Screen name="DefectReport" component={DefectReportScreen} />
    </Stack.Navigator>
  );
}
