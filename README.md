# Draggable Kanban Board (Enterprise Features)

A Full-Stack MEVN (MongoDB, Express, Vue.js 3, Node.js) application that provides a modern, interactive task management board. **It has been heavily upgraded to support dynamic data modeling!**

## ⭐ Advanced Features
- **Dynamic Board Columns**: You are no longer restricted to hardcoded workflows. You can dynamically add new columns, double-click to rename them, and drag to horizontally reorder their position globally!
- **Rich Task Modals**: Clicking on any task opens a rich data editor featuring:
  - Subtask Checklists with live progress bars
  - Due Date Calendar assignment
  - Custom Label tagging (e.g. Bug, Feature) with color-coding
  - Assignee tracking via avatars
- **Top Bar Instant Searching**: Instantly find tasks buried in huge lists using the semantic title and label filtering active search bar at the top of the app.
- **Drag & Drop**: Seamlessly move tasks between custom columns or reorder the columns themselves.
- **Real-Time Counters**: Task counters update instantaneously when cards are moved.
- **Modern UI**: Polished aesthetic with Tailwind CSS, dark mode by default, glassmorphism elements, and subtle micro-animations.

---

## Setup Instructions

### 1. Prerequisites
- Node.js (v18+ recommended)
- MongoDB instance (Local or Remote)
- **Optional:** Docker & Docker Compose (for the fully containerized setup)

---

## 🚀 Fully Dockerized Setup (Recommended)
You can now spin up the **entire MEVN stack** (MongoDB, Backend APIs, Frontend application) with a single command! 

1. Ensure Docker Desktop is running.
2. At the root of your project, run:
   ```bash
   docker-compose up --build -d
   ```
3. That's it! 
   - The **Backend** will be seeded automatically and bind to `http://localhost:5000`
   - The **Frontend** (Served incredibly fast via NGINX) will be available at `http://localhost:5173`
   - **MongoDB** will quietly run in the background.

To shut down all services gracefully, run `docker-compose down`.

---

### 2. Backend Setup (Without Docker)
1. Navigate to the `backend` directory: `cd backend`
2. Install dependencies: `npm install`
3. **Configure the Database connection:**
   The backend relies on the `backend/.env` file. Open this file in your editor:
   
   **For Local MongoDB (Default)**:
   Leave the file as-is: `MONGO_URI=mongodb://127.0.0.1:27017/kanban`

   **For Remote MongoDB (e.g., MongoDB Atlas)**:
   Replace the default URI with your remote connection string. For example:
   `MONGO_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/kanban?retryWrites=true&w=majority`
   *(Be sure to replace `<username>` and `<password>` with your actual remote database credentials!)*

4. Seed the Database:
   - Run `node seed.js` (or `npm run seed`) to populate the newly connected DB with initial tasks and dynamic columns.
5. Start the server (Dev Mode):
   - Run `npm run dev`. The server will listen on `http://localhost:5000`.

### 3. Frontend Setup (Without Docker)
1. Navigate to the `frontend` directory: `cd frontend`
2. Install dependencies: `npm install`
3. Start the development server:
   - Run `npm run dev`
4. The application should now be accessible at `http://localhost:5173`. Proxies take care of API calls under the hood routing to `localhost:5000`.

---

## 🏗️ Architecture & Data Flow

The project utilizes Vue 3's reactive Composition API. The global list of columns and tasks are managed via reactive state in `KanbanBoard.vue`.

- Columns receive their respective task lists through Props.
- Communication between components is handled using Emits.
- Vue’s `v-model` binding is used with `<draggable>` for seamless drag-and-drop interactions.
- Dual sorting is implemented:
  - Vertical sorting → Tasks within a column
  - Horizontal sorting → Columns across the board
- All changes are synced with backend APIs using **optimistic UI updates**.

---

## 📡 Data Flow (Frontend ↔ Backend)

The application follows a clean client-server architecture using Vue 3 (frontend) and Node.js/Express (backend).

1. The Vue frontend manages UI state using the Composition API and reactive variables.
2. API calls are made using HTTP requests (via `fetch` / `axios`) to backend endpoints.
3. The Node.js backend exposes RESTful APIs to handle:
   - Fetching tasks and columns
   - Creating, updating, and deleting tasks
   - Updating task status during drag-and-drop operations
4. MongoDB acts as the persistent data store for tasks and dynamic columns.

---

## 🔄 Flow Example (Drag & Drop)

1. User drags a task from one column to another in the UI.
2. Vue updates the UI instantly (**optimistic update**).
3. An API request is sent to the backend:

   ```http
   PATCH /api/tasks/:id
4. Backend updates the task’s status in MongoDB.
5. UI stays in sync with the database.


## 🎥 Demo Video

A short demonstration of the Kanban Board showcasing core features:

👉 https://www.loom.com/share/c4b1cec8cebb42f3b09f1b811e6888ea

---

### 🧪 Demo Highlights

- ➕ Create new tasks
- 🔄 Drag and drop tasks across columns
- 📝 Open task modal and update details
- 🏷️ Add labels to the tasks
- 🔍 Use search to filter tasks instantly
- 📊 Real-time task count updates

---
