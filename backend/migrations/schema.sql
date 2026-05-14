CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Table: patients
CREATE TABLE patients (
    patient_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    phone VARCHAR(20),
    medical_history TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 2. Table: dentists
CREATE TABLE dentists (
    dentist_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(150) NOT NULL,
    specialization VARCHAR(100),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 3. Table: services
CREATE TABLE services (
    service_id SERIAL PRIMARY KEY,
    service_name VARCHAR(100) NOT NULL,
    duration_minutes INTEGER NOT NULL,
    price DECIMAL(10, 2) NOT NULL
);

-- 4. Table: doctor_schedules
CREATE TABLE doctor_schedules (
    schedule_id SERIAL PRIMARY KEY,
    dentist_id UUID REFERENCES dentists(dentist_id) ON DELETE CASCADE,
    day_of_week INTEGER NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL
);

-- 5. Table: appointments
CREATE TABLE appointments (
    app_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    patient_id UUID REFERENCES patients(patient_id),
    dentist_id UUID REFERENCES dentists(dentist_id),
    service_id INTEGER REFERENCES services(service_id),
    patient_name VARCHAR(150),
    app_date DATE NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    status VARCHAR(20) DEFAULT 'pending',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 6. Table: users
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL
);



INSERT INTO dentists (name, specialization, is_active)
VALUES
    ('Dr. Ananda', 'General Dentistry', TRUE),
    ('Dr. Nicha', 'Orthodontics', TRUE),
    ('Dr. Punn', 'Pediatric Dentistry', TRUE);

INSERT INTO services (service_name, duration_minutes, price)
VALUES
    ('Dental Checkup', 30, 800.00),
    ('Teeth Cleaning', 45, 1200.00),
    ('Tooth Filling', 60, 2000.00);
