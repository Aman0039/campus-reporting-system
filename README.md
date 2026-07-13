# Smart Campus Issue Reporting & Tracking System
**Kurukshetra University — MCA 3rd Semester Academic Project**

A full-stack web application that lets students and faculty report campus issues
(classroom, lab, WiFi, cleanliness, electrical, hostel, library, etc.) and lets
campus authorities manage, prioritize, and resolve them — with transparent status
tracking for everyone involved.

## Tech Stack

| Layer      | Technology                          |
|------------|--------------------------------------|
| Frontend   | HTML5, CSS3, Vanilla JavaScript      |
| Backend    | Node.js + Express.js                 |
| Database   | MongoDB (via Mongoose)               |
| Auth       | JWT (JSON Web Tokens) + bcrypt hashing |

No frontend framework is used, as required. The backend is plain Express with a
REST API; the frontend calls it using `fetch()`.

---

## 1. Project Structure

```
campus-issue-tracker/
├── backend/
│   ├── config/db.js            # MongoDB connection
│   ├── models/User.js          # User schema
│   ├── models/Issue.js         # Issue schema
│   ├── middleware/authMiddleware.js
│   ├── routes/authRoutes.js    # register/login
│   ├── routes/userRoutes.js    # profile + admin user management
│   ├── routes/issueRoutes.js   # report/view/update/delete issues, stats
│   ├── uploads/                # uploaded proof images are stored here
│   ├── seed.js                 # creates a default admin account
│   ├── server.js                # app entry point
│   ├── .env.example
│   └── package.json
└── public/                     # frontend (served by the same Express server)
    ├── index.html               # Home
    ├── about.html                # About the project
    ├── login.html / register.html
    ├── dashboard.html             # Student/Faculty dashboard
    ├── report-issue.html          # Submit new issue
    ├── my-complaints.html         # Track own complaints
    ├── profile.html               # Edit profile
    ├── admin-dashboard.html       # Admin: stats overview
    ├── admin-issues.html          # Admin: manage all issues
    ├── admin-users.html           # Admin: manage users
    ├── admin-reports.html         # Admin: analytics/reports
    ├── css/style.css
    └── js/*.js
```

---

## 2. Prerequisites

Install these before you begin:

1. **Node.js** (v18 or later) — https://nodejs.org
2. **MongoDB** — either:
   - **Local install**: https://www.mongodb.com/try/download/community, or
   - **MongoDB Atlas** (free cloud database): https://www.mongodb.com/cloud/atlas
3. A code editor such as VS Code (optional but recommended).

---

## 3. Database Setup

### Option A — Local MongoDB
1. Install MongoDB Community Server and start the MongoDB service
   (`mongod` should be running on `localhost:27017`).
2. No manual database/collection creation is needed — Mongoose creates the
   `campus_issue_tracker` database and its `users` and `issues` collections
   automatically the first time data is written.

### Option B — MongoDB Atlas (cloud, no local install needed)
1. Create a free cluster at https://www.mongodb.com/cloud/atlas
2. Create a database user (username + password) under **Database Access**.
3. Under **Network Access**, allow your IP address (or `0.0.0.0/0` for testing).
4. Click **Connect → Drivers**, copy the connection string, e.g.:
   ```
   mongodb+srv://<username>:<password>@cluster0.mongodb.net/campus_issue_tracker
   ```
5. Use this string as `MONGO_URI` in your `.env` file (see below).

### Collections created
- **users**: `_id, name, email, password (hashed), role, department, createdDate`
- **issues**: `_id, user (ref → users), title, description, category, location, image, status, priority, adminResponse, createdDate, updatedDate`

The `user` field in `issues` is a MongoDB reference (`ObjectId`) to the `users`
collection, giving you the one-to-many relationship: one user → many issues.

---

## 4. Backend Setup

```bash
cd backend
npm install
cp .env.example .env
```

Open `.env` and set your values:
```
MONGO_URI=mongodb://127.0.0.1:27017/campus_issue_tracker
JWT_SECRET=choose_any_long_random_string
PORT=5000
```

Create a default admin account (run once):
```bash
npm run seed
```
This creates:
- **Email:** `admin@kuk.ac.in`
- **Password:** `Admin@123`

(Change this password after your first login via the Profile page — profile
update currently applies to logged-in users; you can also just edit the
password directly in `seed.js` before running it, or update it manually in
MongoDB.)

Start the server:
```bash
npm start
```
or, for auto-restart during development:
```bash
npm run dev
```

You should see:
```
MongoDB connected successfully
Server is running on http://localhost:5000
```

---

## 5. Running the Website

Because the Express server also serves the `public/` folder as static files,
**you do not need a separate frontend server**. Simply open your browser to:

```
http://localhost:5000
```

- Register a new Student/Faculty account, or
- Log in as Admin using the seeded credentials above.

---

## 6. Feature Walkthrough

### Student / Faculty
1. **Register** → creates an account with role Student or Faculty.
2. **Login** → redirected to the Dashboard.
3. **Dashboard** → shows personal issue counts and recent complaints.
4. **Report Issue** → choose a category, add title/description/location, and
   optionally attach a photo proof.
5. **My Complaints** → view all your submitted issues, filter by status, see
   a visual status timeline (Pending → In Progress → Resolved), read admin
   responses, or delete a complaint.
6. **Profile** → update name, department, or password.

### Admin
1. **Login** using the seeded admin account.
2. **Dashboard** → total/pending/in-progress/resolved counts, category-wise
   breakdown, and the 5 most recent complaints.
3. **Issues** → filter by category, status, date, or search by title; open
   any issue to update its **status**, **priority** (Low/Medium/High), and
   add an **admin response**; delete issues if needed.
4. **Users** → view all registered accounts and remove one if necessary.
5. **Reports** → resolution-rate summary, category and status breakdowns,
   with a **Print Summary** button for a quick printable report (useful when
   preparing your project report screenshots).

---

## 7. API Reference (for your project report)

| Method | Endpoint                  | Access        | Purpose                          |
|--------|----------------------------|---------------|-----------------------------------|
| POST   | /api/auth/register          | Public        | Register student/faculty          |
| POST   | /api/auth/login              | Public        | Login, returns JWT                |
| GET    | /api/auth/me                  | Logged-in     | Get current user info             |
| GET    | /api/users/profile             | Logged-in     | Get own profile                   |
| PUT    | /api/users/profile              | Logged-in     | Update own profile                |
| GET    | /api/users/all                    | Admin         | List all users                    |
| DELETE | /api/users/:id                      | Admin         | Remove a user                     |
| POST   | /api/issues                         | Logged-in     | Report a new issue (multipart)    |
| GET    | /api/issues/my                       | Logged-in     | Get own reported issues           |
| GET    | /api/issues?category=&status=&date=&search= | Admin | List/filter all issues     |
| GET    | /api/issues/stats                      | Admin         | Dashboard statistics              |
| PUT    | /api/issues/:id/status                   | Admin         | Update status/priority/response   |
| DELETE | /api/issues/:id                           | Owner/Admin   | Delete an issue                   |

All protected routes require the header: `Authorization: Bearer <token>`.

---

## 8. Security Notes
- Passwords are hashed with **bcrypt** before being stored — never in plain text.
- Routes are protected using **JWT** verification middleware.
- Admin-only routes are further protected by a role check.
- Uploaded images are limited to 5 MB and restricted to image file types.
- Public registration cannot create admin accounts (admin is seeded separately).

## 9. Possible Future Enhancements (mention in your report's "Limitations" section)
- Email/SMS notifications when a complaint's status changes.
- Pagination for very large issue lists.
- Multi-campus / multi-department support.
- Native mobile app.

---

## 10. Troubleshooting

- **"MongoDB connection failed"** → check that MongoDB is running locally, or
  that your Atlas connection string, username/password, and network access
  rules are correct.
- **Login fails with correct credentials** → make sure you ran `npm run seed`
  for the admin account, and that `.env` has the same `JWT_SECRET` the server
  was started with.
- **Images not showing** → confirm the `backend/uploads` folder exists and is
  writable; it is served at `/uploads/<filename>`.
