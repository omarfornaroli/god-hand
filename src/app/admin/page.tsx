
'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import AdminDashboard from '@/components/admin/AdminDashboard';

export default function AdminPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/login');
    }

    if (session?.user?.role === 'admin') {
      setIsAdmin(true);
    } else if (status === 'authenticated') {
      router.push('/'); // Redirigir si no es admin
    }

  }, [status, session, router]);

  if (status === 'loading') {
    return <p>Cargando...</p>;
  }

  if (!isAdmin) {
    return null;
  }

  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="text-4xl font-bold mb-8">Panel de Administración</h1>
      <AdminDashboard />
    </div>
  );
}
