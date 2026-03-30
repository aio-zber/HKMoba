export enum UserRole {
  RoomAttendant = 'room_attendant',
  Supervisor = 'supervisor',
  Maintenance = 'maintenance',
  Manager = 'manager',
  Admin = 'admin',
}

export enum RoomStatus {
  VacantDirty = 'vacant_dirty',       // VD  — empty, needs post-checkout clean
  Cleaning = 'cleaning',              // CLN — RA actively cleaning
  VacantClean = 'vacant_clean',       // VC  — cleaned, awaiting supervisor inspection
  VacantReady = 'vacant_ready',       // VR  — inspected, ready for check-in
  OccupiedDirty = 'occupied_dirty',   // OD  — guest in-house, needs stayover service
  OccupiedClean = 'occupied_clean',   // OC  — guest in-house, stayover done
  OutOfOrder = 'out_of_order',        // OOO — unrentable, maintenance issue
  DoNotDisturb = 'dnd',               // DND — guest requested no entry
}

export enum RoomType {
  CheckOut = 'COC',  // Check-Out Clean — highest priority
  ReadyClean = 'RC', // Ready Clean
  GeneralClean = 'GC',// General Clean
}

export enum TaskStatus {
  Assigned = 'assigned',
  Acknowledged = 'acknowledged',
  InProgress = 'in_progress',
  Completed = 'completed',
  Reassigned = 'reassigned',
  Cancelled = 'cancelled',
}

export enum InspectionDecision {
  Approved = 'approved',
  Rejected = 'rejected',
}

export enum MaintenanceStatus {
  Received = 'received',
  InProgress = 'in_progress',
  Resolved = 'resolved',
}

export enum NotificationType {
  TaskAssigned = 'TASK_ASSIGNED',
  InspectionReady = 'INSPECTION_READY',
  TaskRejected = 'TASK_REJECTED',
  MaintenanceAssigned = 'MAINTENANCE_ASSIGNED',
}

export enum OfflineActionType {
  StartTask = 'START_TASK',
  FinishTask = 'FINISH_TASK',
}
