'use client';

import Link from 'next/link';
import { Services } from '../Types';

interface Props {
  service: Services;
}

export const ServiceCard = ({ service }: Props) => {
  return (
    <div className="rounded-xl border bg-white p-5 shadow-sm transition-all hover:shadow-md sm:p-6">
      <h2 className="text-lg font-bold text-gray-800 sm:text-xl">{service.service_name}</h2>

      <div className="mt-4 flex flex-col gap-2 text-sm sm:flex-row sm:items-center sm:justify-between sm:text-base">
        <span className="text-gray-500">{service.duration_minutes} นาที</span>
        <span className="font-bold text-blue-600">{Number(service.price).toLocaleString()} บาท</span>
      </div>

      <Link
        href={`/booking?serviceId=${service.id}`}
        className="mt-6 block w-full rounded-lg bg-blue-600 px-4 py-3 text-center text-sm font-semibold text-white transition-colors hover:bg-blue-700 sm:text-base"
      >
        เลือกบริการ
      </Link>
    </div>
  );
};
