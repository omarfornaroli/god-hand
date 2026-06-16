
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Loader2, UserPlus } from 'lucide-react';

export default function RegisterPage() {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    dni: '',
    phone: '',
    email: '',
    password: ''
  });
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (res.ok) {
        toast({
          title: '¡Registro Exitoso!',
          description: data.message,
        });
        router.push('/auth/login');
      } else {
        throw new Error(data.message || 'Algo salió mal durante el registro.');
      }
    } catch (error: any) {
      toast({ title: 'Error en el Registro', description: error.message, variant: 'destructive' });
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
            <CardTitle className="text-3xl font-headline font-bold">Crear una Cuenta</CardTitle>
            <p className="text-slate-500">Unite para empezar a participar.</p>
          </CardHeader>
          <CardContent className="p-8 pt-0">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                 <div className="space-y-2">
                  <Label htmlFor="firstName">Nombre</Label>
                  <Input id="firstName" name="firstName" value={formData.firstName} onChange={handleChange} required className="h-12 rounded-xl" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lastName">Apellido</Label>
                  <Input id="lastName" name="lastName" value={formData.lastName} onChange={handleChange} required className="h-12 rounded-xl" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="dni">DNI</Label>
                  <Input id="dni" name="dni" value={formData.dni} onChange={handleChange} required className="h-12 rounded-xl" />
                </div>
                 <div className="space-y-2">
                  <Label htmlFor="phone">Teléfono</Label>
                  <Input id="phone" name="phone" value={formData.phone} onChange={handleChange} required className="h-12 rounded-xl" />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" name="email" type="email" value={formData.email} onChange={handleChange} required className="h-12 rounded-xl" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Contraseña</Label>
                <Input id="password" name="password" type="password" value={formData.password} onChange={handleChange} required className="h-12 rounded-xl" />
              </div>
              <Button type="submit" className="w-full h-14 text-lg font-bold rounded-2xl" disabled={loading}>
                {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : <UserPlus className="w-5 h-5 mr-2" />}
                Crear Cuenta
              </Button>
               <div className="text-center text-sm text-slate-500 pt-4">
                ¿Ya tenés una cuenta? 
                <Link href="/auth/login" className="font-bold text-primary hover:underline">
                   Iniciar Sesión
                </Link>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
