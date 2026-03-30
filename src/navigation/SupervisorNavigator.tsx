import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Text } from 'react-native';
import { SupervisorTabParamList, SupervisorStackParamList } from './types';
import SupervisorDashboardScreen from '@/screens/supervisor/SupervisorDashboardScreen';
import InspectionQueueScreen from '@/screens/supervisor/InspectionQueueScreen';
import RoomStatusMapScreen from '@/screens/supervisor/RoomStatusMapScreen';
import SupervisorHistoryScreen from '@/screens/supervisor/SupervisorHistoryScreen';
import SupervisorMaintenanceScreen from '@/screens/supervisor/SupervisorMaintenanceScreen';
import InspectionDetailScreen from '@/screens/supervisor/InspectionDetailScreen';
import { Colors } from '@/constants/colors';
import { FontSize } from '@/constants/typography';
import { useSelector } from 'react-redux';
import { RootState } from '@/store/rootReducer';

const Tab = createBottomTabNavigator<SupervisorTabParamList>();
const Stack = createNativeStackNavigator<SupervisorStackParamList>();

function TabIcon({ name, focused }: { name: string; focused: boolean }) {
  const icons: Record<string, string> = {
    SupervisorDashboard: '⊞',
    InspectionQueue: '✓',
    RoomMap: '⊟',
    SupervisorMaintenance: '⚙',
    SupervisorHistory: '◷',
  };
  return (
    <Text style={{ fontSize: 18, opacity: focused ? 1 : 0.4, color: Colors.accent }}>
      {icons[name] ?? '●'}
    </Text>
  );
}

function SupervisorTabs() {
  const pendingCount = useSelector((state: RootState) => state.inspection.pendingCount);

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
        name="SupervisorDashboard"
        component={SupervisorDashboardScreen}
        options={{
          tabBarLabel: 'Dashboard',
          tabBarIcon: ({ focused }) => <TabIcon name="SupervisorDashboard" focused={focused} />,
        }}
      />
      <Tab.Screen
        name="InspectionQueue"
        component={InspectionQueueScreen}
        options={{
          tabBarLabel: 'Inspect',
          tabBarBadge: pendingCount > 0 ? pendingCount : undefined,
          tabBarIcon: ({ focused }) => <TabIcon name="InspectionQueue" focused={focused} />,
        }}
      />
      <Tab.Screen
        name="RoomMap"
        component={RoomStatusMapScreen}
        options={{
          tabBarLabel: 'Room Map',
          tabBarIcon: ({ focused }) => <TabIcon name="RoomMap" focused={focused} />,
        }}
      />
      <Tab.Screen
        name="SupervisorMaintenance"
        component={SupervisorMaintenanceScreen}
        options={{
          tabBarLabel: 'Maintenance',
          tabBarIcon: ({ focused }) => <TabIcon name="SupervisorMaintenance" focused={focused} />,
        }}
      />
      <Tab.Screen
        name="SupervisorHistory"
        component={SupervisorHistoryScreen}
        options={{
          tabBarLabel: 'History',
          tabBarIcon: ({ focused }) => <TabIcon name="SupervisorHistory" focused={focused} />,
        }}
      />
    </Tab.Navigator>
  );
}

export default function SupervisorNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="SupervisorTabs" component={SupervisorTabs} />
      <Stack.Screen name="InspectionDetail" component={InspectionDetailScreen} />
    </Stack.Navigator>
  );
}
