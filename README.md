# Student Complaint Registration & Tracking Portal

A comprehensive portal for students to register complaints and track their status, and for administrators to manage and analyze ongoing campus issues.

## Tech Stack
- Frontend: React 19, React Router, TailwindCSS, shadcn/ui, Recharts
- Backend: Express, Prisma ORM, SQLite
- Authentication: JWT based (stored in HTTP-only cookies)
- File Uploads: Multer

## Setup Instructions

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Configure Environment Variables**
   Rename `.env.example` to `.env` (or just ensure `.env` file matches the generated `.env.example`).
   Ensure `DATABASE_URL` and `JWT_SECRET` are set.
   
3. **Initialize Database**
   Push the Prisma schema to create the SQLite database:
   ```bash
   npx prisma db push
   ```
   Generate the Prisma Client:
   ```bash
   npx prisma generate
   ```

4. **Seed Database**
   Create the initial admin account:
   ```bash
   npx prisma db seed
   ```
   *Seed Admin Credentials:*
   - Email: `admin@campus.edu`
   - Password: `admin123`

5. **Start the Application**
   ```bash
   npm run dev
   ```
   The application will start the Express API and Vite Dev Server concurrently.

## Features
- **Student Dashboard:** Submit new complaints, attach image evidence, track status over time.
- **Admin Dashboard:** View analytics (Pie Charts, Bar Charts), update complaint statuses, and assign tasks to staff members. 
- **Roles:** Auto-assigns "admin" role if the registered email contains the word "admin" (for ease of demo).
