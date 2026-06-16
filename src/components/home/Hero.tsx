
"use client";

import { Button } from '@/components/ui/button';
import { ArrowRight, Users, Calendar, DollarSign } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

interface HeroProps {
  accumulatedFund: number;
  nextDrawDate?: string;
  qualifiedParticipants: number;
  siteSettings?: any;
}

export function Hero({ accumulatedFund, nextDrawDate, qualifiedParticipants, siteSettings }: HeroProps) {
  const bgImage = siteSettings?.heroBackgroundImageUrl || "https://images.unsplash.com/photo-1568605117036-5fe5e790b738?q=80&w=2070&auto=format&fit=crop";

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS' }).format(value);
  };

  return (
    <section className="relative min-h-[95vh] flex items-center pt-20 overflow-hidden bg-slate-950">
      <div className="absolute inset-0 z-0">
        <Image 
          src={bgImage} 
          alt="Fondo Principal de La mano de DIOS" 
          fill 
          className="object-cover"
          priority
        />
        <div className="absolute inset-0 bg-black/60"></div>
      </div>

      <div className="container mx-auto px-4 relative z-10 grid lg:grid-cols-2 gap-12 items-center">
        <div className="space-y-10 animate-fade-in-up">
          
          <h1 
            className="text-6xl lg:text-8xl font-headline font-bold leading-none tracking-tighter text-white drop-shadow-[0_10px_20px_rgba(0,0,0,0.8)]"
          >
            Tu deuda puede ser <span className="text-primary italic">nuestro</span> próximo compromiso.
          </h1>
          
          <p 
            className="text-xl max-w-lg leading-relaxed font-bold text-white drop-shadow-[0_4px_10px_rgba(0,0,0,0.9)]"
          >
            Fondo Solidario de Deudas es una plataforma de ayuda social donde las personas pueden registrar sus deudas y participar en sorteos financiados por donaciones de la comunidad.
          </p>

          <div className="flex flex-col sm:flex-row gap-5 pt-4">
            <Button asChild className="h-16 px-10 text-lg font-black rounded-2xl group shadow-2xl shadow-primary/40 bg-primary text-primary-foreground hover:bg-primary/90 transition-all border-none">
              <Link href="/auth/register" className="flex items-center gap-2">
                REGISTRARME
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Link>
            </Button>
            <Button asChild variant="outline" className="h-16 px-10 text-lg font-bold border-white/40 text-white bg-white/20 hover:bg-white/30 rounded-2xl backdrop-blur-md transition-all shadow-2xl">
              <Link href="#donate">
                Quiero Donar
              </Link>
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 animate-fade-in-up delay-150">
            <StatCard 
                icon={<DollarSign />} 
                label="Pozo Acumulado"
                value={formatCurrency(accumulatedFund)}
            />
            <StatCard 
                icon={<Calendar />} 
                label="Próximo Sorteo"
                value={nextDrawDate ? new Date(nextDrawDate).toLocaleDateString('es-AR') : 'A confirmar'}
            />
            <StatCard 
                icon={<Users />} 
                label="Participantes Habilitados"
                value={qualifiedParticipants.toString()}
            />
        </div>
      </div>
    </section>
  );
}

interface StatCardProps {
    icon: React.ReactNode;
    label: string;
    value: string;
}

const StatCard = ({ icon, label, value }: StatCardProps) => {
    return (
        <div className="bg-black/40 border border-white/20 backdrop-blur-md rounded-2xl p-6 flex items-center gap-6">
            <div className="text-primary">
                {icon}
            </div>
            <div>
                <p className="text-white/70 text-sm font-bold uppercase tracking-widest">{label}</p>
                <p className="text-white text-3xl font-bold">{value}</p>
            </div>
        </div>
    )
}
