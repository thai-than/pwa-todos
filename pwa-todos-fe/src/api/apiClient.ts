import type { SyncPayload, SyncResponse } from "../types/todo";

const API_BASE = "http://localhost:3001";

class ApiClient {
  async syncTodos(payload: SyncPayload): Promise<SyncResponse> {
    const response = await fetch(`${API_BASE}/sync`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error(`Sync failed: ${response.statusText}`);
    }

    return response.json();
  }
}

export const apiClient = new ApiClient();
