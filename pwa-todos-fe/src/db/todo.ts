import Dexie, { type Table } from "dexie";
import type { Todo } from "../types/todo";


export class TodoDatabase extends Dexie {
  todos!: Table<Todo, string>;

  constructor() {
    super('TodoDB');

    this.version(1).stores({
      todos: 'id, serverId, status, updatedAt, deletedAt'
    });
  }
}

export const db = new TodoDatabase();
