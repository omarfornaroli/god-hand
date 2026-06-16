
'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';

interface Debt {
  _id: string;
  description: string;
  amount: number;
  isPaid: boolean;
  createdAt: string;
}

export default function DebtsList() {
  const { data: session } = useSession();
  const [debts, setDebts] = useState<Debt[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (session) {
      const fetchDebts = async () => {
        setIsLoading(true);
        try {
          const response = await fetch('/api/debts');
          if (response.ok) {
            const data = await response.json();
            setDebts(data);
          }
        } catch (error) {
          console.error('Error fetching debts:', error);
        }
        setIsLoading(false);
      };
      fetchDebts();
    }
  }, [session]);

  if (isLoading) {
    return <p>Cargando deudas...</p>;
  }

  if (debts.length === 0) {
    return <p>No tienes deudas registradas.</p>;
  }

  return (
    <div className="space-y-4">
      {debts.map((debt) => (
        <div key={debt._id} className="border p-4 rounded-lg">
          <div className="flex justify-between">
            <p className="font-bold">{debt.description}</p>
            <p className={`font-bold ${debt.isPaid ? 'text-green-500' : 'text-red-500'}`}>
              ${debt.amount}
            </p>
          </div>
          <p className="text-sm text-gray-500">
            Registrada el {new Date(debt.createdAt).toLocaleDateString()}
          </p>
          <p className="text-sm font-bold">
            Estado: {debt.isPaid ? 'Pagada' : 'Pendiente'}
          </p>
        </div>
      ))}
    </div>
  );
}
