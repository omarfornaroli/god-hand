
import dbConnect from '@/lib/db';
import Settings from '@/models/Settings';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { Hero } from '@/components/home/Hero';
import { Sponsors } from '@/components/home/Sponsors';
import Debt from '@/models/Debt';
import User from '@/models/User';

export default async function HomePage() {
  try {
    await dbConnect();
    
    // Obtenemos los ajustes globales, el total de donaciones y los usuarios con deudas.
    const [siteSettings, totalDonations, usersWithDebts] = await Promise.all([
      Settings.findOne({}).lean(),
      Debt.aggregate([
        { $group: { _id: null, total: { $sum: "$amount" } } }
      ]),
      User.find({ hasDebts: true }).countDocuments()
    ]);
    
    const accumulatedFund = totalDonations.length > 0 ? totalDonations[0].total : 0;
    
    // Aseguramos que serializedSettings tenga una estructura válida siempre
    const serializedSettings = siteSettings 
      ? JSON.parse(JSON.stringify(siteSettings)) 
      : { sponsors: [], heroBackgroundImageUrl: "" };
    
    // Garantizamos que sponsors sea un array aunque el documento exista pero no tenga el campo
    if (!serializedSettings.sponsors) {
      serializedSettings.sponsors = [];
    }

    return (
      <div className="min-h-screen flex flex-col bg-white">
        <Navbar />
        <Hero accumulatedFund={accumulatedFund} nextDrawDate={serializedSettings.nextDrawDate} qualifiedParticipants={usersWithDebts} />
        
        {/* Sección de sponsors con datos garantizados */}
        <Sponsors sponsors={serializedSettings.sponsors} />
        
        <main id="info" className="flex-1 pt-12 pb-24">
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

            {/* AQUI IRIA LA INFO PUBLICA RELEVANTE */}
            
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
