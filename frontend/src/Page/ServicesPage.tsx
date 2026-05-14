import { Services } from "../Types";
import Link from "next/link";

interface Props {
  service: Services;
}

export const ServiceCard: React.FC<Props> = ({ service }) => {
  return (
    <div className="border p-6 rounded-xl shadow-sm hover:shadow-md bg-white">
      <h2 className="text-xl font-bold">{service.service_name}</h2>
      <div className="mt-4 flex justify-between">
        <span className="text-gray-500">🕒 {service.duration_minutes} นาที</span>
        <span className="text-blue-600 font-bold">
          {Number(service.price).toLocaleString()} บาท
        </span>
      </div>
      <Link
        href={`/booking/${service.id}`}
        className="w-full mt-6 bg-blue-600 text-white py-2 rounded-lg text-center block"
      >
        เลือกบริการ
      </Link>
    </div>
  );
};