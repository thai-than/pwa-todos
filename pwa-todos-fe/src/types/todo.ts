export type SyncStatus = "PENDING" | "SYNCED" | "FAILED";

export interface Todo {
  id: string;
  serverId?: string;
  title: string;
  completed: boolean;
  status: SyncStatus;
  createdAt: number;
  updatedAt: number;
  deletedAt?: number; // soft delete
}

export interface SyncPayload {
  deviceId: string;
  lastSyncedAt: number;
  todos: Todo[];
}

export interface SyncResponse {
  synced: Todo[];
  conflicts: Todo[];
  serverTodos: Todo[];
}
