import { STATUSES } from '../constants';

export default function Stats({ tasks }) {
  const stats = [
    { label: 'Total tasks', count: tasks.length, color: 'all', symbol: '▦' },
    ...STATUSES.map((status, index) => ({
      label: status,
      count: tasks.filter((task) => task.status === status).length,
      color: ['todo', 'progress', 'done'][index],
      symbol: ['○', '◐', '✓'][index]
    }))
  ];
  return (
    <section className="stats" aria-label="Task statistics">
      {stats.map(({ label, count, color, symbol }) => (
        <article className="stat" key={label}>
          <span className={`stat-icon ${color}`} aria-hidden="true">{symbol}</span>
          <div><span className="stat-label">{label}</span><strong>{count}</strong></div>
        </article>
      ))}
    </section>
  );
}
