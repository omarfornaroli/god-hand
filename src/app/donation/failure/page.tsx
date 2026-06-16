
import Link from 'next/link';

export default function DonationFailurePage() {
  return (
    <div className="container mx-auto px-4 py-12 text-center">
      <h1 className="text-4xl font-bold text-red-500 mb-4">Hubo un problema con tu donación</h1>
      <p className="text-lg mb-8">Lo sentimos, no se pudo procesar tu donación. Por favor, inténtalo de nuevo.</p>
      <Link href="/donate">
        <a className="text-blue-500 hover:underline">Volver a la página de donación</a>
      </Link>
    </div>
  );
}
