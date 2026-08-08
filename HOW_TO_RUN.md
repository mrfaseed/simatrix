# Elysium Academy — Developer Setup & Run Guide

Welcome to the **Elysium Academy** codebase! This document provides a complete guide for setting up and running the project locally. It also details the distinct roles of the **User (Developer)** and the **AI Assistant (Antigravity)** in this project.

---

## 👥 Division of Tasks: Who Does What?

To make local development as efficient as possible, here is a clear separation of what **You (The User)** need to do versus what **I (The AI Assistant)** can handle for you.

### 👤 What You (The User) Need to Do
* **Database Hosting**: Start your local MySQL service (e.g., via XAMPP, WAMP, or standalone MySQL).
* **Credential Setup**: Edit the `.env` configuration files to input your secret keys, local MySQL password, and email credentials.
* **App Execution**: Approve and execute the commands to start the local backend and frontend development servers (`python app.py` and `npm run dev`).
* **Deployment Controls**: Build and host the production builds (Vercel, Render, or Docker).

### 🤖 What I (The AI Assistant) Will Do for You
* **Code Implementation**: Write, update, and refactor React components (Vite/JSX), Flask endpoints (Python), and SQLAlchemy database models.
* **Dependency & File Management**: Write or edit `package.json`, `requirements.txt`, `.env.example`, and configuration rules.
* **Diagnostic & Debugging Support**: Investigate console errors, stack traces, and CORS issues, proposing and applying direct fixes.
* **Automatic Script Creation**: Build developer utilities (such as seeds, admin creators, or migration setups).

---

## 📖 Project Overview

**Elysium Academy** is a full-stack web application built for a software training institute. It consists of two major components:
1. **Public Marketing Site**: A responsive, highly animated portal featuring dynamic course catalogs, a blog, branches/locations, gallery albums, awards, and testimonial feedback. Visitors can submit enquiries and reviews (secured via rate-limiting).
2. **Admin Dashboard**: A secure, authenticated control panel where administrators can manage courses (CRUD), view registration analytics/charts, monitor real-time enquiry notifications, configure global site settings, and export enquiries to CSV format.

---

## 🛠️ Technology Stack

The project splits cleanly into a Python backend service and a modern JavaScript SPA frontend:

### Backend
* **Language**: Python 3
* **Framework**: Flask v3.0.x (with Blueprint routing)
* **Database ORM**: Flask-SQLAlchemy (communicating with MySQL via PyMySQL)
* **Migrations**: Flask-Migrate (Alembic-based database version control)
* **Authentication**: JWT-based stateless tokens (Flask-JWT-Extended)
* **Security & Utility**:
  * **Flask-Limiter**: Restricts traffic to public enquiry endpoints
  * **Flask-CORS**: Cross-Origin Resource Sharing configuration
  * **Flask-Mail**: SMTP client for automated administrative notifications
  * **Bcrypt**: Cryptographic password hashing

### Frontend
* **Language**: JavaScript / React 19
* **Build System**: Vite v8.x (with Hot Module Replacement)
* **Styling**: Tailwind CSS v4.0.x (Dark theme featuring rich Navy & Gold aesthetics)
* **Animations**: 
  * **GSAP** (GreenSock Animation Platform) for high-performance timeline animations
  * **Lenis** for smooth momentum scroll controls
  * **Three.js** & **React Three Fiber** (`@react-three/fiber`, `@react-three/drei`) for 3D visual assets

---

## 📂 Codebase Directory Layout

```text
├── backend/
│   ├── app.py                  # Backend server entry point
│   ├── config.py               # Application configurations (loads from .env)
│   ├── requirements.txt        # Python package dependencies
│   ├── Dockerfile              # Container deployment instructions
│   ├── Procfile                # Heroku/Render process commands
│   └── src/
│       ├── __init__.py         # Flask App Factory initialization & CORS setup
│       ├── create_admin.py     # CLI tool to register new admin users
│       ├── seed.py             # Database table creation & initial data seeding
│       ├── models/             # SQLAlchemy Database models (Course, Admin, Enquiry, etc.)
│       └── routes/             # Route Blueprints (auth, admin dashboard, public API)
│
├── frontend/
│   ├── package.json            # NPM scripts & dependencies list
│   ├── vite.config.js          # Vite build configurations & server ports
│   ├── index.html              # HTML shell template
│   └── src/
│       ├── main.jsx            # React client mount point
│       ├── App.jsx             # Router layout & navigation structure
│       ├── index.css           # Global CSS, Fonts, and Tailwind imports
│       ├── auth/               # JWT session Context API state management
│       ├── api/                # Axios API client wrapper
│       ├── components/         # Reusable UI controls (Navigation, Cards, Footers)
│       ├── features/           # Modularized UI features (Dashboard, Course grid)
│       └── pages/              # Main route views (Home, Course Catalog, Admin Login)
```

---

## 🚀 Local Development Setup

Follow these steps sequentially to set up and run the application locally.

### Prerequisites
Make sure you have the following software installed on your machine:
* [Python 3.8+](https://www.python.org/downloads/)
* [Node.js 18+](https://nodejs.org/) & `npm`
* [MySQL Server](https://dev.mysql.com/downloads/installer/) (Alternatively, you can run MySQL via [XAMPP](https://www.apachefriends.org/index.html) or [Docker](https://www.docker.com/))

---

### Step 1: Database Setup
1. Open your MySQL client (Command line, phpMyAdmin, DBeaver, or Workbench).
2. Create a new database named `elysium_db`:
   ```sql
   CREATE DATABASE elysium_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   ```
3. Take note of your database login credentials (e.g., username: `root`, password: `your_password`, host: `localhost`).
   * *Note*: If your MySQL password contains special characters (like `@` or `!`), they must be URL-encoded in the database connection string (e.g., `Password@123` becomes `Password%40123`).

---

### Step 2: Backend Setup
1. Navigate into the `backend` directory:
   ```bash
   cd backend
   ```
2. Create a Python Virtual Environment (`venv`):
   ```bash
   python -m venv venv
   ```
3. Activate the virtual environment:
   * **Windows (Command Prompt)**:
     ```cmd
     venv\Scripts\activate
     ```
   * **Windows (PowerShell)**:
     ```powershell
     .\venv\Scripts\Activate.ps1
     ```
   * **macOS / Linux / Git Bash**:
     ```bash
     source venv/bin/activate
     ```
4. Install all Python packages:
   ```bash
   pip install -r requirements.txt
   ```
5. Configure Environment Variables:
   * Copy the example environment template:
     ```bash
     cp .env.example .env
     ```
   * Open the new `.env` file and update variables with your credentials, specifically:
     * `DATABASE_URL=mysql+pymysql://<user>:<password>@localhost/elysium_db`
     * Ensure `FLASK_DEBUG=true` is set for local development logging.
6. Initialize Database Schema & Seed Data:
   * Run the built-in seed utility to create all tables and populate the database with default courses, branches, and a superuser account:
     ```bash
     python -m src.seed
     ```
7. Start the Flask server:
   ```bash
   python app.py
   ```
   * The API server will boot up at **`http://localhost:5000`**.

---

### Step 3: Frontend Setup
1. Open a new terminal window and navigate into the `frontend` directory:
   ```bash
   cd frontend
   ```
2. Configure Environment Variables:
   * Copy the environment template:
     ```bash
     cp .env.example .env
     ```
   * Confirm that `VITE_API_URL` is pointed to the backend service address:
     ```env
     VITE_API_URL=http://localhost:5000
     ```
3. Install frontend dependencies:
   ```bash
   npm install
   ```
4. Start the Vite React development server:
   ```bash
   npm run dev
   ```
   * The client portal will launch at **`http://localhost:5173`** (or `http://localhost:5175`, depending on availability. Vite will log the port in the terminal).

---

## 🔑 Administrative Access & CLI Utilities

### Default Administrator Login
The database seeder configures a default admin account for quick login:
* **Email**: `admin@elysiumacademy.org`
* **Password**: `Admin@123`

### Command Line: Create Admin Users
To create custom administrative credentials without using the browser UI, you can run this script from inside the `backend` directory (with the virtual environment active):
```bash
python -m src.create_admin <email> <password> [name]
```
*Example:*
```bash
python -m src.create_admin jane.doe@example.com MySecurePassword "Jane Doe"
```

---

## 💡 Key Development Tips & Troubleshooting

1. **Database Schema Modifications**:
   If you change model properties in `backend/src/models/`, use Flask-Migrate to create migrations:
   ```bash
   flask db migrate -m "Added fields to course model"
   flask db upgrade
   ```
2. **CORS Errors**:
   If the frontend cannot contact the backend due to CORS, check your backend `.env` variables. Ensure `CORS_ORIGINS` includes your React dev server address (e.g. `http://localhost:5173`).
3. **SMTP Emails**:
   To test review and enquiry emails locally, configure the `MAIL_*` variables in `backend/.env`. You can use a local testing mail server or a Gmail App Password configuration. If left blank, the email service will safely log details to the terminal console instead of breaking.
4. **Vite Production Bundling**:
   Verify everything builds cleanly before deployment by executing:
   ```bash
   npm run build
   ```
   This generates a highly optimized static site bundle inside `frontend/dist/`.
