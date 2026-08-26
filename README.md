# HRIS Dido's Company - Full-Stack Application

A comprehensive Human Resource Information System (HRIS) designed to manage employees, attendance, payroll, leaves, and more. 

## 🌐 Live Demo
- **Frontend (Vercel):** [https://hris-kuproject.vercel.app](https://hris-kuproject.vercel.app)
- **Backend API (DirectAdmin):** `https://hris-api.achmaddarussalamridho.my.id/api`

## 🚀 Tech Stack

### Frontend
- **Framework:** React 18
- **Build Tool:** Vite
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **State Management:** Zustand
- **Routing:** React Router DOM
- **HTTP Client:** Axios
- **Testing:** Vitest & Playwright

### Backend
- **Framework:** Laravel 11/13
- **Language:** PHP 8.2+
- **Database:** MySQL
- **Authentication:** Laravel Sanctum (Token-based)

## ✨ Features
- **Dashboard:** Overview of total employees, daily attendance, pending leaves, and payroll trends.
- **Karyawan (Employees):** Complete employee data management.
- **Absensi (Attendance):** Daily clock-in/clock-out tracking.
- **Cuti (Leaves):** Leave request and approval system.
- **Lembur (Overtime):** Overtime tracking and calculations.
- **Payroll:** Automated salary calculations based on attendance and overtime.
- **Rekrutmen (Recruitment):** Job postings and applicant tracking.
- **Offboarding:** Employee resignation/termination process.
- **Master Data:** Management of departments, positions, work shifts, and salary components.

## 🛠️ Local Development Setup

### 1. Clone the repository
```bash
git clone https://github.com/Alamlikumm/hris-project.git
cd hris-project
```

### 2. Backend Setup
```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
php artisan migrate --seed
php artisan serve
```

### 3. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

## 📦 Deployment
- **Frontend:** Deployed seamlessly via [Vercel](https://vercel.com). Environment variables (`VITE_API_URL`) are configured in the Vercel dashboard.
- **Backend:** Hosted on DirectAdmin. Requires pointing the domain's document root to the `public_html` directory containing `index.php` and updating paths to the vendor folder.

---
*Developed by Achmad Darussalam Ridho.*
