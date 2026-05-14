import * as api from "../Services/api";
import { DoctorCard } from "../Components/DoctorCard";
import { Doctor } from "../Types";

export default async function DoctorsPage() {
  const doctors: Doctor[] = await api.getDoctors();

  return (
   <main className="p-8 max-w-6xl mx-auto">
        <header className="mb-10 text-center">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">ทีมทันตแพทย์ของเรา</h1>
          <p className="text-gray-600">พบกับผู้เชี่ยวชาญที่พร้อมดูแลรอยยิ้มของคุณ</p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {doctors.map((doctor) => (
            <DoctorCard key={doctor.id} doctor={doctor} />
          ))}
        </div>
      </main>
  );
}