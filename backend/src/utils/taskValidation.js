export const STATUSES = ['To Do', 'In Progress', 'Done'];
export const PRIORITIES = ['Low', 'Medium', 'High'];
export const TYPES = ['Task', 'Bug', 'Feature'];

const fields = ['title', 'description', 'status', 'priority', 'type'];

export function validateTask(input, partial = false) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    return { error: 'Send a JSON object.' };
  }

  const keys = Object.keys(input);
  if (keys.some((key) => !fields.includes(key))) {
    return { error: 'Request contains an unsupported field.' };
  }
  if (partial && keys.length === 0) {
    return { error: 'Provide at least one field to update.' };
  }

  const data = {};
  if (!partial || 'title' in input) {
    if (typeof input.title !== 'string' || !input.title.trim()) {
      return { error: 'Title is required.' };
    }
    if (input.title.trim().length > 100) {
      return { error: 'Title must be at most 100 characters.' };
    }
    data.title = input.title.trim();
  }

  if ('description' in input) {
    if (typeof input.description !== 'string' || input.description.length > 1000) {
      return { error: 'Description must be text of at most 1000 characters.' };
    }
    data.description = input.description.trim();
  }

  for (const [field, values] of [
    ['status', STATUSES], ['priority', PRIORITIES], ['type', TYPES]
  ]) {
    if (field in input) {
      if (!values.includes(input[field])) {
        return { error: `${field} must be one of: ${values.join(', ')}.` };
      }
      data[field] = input[field];
    }
  }

  return { data };
}
