export interface Doctor {
  id: string;
  name: string;
  specialty: string;
  is_active: boolean;
  created_at: string;
}

export interface Services {
  id: string;
  service_name: string;
  duration_minutes: number;
  price: number;
}

export interface AppointmentInput {
  patient_name: string;
  doctor_id: string;
  service_id: number;
  appointment_time: string;
}
