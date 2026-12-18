# DevTrack testing guide

Run the backend against your own MongoDB test/development database, then verify the UI and API.

## 1. Automated checks

In backend:

```powershell
npm test
npm run test:api
```

The first command tests validation without a database. The second calls the running API, checking create, read, update, delete, filters, default values and error cases. It deletes the task it creates.

In frontend:

```powershell
npm run build
```

## 2. Manual CRUD tests in PowerShell

With backend running, use PowerShell's Invoke-RestMethod (not the Windows curl alias):

```powershell
$base = "http://localhost:5000/api"

Invoke-RestMethod "$base/health"

$task = Invoke-RestMethod "$base/tasks" -Method Post -ContentType "application/json" -Body (@{
  title = "Fix login validation"
  description = "Validate the login form"
  type = "Bug"
  priority = "High"
  status = "To Do"
} | ConvertTo-Json)
$id = $task._id

Invoke-RestMethod "$base/tasks"
Invoke-RestMethod "$base/tasks/$id"

Invoke-RestMethod "$base/tasks/$id" -Method Patch -ContentType "application/json" -Body '{"status":"In Progress"}'

Invoke-RestMethod "$base/tasks?status=In%20Progress&priority=High"

Invoke-RestMethod "$base/tasks/$id" -Method Delete
```

Expected: create returns 201; successful reads, updates and deletion return 200. Verify response status in Postman or use `npm run test:api`.

### Negative tests (Postman or curl.exe)

```powershell
# Missing title: 400
curl.exe -i -X POST "$base/tasks" -H "Content-Type: application/json" --data-raw '{}'

# Invalid ID: 400
curl.exe -i "$base/tasks/not-an-id"

# Deleted ID is now missing: 404
curl.exe -i "$base/tasks/$id"

# Unknown API route: 404
curl.exe -i "$base/unknown"
```

In Postman, choose POST /api/tasks, select Body → raw → JSON, and try each:

| Request body or case | Expected |
| --- | --- |
| `{}` | 400, title required |
| `{"title":" "}` | 400, title required |
| `{"title":12}` | 400, title required |
| `{"title":"Test","status":"Invalid"}` | 400, valid statuses listed |
| `{"title":"Test","priority":"Urgent"}` | 400, valid priorities listed |
| `{"title":"Test","type":"Other"}` | 400, valid types listed |
| `{"title":"Test","unexpected":true}` | 400, unsupported field |
| PATCH with `{}` | 400, no fields to update |
| GET /api/tasks?status=Unknown | 400 |
| GET /api/tasks/not-an-id | 400 |
| GET with an ID of a task already deleted | 404 |
| Malformed JSON | 400 |
| Simulated unexpected database failure | 500, generic error message (do not expose stack traces) |

The health endpoint can return 503 if the database is disconnected.

## 3. Browser and database checklist

- [ ] Load the board with the backend running.
- [ ] Create a task of type Bug with High priority.
- [ ] Create two more tasks with different priorities and statuses.
- [ ] Edit title, description and priority; confirm changes appear.
- [ ] Move a task through To Do → In Progress → Done.
- [ ] Verify the dashboard counts and percentage update.
- [ ] Filter by status, priority and type; combine filters and search.
- [ ] Clear all filters.
- [ ] Try submitting a blank/whitespace title.
- [ ] Reload the page; verify the task data persists.
- [ ] Open MongoDB Atlas Data Explorer; check devtrack → tasks and confirm the stored data.
- [ ] Cancel a delete confirmation and verify task remains.
- [ ] Confirm delete; verify task disappears from board and database.
- [ ] Stop backend and reload: verify a connection error and Retry appear.
- [ ] Restart backend and select Retry.
- [ ] Check mobile width (browser DevTools device toolbar).
- [ ] Capture your dashboard, create form, and filter/status screenshots.

## 4. Results

Record your actual results before submission:

- Validation tests: [pass/fail]
- HTTP API tests: [pass/fail]
- Production build: [pass/fail]
- Manual browser tests: [pass/fail, issues fixed]
- Atlas persistence verified: [yes/no]
- Code0 activities: [completed activities and outcome]
