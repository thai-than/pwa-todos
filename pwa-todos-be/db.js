class Database {
  constructor() {
    this.todos = new Map();
  }

  addTodo(todo) {
    this.todos.set(todo.id, { ...todo, serverId: todo.id });
    return this.todos.get(todo.id);
  }

  updateTodo(id, updates) {
    const todo = this.todos.get(id);
    if (!todo) return null;

    const updated = { ...todo, ...updates, updatedAt: Date.now() };
    this.todos.set(id, updated);
    return updated;
  }

  deleteTodo(id) {
    return this.todos.delete(id);
  }

  getTodo(id) {
    return this.todos.get(id);
  }

  getAllTodos() {
    return Array.from(this.todos.values()).filter((t) => !t.deletedAt);
  }

  getTodosUpdatedAfter(timestamp) {
    return Array.from(this.todos.values()).filter(
      (t) => t.updatedAt > timestamp && !t.deletedAt
    );
  }
}

export const db = new Database();
