'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import * as api from '@/Services/api';
import { Doctor, Services } from '@/Types';

type FormData = {
  patient_name: string;
  doctor_id: string;
  service_id: string;
  appointment_time: string;
};

type Status = 'idle' | 'loading' | 'success' | 'error';

function BookingPageContent() {
  const searchParams = useSearchParams();
  const preselectedServiceId = searchParams.get('serviceId') || '';

  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [services, setServices] = useState<Services[]>([]);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [formData, setFormData] = useState<FormData>({
    patient_name: '',
    doctor_id: '',
    service_id: preselectedServiceId,
    appointment_time: '',
  });
  const [status, setStatus] = useState<Status>('idle');
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [docs, svcs] = await Promise.all([api.getDoctors(), api.getServices()]);
        setDoctors(docs.filter((doctor) => doctor.is_active));
        setServices(svcs);
      } catch {
        setLoadError('ไม่สามารถโหลดข้อมูลได้ กรุณาลองใหม่อีกครั้ง');
      }
    };

    void loadData();
  }, []);

  const handleChange = (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData((prev) => ({ ...prev, [event.target.name]: event.target.value }));
  };

  const validate = (): string | null => {
    if (!formData.patient_name.trim()) return 'กรุณากรอกชื่อคนไข้';
    if (!formData.service_id) return 'กรุณาเลือกบริการ';
    if (!formData.doctor_id) return 'กรุณาเลือกทันตแพทย์';
    if (!formData.appointment_time) return 'กรุณาเลือกวันและเวลา';
    if (new Date(formData.appointment_time) < new Date()) {
      return 'กรุณาเลือกวันและเวลาในอนาคต';
    }
    return null;
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSubmitError(null);

    const validationError = validate();
    if (validationError) {
      setSubmitError(validationError);
      return;
    }

    setStatus('loading');
    try {
      const date = new Date(formData.appointment_time);
      const formattedTime =
        `${date.getFullYear()}-` +
        `${String(date.getMonth() + 1).padStart(2, '0')}-` +
        `${String(date.getDate()).padStart(2, '0')} ` +
        `${String(date.getHours()).padStart(2, '0')}:` +
        `${String(date.getMinutes()).padStart(2, '0')}:00`;

      await api.createAppointment({
        ...formData,
        doctor_id: formData.doctor_id,
        service_id: parseInt(formData.service_id, 10),
        appointment_time: formattedTime,
      });

      setStatus('success');
      setFormData({
        patient_name: '',
        doctor_id: '',
        service_id: preselectedServiceId,
        appointment_time: '',
      });
    } catch (error) {
      console.error('Error booking appointment:', error);
      setStatus('error');
      setSubmitError('เกิดข้อผิดพลาดในการจอง กรุณาลองใหม่อีกครั้ง');
    }
  };

  if (loadError) {
    return (
      <main className="mx-auto max-w-2xl px-4 py-8 sm:px-6 sm:py-10">
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">{loadError}</div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-2xl px-4 py-8 sm:px-6 sm:py-10">
      <h1 className="mb-5 text-2xl font-bold sm:mb-6 sm:text-3xl">จองนัดหมาย</h1>

      {status === 'success' && (
        <div className="mb-4 rounded-xl border border-green-200 bg-green-50 p-4 text-green-700">
          จองนัดหมายสำเร็จแล้ว เราจะติดต่อกลับเพื่อยืนยันนัดหมาย
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4 rounded-xl bg-white p-4 shadow sm:p-6" noValidate>
        {submitError && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {submitError}
          </div>
        )}

        <div>
          <label htmlFor="patient_name" className="mb-1 block font-medium text-black">
            ชื่อคนไข้
          </label>
          <input
            id="patient_name"
            name="patient_name"
            type="text"
            value={formData.patient_name}
            className="w-full rounded border p-3 text-black focus:outline-none focus:ring-2 focus:ring-blue-400"
            onChange={handleChange}
            required
          />
        </div>

        <div>
          <label htmlFor="service_id" className="mb-1 block font-medium text-black">
            เลือกบริการ
          </label>
          <select
            id="service_id"
            name="service_id"
            value={formData.service_id}
            className="w-full rounded border p-3 text-black focus:outline-none focus:ring-2 focus:ring-blue-400"
            onChange={handleChange}
            required
          >
            <option value="">-- กรุณาเลือกบริการ --</option>
            {services.map((service) => (
              <option key={service.id} value={service.id}>
                {service.service_name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="doctor_id" className="mb-1 block font-medium text-black">
            เลือกทันตแพทย์
          </label>
          <select
            id="doctor_id"
            name="doctor_id"
            value={formData.doctor_id}
            className="w-full rounded border p-3 text-black focus:outline-none focus:ring-2 focus:ring-blue-400"
            onChange={handleChange}
            required
          >
            <option value="">-- กรุณาเลือกทันตแพทย์ --</option>
            {doctors.map((doctor) => (
              <option key={doctor.id} value={doctor.id}>
                ทพ. {doctor.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="appointment_time" className="mb-1 block font-medium text-black">
            วันและเวลา
          </label>
          <input
            id="appointment_time"
            name="appointment_time"
            type="datetime-local"
            value={formData.appointment_time}
            className="w-full rounded border p-3 text-black focus:outline-none focus:ring-2 focus:ring-blue-400"
            onChange={handleChange}
            required
          />
        </div>

        <button
          type="submit"
          disabled={status === 'loading'}
          className="w-full rounded-lg bg-blue-600 py-3 font-bold text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {status === 'loading' ? 'กำลังจอง...' : 'ยืนยันการจอง'}
        </button>
      </form>
    </main>
  );
}

export default function BookingPage() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto max-w-2xl px-4 py-8 sm:px-6 sm:py-10">
          <div className="rounded-xl border border-slate-200 bg-white p-6 text-slate-600 shadow">
            กำลังโหลดหน้าจอง...
          </div>
        </main>
      }
    >
      <BookingPageContent />
    </Suspense>
  );
}
