
'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';

interface Stats {
  totalDebts: number;
  totalDebtAmount: number;
  totalDonations: number;
  totalDonationAmount: number;
  usersWithDebts: number;
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isDrawing, setIsDrawing] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    const fetchStats = async () => {
      setIsLoading(true);
      try {
        const response = await fetch('/api/admin/stats');
        if (response.ok) {
          const data = await response.json();
          setStats(data);
        }
      } catch (error) {
        console.error('Error fetching stats:', error);
      }
      setIsLoading(false);
    };
    fetchStats();
  }, []);

  const handleDraw = async () => {
    setIsDrawing(true);
    try {
      const response = await fetch('/api/draws', { method: 'POST' });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Error al realizar el sorteo');
      }
      const winner = await response.json();
      toast({ 
        title: '¡Sorteo realizado!', 
        description: `El ganador es ${winner.user.name}`
      });
    } catch (error) {
      toast({ title: 'Error', description: (error as Error).message, variant: 'destructive' });
    } finally {
      setIsDrawing(false);
    }
  };

  if (isLoading) {
    return <p>Cargando estadísticas...</p>;
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
      <div className="border p-6 rounded-lg">
        <h3 className="text-lg font-bold mb-2">Deudas</h3>
        <p>Total de deudas: {stats?.totalDebts}</p>
        <p>Monto total de deudas: ${stats?.totalDebtAmount}</p>
        <p>Usuarios con deudas: {stats?.usersWithDebts}</p>
      </div>
      <div className="border p-6 rounded-lg">
        <h3 className="text-lg font-bold mb-2">Donaciones</h3>
        <p>Total de donaciones: {stats?.totalDonations}</p>
        <p>Monto total de donaciones: ${stats?.totalDonationAmount}</p>
      </div>
      <div className="border p-6 rounded-lg flex flex-col justify-center items-center">
        <h3 className="text-lg font-bold mb-4">Sorteo</h3>
        <Button onClick={handleDraw} disabled={isDrawing}>{isDrawing ? 'Realizando sorteo...' : 'Realizar Sorteo'}</Button>
      </div>
    </div>
  );
}
