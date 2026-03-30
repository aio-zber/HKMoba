import { NavigatorScreenParams } from '@react-navigation/native';

// Auth
export type AuthStackParamList = {
  Login: undefined;
};

// RA
export type RATabParamList = {
  RADashboard: undefined;
  TaskQueue: undefined;
  TaskHistory: undefined;
};

export type RAStackParamList = {
  RATabs: NavigatorScreenParams<RATabParamList>;
  ActiveTask: { taskId: string };
  DefectReport: { roomId: string; taskId: string }; // Phase 2
};

// Supervisor
export type SupervisorTabParamList = {
  SupervisorDashboard: undefined;
  InspectionQueue: undefined;
  RoomMap: undefined;
  SupervisorMaintenance: undefined;
  SupervisorHistory: undefined;
};

export type SupervisorStackParamList = {
  SupervisorTabs: NavigatorScreenParams<SupervisorTabParamList>;
  InspectionDetail: { inspectionId: string };
};

// Maintenance
export type MaintenanceTabParamList = {
  MaintenanceTasks: undefined;
  MaintenanceHistory: undefined;
};

export type MaintenanceStackParamList = {
  MaintenanceTabs: NavigatorScreenParams<MaintenanceTabParamList>;
  MaintenanceTaskDetail: { requestId: string };
};

// Root
export type RootStackParamList = {
  Auth: NavigatorScreenParams<AuthStackParamList>;
  RA: NavigatorScreenParams<RAStackParamList>;
  Supervisor: NavigatorScreenParams<SupervisorStackParamList>;
  Maintenance: NavigatorScreenParams<MaintenanceStackParamList>;
};
