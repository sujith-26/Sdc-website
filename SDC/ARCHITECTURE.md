# SDC Website — Architecture Document

## Overview

A full-stack MERN application for the college **Self Development Club (SDC)**. Built for long-term maintainability so future student teams can easily extend and manage it.

---

## Tech Stack

| Layer      | Technology                        |
|------------|-----------------------------------|
| Frontend   | React 19 (Vite), Tailwind CSS 4, React Router, Axios |
| Backend    | Node.js, Express.js               |
| Database   | MongoDB + Mongoose                |
| Auth       | JWT (JSON Web Tokens)             |
| File Upload| Multer                            |

---

## Project Structure

```
SDC/
├── backend/
│   ├── server.js                  # Express entry point
│   ├── .env.example               # Environment variable template
│   ├── config/
│   │   ├── db.js                  # MongoDB connection
│   │   └── env.js                 # Centralized env config
│   ├── middleware/
│   │   ├── auth.js                # JWT auth guard
│   │   ├── errorHandler.js        # Global error handler
│   │   └── upload.js              # Multer file upload
│   ├── models/
│   │   ├── User.js                # Admin user
│   │   ├── Event.js               # Club events
│   │   ├── Registration.js        # Event registrations
│   │   ├── Team.js                # Club team members
│   │   ├── Gallery.js             # Photo gallery
│   │   ├── Blog.js                # Blog posts
│   │   ├── Resource.js            # Learning resources
│   │   └── Contact.js             # Contact messages
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── eventRoutes.js
│   │   ├── registrationRoutes.js
│   │   ├── teamRoutes.js
│   │   ├── galleryRoutes.js
│   │   ├── blogRoutes.js
│   │   ├── resourceRoutes.js
│   │   └── contactRoutes.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── eventController.js
│   │   ├── registrationController.js
│   │   ├── teamController.js
│   │   ├── galleryController.js
│   │   ├── blogController.js
│   │   ├── resourceController.js
│   │   └── contactController.js
│   ├── utils/
│   │   ├── generateToken.js       # JWT token helper
│   │   └── validators.js          # Input validation rules
│   ├── seeds/
│   │   └── adminSeed.js           # Initial admin account seeder
│   └── uploads/                   # Uploaded files (gitignored)
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── api/
│   │   │   └── axios.js           # Axios instance + interceptors
│   │   ├── components/
│   │   │   ├── common/
│   │   │   │   ├── Navbar.jsx
│   │   │   │   ├── Footer.jsx
│   │   │   │   └── Loader.jsx
│   │   │   ├── admin/
│   │   │   │   ├── Sidebar.jsx
│   │   │   │   └── StatsCard.jsx
│   │   │   ├── events/
│   │   │   │   ├── EventCard.jsx
│   │   │   │   └── RegistrationForm.jsx
│   │   │   ├── team/
│   │   │   │   └── TeamCard.jsx
│   │   │   ├── gallery/
│   │   │   │   └── GalleryCard.jsx
│   │   │   ├── blog/
│   │   │   │   └── BlogCard.jsx
│   │   │   └── resources/
│   │   │       └── ResourceCard.jsx
│   │   ├── pages/
│   │   │   ├── Home.jsx
│   │   │   ├── Events.jsx
│   │   │   ├── EventDetails.jsx
│   │   │   ├── EventHistory.jsx
│   │   │   ├── Team.jsx
│   │   │   ├── Gallery.jsx
│   │   │   ├── Blog.jsx
│   │   │   ├── BlogPost.jsx
│   │   │   ├── Resources.jsx
│   │   │   ├── Contact.jsx
│   │   │   ├── Login.jsx
│   │   │   └── admin/
│   │   │       ├── Dashboard.jsx
│   │   │       ├── ManageEvents.jsx
│   │   │       ├── ManageTeam.jsx
│   │   │       ├── ManageGallery.jsx
│   │   │       ├── ManageBlog.jsx
│   │   │       ├── ManageResources.jsx
│   │   │       ├── Registrations.jsx
│   │   │       └── Messages.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx     # Auth state provider
│   │   ├── hooks/
│   │   │   └── useAuth.js          # Auth context hook
│   │   ├── layouts/
│   │   │   ├── MainLayout.jsx      # Public layout (Navbar + Footer)
│   │   │   └── AdminLayout.jsx     # Admin layout (Sidebar + Header)
│   │   ├── routes/
│   │   │   ├── AppRouter.jsx       # All route definitions
│   │   │   └── ProtectedRoute.jsx  # Admin route guard
│   │   └── utils/
│   │       └── constants.js        # API URL, route paths
│   ├── package.json
│   └── vite.config.js
│
└── ARCHITECTURE.md                 # This file
```

---

## API Endpoints (Planned)

### Auth
| Method | Endpoint           | Access | Description          |
|--------|--------------------|--------|----------------------|
| POST   | /api/auth/login    | Public | Admin login          |
| POST   | /api/auth/register | Admin  | Seed admin (once)    |

### Events
| Method | Endpoint          | Access | Description          |
|--------|-------------------|--------|----------------------|
| GET    | /api/events       | Public | List all events      |
| GET    | /api/events/:id   | Public | Single event         |
| POST   | /api/events       | Admin  | Create event         |
| PUT    | /api/events/:id   | Admin  | Update event         |
| DELETE | /api/events/:id   | Admin  | Delete event         |

### Registrations
| Method | Endpoint                        | Access | Description              |
|--------|---------------------------------|--------|--------------------------|
| POST   | /api/registrations              | Public | Register for event       |
| GET    | /api/registrations              | Admin  | All registrations        |
| GET    | /api/registrations/event/:id    | Admin  | Registrations per event  |

### Team
| Method | Endpoint         | Access | Description          |
|--------|------------------|--------|----------------------|
| GET    | /api/team        | Public | List team members    |
| POST   | /api/team        | Admin  | Add member           |
| PUT    | /api/team/:id    | Admin  | Update member        |
| DELETE | /api/team/:id    | Admin  | Remove member        |

### Gallery
| Method | Endpoint           | Access | Description          |
|--------|--------------------|--------|----------------------|
| GET    | /api/gallery       | Public | List images          |
| POST   | /api/gallery       | Admin  | Upload image         |
| DELETE | /api/gallery/:id   | Admin  | Delete image         |

### Blog
| Method | Endpoint         | Access | Description          |
|--------|------------------|--------|----------------------|
| GET    | /api/blog        | Public | List posts           |
| GET    | /api/blog/:id    | Public | Single post          |
| POST   | /api/blog        | Admin  | Create post          |
| PUT    | /api/blog/:id    | Admin  | Update post          |
| DELETE | /api/blog/:id    | Admin  | Delete post          |

### Resources
| Method | Endpoint             | Access | Description          |
|--------|----------------------|--------|----------------------|
| GET    | /api/resources       | Public | List resources       |
| POST   | /api/resources       | Admin  | Upload resource      |
| DELETE | /api/resources/:id   | Admin  | Delete resource      |

### Contact
| Method | Endpoint                   | Access | Description          |
|--------|----------------------------|--------|----------------------|
| POST   | /api/contact               | Public | Submit message       |
| GET    | /api/contact               | Admin  | List messages        |
| PATCH  | /api/contact/:id/read      | Admin  | Mark as read         |

---

## Architecture Principles

1. **Separation of Concerns** — Routes, controllers, models, and middleware are separate files.
2. **Feature-Based Frontend** — Components are grouped by feature domain (events, team, blog, etc.).
3. **Two Layouts** — Public pages use `MainLayout`, admin pages use `AdminLayout`.
4. **Protected Routes** — All `/admin/*` routes require JWT authentication.
5. **Centralized Config** — Environment variables in `.env`, constants in `utils/constants.js`.
6. **Scalable Patterns** — Adding a new feature means: Model → Controller → Route → Component → Page.

---

## Phase Plan

| Phase | Scope                                     | Status      |
|-------|-------------------------------------------|-------------|
| 1     | Project architecture & folder structure   | **Done**    |
| 2     | MERN project setup (deps, config, DB)     | Pending     |
| 3     | Backend APIs (all endpoints)              | Pending     |
| 4     | Frontend pages (public site)              | Pending     |
| 5     | Admin dashboard                           | Pending     |
| 6     | Event registration system                 | Pending     |
| 7     | Gallery, blog, resources                  | Pending     |
| 8     | Testing                                   | Pending     |
| 9     | Deployment                                | Pending     |
| 10    | Documentation                             | Pending     |
