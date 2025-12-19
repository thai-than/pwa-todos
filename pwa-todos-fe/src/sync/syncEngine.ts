import { apiClient } from "../api/apiClient";
import { networkDetector } from "../network/networkDetector";
import { todoService } from "../services/todo";
import type { SyncPayload } from "../types/todo";

type SyncStatusListener = (status: "syncing" | "synced" | "failed") => void;

class SyncEngine {
  private isSyncing = false;
  private syncScheduled = false;
  private deviceId: string;
  private lastSyncedAt: number = 0;
  private listeners: SyncStatusListener[] = [];
  private todoService = todoService;

  constructor() {
    // Generate or retrieve device ID
    this.deviceId = localStorage.getItem("deviceId") || this.generateDeviceId();
    localStorage.setItem("deviceId", this.deviceId);

    // Listen to network changes
    networkDetector.subscribe((online) => {
      if (online) {
        console.log("🌐 Network online - triggering sync");
        this.triggerSync();
      }
    });

    // Initial sync on app start
    if (networkDetector.isOnline) {
      setTimeout(() => this.triggerSync(), 1000);
    }
  }

  private generateDeviceId(): string {
    return `device_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  async triggerSync(): Promise<void> {
    if (!networkDetector.isOnline) {
      console.log("📴 Offline - sync skipped");
      return;
    }

    if (this.isSyncing) {
      this.syncScheduled = true;
      return;
    }

    await this.sync();

    // If another sync was requested during this sync
    if (this.syncScheduled) {
      this.syncScheduled = false;
      await this.sync();
    }
  }

  private async sync(): Promise<void> {
    this.isSyncing = true;
    this.notifyListeners("syncing");

    try {
      console.log("🔄 Starting sync...");

      const pendingTodos = await this.todoService.getPendingTodos();

      if (pendingTodos.length === 0) {
        console.log("✅ Nothing to sync");
        this.notifyListeners("synced");
        return;
      }

      const payload: SyncPayload = {
        deviceId: this.deviceId,
        lastSyncedAt: this.lastSyncedAt,
        todos: pendingTodos,
      };

      const response = await apiClient.syncTodos(payload);

      // Update synced todos
      for (const syncedTodo of response.synced) {
        const localTodo = pendingTodos.find((t) => t.id === syncedTodo.id);
        if (localTodo) {
          await this.todoService.updateTodoStatus(
            localTodo.id,
            "SYNCED",
            syncedTodo.serverId
          );
        }
      }

      // Merge new todos from server
      await this.todoService.mergeTodosFromServer(response.serverTodos);

      this.lastSyncedAt = Date.now();
      console.log(`✅ Sync completed: ${response.synced.length} items synced`);

      this.notifyListeners("synced");
    } catch (error) {
      console.error("❌ Sync failed:", error);
      this.notifyListeners("failed");
    } finally {
      this.isSyncing = false;
    }
  }

  subscribe(listener: SyncStatusListener): () => void {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }

  private notifyListeners(status: "syncing" | "synced" | "failed") {
    this.listeners.forEach((listener) => listener(status));
  }
}

export const syncEngine = new SyncEngine();
