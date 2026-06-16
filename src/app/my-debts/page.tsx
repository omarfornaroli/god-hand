
'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import RegisterDebtForm from '@/components/debts/RegisterDebtForm';
import DebtsList from '@/components/debts/DebtsList';

export default function MyDebtsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/login');
    }
  }, [status, router]);

  if (status === 'loading') {
    return <p>Cargando...</p>;
  }

  if (status === 'unauthenticated') {
    return null;
  }

  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="text-4xl font-bold mb-8">Mis Deudas</h1>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        <div>
          <h2 className="text-2xl font-bold mb-4">Registrar Nueva Deuda</h2>
          <RegisterDebtForm />
        </div>
        <div>
          <h2 className="text-2xl font-bold mb-4">Deudas Registradas</h2>
          <DebtsList />
        </div>
      </div>
    </div>
  );
}
