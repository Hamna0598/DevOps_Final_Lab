
CREATE TABLE IF NOT EXISTS students (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    phone VARCHAR(30) DEFAULT '',
    gender VARCHAR(20) DEFAULT 'Not specified',
    course VARCHAR(100) NOT NULL,
    department VARCHAR(100) DEFAULT 'General',
    semester INTEGER DEFAULT 1 CHECK (semester BETWEEN 1 AND 8),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO students
(name, email, phone, gender, course, department, semester)
VALUES
('Hamna', 'hamna@example.com', '03001234567', 'Female',
 'Software Engineering', 'Computing', 7),
('Ali', 'ali@example.com', '03007654321', 'Male',
 'Computer Science', 'Computing', 5)
ON CONFLICT (email) DO NOTHING;
