import * as api from '../../src/Services/api';
import { ServiceCard } from '../../src/Components/ServiceCard';
import { Services } from '@/Types';

export default async function ServicesPage() {
  const services: Services[] = await api.getServices();

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <h1 className="mb-6 text-2xl font-bold text-blue-900 sm:mb-8 sm:text-3xl">บริการของเรา</h1>
      <div className="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2 xl:grid-cols-3">
        {services.map((service: Services) => (
          <ServiceCard key={service.id} service={service} />
        ))}
      </div>
    </main>
  );
}
