
TRUNCATE TABLE appointments, doctor_schedules, services, dentists, patients CASCADE;

-- 1. เพิ่มข้อมูลบริการ (Services)
INSERT INTO services (service_name, duration_minutes, price) VALUES 
('ตรวจสุขภาพฟัน', 30, 500.00),
('ขูดหินปูน', 45, 1200.00),
('อุดฟัน', 60, 1500.00),
('ถอนฟัน', 45, 1000.00),
('ผ่าฟันคุด', 90, 3500.00);

-- 2. เพิ่มข้อมูลทันตแพทย์ (Dentists)
-- เราจะใช้ UUID ที่กำหนดเองเพื่อให้ง่ายต่อการอ้างอิงในตารางอื่น (หรือจะปล่อยให้ DB Gen ก็ได้)
INSERT INTO dentists (dentist_id, name, specialization) VALUES 
('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'ทพ. สมชาย รักดี', 'ทันตกรรมทั่วไป'),
('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'ทพญ. วิภา สวยงาม', 'จัดฟัน'),
('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'ทพ. มานะ อดทน', 'ศัลยกรรมช่องปาก');

-- 3. เพิ่มตารางเวลาเข้าเวร (Doctor Schedules)
-- 1 = Monday, 3 = Wednesday, 5 = Friday
INSERT INTO doctor_schedules (dentist_id, day_of_week, start_time, end_time) VALUES 
('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 1, '09:00:00', '17:00:00'),
('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 3, '13:00:00', '20:00:00'),
('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 5, '09:00:00', '12:00:00');