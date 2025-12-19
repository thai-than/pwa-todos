import { useState } from "react";
import { todoService } from "../services/todo";
import type { Todo } from "../types/todo";
import { useLiveQuery } from "dexie-react-hooks";

export function TodoList() {
  const [input, setInput] = useState("");

  const todos = useLiveQuery(() => todoService.getAllTodos(), []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    await todoService.addTodo(input.trim());
    setInput("");
  };

  const handleToggle = async (id: string) => {
    await todoService.toggleTodo(id);
  };

  const handleDelete = async (id: string) => {
    await todoService.deleteTodo(id);
  };

  if (!todos) return <div>Loading...</div>;

  return (
    <div className="todo-container">
      <form onSubmit={handleAdd} className="todo-form">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Add a new todo..."
          className="todo-input"
        />
        <button type="submit" className="btn-add">
          Add
        </button>
      </form>

      <div className="todo-list">
        {todos.map((todo) => (
          <TodoItem
            key={todo.id}
            todo={todo}
            onToggle={handleToggle}
            onDelete={handleDelete}
          />
        ))}

        {todos.length === 0 && (
          <div className="empty-state">📝 No todos yet. Add one above!</div>
        )}
      </div>
    </div>
  );
}

interface TodoItemProps {
  todo: Todo;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
}

function TodoItem({ todo, onToggle, onDelete }: TodoItemProps) {
  return (
    <div className={`todo-item ${todo.completed ? "completed" : ""}`}>
      <input
        type="checkbox"
        checked={todo.completed}
        onChange={() => onToggle(todo.id)}
        className="todo-checkbox"
      />

      <span className="todo-title">{todo.title}</span>

      <div className="todo-actions">
        {todo.status === "PENDING" && (
          <span className="status-badge pending">⏳</span>
        )}
        {todo.status === "SYNCED" && (
          <span className="status-badge synced">✅</span>
        )}

        <button onClick={() => onDelete(todo.id)} className="btn-delete">
          🗑️
        </button>
      </div>
    </div>
  );
}
