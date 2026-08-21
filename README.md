# SprintDesk — Sprint Management Dashboard

SprintDesk is a production-quality single-page application built for software development teams to manage sprints, track engineering velocity, organize Kanban tasks, receive real-time notifications, and analyze productivity.

---

## 1. Features Overview

- **Authentication & Security**: DummyJSON login with memory access token storage, `localStorage` refresh token simulation, automatic Bearer token interceptor, silent token refresh, password strength meter, 30-day session persistence ("Remember Me"), and route protection guards.
- **Interactive Kanban Sprint Board**: 4-column board (Backlog, In Progress, Review, Done) powered by `@dnd-kit/core` with drag-and-drop support across and within columns, drag undo stack, side drawer for editing task details & comments, modal for task creation, and confirmation dialog for deletion.
- **Real-Time Notifications System**: Simulated live updates polled from JSONPlaceholder via TanStack Query v5 with automatic tab visibility detection (`document.visibilityState`) to pause polling when tab is hidden and resume on visible, unread count badge, and read/unread state management.
- **Dynamic Analytics & Data Visualizations**: Recharts charts derived dynamically from live board state (Sprint Velocity, Task Status Distribution, Priority Breakdown across columns, and Cumulative Completion Trend) with date-range filtering and canvas PNG export.
- **Custom Reusable Design System**: Built completely from scratch using Tailwind CSS (Button, Input, Select/Dropdown, Modal, ToastContainer, DataTable, Skeleton loaders).
- **Dark & Light Theme**: Toggleable persistent dark mode with class-based HTML root styling.
- **Accessibility & Responsive Layout**: Accessible semantic HTML, ARIA modal dialogs, visible focus rings, keyboard drag-and-drop, and responsive layouts down to 375px mobile viewports.

---

## 2. Tech Stack & Evaluation Constraints

- **Framework & Core**: React 18+, TypeScript (Strict mode enabled), Vite
- **Server State**: TanStack Query v5 (`@tanstack/react-query`)
- **Client State**: Zustand with `persist` middleware
- **Styling**: Tailwind CSS v4 & PostCSS
- **Routing**: React Router v6 (`react-router-dom`) with `React.lazy` + `Suspense` code splitting
- **Drag and Drop**: `@dnd-kit/core`, `@dnd-kit/sortable`, `@dnd-kit/utilities`
- **Charts**: Recharts (`ResponsiveContainer`, `BarChart`, `PieChart`, `AreaChart`)
- **Testing**: Vitest + React Testing Library (`@testing-library/react`, `jsdom`)

*Zero external UI component libraries (MUI, AntD, Chakra, Shadcn, etc.) or forbidden packages were used.*

---

## 3. System Architecture & Folder Structure

```
c:\Users\hp\Desktop\Grubpac_assignment\
├── docs/                     # System & API documentation
│   ├── ARCHITECTURE.md       # Architectural document with Mermaid diagrams
│   ├── API.md                # Swagger/OpenAPI style endpoint specifications
│   ├── DEMO_SCRIPT.md        # Video screen-recording script
│   └── REQUIREMENTS_CHECKLIST.md # Complete evaluation requirements matrix
├── public/
│   └── mock-data.json        # Initial 30 tasks, users, sprints, comments
├── src/
│   ├── api/                  # Service Layer (No direct fetch calls in UI!)
│   │   ├── client.ts         # Interceptor, Bearer token & refresh retry logic
│   │   ├── authApi.ts        # DummyJSON login & refresh calls
│   │   ├── tasksApi.ts       # Service loading mock-data.json
│   │   └── notificationsApi.ts # JSONPlaceholder polling service
│   ├── components/           # Component library built from scratch
│   │   ├── ui/               # Button, Input, Select, Modal, Toast, DataTable, Skeleton
│   │   ├── layout/           # Header, Sidebar, AppLayout, NotificationPanel
│   │   ├── board/            # KanbanBoard, KanbanColumn, TaskCard, TaskDetailDrawer, CreateTaskModal
│   │   ├── analytics/        # Velocity, Status, Priority, Completion charts
│   │   └── common/           # ThemeToggle, ErrorBoundary
│   ├── store/                # Zustand Client State Stores
│   │   ├── authStore.ts      # Tokens & user profile session
│   │   ├── boardStore.ts     # Kanban tasks, drag & drop undo stack, filters
│   │   ├── notificationStore.ts # Read/unread notifications & counts
│   │   └── themeStore.ts     # Dark/light theme state
│   ├── hooks/                # Custom React & TanStack Query Hooks
│   │   ├── useToast.ts       # Global toast notification manager
│   │   ├── useNotificationPolling.ts # Tab-visibility aware polling
│   │   └── usePageVisibility.ts # document.visibilityState observer
│   ├── pages/                # Lazy loaded Route Components
│   │   ├── LoginPage.tsx
│   │   ├── DashboardPage.tsx
│   │   ├── BoardPage.tsx
│   │   ├── AnalyticsPage.tsx
│   │   └── NotFoundPage.tsx
│   ├── routes/               # Protected route guards
│   ├── types/                # TypeScript interfaces
│   ├── utils/                # Date formatting, storage & PNG export helpers
│   ├── __tests__/            # Vitest unit & integration tests
│   ├── App.tsx               # Main router & providers
│   ├── main.tsx              # Entry point
│   └── index.css             # Tailwind CSS & global styles
├── package.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

---

## 4. State Management Taxonomy

- **Server State**: Managed via TanStack Query v5 for network polling, caching, and request lifecycle.
- **Client / Application State**: Managed via Zustand for user authentication, Kanban board state & drag undo history, persistent notifications, and theme mode.
- **Local Component State**: Managed via React `useState` for local form fields, modal toggles, and dropdown states.

---

## 5. API Layer & Authentication Strategy

### Token Interceptor & Silent Refresh
- Access token stored in memory (`client.ts`).
- Refresh token stored in `localStorage` (simulated 30-day persistence).
- Outbound requests automatically attach `Authorization: Bearer <accessToken>`.
- On `401 Unauthorized`, `apiFetch` triggers silent refresh via `POST https://dummyjson.com/auth/refresh`, updates stored tokens, and automatically retries the original failed request seamlessly without interrupting the user.

---

## 6. How to Run Locally

### Prerequisites
- Node.js >= 18.0.0
- npm >= 9.0.0

### Installation & Execution
```bash
# 1. Clone or navigate to the repository directory
cd Grubpac_assignment

# 2. Install dependencies
npm install

# 3. Start local development server
npm run dev

# 4. Open browser at http://localhost:5173
```

### Credentials for Demo Login
- **Username**: `emilys`
- **Password**: `emilyspass`

---

## 7. Automated Testing & Verification

Run the full automated test suite using Vitest:
```bash
# Execute Vitest test suite
npm test

# Run TypeScript type check
npx tsc --noEmit

# Execute production build
npm run build
```

---

## 8. Available NPM Scripts

- `npm run dev`: Starts Vite local development server.
- `npm run build`: Type-checks and builds production bundle in `dist/`.
- `npm test` / `npx vitest run`: Executes all 17 automated tests.
- `npm run preview`: Previews production build locally.

---

## 9. Known Limitations & Future Improvements

- **WebSockets / Server-Sent Events**: Notification polling currently uses HTTP polling from JSONPlaceholder. In a real enterprise setup, WebSockets (e.g. Socket.IO) can be wired into `notificationStore`.
- **Multi-team Sprints**: Currently configured for single active sprint (`Sprint 3`). Adding multi-sprint selectors is supported by the data schema.
