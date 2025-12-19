import { NetworkStatus } from "./NetworkStatus";
import { TodoList } from "./TodoList";
// import { InstallPrompt } from "./InstallPrompt";

export function App() {
  return (
    <div className="app">
      {/* <InstallPrompt /> */}
      <header className="app-header">
        <h1>Todo PWA - Offline First</h1>
        <NetworkStatus />
      </header>

      <main className="app-main">
        <TodoList />
      </main>

      <footer className="app-footer">
        <p>✨ Works offline • Auto-sync when online</p>
      </footer>
    </div>
  );
}
