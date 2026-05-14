'use client';
import { useState, useEffect } from 'react';
import * as api from '../Services/api';
import { Doctor, Services } from '../Types/index';

type FormData = {
  patient_name: string;
  doctor_id: string;
  service_id: string;
  appointment_time: string;
};

type Status = 'idle' | 'loading' | 'success' | 'error';

export default function BookingPage() {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [services, setServices] = useState<Services[]>([]);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [formData, setFormData] = useState<FormData>({
    patient_name: '',
    doctor_id: '',
    service_id: '',
    appointment_time: '',
  });
  const [status, setStatus] = useState<Status>('idle');
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [docs, svcs] = await Promise.all([
          api.getDoctors(),
          api.getServices(),
        ]);
        setDoctors(docs.filter((d) => d.is_active));
        setServices(svcs);
      } catch {
        setLoadError('ไม่สามารถโหลดข้อมูลได้ กรุณาลองใหม่อีกครั้ง');
      }
    };
    loadData();
  }, []);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const validate = (): string | null => {
    if (!formData.patient_name.trim()) return 'กรุณากรอกชื่อคนไข้';
    if (!formData.service_id) return 'กรุณาเลือกบริการ';
    if (!formData.doctor_id) return 'กรุณาเลือกคุณหมอ';
    if (!formData.appointment_time) return 'กรุณาเลือกวันและเวลา';
    if (new Date(formData.appointment_time) <= new Date())
      return 'กรุณาเลือกวันและเวลาในอนาคต';
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    const validationError = validate();
    if (validationError) {
      setSubmitError(validationError);
      return;
    }

    setStatus('loading');
    try {
      const payload = {
        ...formData,
        service_id: parseInt(formData.service_id),
      };
      await api.createAppointment(payload);
      setStatus('success');
      // Reset form
      setFormData({
        patient_name: '',
        doctor_id: '',
        service_id: '',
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
      <main className="p-8 max-w-2xl mx-auto">
        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl">
          {loadError}
        </div>
      </main>
    );
  }

  return (
    <main className="p-8 max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">จองนัดหมาย</h1>

      {/* แจ้งผลสำเร็จ */}
      {status === 'success' && (
        <div className="mb-4 bg-green-50 border border-green-200 text-green-700 p-4 rounded-xl">
          ✅ จองนัดหมายสำเร็จแล้ว! เราจะติดต่อกลับเพื่อยืนยันนัดหมาย
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="space-y-4 bg-white p-6 rounded-xl shadow"
        noValidate
      >
        {/* แสดง error จากการ submit */}
        {submitError && (
          <div className="bg-red-50 border border-red-200 text-red-700 p-3 rounded-lg text-sm">
            ⚠️ {submitError}
          </div>
        )}

        <div>
          <label htmlFor="patient_name" className="block mb-1 font-medium text-black">
            ชื่อคนไข้
          </label>
          <input
            id="patient_name"
            name="patient_name"
            type="text"
            value={formData.patient_name}
            className="w-full border p-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
            onChange={handleChange}
            required
          />
        </div>

        <div>
          <label htmlFor="service_id" className="block mb-1 font-medium text-black">
            เลือกบริการ
          </label>
          <select
            id="service_id"
            name="service_id"
            value={formData.service_id}
            className="w-full border p-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
            onChange={handleChange}
            required
          >
            <option value="">-- กรุณาเลือกบริการ --</option>
            {services.map((s) => (
              <option key={s.id} value={s.id}>
                {s.service_name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="doctor_id" className="block mb-1 font-medium text-black">
            เลือกคุณหมอ
          </label>
          <select
            id="doctor_id"
            name="doctor_id"
            value={formData.doctor_id}
            className="w-full border p-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
            onChange={handleChange}
            required
          >
            <option value="">-- กรุณาเลือกคุณหมอ --</option>
            {doctors.map((d) => (
              <option key={d.id} value={d.id}>
                ทพ. {d.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="appointment_time" className="block mb-1 font-medium text-black">
            วันและเวลา
          </label>
          <input
            id="appointment_time"
            name="appointment_time"
            type="datetime-local"
            value={formData.appointment_time}
            className="w-full border p-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
            onChange={handleChange}
            required
          />
        </div>

        <button
          type="submit"
          disabled={status === 'loading'}
          className="w-full bg-blue-600 text-white py-3 rounded-lg font-bold hover:bg-blue-700 
                     disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {status === 'loading' ? 'กำลังจอง...' : 'ยืนยันการจอง'}
        </button>
      </form>
    </main>
  );
}
