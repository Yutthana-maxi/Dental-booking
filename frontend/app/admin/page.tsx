'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import * as api from '@/Services/api';

type StatusFilter = 'all' | 'pending' | 'confirmed' | 'completed' | 'cancelled';

const statusLabels: Record<StatusFilter, string> = {
  all: 'ทั้งหมด',
  pending: 'รอยืนยัน',
  confirmed: 'ยืนยันแล้ว',
  completed: 'เสร็จสิ้น',
  cancelled: 'ยกเลิก',
};

const statusStyles: Record<Exclude<StatusFilter, 'all'>, string> = {
  pending: 'bg-amber-100 text-amber-800',
  confirmed: 'bg-blue-100 text-blue-800',
  completed: 'bg-emerald-100 text-emerald-800',
  cancelled: 'bg-rose-100 text-rose-800',
};

function formatAppointmentDate(date: string, time: string) {
  const parsed = new Date(`${date}T${time}`);
  if (Number.isNaN(parsed.getTime())) {
    return `${date} ${time}`;
  }

  return new Intl.DateTimeFormat('th-TH', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(parsed);
}

export default function AdminDashboardPage() {
  const router = useRouter();
  const [appointments, setAppointments] = useState<api.AppointmentItem[]>([]);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [logoutSubmitting, setLogoutSubmitting] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    const loadAppointments = async () => {
      setLoading(true);
      setError(null);

      try {
        const nextAppointments = await api.getAppointments(
          statusFilter === 'all' ? undefined : statusFilter
        );
        if (!cancelled) {
          setAppointments(nextAppointments);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error && err.message.includes('401')
              ? 'เซสชันหมดอายุ กรุณาเข้าสู่ระบบใหม่'
              : 'ไม่สามารถโหลดรายการนัดหมายได้'
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void loadAppointments();

    return () => {
      cancelled = true;
    };
  }, [statusFilter]);

  const handleStatusChange = async (
    appointmentId: string,
    nextStatus: 'confirmed' | 'completed' | 'cancelled'
  ) => {
    setUpdatingId(appointmentId);
    setError(null);

    try {
      await api.updateAppointmentStatus(appointmentId, nextStatus);
      setAppointments((current) =>
        current.map((appointment) =>
          appointment.id === appointmentId
            ? { ...appointment, status: nextStatus }
            : appointment
        )
      );
    } catch (err) {
      setError(
        err instanceof Error && err.message.includes('401')
          ? 'เซสชันหมดอายุ กรุณาเข้าสู่ระบบใหม่'
          : 'อัปเดตสถานะนัดหมายไม่สำเร็จ'
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const handleLogout = async () => {
    setLogoutSubmitting(true);
    setError(null);

    try {
      await api.logout();
      router.replace('/admin/login');
      router.refresh();
    } catch {
      setError('ออกจากระบบไม่สำเร็จ');
    } finally {
      setLogoutSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-[linear-gradient(180deg,#eff6ff_0%,#f8fafc_50%,#ffffff_100%)] px-4 py-6 text-slate-900 sm:px-6 sm:py-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-6 flex flex-col gap-4 rounded-3xl border border-white/70 bg-white/90 p-4 shadow-lg shadow-slate-200/60 backdrop-blur sm:p-6 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-600">
              Admin Dashboard
            </p>
            <h1 className="mt-2 text-2xl font-bold sm:text-3xl">จัดการนัดหมายคนไข้</h1>
            <p className="mt-2 text-sm text-slate-500">
              ตรวจสอบรายการนัดหมายและอัปเดตสถานะได้จากหน้านี้
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value as StatusFilter)}
              className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
            >
              {Object.entries(statusLabels).map(([value, label]) => (
                <option key={value} value={value}>
                  {`สถานะ: ${label}`}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={handleLogout}
              disabled={logoutSubmitting}
              className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {logoutSubmitting ? 'กำลังออกจากระบบ...' : 'ออกจากระบบ'}
            </button>
          </div>
        </div>

        {error && (
          <div className="mb-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          {loading ? (
            <div className="p-8 text-center text-slate-500">กำลังโหลดรายการนัดหมาย...</div>
          ) : appointments.length === 0 ? (
            <div className="p-8 text-center text-slate-500">ยังไม่มีรายการนัดหมายในสถานะนี้</div>
          ) : (
            <>
              <div className="hidden overflow-x-auto md:block">
                <table className="min-w-full divide-y divide-slate-200">
                  <thead className="bg-slate-50 text-left text-sm font-semibold text-slate-600">
                    <tr>
                      <th className="px-4 py-3">คนไข้</th>
                      <th className="px-4 py-3">คุณหมอ</th>
                      <th className="px-4 py-3">บริการ</th>
                      <th className="px-4 py-3">วันและเวลา</th>
                      <th className="px-4 py-3">สถานะ</th>
                      <th className="px-4 py-3">จัดการ</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm text-slate-700">
                    {appointments.map((appointment) => (
                      <tr key={appointment.id} className="align-top">
                        <td className="px-4 py-4 font-medium text-slate-900">
                          {appointment.patient_name}
                        </td>
                        <td className="px-4 py-4">{appointment.doctor_name}</td>
                        <td className="px-4 py-4">{appointment.service_name}</td>
                        <td className="px-4 py-4">
                          {formatAppointmentDate(appointment.app_date, appointment.start_time)}
                        </td>
                        <td className="px-4 py-4">
                          <span
                            className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                              statusStyles[appointment.status]
                            }`}
                          >
                            {statusLabels[appointment.status]}
                          </span>
                        </td>
                        <td className="px-4 py-4">
                          <div className="flex flex-wrap gap-2">
                            {(['confirmed', 'completed', 'cancelled'] as const).map((nextStatus) => (
                              <button
                                key={nextStatus}
                                type="button"
                                disabled={
                                  updatingId === appointment.id ||
                                  appointment.status === nextStatus
                                }
                                onClick={() => handleStatusChange(appointment.id, nextStatus)}
                                className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-blue-300 hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-50"
                              >
                                {updatingId === appointment.id &&
                                appointment.status !== nextStatus
                                  ? 'กำลังบันทึก...'
                                  : statusLabels[nextStatus]}
                              </button>
                            ))}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="grid gap-4 p-4 md:hidden">
                {appointments.map((appointment) => (
                  <article
                    key={appointment.id}
                    className="rounded-2xl border border-slate-200 p-4 shadow-sm"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h2 className="font-semibold text-slate-900">{appointment.patient_name}</h2>
                        <p className="mt-1 text-sm text-slate-500">{appointment.doctor_name}</p>
                      </div>
                      <span
                        className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                          statusStyles[appointment.status]
                        }`}
                      >
                        {statusLabels[appointment.status]}
                      </span>
                    </div>

                    <div className="mt-4 space-y-2 text-sm text-slate-600">
                      <p>{appointment.service_name}</p>
                      <p>{formatAppointmentDate(appointment.app_date, appointment.start_time)}</p>
                    </div>

                    <div className="mt-4 flex flex-wrap gap-2">
                      {(['confirmed', 'completed', 'cancelled'] as const).map((nextStatus) => (
                        <button
                          key={nextStatus}
                          type="button"
                          disabled={
                            updatingId === appointment.id || appointment.status === nextStatus
                          }
                          onClick={() => handleStatusChange(appointment.id, nextStatus)}
                          className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-blue-300 hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {updatingId === appointment.id && appointment.status !== nextStatus
                            ? 'กำลังบันทึก...'
                            : statusLabels[nextStatus]}
                        </button>
                      ))}
                    </div>
                  </article>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </main>
  );
}
