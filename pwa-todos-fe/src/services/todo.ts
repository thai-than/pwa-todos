import { db } from "../db/todo";
import type { SyncStatus, Todo } from "../types/todo";

export class TodoService {
  async addTodo(title: string): Promise<Todo> {
    const todo: Todo = {
      id: `local_${Date.now()}_${Math.random()}`,
      title,
      completed: false,
      status: "PENDING",
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    await db.todos.add(todo);

    // Trigger sync if online
    const { syncEngine } = await import("../sync/syncEngine");
    syncEngine.triggerSync();

    return todo;
  }

  async toggleTodo(id: string): Promise<void> {
    const todo = await db.todos.get(id);
    if (!todo || todo.deletedAt) return;

    await db.todos.update(id, {
      completed: !todo.completed,
      status: "PENDING",
      updatedAt: Date.now(),
    });

    const { syncEngine } = await import("../sync/syncEngine");
    syncEngine.triggerSync();
  }

  async deleteTodo(id: string): Promise<void> {
    // Soft delete
    await db.todos.update(id, {
      deletedAt: Date.now(),
      status: "PENDING",
      updatedAt: Date.now(),
    });

    const { syncEngine } = await import("../sync/syncEngine");
    syncEngine.triggerSync();
  }

  async getAllTodos(): Promise<Todo[]> {
    const todos =  db.todos
      .filter((todo) => !todo.deletedAt)
      .reverse()
      .sortBy("createdAt");
    console.log(await todos);
    return todos;
  }

  async getPendingTodos(): Promise<Todo[]> {
    return db.todos.where("status").equals("PENDING").toArray();
  }

  async updateTodoStatus(
    id: string,
    status: SyncStatus,
    serverId?: string
  ): Promise<void> {
    const updates: Partial<Todo> = { status };
    if (serverId) updates.serverId = serverId;

    await db.todos.update(id, updates);
  }

  async mergeTodosFromServer(serverTodos: Todo[]): Promise<void> {
    for (const serverTodo of serverTodos) {
      const localTodo = await db.todos.get(serverTodo.id);

      if (!localTodo) {
        // Use serverId if available, fall back to id
        const todoId = serverTodo.serverId || serverTodo.id;
        await db.todos.add({ ...serverTodo, id: todoId, status: "SYNCED" });
      } else if (
        localTodo.status === "SYNCED" &&
        serverTodo.updatedAt > localTodo.updatedAt
      ) {
        await db.todos.put({ ...serverTodo, status: "SYNCED" });
      }
    }
  }
}

export const todoService = new TodoService();
