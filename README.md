# DevTrack — Task & Bug Tracker

## 1. Project name and description

DevTrack is a lightweight MERN application for tracking software tasks, bugs, and features. It addresses a common problem for small development teams: work items and their current status can become scattered across messages and notes. DevTrack puts them on one searchable board.

## 2. Features and functionality

- Create, view, edit, and delete tasks.
- Organize tasks into To Do, In Progress, and Done columns.
- Set priority (Low, Medium, High) and type (Task, Bug, Feature).
- Search titles and descriptions; combine status, priority, and type filters.
- View total tasks, status counts, and completion percentage.
- Update status directly from a task card.
- Store tasks persistently in MongoDB.
- Show form validation, API errors, loading feedback, and deletion confirmation.
- Use the responsive interface on desktop or mobile.

## 3. Technologies used

| Layer | Technology |
| --- | --- |
| Frontend | React, Vite, CSS, Axios |
| Backend | Node.js, Express |
| Database | MongoDB and Mongoose |
| Development | VS Code, Git, GitHub |
| Testing | Node.js built-in test runner, HTTP API tests |

## 4. Application architecture

```
DevTrack/
├── .gitignore
├── README.md
├── TESTING.md
├── CODE0-WORKSHEET.md
├── screenshots/
│   └── .gitkeep
├── backend/
│   ├── .env.example
│   ├── package.json
│   ├── package-lock.json
│   ├── src/
│   │   ├── app.js
│   │   ├── server.js
│   │   ├── config/db.js
│   │   ├── models/Task.js
│   │   ├── routes/taskRoutes.js
│   │   ├── controllers/taskController.js
│   │   ├── middleware/errors.js
│   │   ├── middleware/validateTask.js
│   │   └── utils/taskValidation.js
│   └── tests/
│       ├── validation.test.js
│       └── api.test.js
└── frontend/
    ├── .env.example
    ├── index.html
    ├── package.json
    ├── package-lock.json
    ├── vite.config.js
    └── src/
        ├── main.jsx
        ├── App.jsx
        ├── constants.js
        ├── styles.css
        ├── components/
        │   ├── Filters.jsx
        │   ├── Stats.jsx
        │   ├── TaskCard.jsx
        │   └── TaskForm.jsx
        ├── pages/Dashboard.jsx
        └── services/api.js
```

Request flow:

```mermaid
flowchart LR
  A[React Dashboard] --> B[Axios service]
  B -->|HTTP JSON| C[Express routes]
  C --> D[Validation middleware]
  D --> E[Controller]
  E --> F[Mongoose model]
  F --> G[(MongoDB)]
  G --> F --> E
  E -->|JSON response| B
  B --> A
  C -. errors .-> H[Central error handler]
  D -. errors .-> H
  E -. errors .-> H
  H -->|HTTP error + message| B
```

Express handles requests and responses. Routes map URLs to controllers. Middleware validates IDs and request data, controllers perform database operations, and Mongoose defines the task schema. The frontend stores the fetched tasks in React state, filters them locally, and updates state using the API response after successful mutations.

### REST API

Base URL: `http://localhost:5000/api`

| Method | Endpoint | Purpose | Success code |
| --- | --- | --- | --- |
| GET | /health | Database connection health | 200 |
| GET | /tasks | List tasks | 200 |
| GET | /tasks/:id | Read one task | 200 |
| POST | /tasks | Create task | 201 |
| PATCH | /tasks/:id | Update one or more fields | 200 |
| DELETE | /tasks/:id | Delete task | 200 |

GET /tasks supports optional `status`, `priority`, and `type` query filters. A task title is required (up to 100 characters). Description is optional (up to 1000 characters); status defaults to To Do, priority to Medium, and type to Task. The API rejects invalid values with 400, missing tasks/routes with 404, and unexpected server errors with 500.

## 5. Setup and installation instructions

Requirements: Node.js 22.12+ (Node 22 LTS recommended), npm, a MongoDB instance (Atlas or local), and VS Code.

Clone your repository (replace the URL):

```powershell
git clone YOUR_PUBLIC_REPOSITORY_URL
cd DevTrack
```

Or extract the downloaded project and open its DevTrack folder.

Backend setup (PowerShell):

```powershell
cd backend
npm ci
Copy-Item .env.example .env
```

Set up MongoDB Atlas:

1. Create or sign in to a MongoDB Atlas account and create a free cluster if available.
2. Create a database user with appropriate access and a strong password.
3. Add your current IP address to the cluster's IP access list.
4. Obtain the connection string for the Node.js driver. Replace the password placeholder and include the database name `devtrack` after the hostname. URL-encode special characters in the password.
5. Put the connection string into your private `backend/.env`.

Example (not real credentials):

```dotenv
MONGO_URI=mongodb+srv://YOUR_USER:YOUR_ENCODED_PASSWORD@YOUR_CLUSTER.mongodb.net/devtrack?retryWrites=true&w=majority
PORT=5000
CLIENT_URL=http://localhost:5173
```

For local MongoDB, the example file's local URI will work if MongoDB is already running.

Frontend setup (from backend):

```powershell
cd ../frontend
npm ci
Copy-Item .env.example .env
```

The frontend defaults to `http://localhost:5000/api`; adjust `VITE_API_URL` and backend `CLIENT_URL` if using different addresses. Never commit real .env files.

## 6. Instructions to run the application

Open two VS Code terminals in the project root.

Terminal 1:

```powershell
cd backend
npm run dev
```

Wait for "MongoDB connected" and the port message.

Terminal 2:

```powershell
cd frontend
npm run dev
```

Open http://localhost:5173 in your browser. API health: http://localhost:5000/api/health.

Testing:

```powershell
cd backend
npm test
# Keep the backend running in a separate terminal:
npm run test:api
```

Build verification (from frontend):

```powershell
npm run build
```

See [TESTING.md](TESTING.md) for manual REST and browser test cases. The API test creates and removes its own test task.

**Verification before submission:** Run the API tests against your own MongoDB database and complete the browser and Atlas checklist. Do not report database persistence or Code0 use until independently verified.

## 7. Screenshots / Demo

Replace these placeholders after running the app locally. Save screenshots with the filenames below, then convert the code examples into Markdown image tags.

- Dashboard: `![Dashboard](screenshots/dashboard.png)`
- Create task: `![Create task](screenshots/create-task.png)`
- Filtered board or status update: `![Filtered board](screenshots/filtered-board.png)`

Demo video / deployed URL (optional): [Add actual link or remove this line].

## 8. AI development experience — Code0 VS Code extension

**Complete this section after using Code0.** The internship assessment requires the extension to be used during development, and this starter README does not claim that the extension has been used already.

Extension: https://marketplace.visualstudio.com/items?itemName=frigga.code0

[Describe your actual experience using Code0, specific suggestions received, which changes you accepted or declined, and how you independently checked them. Mention other AI assistance honestly if relevant.]

## 9. Four specific Code0 development activities

Record four genuine activities in this table. See [CODE0-WORKSHEET.md](CODE0-WORKSHEET.md) for prompts and verification steps. Replace the placeholders with your own observations before submission.

| Activity | Code0 assistance | What I independently verified | Final outcome |
| --- | --- | --- | --- |
| POST request validation | [Actual suggestion] | [Actual tests/checks] | [Actual outcome] |
| Error-handling review | [Actual suggestion] | [Actual tests/checks] | [Actual outcome] |
| React filter component | [Actual suggestion] | [Actual tests/checks] | [Actual outcome] |
| API testing and debugging | [Actual suggestion] | [Actual tests/checks] | [Actual outcome] |

## Known limitations & future improvements

DevTrack is a single shared board intended for a local assessment demonstration. It has no authentication, authorization, user assignment, pagination, or real-time collaboration. The frontend loads all tasks at once; this will become inefficient for very large boards. Future improvements could add authentication, per-project boards, pagination, due dates, and drag-and-drop status updates.

Do not expose the unauthenticated backend publicly with sensitive or real user data.
