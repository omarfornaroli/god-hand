
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Loader2, LogIn } from 'lucide-react';

export default function LoginPage() {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, isAdminLogin: false }), // Especificamos que es un login de cliente
      });

      const data = await res.json();

      if (res.ok) {
        toast({ title: '¡Bienvenido/a!', description: 'Has iniciado sesión correctamente.' });
        localStorage.setItem('sessionToken', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        router.push('/');
        router.refresh();
      } else {
        throw new Error(data.message || 'No se pudo iniciar sesión.');
      }
    } catch (error: any) {
      toast({ title: 'Error de Autenticación', description: error.message, variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
         <div className="text-center mb-6">
          <Link href="/" className="inline-block text-primary font-bold text-3xl font-headline">
            Sorteos Solidarios
          </Link>
        </div>
        <Card className="rounded-[2rem] shadow-2xl border-slate-200">
          <CardHeader className="text-center p-8">
            <CardTitle className="text-3xl font-headline font-bold">Iniciar Sesión</CardTitle>
            <p className="text-slate-500">Ingresá a tu cuenta para participar.</p>
          </CardHeader>
          <CardContent className="p-8 pt-0">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" name="email" type="email" value={formData.email} onChange={handleChange} required className="h-12 rounded-xl" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Contraseña</Label>
                <Input id="password" name="password" type="password" value={formData.password} onChange={handleChange} required className="h-12 rounded-xl" />
              </div>
              <Button type="submit" className="w-full h-14 text-lg font-bold rounded-2xl" disabled={loading}>
                {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : <LogIn className="w-5 h-5 mr-2" />}
                Ingresar
              </Button>
               <div className="text-center text-sm text-slate-500 pt-4">
                ¿No tenés una cuenta? 
                <Link href="/auth/register" className="font-bold text-primary hover:underline">
                   Crear una Cuenta
                </Link>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
