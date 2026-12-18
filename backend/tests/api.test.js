import test from 'node:test';
import assert from 'node:assert/strict';

const base = process.env.TEST_API_URL || 'http://localhost:5000/api';

async function request(path, method = 'GET', body) {
  const response = await fetch(base + path, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body)
  });
  return { status: response.status, body: await response.json() };
}

test('API: CRUD, filters, defaults, validation, and error cases', async () => {
  let id;
  try {
    assert.equal((await request('/health')).status, 200);

    const create = await request('/tasks', 'POST', { title: 'API test: ' + Date.now() });
    assert.equal(create.status, 201);
    id = create.body._id;
    assert.ok(id);
    assert.equal(create.body.status, 'To Do');
    assert.equal(create.body.priority, 'Medium');

    const read = await request('/tasks/' + id);
    assert.equal(read.status, 200);
    assert.equal(read.body._id, id);
    assert.equal(read.body.title, create.body.title);

    const all = await request('/tasks');
    assert.equal(all.status, 200);
    assert.ok(all.body.some((task) => task._id === id));

    const update = await request('/tasks/' + id, 'PATCH', { status: 'Done', priority: 'High' });
    assert.equal(update.status, 200);
    assert.equal(update.body.status, 'Done');
    assert.equal(update.body.priority, 'High');
    assert.equal(update.body.title, create.body.title);

    const edit = await request('/tasks/' + id, 'PATCH', {
      title: 'Edited API test', description: 'Updated description', type: 'Bug'
    });
    assert.equal(edit.status, 200);
    assert.equal(edit.body.title, 'Edited API test');
    assert.equal(edit.body.type, 'Bug');

    const filtered = await request('/tasks?status=Done&priority=High');
    assert.equal(filtered.status, 200);
    assert.ok(filtered.body.some((task) => task._id === id));
    assert.ok(filtered.body.every((task) => task.status === 'Done' && task.priority === 'High'));

    const malformed = await fetch(base + '/tasks', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{'
    });
    assert.equal(malformed.status, 400);
    assert.equal((await malformed.json()).message, 'Invalid JSON body.');

    assert.equal((await request('/tasks', 'POST', { title: ' ' })).status, 400);
    assert.equal((await request('/tasks', 'POST', { title: 'Bad', unexpected: true })).status, 400);
    assert.equal((await request('/tasks', 'POST', { title: 'Bad', status: 'Wrong' })).status, 400);
    assert.equal((await request('/tasks/' + id, 'PATCH', {})).status, 400);
    assert.equal((await request('/tasks/' + id, 'PATCH', { priority: 'Wrong' })).status, 400);
    assert.equal((await request('/tasks/not-an-id')).status, 400);
    assert.equal((await request('/tasks?status=Wrong')).status, 400);
    assert.equal((await request('/missing')).status, 404);

    assert.equal((await request('/tasks/' + id, 'DELETE')).status, 200);
    assert.equal((await request('/tasks/' + id)).status, 404);
    assert.equal((await request('/tasks/' + id, 'PATCH', { status: 'Done' })).status, 404);
    assert.equal((await request('/tasks/' + id, 'DELETE')).status, 404);
    id = undefined;
  } finally {
    if (id) await request('/tasks/' + id, 'DELETE');
  }
});
