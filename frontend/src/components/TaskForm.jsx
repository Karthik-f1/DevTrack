import { useEffect, useRef, useState } from 'react';
import { STATUSES, PRIORITIES, TYPES } from '../constants';

export default function TaskForm({ task, initialStatus, onClose, onSave, saving, error }) {
  const [form, setForm] = useState({
    title: task?.title || '', description: task?.description || '',
    status: task?.status || initialStatus || 'To Do',
    priority: task?.priority || 'Medium', type: task?.type || 'Task'
  });
  const [validation, setValidation] = useState('');
  const dialog = useRef(null);

  useEffect(() => {
    dialog.current.showModal();
  }, []);

  function change(event) {
    const { name, value } = event.target;
    setForm((old) => ({ ...old, [name]: value }));
    setValidation('');
  }

  function submit(event) {
    event.preventDefault();
    if (!form.title.trim()) return setValidation('Please enter a task title.');
    if (form.title.trim().length > 100 || form.description.length > 1000) {
      return setValidation('Title or description is too long.');
    }
    onSave({ ...form, title: form.title.trim(), description: form.description.trim() });
  }

  return (
    <dialog className="task-dialog" ref={dialog}
      onCancel={(event) => { event.preventDefault(); if (!saving) onClose(); }}>
      <form onSubmit={submit}>
        <div className="modal-heading">
          <div><h2>{task ? 'Edit task' : 'Create a task'}</h2>
            <p>{task ? 'Update the details or status of this task.' : 'Add a task, feature, or bug to your board.'}</p></div>
          <button type="button" className="close-button" aria-label="Close form" onClick={onClose} disabled={saving}>×</button>
        </div>
        {(error || validation) && <div className="alert" role="alert">{error || validation}</div>}
        <label><span>Title <span className="required">*</span></span>
          <input name="title" autoFocus required maxLength={100} placeholder="e.g. Fix login validation"
            value={form.title} onChange={change} disabled={saving} />
        </label>
        <label>Description
          <textarea name="description" rows={4} maxLength={1000} placeholder="What needs to be done?"
            value={form.description} onChange={change} disabled={saving} />
        </label>
        <div className="form-grid">
          {[['type', TYPES], ['priority', PRIORITIES], ['status', STATUSES]].map(([name, options]) => (
            <label key={name}>{name[0].toUpperCase() + name.slice(1)}
              <select name={name} value={form[name]} onChange={change} disabled={saving}>
                {options.map((option) => <option key={option}>{option}</option>)}
              </select>
            </label>
          ))}
        </div>
        <div className="modal-actions">
          <button type="button" className="secondary-button" onClick={onClose} disabled={saving}>Cancel</button>
          <button className="primary-button" type="submit" disabled={saving}>
            {saving ? 'Saving…' : task ? 'Save changes' : 'Create task'}
          </button>
        </div>
      </form>
    </dialog>
  );
}
