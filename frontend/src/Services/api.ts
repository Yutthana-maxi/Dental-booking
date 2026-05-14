import type { AppointmentInput, Doctor, Services } from '@/Types';

const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8080/api";

export interface LoginResponse {
    message: string;
    token: string;
    role: string;
}

export interface AppointmentItem {
    id: string;
    patient_name: string;
    doctor_name: string;
    service_name: string;
    app_date: string;
    start_time: string;
    end_time: string;
    status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
}

export const login = async (username: string, password: string): Promise<LoginResponse> => {
    const res = await fetch(`${BASE_URL}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ username, password }),
    });

    if (!res.ok) {
        const errorBody = await res.text();
        throw new Error(`Failed to login: ${res.status} - ${errorBody}`);
    }

    return res.json();
};

export const logout = async (): Promise<void> => {
    const res = await fetch(`${BASE_URL}/logout`, {
        method: "POST",
        credentials: "include",
    });

    if (!res.ok) {
        const errorBody = await res.text();
        throw new Error(`Failed to logout: ${res.status} - ${errorBody}`);
    }
};

export const getDoctors = async (): Promise<Doctor[]> => {
    const res = await fetch(`${BASE_URL}/doctors`, { cache: 'no-store' });
    if (!res.ok) throw new Error(`Failed to fetch doctors: ${res.status}`);
    return res.json();
};

export const getServices = async (): Promise<Services[]> => {
    const res = await fetch(`${BASE_URL}/services`, { cache: 'no-store' });
    if (!res.ok) throw new Error(`Failed to fetch services: ${res.status}`);
    return res.json();
};

export const createAppointment = async (data: AppointmentInput): Promise<void> => {
    const res = await fetch(`${BASE_URL}/appointment`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
    });

    if (!res.ok) {
        const errorBody = await res.text();
        throw new Error(`Failed to book appointment: ${res.status} - ${errorBody}`);
    }
};

export const getAppointments = async (status?: string): Promise<AppointmentItem[]> => {
    const url = status
        ? `${BASE_URL}/admin/appointments?status=${status}`
        : `${BASE_URL}/admin/appointments`;
    const res = await fetch(url, {
        cache: 'no-store',
        credentials: 'include',
    });
    if (!res.ok) throw new Error(`Failed to fetch appointments: ${res.status}`);
    return res.json();
};

export const updateAppointmentStatus = async (id: string, status: string): Promise<void> => {
    const res = await fetch(`${BASE_URL}/admin/appointments/${id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ status }),
    });
    if (!res.ok) {
        const errorBody = await res.text();
        throw new Error(`Failed to update status: ${res.status} - ${errorBody}`);
    }
};
