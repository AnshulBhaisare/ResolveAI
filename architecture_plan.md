# ResolveAI — Multi-Tenant Architecture Plan

## Overview
A SaaS complaint triage platform where **companies** upload customer complaints, the AI auto-classifies them into **tickets** and routes them to **teams**, and team members resolve them with status tracking and comments.

---

## Tech Stack (100% Free)
| Layer | Technology | Free Tier |
|-------|-----------|-----------|
| Frontend | React + Vite | Vercel (unlimited) |
| Backend | FastAPI (Python) | Render (750 hrs/mo) |
| Database | Supabase (PostgreSQL) | 500MB, 50k rows |
| Auth | JWT (self-managed) | — |
| AI | Gemini API (free tier) | 15 RPM |
| NLP | VADER + SentenceTransformers | Local on backend |

---

## Database Schema

```mermaid
erDiagram
    companies ||--o{ teams : has
    companies ||--o{ tickets : creates
    teams ||--o{ team_members : has
    teams ||--o{ tickets : "assigned to"
    tickets ||--o{ ticket_comments : has

    companies {
        uuid id PK
        string name
        string email UK
        string password_hash
        timestamp created_at
    }

    teams {
        uuid id PK
        uuid company_id FK
        string name
        string invite_code UK
        timestamp created_at
    }

    team_members {
        uuid id PK
        uuid team_id FK
        string name
        string email UK
        string password_hash
        string role
        timestamp created_at
    }

    tickets {
        uuid id PK
        string ticket_number UK
        uuid company_id FK
        uuid team_id FK
        string original_complaint
        string customer_name
        string customer_email
        string customer_phone
        string summary
        string category
        string priority
        string sentiment
        string suggested_response
        string status
        timestamp created_at
        timestamp updated_at
        timestamp resolved_at
    }

    ticket_comments {
        uuid id PK
        uuid ticket_id FK
        string author_type
        uuid author_id
        string author_name
        string content
        timestamp created_at
    }
```

---

## Auth Flow

### Company Signup
1. Enter company name, email, password
2. Select/define teams (e.g., "Finance Support", "Technical Support")
3. System generates a **unique invite code** per team
4. Company admin shares invite codes with team leads

### Team Member Signup
1. Enter invite code → system finds the team + company
2. Enter name, email, password
3. Account created under that team

### Login
- Single login page with **Company** / **Team** toggle
- Returns JWT token → stored in localStorage
- Token includes: `{ id, type: "company"|"team_member", company_id, team_id? }`

---

## Frontend Pages

| Page | Access | Purpose |
|------|--------|---------|
| `/` | Public | Landing page (hero, features) |
| `/login` | Public | Login with Company/Team toggle |
| `/signup/company` | Public | Company registration + team setup |
| `/signup/team` | Public | Team member registration via invite code |
| `/company/dashboard` | Company | Upload complaints, view all tickets, company-wide charts |
| `/company/tickets` | Company | All tickets table with filters |
| `/company/tickets/:id` | Company | Single ticket detail + comments |
| `/company/teams` | Company | Manage teams, view invite codes |
| `/team/dashboard` | Team | Team-specific tickets & charts |
| `/team/tickets` | Team | Team's assigned tickets |
| `/team/tickets/:id` | Team | Ticket detail + resolve/comment |

---

## API Endpoints

### Auth
- `POST /api/auth/company/signup` — Register company + create teams
- `POST /api/auth/team/signup` — Register team member with invite code
- `POST /api/auth/login` — Login (both types) → JWT
- `GET /api/auth/me` — Get current user profile

### Tickets
- `POST /api/tickets/analyze` — Analyze single complaint → create ticket
- `POST /api/tickets/analyze/bulk` — Upload CSV → create multiple tickets
- `GET /api/tickets` — List tickets (filtered by company or team)
- `GET /api/tickets/:id` — Single ticket detail
- `PATCH /api/tickets/:id/status` — Update status (open/in_progress/resolved/unresolved)

### Comments
- `GET /api/tickets/:id/comments` — List comments on a ticket
- `POST /api/tickets/:id/comments` — Add a comment

### Teams
- `GET /api/teams` — List teams for a company
- `GET /api/teams/:id` — Team detail with invite code

### Dashboard
- `GET /api/dashboard/company` — Aggregated stats for company
- `GET /api/dashboard/team` — Stats for a specific team

---

## Ticket Lifecycle

```
CSV Upload / Single Input
        ↓
   AI Analysis (NLP + Gemini)
        ↓
   Ticket Created (status: "open")
   Assigned to team based on category
   Unique ticket number: TKT-XXXXX
        ↓
   Appears in Company Dashboard + Team Dashboard
        ↓
   Team member picks it up → status: "in_progress"
   Team adds comments/notes
        ↓
   Team resolves → status: "resolved" or "unresolved"
   Company dashboard updates automatically
```

---

## Build Order

### Phase 1: Database + Auth
1. Set up Supabase project + create tables
2. Backend: Auth endpoints (signup, login, JWT)
3. Frontend: Login/Signup pages

### Phase 2: Company Flow
4. Company dashboard layout + sidebar navigation
5. Complaint upload (single + CSV) → ticket creation
6. Company tickets list with filters
7. Company-wide charts/analytics

### Phase 3: Team Flow
8. Team dashboard layout
9. Team ticket list (only assigned tickets)
10. Ticket detail page with status updates + comments
11. Team-specific charts

### Phase 4: Polish + Deploy
12. Real-time updates, toast notifications
13. Deploy: Vercel (frontend) + Render (backend) + Supabase (DB)
