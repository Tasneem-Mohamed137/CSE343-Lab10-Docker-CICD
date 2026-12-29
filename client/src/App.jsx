import { useCallback, useEffect, useState } from 'react';
import { API_URL, createTodo, deleteTodo, getHealth, getTodos, updateTodo } from './api';

export default function App() {
  const [health, setHealth] = useState(null);
  const [todos, setTodos] = useState([]);
  const [title, setTitle] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const refresh = useCallback(async () => {
    setError('');
    try {
      const [healthData, todoData] = await Promise.all([getHealth(), getTodos()]);
      setHealth(healthData);
      setTodos(Array.isArray(todoData) ? todoData : []);
    } catch (err) {
      setError(err.message || 'Could not reach backend API');
      try {
        setHealth(await getHealth());
      } catch {
        setHealth(null);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const handleAdd = async (e) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;
    setSubmitting(true);
    setError('');
    try {
      const created = await createTodo(trimmed);
      setTodos((prev) => [created, ...prev]);
      setTitle('');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggle = async (todo) => {
    setError('');
    try {
      const updated = await updateTodo(todo._id, { completed: !todo.completed });
      setTodos((prev) => prev.map((item) => (item._id === updated._id ? updated : item)));
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (id) => {
    setError('');
    try {
      await deleteTodo(id);
      setTodos((prev) => prev.filter((item) => item._id !== id));
    } catch (err) {
      setError(err.message);
    }
  };

  const completedCount = todos.filter((t) => t.completed).length;
  const apiOnline = health?.status === 'ok';
  const dbOnline = health?.database === 'connected';

  return (
    <div className="page">
      <div className="container">
        <header className="hero">
          <div className="hero-top">
            <span className="badge-course">CSE343 · Lab 10</span>
            <span className={`status-pill ${apiOnline ? 'online' : 'offline'}`}>
              <span className="dot" />
              {apiOnline ? 'API Online' : 'API Offline'}
            </span>
          </div>
          <h1>Cloud Task Tracker</h1>
          <p className="subtitle">
            Dockerized React + Express + MongoDB app deployed on Railway with GitHub Actions CI/CD.
          </p>

          <div className="meta-grid">
            <div className="meta-card">
              <span className="meta-label">Backend API</span>
              <span className="meta-value">{API_URL}</span>
            </div>
            <div className="meta-card">
              <span className="meta-label">MongoDB Status</span>
              <span className={`meta-value ${dbOnline ? 'text-ok' : 'text-warn'}`}>
                {health?.database || 'unreachable'}
              </span>
            </div>
            <div className="meta-card">
              <span className="meta-label">Progress</span>
              <span className="meta-value">
                {completedCount} / {todos.length} done
              </span>
            </div>
          </div>
        </header>

        <main className="card">
          <form className="add-form" onSubmit={handleAdd}>
            <input
              type="text"
              placeholder="Add a deployment or lab task..."
              value={title}
              maxLength={200}
              onChange={(e) => setTitle(e.target.value)}
            />
            <button type="submit" disabled={submitting || !title.trim()}>
              {submitting ? 'Adding...' : 'Add Task'}
            </button>
          </form>

          {error && (
            <div className="alert">
              <span>{error}</span>
              <button type="button" className="btn-link" onClick={refresh}>
                Retry
              </button>
            </div>
          )}

          {loading ? (
            <div className="empty">Loading tasks from MongoDB...</div>
          ) : todos.length === 0 ? (
            <div className="empty">No tasks yet. Add your first task above to test MongoDB persistence!</div>
          ) : (
            <ul className="todo-list">
              {todos.map((todo) => (
                <li key={todo._id} className={`todo-item ${todo.completed ? 'done' : ''}`}>
                  <label className="todo-check">
                    <input
                      type="checkbox"
                      checked={Boolean(todo.completed)}
                      onChange={() => handleToggle(todo)}
                    />
                    <span className="todo-title">{todo.title}</span>
                  </label>
                  <button
                    type="button"
                    className="btn-delete"
                    aria-label={`Delete ${todo.title}`}
                    onClick={() => handleDelete(todo._id)}
                  >
                    Delete
                  </button>
                </li>
              ))}
            </ul>
          )}
        </main>

        <footer className="footer">
          <span>Student: Tasneem Mohamed Shaban</span>
          <span>·</span>
          <span>ID: 24P0443</span>
          <span>·</span>
          <button type="button" className="btn-link" onClick={refresh}>
            Refresh Health
          </button>
        </footer>
      </div>
    </div>
  );
}
