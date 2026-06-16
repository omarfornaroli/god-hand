
"use client";

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Trophy, Menu, X, LayoutDashboard, User as UserIcon, LogOut, LogIn, UserPlus } from 'lucide-react';
import { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/hooks/useAuth';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { isAuthenticated, user, logout, loading } = useAuth();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // No renderizar nada o mostrar un esqueleto mientras se determina el estado de auth
  if (loading) return null;

  const renderUserMenu = () => (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant={scrolled ? "outline" : "default"} className={cn(
          "rounded-full px-3 py-6 font-bold flex items-center gap-2",
          !scrolled && "bg-white text-primary hover:bg-slate-100 border-none"
        )}>
           <UserIcon className="w-4 h-4" />
           Hola, {user?.firstName}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-56 mr-4">
        <DropdownMenuLabel>Mi Cuenta</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {user?.role === 'admin' && (
           <DropdownMenuItem asChild>
            <Link href="/admin"><LayoutDashboard className="mr-2 h-4 w-4" /> Panel de Admin</Link>
          </DropdownMenuItem>
        )}
        <DropdownMenuItem onClick={logout}>
          <LogOut className="mr-2 h-4 w-4" />
          <span>Cerrar Sesión</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );

  const renderAuthButtons = () => (
    <div className={cn(
        "flex items-center gap-3 ml-4 pl-4 border-l",
        scrolled ? "border-slate-100" : "border-white/20"
      )}>
      <Button variant="ghost" asChild className={cn(
        "rounded-xl px-5 font-bold",
        scrolled ? "text-slate-600 hover:text-primary" : "text-white hover:bg-white/10"
        )}>
        <Link href="/auth/login">Iniciar Sesión</Link>
      </Button>
      <Button variant={scrolled ? "outline" : "default"} asChild className={cn("rounded-xl px-5 font-bold", !scrolled && "bg-white text-primary hover:bg-slate-100 border-none")}>
        <Link href="/auth/register">Registrarse</Link>
      </Button>
    </div>
  );

  return (
    <nav className={cn(
      "fixed top-0 w-full z-[100] transition-all duration-300 border-b",
      scrolled || isOpen ? "bg-white border-slate-100 h-20 shadow-sm" : "bg-white/90 md:bg-transparent border-transparent h-24"
    )}>
      <div className="container mx-auto px-4 h-full flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 group relative z-[110]">
          <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center shadow-lg shadow-primary/20 group-hover:scale-105 transition-transform">
            <Trophy className="text-white w-6 h-6" />
          </div>
          <span className={cn("font-headline text-2xl font-bold tracking-tight transition-colors", scrolled || isOpen ? "text-slate-900" : "text-white md:drop-shadow-md")}>
            La mano de DIOS
          </span>
        </Link>

        {/* Desktop Menu */}
        <div className="hidden md:flex items-center gap-8">
          <Link href="/#active-raffles" className={cn("text-sm font-bold transition-colors", scrolled ? "text-slate-600 hover:text-primary" : "text-white hover:text-primary drop-shadow-sm")}>Sorteos</Link>
          <Link href="/winners" className={cn("text-sm font-bold transition-colors", scrolled ? "text-slate-600 hover:text-primary" : "text-white hover:text-primary drop-shadow-sm")}>Ganadores</Link>
          {isAuthenticated ? renderUserMenu() : renderAuthButtons()}
        </div>

        {/* Mobile Toggle */}
        <button className="md:hidden relative z-[110] p-2 text-slate-900" onClick={() => setIsOpen(!isOpen)}>
          {isOpen ? <X className="w-8 h-8" /> : <Menu className={cn("w-8 h-8", !scrolled && !isOpen ? "text-white" : "text-slate-900")} />}
        </button>
      </div>

      {/* Mobile Menu */}
      <div className={cn("fixed inset-0 bg-white z-[100] transition-all duration-500 ease-in-out flex flex-col pt-32 p-8 gap-8 md:hidden", isOpen ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-full pointer-events-none")}>
        <Link href="/#active-raffles" onClick={() => setIsOpen(false)} className="text-3xl font-headline font-bold border-b border-slate-50 pb-4 text-slate-900">Sorteos</Link>
        <Link href="/winners" onClick={() => setIsOpen(false)} className="text-3xl font-headline font-bold border-b border-slate-50 pb-4 text-slate-900">Ganadores</Link>
        {user?.role === 'admin' && (
          <Link href="/admin" onClick={() => setIsOpen(false)} className="text-2xl font-headline font-bold border-b border-slate-50 pb-4 text-primary flex items-center gap-3"><LayoutDashboard className="w-6 h-6" /> Panel Admin</Link>
        )}
        <div className="mt-auto">
          {isAuthenticated ? (
            <Button onClick={() => { logout(); setIsOpen(false); }} className="w-full h-16 bg-red-500 text-white rounded-2xl text-xl font-bold"><LogOut className="w-6 h-6 mr-3"/>Cerrar Sesión</Button>
          ) : (
            <div className="grid grid-cols-2 gap-4">
              <Button asChild variant="outline" className="h-16 rounded-2xl text-lg font-bold"><Link href="/auth/login">Ingresar</Link></Button>
              <Button asChild className="h-16 bg-primary text-white rounded-2xl text-lg font-bold"><Link href="/auth/register">Crear Cuenta</Link></Button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
