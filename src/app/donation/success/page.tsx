
import Link from 'next/link';

export default function DonationSuccessPage() {
  return (
    <div className="container mx-auto px-4 py-12 text-center">
      <h1 className="text-4xl font-bold text-green-500 mb-4">¡Donación exitosa!</h1>
      <p className="text-lg mb-8">Muchas gracias por tu contribución. Tu donación nos ayuda a seguir adelante.</p>
      <Link href="/">
        <a className="text-blue-500 hover:underline">Volver al inicio</a>
      </Link>
    </div>
  );
}
