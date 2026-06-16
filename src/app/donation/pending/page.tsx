
import Link from 'next/link';

export default function DonationPendingPage() {
  return (
    <div className="container mx-auto px-4 py-12 text-center">
      <h1 className="text-4xl font-bold text-yellow-500 mb-4">Tu donación está pendiente</h1>
      <p className="text-lg mb-8">Tu donación está siendo procesada. Te notificaremos cuando se complete.</p>
      <Link href="/">
        <a className="text-blue-500 hover:underline">Volver al inicio</a>
      </Link>
    </div>
  );
}
