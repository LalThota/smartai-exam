CREATE TABLE IF NOT EXISTS users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL
);

CREATE TABLE IF NOT EXISTS departments (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL UNIQUE,
    color_code VARCHAR(50)
);

CREATE TABLE IF NOT EXISTS halls (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL UNIQUE,
    rows_count INT NOT NULL,
    columns_count INT NOT NULL,
    capacity INT NOT NULL
);

CREATE TABLE IF NOT EXISTS exams (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    date DATE NOT NULL
);

CREATE TABLE IF NOT EXISTS students (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    reg_no VARCHAR(255) NOT NULL UNIQUE,
    name VARCHAR(255) NOT NULL,
    department_id BIGINT NOT NULL,
    FOREIGN KEY (department_id) REFERENCES departments(id)
);

CREATE TABLE IF NOT EXISTS seating (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    exam_id BIGINT NOT NULL,
    hall_id BIGINT NOT NULL,
    student_id BIGINT NOT NULL,
    subject VARCHAR(255) NOT NULL DEFAULT 'General',
    row_no INT NOT NULL,
    column_no INT NOT NULL,
    FOREIGN KEY (exam_id) REFERENCES exams(id),
    FOREIGN KEY (hall_id) REFERENCES halls(id),
    FOREIGN KEY (student_id) REFERENCES students(id)
);

-- Note: Password is 'admin123' in SHA-256 or plain text depending on auth implementation
INSERT INTO users (name, email, password, role) VALUES ('Global Admin', 'admin@smartexam.com', 'admin123', 'ADMIN');

INSERT INTO departments (id, name, color_code) VALUES 
(1, 'Computer Science', '#3b82f6'),
(2, 'Electronics & Comm.', '#10b981'),
(3, 'Mechanical Engg.', '#f59e0b'),
(4, 'Civil Engineering', '#ef4444'),
(5, 'Information Tech.', '#8b5cf6');

INSERT INTO halls (id, name, columns_count, rows_count, capacity) VALUES
(1, 'Block A - Room 101', 8, 8, 64),
(2, 'Main Auditorium', 20, 15, 300),
(3, 'Lab Complex 3', 10, 5, 50);
