# SprintDesk API Documentation

This document describes all API integrations, network contracts, request/response formats, and data transformation logic used in SprintDesk.

---

## 1. Authentication API (DummyJSON)

### 1.1 POST `/auth/login`

Authenticates user credentials against DummyJSON authentication server.

- **Endpoint**: `https://dummyjson.com/auth/login`
- **Method**: `POST`
- **Headers**: `Content-Type: application/json`

#### Request Body
```json
{
  "username": "emilys",
  "password": "emilyspass",
  "expiresInMins": 60
}
```

#### Response (200 OK)
```json
{
  "id": 1,
  "username": "emilys",
  "email": "emily.johnson@x.dummyjson.com",
  "firstName": "Emily",
  "lastName": "Johnson",
  "gender": "female",
  "image": "https://dummyjson.com/icon/emilys/128",
  "accessToken": "eyJhbGciOiJIUzI1NiIsIn...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIsIn..."
}
```

---

### 1.2 POST `/auth/refresh`

Refreshes an expired access token using the stored refresh token.

- **Endpoint**: `https://dummyjson.com/auth/refresh`
- **Method**: `POST`
- **Headers**: `Content-Type: application/json`

#### Request Body
```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIsIn...",
  "expiresInMins": 60
}
```

#### Response (200 OK)
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsIn...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIsIn..."
}
```

---

### 1.3 GET `/auth/me`

Retrieves authenticated user profile details.

- **Endpoint**: `https://dummyjson.com/auth/me`
- **Method**: `GET`
- **Headers**: `Authorization: Bearer <accessToken>`

---

## 2. Notification Polling API (JSONPlaceholder)

### 2.1 GET `/posts?_limit=5`

Polls simulated real-time updates from JSONPlaceholder.

- **Endpoint**: `https://jsonplaceholder.typicode.com/posts?_limit=5`
- **Method**: `GET`

#### Response (200 OK)
```json
[
  {
    "userId": 1,
    "id": 1,
    "title": "sunt aut facere repellat provident occaecati excepturi optio reprehenderit",
    "body": "quia et suscipit..."
  }
]
```

#### Transformation Logic
New post `id`s are converted into `NotificationItem` objects:
```typescript
{
  id: post.id,
  title: `New Update #${post.id}`,
  message: post.title,
  type: 'system',
  read: false,
  createdAt: new Date().toISOString()
}
```

---

## 3. Primary Application Data (`public/mock-data.json`)

Primary application dataset providing users, sprints, tasks, comments, and initial notifications.

### 3.1 Data Schema Summary

- **Users**: `[{ id, name, email, avatar }]`
- **Sprints**: `[{ id, name, startDate, endDate }]`
- **Tasks**: `[{ id, title, description, status, priority, assigneeId, dueDate, sprintId, order, createdAt, completedAt, updatedAt }]`
- **Comments**: `[{ id, taskId, authorId, message, createdAt }]`
- **Notifications**: `[{ id, title, message, type, read, createdAt }]`
