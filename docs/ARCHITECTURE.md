# SprintDesk Architecture Document

## 1. High-Level System Architecture

SprintDesk is engineered following a clean, modular frontend architecture. It enforces strict separation of concerns across state management, data access layers, presentation components, and route protection.

```mermaid
graph TD
    User[User Interface / React Components]
    
    subgraph State Layer
        TQ[TanStack Query v5 - Server State]
        Z_Auth[Zustand - Auth Store]
        Z_Board[Zustand - Board Store]
        Z_Notif[Zustand - Notification Store]
        Z_Theme[Zustand - Theme Store]
    end
    
    subgraph Service & API Layer
        Client[API Client & Interceptor]
        AuthAPI[DummyJSON Auth API]
        TasksAPI[Mock Data Service]
        NotifAPI[JSONPlaceholder Polling API]
    end
    
    subgraph External Backend
        DJ[DummyJSON Backend: https://dummyjson.com]
        JP[JSONPlaceholder API: https://jsonplaceholder.typicode.com]
        LocalJSON[public/mock-data.json]
    end

    User -->|Queries & Polling| TQ
    User -->|UI Actions| Z_Auth
    User -->|Drag & Drop / CRUD| Z_Board
    User -->|Theme Switch| Z_Theme
    
    TQ --> NotifAPI
    NotifAPI --> JP
    
    Z_Auth --> AuthAPI
    AuthAPI --> Client
    Client --> DJ
    
    Z_Board --> TasksAPI
    TasksAPI --> LocalJSON
```

## 2. Component Hierarchy

```
App (QueryClientProvider + BrowserRouter + ErrorBoundary)
├── LoginPage (Public Route / Credentials + Password Strength Meter)
└── ProtectedRoute Guard
    └── AppLayout
        ├── Header (Branding, Theme Toggle, Notification Bell, User Avatar, Logout)
        ├── Sidebar (Desktop Navigation & Mobile Responsive Drawer)
        ├── NotificationPanel (Polling Status, Read/Unread List, Pagination)
        ├── ToastContainer (Global Toast Stack)
        └── Outlet (Lazy Loaded Pages via React.lazy + Suspense)
            ├── DashboardPage (Sprint Stats, Progress Bar, Task Table)
            ├── BoardPage (KanbanBoard + @dnd-kit + Drawer + Modals)
            ├── AnalyticsPage (Recharts Velocity, Status, Priority, Completion Trend)
            └── NotFoundPage (404 Fallback)
```

## 3. Data Flow & State Management Taxonomy

| State Type | Library | Purpose / Scope |
| :--- | :--- | :--- |
| **Server State** | TanStack Query v5 | Data fetching, polling (`JSONPlaceholder`), caching, background revalidation. |
| **Client / App State** | Zustand | Authentication tokens, Kanban board tasks & drag undo stack, persistent notifications, theme mode. |
| **Local Component State** | React `useState` / `useMemo` | Form inputs, modal open/close flags, active dropdown selections. |

## 4. API & Service Abstraction Layer

UI components never invoke raw `fetch()` calls. All network communication is funneled through the service layer (`src/api/`):
- `src/api/client.ts`: Intercepts outbound HTTP requests, injects `Authorization: Bearer <token>`, detects `401 Unauthorized`, executes silent refresh via DummyJSON `/auth/refresh`, and queues/retries failed requests.
- `src/api/authApi.ts`: Encapsulates login, logout, and token refresh endpoints.
- `src/api/tasksApi.ts`: Loads initial sprint tasks, users, and comments from `/mock-data.json`.
- `src/api/notificationsApi.ts`: Handles background polling of `JSONPlaceholder`.

## 5. Token Refresh & Interceptor Flow

```mermaid
sequenceDiagram
    autonumber
    participant UI as UI Component
    participant Client as API Client (client.ts)
    participant Auth as Auth Store / Storage
    participant API as External API (DummyJSON)

    UI->>Client: apiFetch(url, options)
    Client->>Auth: Read Access Token
    Client->>API: HTTP Request + Bearer Token
    alt Token Valid (200 OK)
        API-->>Client: Response Data
        Client-->>UI: Return JSON
    else Token Expired (401 Unauthorized)
        API-->>Client: 401 Unauthorized
        Client->>Auth: Read Refresh Token
        Client->>API: POST /auth/refresh
        alt Refresh Success (200 OK)
            API-->>Client: New Access Token + Refresh Token
            Client->>Auth: Store New Tokens
            Client->>API: Retry Original Request + New Token
            API-->>Client: 200 OK Data
            Client-->>UI: Return JSON
        else Refresh Fail (400/401)
            Client->>Auth: Clear Tokens & Session
            Client-->>UI: Redirect to /login
        end
    end
```

## 6. Kanban Board & Drag-and-Drop Architecture

- Powered by `@dnd-kit/core` and `@dnd-kit/sortable`.
- Board state maintained in Zustand `useBoardStore` with `persist` middleware.
- Actions:
  - `moveTask`: Transfers tasks between columns (`backlog`, `in-progress`, `review`, `done`), updates task `status`, updates timestamps, and pushes snapshot to `history` stack.
  - `reorderTasks`: Reorders items within column by updating `order` property.
  - `undoLastAction`: Pops previous task snapshot from `history` array to instantly restore prior state.

## 7. Notification System & Tab Visibility Optimization

- Background polling configured via `useNotificationPolling` hook utilizing TanStack Query.
- Tab visibility listener (`document.visibilityState`):
  - When browser tab is hidden, polling pauses (`refetchInterval: false`) to minimize bandwidth.
  - When browser tab becomes visible, polling resumes (`refetchInterval: 10000`).
- Notifications stored in `useNotificationStore` with `localStorage` persistence.

## 8. Analytics Data Pipeline

- Charts rendered using `Recharts` (`ResponsiveContainer`, `BarChart`, `PieChart`, `AreaChart`).
- All chart datasets are derived dynamically via `useMemo` from live Zustand `useBoardStore` state.
- Supports date-range filtering and PNG raster export via `exportContainerAsPng` canvas helper.

## 9. Performance & Accessibility Architecture

- **Code Splitting**: Route-level code splitting using `React.lazy` and `Suspense`.
- **Keyboard & Screen Reader Support**: Full ARIA dialog attributes (`role="dialog"`, `aria-modal="true"`), focus rings (`focus-visible:ring-2`), and semantic HTML elements.
- **Theme**: Dark/Light mode class strategy (`dark` class on root HTML element).
