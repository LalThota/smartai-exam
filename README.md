# SmartExam AI - Intelligent Seating Arrangement System

A comprehensive, production-ready full-stack web application designed to automate and optimize examination seating arrangements.

## Features
- **AI-Driven Seating Algorithm**: Automatically assigns seats to students while preventing adjacent same-department conflicts.
- **Dynamic Hall Configuration**: Create multiple exam halls with custom grid matrices (Rows x Columns).
- **Interactive Heatmap Visualizer**: View the generated seating arrangement in a responsive 2D grid, color-coded by department.
- **Bulk Import**: Easily import students and their associated departments via CSV upload.
- **Automated PDF Export**: Generate print-ready PDF seating plans for physical display boards and invigilators.
- **Admin Dashboard**: Real-time overview of college statistics and exam records.

## Tech Stack
- **Frontend**: React.js, Vite, TailwindCSS, Framer Motion, Chart.js, React-Router
- **Backend**: Java 17, Spring Boot, Spring Security (JWT), Spring Data JPA
- **Database**: MySQL Connect
- **PDF Generation**: iTextPDF
- **CSV Parsing**: OpenCSV

## Project Structure
- `/exam-seating-backend`: Spring Boot RESTful API
- `/exam-seating-frontend`: React frontend application

## Setup Instructions

### 1. Database Setup
1. Install MySQL and start the MySQL service.
2. Create a new database named `smartexam`:
   ```sql
   CREATE DATABASE smartexam;
   ```
3. (Optional) Run the provided `sample-data.sql` script to pre-populate dummy departments and halls:
   ```bash
   mysql -u root -p smartexam < sample-data.sql
   ```
   *Note: Modify backend `src/main/resources/application.properties` to match your MySQL `username` and `password`.*

### 2. Backend Startup
1. Make sure **Java 17** and **Maven** are installed.
2. Navigate to the backend directory:
   ```bash
   cd exam-seating-backend
   ```
3. Run the Spring Boot application:
   ```bash
   mvn spring-boot:run
   ```
4. The backend will start on `http://localhost:8080`.
5. Upon the first startup, you can initialize the core admin account by hitting the setup endpoint:
   `POST http://localhost:8080/api/auth/setup` no body required. It will create an admin with email `admin@smartexam.com` and password `admin123`.

### 3. Frontend Startup
1. Make sure **Node.js** and **npm** are installed.
2. Navigate to the frontend directory:
   ```bash
   cd exam-seating-frontend
   ```
3. Install all dependencies:
   ```bash
   npm install
   ```
4. Start the Vite development server:
   ```bash
   npm run dev
   ```
5. The frontend will start at `http://localhost:5173`. 
6. Login using `admin@smartexam.com` / `admin123`.

## CSV Upload Format
When uploading students, ensure your CSV file follows this exact header structure (without the header row itself, or map them if modified in code):

`RegNo, Name, Department_ID`

Example:
```csv
CS24001,John Doe,1
EC24002,Jane Smith,2
ME24003,Alex Brown,3
```

*(You must ensure the `Department_ID` exists in the database first, which you can create from the 'Departments' page).*

## Design Notes
The frontend implements a modern glassmorphic look with vibrant custom gradients and intuitive micro-interactions using Framer Motion. The grid visualizer dynamically sizes itself to accommodate large seating capacities cleanly.
