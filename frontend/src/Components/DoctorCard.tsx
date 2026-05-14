import { Doctor } from '../Types';

interface Props {
  doctor: Doctor;
}

export const DoctorCard: React.FC<Props> = ({ doctor }) => {
  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition-all duration-300 hover:shadow-md">
      <div className="flex flex-col items-center text-center">
        <div className="mb-4 flex h-24 w-24 items-center justify-center rounded-full border-2 border-blue-100 bg-blue-50">
          <span className="text-3xl font-bold text-blue-600">{doctor.name.charAt(0)}</span>
        </div>

        <h3 className="text-xl font-bold text-gray-800">ทพ. {doctor.name}</h3>
        <p className="mb-3 text-sm font-medium text-blue-600">
          {doctor.specialty || 'ทันตแพทย์ทั่วไป'}
        </p>

        <div className="mb-6 flex items-center gap-1.5">
          <span className={`h-2 w-2 rounded-full ${doctor.is_active ? 'bg-green-500' : 'bg-gray-300'}`} />
          <span className="text-xs font-medium text-gray-500">
            {doctor.is_active ? 'พร้อมให้บริการ' : 'ไม่อยู่ในเวลาทำการ'}
          </span>
        </div>

        <button
          disabled={!doctor.is_active}
          className={`w-full rounded-xl py-2.5 font-semibold transition-colors ${
            doctor.is_active
              ? 'bg-blue-600 text-white shadow-sm hover:bg-blue-700'
              : 'cursor-not-allowed bg-gray-100 text-gray-400'
          }`}
        >
          นัดหมายแพทย์
        </button>
      </div>
    </div>
  );
};
