# SprintDesk Screen Recording & Demo Script

This script provides a step-by-step narration guide for recording a video demonstration of SprintDesk.

---

## Demo Walkthrough Steps

### 1. Introduction (0:00 - 0:15)
- **Narration**: "Welcome to SprintDesk, a production-grade single-page sprint management dashboard built with React 18, TypeScript strict mode, Vite, TanStack Query, Zustand, Tailwind CSS, Recharts, and @dnd-kit."

### 2. Authentication & Session Persistence (0:15 - 0:45)
- **Action**: Show `/login` page with username (`emilys`) and password (`emilyspass`).
- **Showcase**: Password strength indicator, Remember Me checkbox (30-day session), and submit login.
- **Showcase**: Route protection by attempting to navigate directly to `/login` while logged in (redirects to `/dashboard`).

### 3. Dashboard Overview (0:45 - 1:15)
- **Action**: Navigate through `/dashboard`.
- **Showcase**: Sprint statistics cards (Total Tasks, Completed, In Progress, Review, Backlog), sprint completion progress bar, recent activity feed, and task DataTable.

### 4. Kanban Sprint Board & Drag-and-Drop (1:15 - 2:00)
- **Action**: Navigate to `/board`.
- **Showcase**: 4 columns (Backlog, In Progress, Review, Done) with dynamic task counts.
- **Showcase**: Drag task across columns using `@dnd-kit`.
- **Showcase**: Reorder tasks within column.
- **Showcase**: Click "Undo" button to revert last drag-and-drop operation.

### 5. Task CRUD & Comments (2:00 - 2:45)
- **Action**: Click "+ Create Task" button, fill in title, priority, assignee, due date, and submit.
- **Action**: Click task card to open Task Detail Drawer.
- **Action**: Edit task description and priority.
- **Action**: Post a new comment and verify real-time comment feed update.
- **Action**: Delete task with confirmation modal dialog.

### 6. Analytics & Data Visualization (2:45 - 3:30)
- **Action**: Navigate to `/analytics`.
- **Showcase**: 4 Recharts visualizations (Sprint Velocity, Task Status Distribution, Priority Breakdown, Completion Trend).
- **Showcase**: Live updates when task status changes on the board.
- **Showcase**: Date-range filtering and Export Analytics as PNG image.

### 7. Notification Polling & Tab Visibility (3:30 - 4:00)
- **Action**: Click notification bell in header to view unread notification badge count.
- **Showcase**: Polling status indicator, mark single notification read, mark all read.
- **Showcase**: Switch browser tab to demonstrate automatic polling pause when tab is hidden and resume on visible.

### 8. Theme Switcher & Responsive Design (4:00 - 4:30)
- **Action**: Click sun/moon icon in header to toggle dark/light theme.
- **Action**: Resize browser viewport down to 375px mobile size to demonstrate responsive drawer sidebar, header menu, and mobile Kanban board scrolling.

### 9. Testing & Architecture Summary (4:30 - 5:00)
- **Showcase**: Summary of 17 Vitest tests passing, strict TypeScript compliance, and build output.
