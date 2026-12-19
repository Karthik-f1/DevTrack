import { STATUSES } from '../constants';

export default function TaskCard({
  task, busy, onEdit, onDelete, onStatusChange, onDragStart, onDragEnd
}) {
  const date = new Date(task.createdAt).toLocaleDateString(undefined, {
    month: 'short', day: 'numeric'
  });

  return (
    <article className="task-card" draggable={!busy}
      onDragStart={(event) => onDragStart(task, event)} onDragEnd={onDragEnd}>
      <div className="card-top">
        <span className={`type-tag ${task.type.toLowerCase()}`}>{task.type}</span>
        <span className={`priority ${task.priority.toLowerCase()}`}>
          <span aria-hidden="true">●</span> {task.priority}
        </span>
      </div>
      <h3>{task.title}</h3>
      {task.description && <p className="task-description">{task.description}</p>}
      <label className="card-status">
        <span>Status</span>
        <select disabled={busy} aria-label={`Change status of ${task.title}`}
          value={task.status} onChange={(e) => onStatusChange(task, e.target.value)}>
          {STATUSES.map((status) => <option key={status}>{status}</option>)}
        </select>
      </label>
      <div className="card-footer">
        <span className="date">Added {date}</span>
        <div className="card-actions">
          <button disabled={busy} className="small-button" onClick={() => onEdit(task)}>Edit</button>
          <button disabled={busy} className="small-button danger-text" onClick={() => onDelete(task)}>Delete</button>
        </div>
      </div>
    </article>
  );
}
