
'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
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
  const [error, setError] = useState<string | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [raffleAmount, setRaffleAmount] = useState<number>(0);
  const { toast } = useToast();

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/admin/stats');
      if (response.ok) {
        const data = await response.json();
        setStats(data);
      } else if (response.status === 401) {
        setError('Acceso no autorizado. Debes ser administrador para ver esta página.');
      } else {
        setError('Error al cargar las estadísticas.');
      }
    } catch (error) {
      setError('Error de red al cargar las estadísticas.');
      console.error('Error fetching stats:', error);
    }
    setIsLoading(false);
  };

  const handleDraw = async () => {
    if (raffleAmount <= 0) {
      toast({
        title: 'Error',
        description: 'El monto del sorteo debe ser mayor a cero.',
        variant: 'destructive',
      });
      return;
    }

    if (raffleAmount > (stats?.totalDonationAmount || 0)) {
        toast({
            title: 'Error',
            description: 'El monto del sorteo no puede ser mayor al pozo acumulado.',
            variant: 'destructive',
        });
        return;
    }

    setIsDrawing(true);
    try {
      const raffleResponse = await fetch('/api/draws', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount: raffleAmount }),
      });

      if (!raffleResponse.ok) {
        const errorData = await raffleResponse.json();
        throw new Error(errorData.message || 'Error al crear el sorteo');
      }

      const newRaffle = await raffleResponse.json();

      const winnerResponse = await fetch('/api/winners', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ raffleId: newRaffle._id }),
      });

      if (!winnerResponse.ok) {
        const errorData = await winnerResponse.json();
        throw new Error(errorData.message || 'Error al seleccionar el ganador');
      }

      const winner = await winnerResponse.json();

      toast({ 
        title: '¡Sorteo realizado!', 
        description: `El ganador es ${winner.user.name}. ¡Felicidades!`
      });

      setRaffleAmount(0);
      fetchStats(); // Recargar estadísticas

    } catch (error) {
      toast({ title: 'Error', description: (error as Error).message, variant: 'destructive' });
    } finally {
      setIsDrawing(false);
    }
  };

  if (isLoading) {
    return <p>Cargando estadísticas...</p>;
  }

  if (error) {
    return <p className="text-red-500">{error}</p>;
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
      <div className="border p-6 rounded-lg">
        <h3 className="text-lg font-bold mb-2">Deudas</h3>
        <p>Total de deudas: {stats?.totalDebts}</p>
        <p>Monto total de deudas: ${stats?.totalDebtAmount.toFixed(2)}</p>
        <p>Usuarios con deudas: {stats?.usersWithDebts}</p>
      </div>
      <div className="border p-6 rounded-lg">
        <h3 className="text-lg font-bold mb-2">Donaciones</h3>
        <p>Total de donaciones: {stats?.totalDonations}</p>
        <p>Monto total de donaciones: ${stats?.totalDonationAmount.toFixed(2)}</p>
      </div>
      <div className="border p-6 rounded-lg">
        <h3 className="text-lg font-bold mb-4">Realizar Sorteo</h3>
        <div className="flex flex-col space-y-4">
            <div>
                <p className="text-sm font-medium">Pozo acumulado: <span className="font-bold text-green-600">${stats?.totalDonationAmount.toFixed(2)}</span></p>
            </div>
          <Input
            type="number"
            value={raffleAmount > 0 ? raffleAmount : ''}
            onChange={(e) => setRaffleAmount(Number(e.target.value))}
            placeholder="Monto a sortear"
            className="w-full"
          />
          <Button onClick={handleDraw} disabled={isDrawing || raffleAmount <= 0}>
            {isDrawing ? 'Realizando sorteo...' : 'Sortear'}
          </Button>
        </div>
      </div>
    </div>
  );
}
