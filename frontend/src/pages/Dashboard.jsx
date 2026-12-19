import { useEffect, useState } from 'react';
import Stats from '../components/Stats.jsx';
import Filters from '../components/Filters.jsx';
import TaskCard from '../components/TaskCard.jsx';
import TaskForm from '../components/TaskForm.jsx';
import { STATUSES } from '../constants';
import { getTasks, createTask, updateTask, deleteTask, errorMessage } from '../services/api.js';

const emptyFilters = { search: '', status: '', priority: '', type: '' };

export default function Dashboard() {
  const [theme, setTheme] = useState(() =>
    window.localStorage.getItem('devtrack-theme') === 'dark' ? 'dark' : 'light'
  );
  const [tasks, setTasks] = useState([]);
  const [filters, setFilters] = useState(emptyFilters);
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [editor, setEditor] = useState(null);
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);
  const [draggedTaskId, setDraggedTaskId] = useState('');
  const [highlightedStatus, setHighlightedStatus] = useState('');

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    window.localStorage.setItem('devtrack-theme', theme);
  }, [theme]);

  async function loadTasks() {
    setLoading(true);
    setLoadFailed(false);
    setError('');
    try { setTasks(await getTasks()); }
    catch (err) { setError(errorMessage(err)); setLoadFailed(true); }
    finally { setLoading(false); }
  }

  useEffect(() => { loadTasks(); }, []);

  function openEditor(task = null, status = 'To Do') {
    setFormError('');
    setEditor({ task, status });
  }

  async function saveTask(data) {
    setBusy(true);
    setFormError('');
    setNotice('');
    try {
      if (editor.task) {
        const updated = await updateTask(editor.task._id, data);
        setTasks((old) => old.map((task) => task._id === updated._id ? updated : task));
        setNotice('Task updated.');
      } else {
        const created = await createTask(data);
        setTasks((old) => [created, ...old]);
        setFilters(emptyFilters);
        setNotice('Task created.');
      }
      setEditor(null);
      setError('');
    } catch (err) { setFormError(errorMessage(err)); }
    finally { setBusy(false); }
  }

  async function moveTask(task, status) {
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const updated = await updateTask(task._id, { status });
      setTasks((old) => old.map((item) => item._id === updated._id ? updated : item));
      setNotice('Task moved to ' + status + '.');
    } catch (err) { setError(errorMessage(err)); }
    finally { setBusy(false); }
  }

  function clearDragState() {
    setDraggedTaskId('');
    setHighlightedStatus('');
  }

  function handleDragStart(task, event) {
    if (busy) {
      event.preventDefault();
      return;
    }
    event.dataTransfer.setData('text/plain', task._id);
    event.dataTransfer.effectAllowed = 'move';
    setDraggedTaskId(task._id);
  }

  function handleDragOver(status, event) {
    const task = tasks.find((item) => item._id === draggedTaskId);
    if (busy || !task || task.status === status) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
    setHighlightedStatus(status);
  }

  async function handleDrop(status, event) {
    const taskId = event.dataTransfer.getData('text/plain') || draggedTaskId;
    const task = tasks.find((item) => item._id === taskId);
    if (busy || !task || task.status === status) return;
    event.preventDefault();
    clearDragState();
    await moveTask(task, status);
  }

  async function removeTask(task) {
    if (!window.confirm(`Delete "${task.title}"? This cannot be undone.`)) return;
    setBusy(true);
    setError('');
    setNotice('');
    try {
      await deleteTask(task._id);
      setTasks((old) => old.filter((item) => item._id !== task._id));
      setNotice('Task deleted.');
    } catch (err) { setError(errorMessage(err)); }
    finally { setBusy(false); }
  }

  const search = filters.search.trim().toLowerCase();
  const visibleTasks = tasks.filter((task) =>
    (!search || (task.title + ' ' + task.description).toLowerCase().includes(search)) &&
    (!filters.status || task.status === filters.status) &&
    (!filters.priority || task.priority === filters.priority) &&
    (!filters.type || task.type === filters.type)
  );
  const columns = filters.status ? [filters.status] : STATUSES;
  const completed = tasks.filter((task) => task.status === 'Done').length;
  const progress = tasks.length ? Math.round(completed / tasks.length * 100) : 0;

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-inner">
          <a href="./" className="brand"><span className="brand-mark" aria-hidden="true">D.</span> DevTrack</a>
          <div className="header-controls">
            <span className="workspace">Developer workspace</span>
            <button type="button" className="theme-toggle" aria-pressed={theme === 'dark'}
              onClick={() => setTheme((current) => current === 'dark' ? 'light' : 'dark')}>
              {theme === 'dark' ? 'Light mode' : 'Dark mode'}
            </button>
          </div>
        </div>
      </header>
      <main className="main">
        <section className="page-heading">
          <div><p className="breadcrumb">Workspace / Board</p><h1>Task board</h1>
            <p className="subtitle">Plan your work, track bugs, and keep projects moving.</p></div>
          <button className="primary-button" disabled={loading || loadFailed || busy} onClick={() => openEditor()}>+ New task</button>
        </section>
        <Stats tasks={tasks} />
        <div className="progress-panel">
          <div><strong>Overall progress</strong><span>{completed} of {tasks.length} tasks completed</span></div>
          <div className="progress-track" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100} aria-label="Completion percentage">
            <div style={{ width: progress + '%' }} />
          </div>
          <strong className="percent">{progress}%</strong>
        </div>
        <section className="board-section">
          <div className="section-heading"><h2>All tasks</h2><span>{visibleTasks.length} shown · {tasks.length} total</span></div>
          <Filters filters={filters} onChange={(name, value) => setFilters((old) => ({ ...old, [name]: value }))}
            onReset={() => setFilters(emptyFilters)} />
          {error && <div className="alert" role="alert">{error}
            {loadFailed && <button className="text-button" onClick={loadTasks}>Retry</button>}</div>}
          {notice && <div className="notice" role="status">{notice}<button className="close-button" aria-label="Dismiss notice" onClick={() => setNotice('')}>×</button></div>}
          {loading ? <div className="empty-board" role="status">Loading tasks…</div>
            : loadFailed ? <div className="empty-board">The board could not be loaded.</div>
            : <div className={`board ${columns.length === 1 ? 'single-column' : ''}`}>
              {columns.map((status) => {
                const items = visibleTasks.filter((task) => task.status === status);
                const color = status === 'To Do' ? 'todo' : status === 'In Progress' ? 'progress' : 'done';
                return (
                  <section key={status}
                    className={`board-column${highlightedStatus === status ? ' drag-target' : ''}`}
                    aria-label={status}
                    onDragOver={(event) => handleDragOver(status, event)}
                    onDragLeave={(event) => {
                      if (!event.currentTarget.contains(event.relatedTarget)) setHighlightedStatus('');
                    }}
                    onDrop={(event) => handleDrop(status, event)}>
                    <div className="column-heading">
                      <span className={`status-dot ${color}`} />
                      <h3>{status}</h3><span className="count">{items.length}</span>
                      <button disabled={busy} className="add-column" onClick={() => openEditor(null, status)} aria-label={`Add task to ${status}`}>+</button>
                    </div>
                    <div className="column-content">
                      {items.map((task) => <TaskCard key={task._id} task={task} busy={busy}
                        onEdit={openEditor} onDelete={removeTask} onStatusChange={moveTask}
                        onDragStart={handleDragStart} onDragEnd={clearDragState} />)}
                      {!items.length && <div className="empty-column">No tasks here{Object.values(filters).some(Boolean) ? ' matching filters.' : ' yet.'}</div>}
                      <button className="column-add-button" disabled={busy} onClick={() => openEditor(null, status)}>+ Add task</button>
                    </div>
                  </section>
                );
              })}
            </div>}
        </section>
        <footer>DevTrack · MERN task and bug tracker</footer>
      </main>
      {editor && <TaskForm task={editor.task} initialStatus={editor.status}
        onClose={() => !busy && setEditor(null)} onSave={saveTask} saving={busy} error={formError} />}
    </div>
  );
}
