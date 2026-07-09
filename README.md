# InternTrack Pro 🚀 — Internship Project Management System

**InternTrack Pro** is a modern, enterprise-level, production-ready Internship Project Management System built on the MERN stack. This system is personalized for **Chamoda Sadaruwan's Data Analyst Internship** at **DIMO Lanka PLC** under supervisors **Piyal Wimalarathna** and **Nishadini Perera**.

---

## 📖 1. Introduction

### Purpose
InternTrack Pro provides a structured, digital workspace to streamline the internship experience. It bridges the gap between interns, supervisors, and coordinators by replacing scattered manual tracking spreadsheets with a centralized, real-time tracking interface. The portal allows interns to log daily work deliverables, map project milestones, and submit technical screenshots, while supervisors can review, comment, and approve updates directly.

### Objectives
*   **Centralized Project Tracking**: Monitor project status through a visual Kanban pipeline (To Do, In Progress, Testing, Completed).
*   **Daily Log Accountability**: Document working hours, tasks, blockages, and deliverables with visual screenshot attachments.
*   **Supervisor Review Pipeline**: Enable reviews, comments, and approvals of projects and work logs.
*   **Insightful Analytics**: Visualize progress, categories, and cumulative weekly/monthly effort trends via SVG analytical charts.

### Tech Stack
*   **Frontend**: React.js (Vite compiler), Tailwind CSS styling, Lucide React iconography.
*   **Backend**: Node.js, Express.js REST API with MVC pattern.
*   **Database**: MongoDB (Mongoose schemas), featuring automatic fallback to an in-memory database server for zero-config local testing.
*   **Security**: bcrypt password hashing and JWT (Json Web Token) session state validation.

---

## 👥 2. User Roles

InternTrack Pro implements three primary user roles:

1.  **Intern** (e.g. *Chamoda Sadaruwan*)
    *   View assigned project metrics and milestone progresses.
    *   File daily work logs (specifying tasks completed, hours spent, blockages, and deliverable files).
    *   Manage personal settings (theme toggles).
2.  **Supervisor** (e.g. *Piyal Wimalarathna*, *Nishadini Perera*)
    *   Review assigned projects, submit feedback comments, and request changes.
    *   Approve or reject daily work logs and deliverables.
    *   Track cumulative intern productivity progress.
3.  **Coordinator** (e.g. * Sarah Jenkins*)
    *   Create, modify, and delete project specifications.
    *   Allocate interns and assign review supervisors.
    *   Manage database seedings.

---

## 🔑 3. Login Guide

### Authentication Flow
1.  Navigate to the login portal.
2.  Select a credentials tip from the **DIMO Lanka Demo Credentials** block to auto-fill profiles, or manually enter email and password.
3.  On submission, the password is encrypted and verified using bcrypt hashing on the backend.
4.  A secure JWT token is generated and stored locally in the browser's `localStorage` to authorize subsequent API requests.

### Credentials Index (Password: `password123` for all)
*   **Intern Profile**: `Chamoda.Sadaruwan@dimolanka.com` (Chamoda Sadaruwan)
*   **Supervisor 1**: `Piyal.Wimalarathna@dimolanka.com` (Piyal Wimalarathna)
*   **Supervisor 2**: `Nishadini.Perera@dimolanka.com` (Nishadini Perera)

---

## 📊 4. Dashboard Guide

The Main Dashboard page consists of several responsive components:

*   **Welcome Panel**: Displays a personalized greeting showing your name, role ("Data Analyst Intern"), and company ("DIMO Lanka PLC"). An "Internship not started yet" warning badge appears if no projects are assigned.
*   **Internship Progress**: A progress dial card showing the average completion status of all assigned projects (0% initially).
*   **Active Projects**: Count of ongoing projects (states: In Progress or Testing).
*   **Completed Projects**: Count of projects moved to the Completed column.
*   **Daily Work Logs**: Shows the total number of work logs submitted.
*   **Assigned Supervisors Grid**: Side-by-side grid listing Piyal Wimalarathna and Nishadini Perera with avatars and emails.
*   **Recent Activities Feed**: Real-time stream of audit logs showing system changes chronologically.
*   **Project Tracking Table**: Detailed overview showing category tags, supervisor review statuses, completion progress sliders, and target deadlines.

---

## 🗂️ 5. Project Management

Projects can be fully managed through the following controls:

*   **Add Project** *(Coordinator only)*: Opens a modal form to specify title, tech category (Frontend, Backend, Full Stack, DevOps, Security), assigned intern, assigned supervisor, department, priority levels, starting progress, and target deadline.
*   **Edit Project** *(Coordinator only)*: Allows editing title, status, progress, deadline, and assigned supervisor.
*   **Delete Project** *(Coordinator only)*: Clears the project from the database.
*   **Update Progress**: Progress sliders allow developers to adjust completion percentages between 0-100%. Moving progress to 100% automatically sets project status to `Completed`.
*   **Supervisor review badges**: Displays review states: `Pending`, `Approved`, or `Revisions Required` on the cards.

---

## 📝 6. Daily Work Log

Interns record their daily deliverables to maintain accountability:

1.  Click **Log Daily Task** in the Tasks tab to expand the form.
2.  Select the **Target Project**, input **Hours Invested**, and set the **Activity Date**.
3.  Write a detailed summary of **Tasks Completed** and any **Blockages** encountered.
4.  Click **Upload Screenshot/PDF** to select a deliverable file. The client automatically converts the file into a base64 string for direct MongoDB storage.
5.  Submit the form to add the log to the chronological timeline.

---

## 📈 7. Analytics

The Performance Analytics page displays charts to visualize progress:

*   **KPI Metrics**: Renders cumulative hours worked, total active interns, average project progress, and unique departments.
*   **Category Distribution**: A donut chart showing project distributions by technology. If empty, it renders `No Data Available`.
*   **Project Progress Ratios**: A bar chart comparing progress heights side-by-side. If empty, it renders `No Data Available`.
*   **Progress Curve**: A line chart showing progress updates over sprints. If empty, it renders `No Data Available`.
*   **Reports Export**:
    *   **Excel**: Click the **Excel** button to export project specifications to a CSV spreadsheet.
    *   **PDF**: Click **PDF Print** to open print preview. Sidebars and control buttons are hidden automatically for printing.

---

## 🛡️ 8. Supervisor Module

Supervisors have special controls to review progress:

*   **Reviewing Projects**: Expand the review form on any project card to change status (`Approved`, `Revisions Required`) and enter feedback comments.
*   **Reviewing Work Logs**: In the Tasks tab, supervisors can approve or reject daily logs.
*   **Feedback threads**: Supervisors can leave comments under daily logs to collaborate.

---

## ⚙️ 9. Settings

*   **MERN Server Connection**: Modify default backend ports and MongoDB connection URLs.
*   **JWT Security**: Set JWT token secrets and session expiry configurations.
*   **Profile Tab**: Displays your personalized role and corporate email dynamically from the database.
*   **Theme Switcher**: Click the **Switch Theme** button to toggle between professional Dark Mode and Light Mode.

---

## 🗃️ 10. Database Overview

Mongoose models structure the database:

1.  **User (`User.js`)**: Holds credentials, bcrypt passwords, avatar URLs, and role enums (`intern`, `supervisor`, `coordinator`).
2.  **Project (`Project.js`)**: Holds titles, tech categories, assigned intern/supervisor ObjectIds, status, priority, progress, review comments, review status, and review dates.
3.  **DailyLog (`DailyLog.js`)**: Manages daily summaries, hours spent, blockages, attachments, status reviews, and comments lists.
4.  **Activity (`Activity.js`)**: Audits system changes for the activity timeline.

---

## 📂 11. Folder Structure

```
InternTrack Pro/
├── client/                 # React.js Client Application
│   ├── public/             # Static public assets
│   ├── src/
│   │   ├── components/     # UI Modals and card layouts (Sidebar, Navbar, modals)
│   │   ├── pages/          # Layout views (Dashboard, Projects, Tasks, Analytics, Settings)
│   │   ├── services/       # REST API integration files (api, authService, projectService)
│   │   ├── index.css       # Tailwind directives & Light/Dark HSL variables
│   │   └── App.jsx         # App router and toast notifications provider
│   └── package.json
│
└── server/                 # Express.js REST API Server
    ├── src/
    │   ├── config/         # Database and Fallback MongoDB configurations
    │   ├── controllers/    # Request controllers (auth, projects, logs, activities)
    │   ├── middleware/     # JWT authentication and exception handlers
    │   ├── models/         # Database Mongoose schemas
    │   ├── routes/         # Router maps
    │   ├── utils/          # DB seeding scripts (DIMO users initialization)
    │   └── server.js       # App entry point
    └── package.json
```

---

## 🚀 12. Installation Guide

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/) installed (v16+ recommended).

### 1. Backend Setup
1.  Navigate to the server folder:
    ```bash
    cd server
    ```
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Set up environment configuration:
    Rename `.env.example` to `.env` or create a `.env` file:
    ```env
    PORT=5000
    MONGO_URI=mongodb://localhost:27017/interntrack
    JWT_SECRET=supersecretkeyshouldbechangeinproduction12345
    JWT_EXPIRE=7d
    NODE_ENV=development
    ```
    *(Note: If no local MongoDB is detected on your system, the server automatically starts an in-memory database fallback to allow out-of-the-box local testing!)*
4.  Start the backend server:
    ```bash
    npm start
    ```
    *(Or run in watch mode: `npm run dev`)*

### 2. Frontend Setup
1.  Navigate to the client folder:
    ```bash
    cd ../client
    ```
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Start the Vite dev server:
    ```bash
    npm run dev
    ```
4.  Open `http://localhost:5173` in your browser.

---

## 🔮 13. Future Enhancements

*   **Real-time WebSocket Sync**: Auto-update Kanban board changes without manual refreshing.
*   **Native File Storage**: Connect screenshots and reports to AWS S3 or Cloudinary.
*   **Email Alerts**: Send notifications to Piyal or Nishadini when a log is filed.
*   **Supervisor Dashboard Visualizations**: Custom productivity review charts for supervisors.

---

## 🔧 14. Troubleshooting

*   **CORS errors**: Confirm `PORT=5000` is set on the backend, and that the client `api.js` points to port 5000.
*   **Failed to seed database**: If Mongoose errors are thrown, check model enums. Wiping the database by restarting the dev server will trigger seeder updates.
*   **Cannot read properties of undefined (reading 'length')**: Verify API services are returning `response.data` correctly. All components are configured with array validation rules (`Array.isArray(x) ? x : []`) to prevent crashes.

---

## 📌 15. Conclusion

**InternTrack Pro** is a robust project management workspace tailored for your Data Analyst Internship at DIMO Lanka PLC. With a fully integrated backend, custom Mongoose schemas, and verified error-handling checks, the system is fully prepared to manage projects, log hours, and run reports.
