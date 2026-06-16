
import dbConnect from '@/lib/db';
import Settings from '@/models/Settings';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { Hero } from '@/components/home/Hero';
import { Sponsors } from '@/components/home/Sponsors';
import Debt from '@/models/Debt';
import User from '@/models/User';
import Raffle, { IRaffle } from '@/models/Raffle'; // <-- Importar el modelo de Sorteos
import Link from 'next/link'; // <-- Importar Link para los botones
import { Ticket } from 'lucide-react'; // <-- Importar ícono

// Componente para la tarjeta de cada sorteo
function RaffleCard({ raffle }: { raffle: IRaffle }) {
  return (
    <div className="bg-white border border-slate-200 rounded-3xl shadow-lg overflow-hidden transition-transform duration-300 hover:scale-[1.03] hover:shadow-2xl">
      <div className="aspect-video bg-gray-100">
        <img src={raffle.imageUrl} alt={raffle.name} className="w-full h-full object-cover" />
      </div>
      <div className="p-6">
        <h3 className="font-bold text-2xl text-slate-900 truncate">{raffle.name}</h3>
        <p className="text-primary font-bold text-4xl my-2">S/ {raffle.amount.toFixed(2)}</p>
        <p className="text-slate-500 text-sm mb-4 line-clamp-2 min-h-[40px]">{raffle.description}</p>
        <Link href={`/raffles/${raffle._id}`} passHref>
          <span className="w-full bg-primary text-white py-3 px-6 rounded-xl font-bold inline-flex items-center justify-center gap-2 hover:bg-primary-dark transition-colors cursor-pointer">
            <Ticket className="w-5 h-5"/>
            Participar Ahora
          </span>
        </Link>
      </div>
    </div>
  );
}

export default async function HomePage() {
  try {
    await dbConnect();
    
    // Añadimos la obtención de sorteos activos a Promise.all
    const [siteSettings, totalDonations, usersWithDebts, activeRaffles] = await Promise.all([
      Settings.findOne({}).lean(),
      Debt.aggregate([{ $group: { _id: null, total: { $sum: "$amount" } } }]),
      User.find({ hasDebts: true }).countDocuments(),
      Raffle.find({ isFinished: false }).sort({ createdAt: -1 }).lean(), // <-- Obtener sorteos activos
    ]);
    
    const accumulatedFund = totalDonations.length > 0 ? totalDonations[0].total : 0;
    
    const serializedSettings = siteSettings 
      ? JSON.parse(JSON.stringify(siteSettings)) 
      : { sponsors: [], heroBackgroundImageUrl: "" };
    
    if (!serializedSettings.sponsors) {
      serializedSettings.sponsors = [];
    }
    
    const serializedRaffles = JSON.parse(JSON.stringify(activeRaffles));

    return (
      <div className="min-h-screen flex flex-col bg-slate-50">
        <Navbar />
        <Hero accumulatedFund={accumulatedFund} nextDrawDate={serializedSettings.nextDrawDate} qualifiedParticipants={usersWithDebts} />
        
        {/* Sección de Sorteos Activos */}
        {serializedRaffles.length > 0 && (
          <section id="active-raffles" className="py-24">
            <div className="container mx-auto px-4">
              <div className="text-center mb-12">
                <h2 className="text-5xl font-headline font-bold text-slate-900">
                  Sorteos Activos
                </h2>
                <p className="text-slate-500 text-lg mt-2">¡Estos son los premios que te esperan!</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {serializedRaffles.map((raffle: IRaffle) => (
                  <RaffleCard key={raffle._id.toString()} raffle={raffle} />
                ))}
              </div>
            </div>
          </section>
        )}

        <Sponsors sponsors={serializedSettings.sponsors} />
        
        <main id="info" className="flex-1 pt-12 pb-24 bg-white">
          <div className="container mx-auto px-4">
            <div className="text-center mb-20 space-y-6">
              <div className="inline-block px-6 py-2 bg-primary/10 rounded-full text-primary font-black text-xs uppercase tracking-widest border border-primary/20">
                Ayuda Solidaria
              </div>
              <h2 className="text-5xl lg:text-7xl font-headline font-bold text-slate-900 leading-none">
                Fondo Solidario de <span className="text-primary italic">Deudas</span>
              </h2>
              <p className="text-slate-500 text-xl max-w-2xl mx-auto font-medium">
                Unite a nuestra comunidad, registrá tus deudas y participá por una oportunidad de liberarte de ellas.
              </p>
            </div>
          </div>
        </main>

        <Footer />
      </div>
    );
  } catch (error) {
    console.error('Database connection error:', error);
    return (
      <div className="min-h-screen flex items-center justify-center bg-white p-4">
        <div className="text-center space-y-4">
          <h1 className="text-2xl font-bold text-red-600">Error de Conexión</h1>
          <p className="text-slate-600">No se pudo conectar con la base de datos.</p>
        </div>
      </div>
    );
  }
}
