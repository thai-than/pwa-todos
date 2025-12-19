import { db } from "../db.js";
import crypto from "crypto";

export class TodoService {
  syncTodos(payload) {
    const { deviceId, lastSyncToken, todos: clientTodos = [] } = payload;

    const synced = [];
    const conflicts = [];

    const serverNow = Date.now();

    console.log(
      `📥 Sync request from ${deviceId}: ${clientTodos.length} items`
    );

    for (const clientTodo of clientTodos) {
      try {
        // Ignore invalid payload
        if (!clientTodo.updatedAt) continue;

        // LOCAL-ONLY todo (no serverId yet)
        if (!clientTodo.serverId) {
          const serverId = crypto.randomUUID();

          const created = db.addTodo({
            ...clientTodo,
            id: serverId,
            serverId,
            createdAt: serverNow,
            updatedAt: serverNow,
            deletedAt: null,
            status: "SYNCED",
          });

          synced.push({
            ...clientTodo,
            serverId: created.serverId,
            updatedAt: created.updatedAt,
          });

          continue;
        }

        // Existing server todo
        const serverTodo = db.getTodo(clientTodo.serverId);

        if (!serverTodo) {
          // Server missing → recreate from client
          const recreated = db.addTodo({
            ...clientTodo,
            id: clientTodo.serverId,
            createdAt: serverNow,
            updatedAt: serverNow,
            deletedAt: clientTodo.deletedAt ?? null,
          });

          synced.push({
            ...clientTodo,
            serverId: recreated.serverId,
            updatedAt: recreated.updatedAt,
          });

          continue;
        }

        // ---- DELETE ----
        if (clientTodo.deletedAt) {
          if (clientTodo.updatedAt >= serverTodo.updatedAt) {
            db.updateTodo(serverTodo.id, {
              deletedAt: clientTodo.deletedAt,
              updatedAt: serverNow,
            });

            synced.push({
              ...clientTodo,
              serverId: serverTodo.id,
              updatedAt: serverNow,
            });
          } else {
            conflicts.push({
              server: serverTodo,
              client: clientTodo,
              type: "DELETE_CONFLICT",
            });
          }

          continue;
        }

        // ---- UPDATE ----
        if (clientTodo.updatedAt > serverTodo.updatedAt) {
          db.updateTodo(serverTodo.id, {
            ...serverTodo,
            ...clientTodo,
            id: serverTodo.id,
            serverId: serverTodo.id,
            updatedAt: serverNow,
          });

          synced.push({
            ...clientTodo,
            serverId: serverTodo.id,
            updatedAt: serverNow,
          });
        } else if (clientTodo.updatedAt < serverTodo.updatedAt) {
          conflicts.push({
            server: serverTodo,
            client: clientTodo,
            type: "UPDATE_CONFLICT",
          });
        } else {
          // Same version
          synced.push({
            ...clientTodo,
            serverId: serverTodo.id,
            updatedAt: serverTodo.updatedAt,
          });
        }
      } catch (err) {
        console.error(`❌ Sync error for todo`, err);
      }
    }

    const syncedIds = new Set(synced.map((t) => t.serverId));

    const serverTodos = db
      .getTodosUpdatedAfter(lastSyncToken)
      .filter((todo) => !syncedIds.has(todo.id));

    console.log(
      `📤 Sync response: ${synced.length} synced, ${conflicts.length} conflicts, ${serverTodos.length} server updates`
    );

    return {
      synced,
      conflicts,
      serverTodos,
      syncToken: serverNow,
    };
  }
}
