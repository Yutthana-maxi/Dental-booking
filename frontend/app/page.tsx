import Link from 'next/link';

export default function HomePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-gray-50 px-4 py-10 text-center sm:px-6 sm:py-12">
      <div className="w-full max-w-3xl">
        <h1 className="mb-4 text-3xl font-extrabold text-blue-900 sm:mb-6 sm:text-4xl lg:text-5xl">
          ยินดีต้อนรับสู่ <span className="text-blue-600">Dental Care</span>
        </h1>
        <p className="mb-8 text-base leading-7 text-gray-600 sm:mb-10 sm:text-lg lg:text-xl">
          ระบบนัดหมายออนไลน์สำหรับคลินิกทันตกรรม ที่ช่วยให้การจองคิวและการจัดการนัดหมายทำได้ง่ายขึ้น
        </p>

        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:justify-center sm:gap-4">
          <Link
            href="/services"
            className="w-full rounded-2xl bg-blue-600 px-6 py-4 text-base font-bold text-white shadow-lg shadow-blue-200 transition-all hover:bg-blue-700 sm:w-auto sm:px-8 sm:text-lg"
          >
            ดูบริการทั้งหมด
          </Link>
          <Link
            href="/booking"
            className="w-full rounded-2xl border-2 border-blue-600 bg-white px-6 py-4 text-base font-bold text-blue-600 transition-all hover:bg-blue-50 sm:w-auto sm:px-8 sm:text-lg"
          >
            นัดหมายทันที
          </Link>
          <Link
            href="/admin/login"
            className="w-full rounded-2xl bg-slate-900 px-6 py-4 text-base font-bold text-white transition-all hover:bg-slate-800 sm:w-auto sm:px-8 sm:text-lg"
          >
            Admin Login
          </Link>
        </div>
      </div>

      <div className="mt-12 grid w-full max-w-6xl grid-cols-1 gap-4 text-left sm:mt-16 sm:gap-6 md:grid-cols-3 md:gap-8">
        <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
          <h3 className="mb-2 font-bold text-blue-800">สถานที่ตั้ง</h3>
          <p className="text-gray-500">ใกล้วัดราษฎร์บำรุง จ.กำแพงเพชร</p>
        </div>
        <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
          <h3 className="mb-2 font-bold text-blue-800">เวลาทำการ</h3>
          <p className="text-gray-500">เปิดให้บริการทุกวัน 09:00 - 20:00</p>
        </div>
        <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
          <h3 className="mb-2 font-bold text-blue-800">ติดต่อเรา</h3>
          <p className="text-gray-500">โทรสอบถาม: 0XX-XXX-XXXX</p>
        </div>
      </div>
    </main>
  );
}
