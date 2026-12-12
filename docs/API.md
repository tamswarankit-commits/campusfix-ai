# CampusFix AI – REST API reference

All endpoints return JSON. Login sets an **httpOnly cookie** (`campusfix_session`) containing a signed JWT; the browser sends it automatically. Errors look like `{ "error": "message" }`.

| Method | Endpoint | Who | Purpose |
|---|---|---|---|
| POST | `/api/auth/register` | public | Create student account and log in |
| POST | `/api/auth/login` | public | Log in |
| POST | `/api/auth/logout` | any | Log out |
| GET | `/api/auth/me` | logged in | Current user profile |
| POST | `/api/ai/classify` | logged in | AI preview for a complaint text |
| GET | `/api/complaints` | logged in | Student: own complaints. Admin: all, with filters |
| POST | `/api/complaints` | logged in | Submit complaint (AI classifies it) |
| GET | `/api/complaints/:id` | owner / admin | Complaint + timeline |
| PATCH | `/api/complaints/:id` | admin | Update status / priority / category / department, add remark |
| POST | `/api/complaints/:id/feedback` | owner | Rate a resolved complaint (1–5) |
| GET | `/api/complaints/export` | admin | Download CSV |
| GET | `/api/analytics` | admin | Stats, chart data, AI insights |
| GET | `/api/users` | admin | All users with complaint counts |
| GET | `/api/health` | public | Server, database and AI status |
| POST | `/api/auth/change-password` | logged in | Change own password `{ currentPassword, newPassword }` |
| GET | `/api/admins` | admin | List admin accounts |
| POST | `/api/admins` | main admin | Add an admin `{ name, email, password, department?, phone? }` |
| DELETE | `/api/admins/:id` | main admin | Remove an admin (main admin can't be removed) |

## Examples

### Register
```http
POST /api/auth/register
{ "name": "Swarankit Tamgade", "email": "swarankit@college.edu", "password": "secret123",
  "studentId": "BT240108DS", "branch": "Data Science", "phone": "9876543210" }
```
`201` → `{ "user": { "id": 6, "name": "...", "role": "student", ... } }`

### AI classify
```http
POST /api/ai/classify
{ "title": "Sparks from socket", "description": "Sparks and smoke from the socket in my room", "location": "Girls Hostel" }
```
```json
{ "analysis": {
    "category": "Electrical", "confidence": 0.81,
    "priority": "Critical", "priorityReason": "Detected urgency keyword \"smoke\"",
    "department": "Electrical Maintenance",
    "summary": "Sparks and smoke from the socket in my room",
    "keywords": ["spark", "smoke", "socket"],
    "alternatives": [{ "category": "Security & Safety", "confidence": 0.05 }, ...],
    "source": "Naive Bayes ML model (built-in)" } }
```

### Submit complaint
```http
POST /api/complaints
{ "title": "Tap leaking", "description": "Tap in the washroom is leaking continuously", "location": "Academic Block" }
```
Optional `"category"` overrides the AI category. Response `201` includes `complaint`, `analysis` and `duplicate` (or `null`).

### List with filters (admin)
```
GET /api/complaints?status=Pending&priority=High&category=Electrical&department=IT%20Services&q=hostel
```

### Update (admin)
```http
PATCH /api/complaints/12
{ "status": "Resolved", "priority": "High", "department": "Civil & Plumbing", "note": "Tap replaced." }
```

### Feedback (student)
```http
POST /api/complaints/12/feedback
{ "rating": 5, "feedback": "Fixed quickly!" }
```

## Allowed values

- **Status:** Pending, In Progress, Resolved, Rejected
- **Priority:** Low, Medium, High, Critical
- **Category → Department:** Electrical → Electrical Maintenance · Plumbing & Water → Civil & Plumbing · Internet & Wi-Fi → IT Services · Cleanliness & Hygiene → Housekeeping · Furniture & Infrastructure → Civil & Plumbing · Hostel → Hostel Office · Mess & Canteen → Mess Committee · Academic → Academic Section · Security & Safety → Security Office · Lab & IT Equipment → IT Services · Transport → Transport Office · Other → Administration
